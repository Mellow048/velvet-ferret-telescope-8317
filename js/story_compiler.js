/**
 * STORY COMPILER v2 — continuity-locked storyboards + measured audit.
 *
 * Pure JS (no THREE, no DOM) so the same code runs in the browser (window.StoryCompiler)
 * and in Node (module.exports) for the CLI gate and the agent self-review loop.
 *
 * Why this exists: the v1 renderer treated every beat as an island. Each beat lerped its own
 * camera from->to and its own actors from->to, so the picture CUT at every beat boundary,
 * actors TELEPORTED back to "from", and the only camera move anybody wrote was a slow linear
 * push. This compiler turns a storyboard into CONTINUOUS TRACKS:
 *
 *   - actors:   position/action/expression are continuous in time (a beat that does not
 *               mention an actor simply continues it). Movement is distance-driven, so feet
 *               never slide, and a parked pose can never translate (the engine walks instead).
 *   - camera:   one continuous pose function built from SHOTS. Every shot blends out of the
 *               previous shot's live pose, so the camera MOVES and never cuts. Set changes
 *               travel through a real doorway (through_door) instead of cutting.
 *   - doors:    scheduled from the actual crossing times, so a door is wide open before any
 *               actor or the camera reaches it.
 *   - props:    must be gripped (heldBy), resting on a surface (on), or falling (drop).
 *               Opacity fades are banned.
 *   - captions: one word at a time, no consecutive duplicates, reveal word timed against the
 *               picture (the payoff is framed 0.3-0.6 s before the word lands).
 *
 * The audit does not grade "vibes": it samples every frame and reports measured numbers.
 *
 * Storyboard v2 (see ONE_SHOT_SCHEMA.md):
 *   { version: 2, title, fps, duration, aspect: '9:16',
 *     idea: { premise, world, signature },
 *     sets:  { hall: { room: { size:[w,h,d], wall, floor, ceiling }, props:[{type,at,rot,color,scale,id}], extras: 3 }, ... },
 *     cast:  { principal: { archetype, start:{set,x,z}, forward:[x,y,z] }, ... },
 *     props: [ { id, type, heldBy, hand, on, at, drop:{from,to,at,dur,arc} } ],
 *     beats: [ { start, end, label, set, mood, words, highlight,
 *                camera: { move, subject, size, azimuth, azimuthTo, elevation, elevationTo, fov, fovTo, roll, lead, blend },
 *                actors: [ { id, action, to, from, via, forward, expr, exprAfter, exprAt, actionAfter, actionAt } ],
 *                reveal: { word, subject, lead }, door: { open, close } } ] }
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.StoryCompiler = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null), function () {
  'use strict';

  const DEG = Math.PI / 180;

  // ---------------------------------------------------------------------------
  // MEASURED RULES — every number the audit uses lives here.
  // ---------------------------------------------------------------------------
  const RULES = {
    teleportPerFrame: 0.42,   // u an actor may move between two frames
    parkedSlideSpeed: 0.3,    // u/s above which a "parked" pose is sliding
    stillSpeed: 0.004,        // u/frame below which nothing is moving
    maxStillSeconds: 2.0,     // no frozen picture longer than this
    hookSeconds: 6.0,         // the hook window
    hookGapMin: 0.6,          // fast motivated reframes are welcome; the hook still must change...
    hookGapMax: 2.0,          // ...and at most this often
    maxCuts: 6,               // cuts are bannable; one is tolerated
    cutStep: 5.0,             // camera jump in one frame that counts as a cut
    cutRot: 45,               // degrees in one frame that count as a cut
    cutFov: 14,               // fov jump in one frame that counts as a cut
    linearZoomSeconds: 3.0,   // a flat push this long is a boring linear zoom
    revealLeadMin: 0.3,       // payoff framed this long before the word lands
    revealLeadMax: 0.6,
    doorSwing: 0.8,           // seconds for a door to swing
    doorLead: 0.45,           // door must start opening this long before a crossing
    doorOpenBy: 0.85,         // ...and be this open when the crossing happens
    doorClear: 1.4,           // actor must be this far from the leaf when it starts moving
    doorCloseLag: 1.25,       // flag a manual close scheduled much later than the last crossing
    cameraDoorClear: 2.2,     // a camera looking back through a doorway stays at least this far past it
    cameraDoorMaxY: 5.4,      // ...and below this height, so the lintel never cuts the subject's head
    cameraDoorBlend: 1.2,     // the doorway constraint fades out as the subject reaches the threshold
    whipMaxDeg: 135,          // a whip pan wider than this is disorienting
    headroom: 0.06,           // fraction of frame height kept above the head
    subtitleRoom: 0.24,       // fraction of frame height reserved for the caption
    sideSafe: 0.04,
    walkSpeed: 3.4,           // u/s cruise limit for the walk cycle
    runSpeed: 7.5,
    maxBackView: 0.5,         // seconds of back view tolerated for a framed actor
    maxFlatProfile: 0.5,      // seconds of 90-degree profile tolerated
    minWordSeconds: 0.12,
    minExtras: 1,
    minKitProps: 3,
    actorRadius: 0.45
  };

  const SEVERITY = {
    TELEPORT: 'ban', PARKED_SLIDE: 'ban', CUT: 'ban', STILL_SPAN: 'ban', HOOK_GAP: 'ban',
    LINEAR_ZOOM: 'ban', GHOST_PROP: 'ban', FLOATING_PROP: 'ban', LOOSE_GRIP: 'ban',
    PROP_UNATTENDED: 'ban', CLIP: 'ban', WALL_PHASE: 'ban', DOOR_LATE: 'ban', DOOR_CLIP: 'ban',
    CAMERA_THROUGH_DOOR: 'ban', CAMERA_CLIP: 'ban', BACK_VIEW: 'info', FLAT_PROFILE: 'info',
    HEAD_CROP: 'ban', SUBTITLE_OVER_FACE: 'ban', FACE_FLAT: 'ban', DUPLICATE_WORD: 'ban',
    TEMPLATE_REUSE: 'ban', MISSING_IDEA: 'ban', EMPTY_WORLD: 'ban', REVEAL_LATE: 'ban',
    UNKNOWN_SET: 'ban', UNKNOWN_ACTOR: 'ban', UNKNOWN_PROP: 'ban', OCCLUDED: 'ban', DOOR_BLOCKS_VIEW: 'ban',
    HOOK_TOO_FAST: 'warn', REVEAL_EARLY: 'warn', OVERSPEED: 'warn', OUT_OF_BOUNDS: 'warn',
    WORD_TOO_FAST: 'warn', THIN_WORLD: 'warn', HIGHLIGHT_NOT_FOUND: 'warn', REPEAT_WORD: 'warn',
    SUBJECT_MONOTONY: 'warn', WORD_TIMING_ESTIMATED: 'warn',
    PROP_REACH: 'warn', NO_EXIT: 'warn', DOOR_MANUAL: 'warn', DOOR_CLOSE_LATE: 'warn', WHIP_WIDE: 'warn',
    NARRATION_UNSEEN_PROP: 'ban', IDENTICAL_ROOM_SHELLS: 'warn', STATIC_ACTION_LOOP: 'warn', NARRATION_ACTION_MISMATCH: 'ban', DUPLICATE_CAST_ARCHETYPE: 'warn', SPARSE_SET: 'warn', PROTAGONIST_UPSTAGED: 'warn', DECORATIVE_SCREEN_ONLY: 'ban', REPEATED_EXPR_SPAM: 'warn', OFFSCREEN_EXPR_CHANGE: 'warn', MACRO_EVENT_UNSHOWN: 'ban', AIM_WRONG_DIRECTION: 'ban', SPAWNED_IN_ROOM: 'ban', FLAT_2D_STAGING: 'ban', SETPIECE_SYNC_MISMATCH: 'ban', ELEMENTAL_EVENT_UNSHOWN: 'warn', LAZY_POP_IN: 'warn', SWIM_ON_BOAT: 'ban'
  };

  const LOCOMOTION = { walk: 1, run: 1, walk_hold: 1, walk_groggy: 1, skip: 1, swim: 1, jump: 1 };
  const STRIDE = { walk: 1.25, walk_hold: 1.25, walk_groggy: 0.95, skip: 1.55, run: 2.8, swim: 1.6, jump: 1.0 };
  const GRIP = {
    walk_hold: 1, hang_painting: 1, inspect_magnifier: 1, admire_painting: 1, sit_chair: 1,
    kneel_hostage: 1, pull_rope: 1, hold_prop: 1, hold_watch: 1, stagger_chest: 1,
    tuck_watch: 1, pull_watch: 1, kneel_impact: 1, aim_pistol: 1, aim_rifle: 1, crouch_reach: 1,
    hold_painting: 1, inspect_table: 1, check_phone: 1, reach_grab: 1, click_remote: 1, drink_cup: 1, kneel_inspect: 1, swallow_stone: 1, bow_respect: 1, whisper_scheme: 1, wake_up: 1, wake_stretch: 1, sleep_bed: 1, lie_floor: 1, sit_sofa: 1, sit_boat: 1, row_boat: 1, think_chin: 1, head_shake: 1
  };
  const WALL_MOUNTED = {
    picture: 1, clock: 1, mirror: 1, window: 1, board: 1, screen: 1, arch: 1, sign: 1,
    flag: 1, beach_umbrella: 1, lamppost: 1, antenna: 1, satellite_dish: 1, hoop: 1,
    pillar: 1, tree: 1, statue: 1, bookshelf: 1, airplane: 1, bridge: 1, helicopter_cutaway: 1
  };
  const ARCH_SCALE = { animal: 0.56, child: 0.76, broad_hero: 1.08, stocky: 0.96 };
  const ARCH_BUILD = { student_boy: 'child', student_girl: 'child', kid_striped: 'child', kid_spiky: 'child', kid_pigtails: 'child', kid_redhead: 'child', principal: 'broad_hero', dan_medals: 'broad_hero', young_dan: 'broad_hero', parent_tall: 'broad_hero', police_chief: 'stocky', chef_apron: 'stocky', royal_king: 'stocky', animal_cat: 'animal', animal_dog: 'animal', animal_duck: 'animal', animal_meerkat: 'animal', animal_fox: 'animal', animal_rabbit: 'animal' };
  const FUNCTION_WORDS = {};
  'the a an to of and at in on it is he she they with for his her that this was were be as by or but not you your we i my me do so if from into out up down its their who what when where how him them has have had will can are there here now just one no all then than'.split(' ').forEach(w => { FUNCTION_WORDS[w] = 1; });
  const ACTOR_HEIGHT = 5.75;
  const SIZE_FRAC = { wide: 0.40, full: 0.58, medium: 0.92, close: 1.45 };

  const PRESET_INFO = {
    hallway: { entry: [0, 0, 14], exit: [0, 0, -34], size: [14, 9.5, 48], bounds: { x: [-4.0, 4.0], z: [-33, 13.2] }, floorY: 0, exitOpen: true },
    classroom: { entry: [0, 0, 11], exit: [0, 0, -8.5], size: [24, 11, 22], bounds: { x: [-11, 11], z: [-7.6, 10.2] }, floorY: 0, exitOpen: false },
    beach: { entry: [0, 0, 22], exit: [0, 0, -8], size: [60, 14, 44], bounds: { x: [-28, 28], z: [-20, 20] }, floorY: 0, exitOpen: true },
    underwater: { entry: [0, 0, 25], exit: [0, 0, -25], size: [50, 14, 50], bounds: { x: [-23, 23], z: [-23, 23] }, floorY: 0, exitOpen: true },
    auditorium: { entry: [0, 0, 12], exit: [0, 0, -7.5], size: [28, 12, 24], bounds: { x: [-13, 13], z: [-6.6, 11] }, floorY: 0, exitOpen: false }
  };
  const BUILTIN_INFO = {
    bedroom: { size: [16, 9.5, 14], bounds: { x: [-7, 7], z: [-6, 6] }, floorY: 0 },
    atelier: { size: [18, 9.5, 14], bounds: { x: [-8, 8], z: [-6, 6] }, floorY: 0 },
    street: { size: [30, 14, 26], bounds: { x: [-14, 9], z: [-12, 6] }, floorY: 0.52 },
    childhood_wall: { size: [16, 9.5, 12], bounds: { x: [-7, 7], z: [-5, 5] }, floorY: 0 },
    art_lab: { size: [18, 9.5, 14], bounds: { x: [-8, 8], z: [-6, 6] }, floorY: 0 },
    observatory: { size: [18, 9.5, 14], bounds: { x: [-8, 8], z: [-6, 6] }, floorY: 0 }
  };

  // Camera move vocabulary. Every move is a pose FUNCTION of time; continuity between
  // shots comes from blending out of the previous shot's live pose over `blend` seconds.
  const MOVES = {
    track: { size0: 'full', size1: 'full', az0: 6, az1: 26, el0: 5, el1: 5, fov0: 44, fov1: 44, blend: 0.9, ease: 'inout', arc: 0 },
    orbit: { size0: 'full', size1: 'full', az0: -38, az1: 34, el0: 6, el1: 11, fov0: 44, fov1: 44, blend: 0.9, ease: 'inout', arc: 0 },
    push: { size0: 'full', size1: 'medium', az0: 26, az1: 10, el0: 6, el1: 4, fov0: 46, fov1: 40, blend: 0.8, ease: 'out', arc: 0.14 },
    low_hero: { size0: 'full', size1: 'full', az0: 30, az1: 16, el0: 3, el1: -9, fov0: 42, fov1: 38, blend: 0.9, ease: 'inout', arc: 0.16 },
    snap_zoom: { size0: 'full', size1: 'medium', az0: 18, az1: 14, el0: 5, el1: 4, fov0: 44, fov1: 33, blend: 0.36, ease: 'outExpo', arc: 0 },
    crane: { size0: 'wide', size1: 'full', az0: 22, az1: -10, el0: 26, el1: 9, fov0: 48, fov1: 44, blend: 1.2, ease: 'inout', arc: 0.1 },
    whip: { size0: 'full', size1: 'full', az0: 16, az1: 22, el0: 5, el1: 5, fov0: 44, fov1: 44, blend: 0.42, ease: 'inout', arc: 0 },
    hold: { size0: 'full', size1: 'full', az0: 20, az1: 25, el0: 5, el1: 5, fov0: 44, fov1: 44, blend: 0.7, ease: 'inout', arc: 0 },
    through_door: { size0: 'full', size1: 'full', az0: 14, az1: 18, el0: 5, el1: 5, fov0: 44, fov1: 44, blend: 0, ease: 'inout', arc: 0 },
    fade: { size0: 'full', size1: 'full', az0: 12, az1: 12, el0: 5, el1: 5, fov0: 44, fov1: 44, blend: 0, ease: 'inout', arc: 0 },
    face_closeup: { size0: 'close', size1: 'close', az0: 8, az1: 0, el0: 0, el1: 0, fov0: 42, fov1: 38, blend: 0.12, ease: 'out', arc: 0, headroom: 0.0 },
    pull_back: { size0: 'medium', size1: 'wide', az0: 12, az1: -10, el0: 5, el1: 8, fov0: 38, fov1: 50, blend: 0.5, ease: 'out', arc: 0.1 },
    cut: { size0: 'full', size1: 'full', az0: 16, az1: 16, el0: 5, el1: 5, fov0: 44, fov1: 44, blend: 0, ease: 'linear', arc: 0 },
    linear: { size0: 'full', size1: 'full', az0: 0, az1: 0, el0: 5, el1: 5, fov0: 45, fov1: 45, blend: 0.6, ease: 'linear', arc: 0 }
  };
  const ROTATION = ['orbit', 'low_hero', 'push', 'crane', 'track'];

  // ---------------------------------------------------------------------------
  // small math
  // ---------------------------------------------------------------------------
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const clamp01 = x => clamp(x, 0, 1);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]);
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const norm = a => { const l = len(a); return l > 1e-9 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 0, 1]; };
  const vlerp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const EASE = {
    linear: u => u,
    inout: u => u * u * (3 - 2 * u),
    out: u => 1 - Math.pow(1 - u, 3),
    outExpo: u => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u)),
    in: u => u * u * u
  };
  const isParked = a => !LOCOMOTION[a];
  const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rngFor = seed => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const normWord = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  // trapezoid speed profile: ramp up over `a`, cruise, ramp down. Returns distance fraction.
  function trap(u, a) {
    if (a <= 0) return u;
    const vmax = 1 / (1 - a);
    if (u < a) return 0.5 * vmax * u * u / a;
    if (u > 1 - a) { const r = 1 - u; return 1 - 0.5 * vmax * r * r / a; }
    return vmax * (u - a / 2);
  }
  function dTrap(u, a) {
    if (a <= 0) return 1;
    const vmax = 1 / (1 - a);
    if (u < a) return vmax * u / a;
    if (u > 1 - a) return vmax * (1 - u) / a;
    return vmax;
  }
  function slerpDir(a, b, w) {
    if (w <= 0) return [a[0], 0, a[2]];
    if (w >= 1) return [b[0], 0, b[2]];
    const aa = Math.atan2(a[0], a[2]), ab = Math.atan2(b[0], b[2]);
    let d = ab - aa;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    const t = aa + d * w;
    return [Math.sin(t), 0, Math.cos(t)];
  }
  function catmull(pts, u) {
    const n = pts.length;
    if (n === 1) return pts[0].slice();
    if (n === 2) return vlerp(pts[0], pts[1], u);
    const f = clamp01(u) * (n - 1);
    const i = Math.min(n - 2, Math.floor(f));
    const t = f - i;
    const p0 = i > 0 ? pts[i - 1] : sub(mul(pts[0], 2), pts[1]);
    const p1 = pts[i], p2 = pts[i + 1];
    const p3 = i + 2 < n ? pts[i + 2] : sub(mul(pts[n - 1], 2), pts[n - 2]);
    const out = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      out[k] = 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t);
    }
    return out;
  }
  function slerpVec(a, b, w) {
    const d = clamp(dot(a, b), -1, 1);
    if (d > 0.9995) return norm(vlerp(a, b, w));
    let axis = cross(a, b);
    if (len(axis) < 1e-4) axis = cross(a, [0, 1, 0]);
    if (len(axis) < 1e-4) axis = [1, 0, 0];
    axis = norm(axis);
    const th = Math.acos(d) * w, c = Math.cos(th), sn = Math.sin(th);
    return norm(add(add(mul(a, c), mul(cross(axis, a), sn)), mul(axis, dot(axis, a) * (1 - c))));
  }
  function parseAspect(a) {
    if (typeof a === 'number' && a > 0) return a;
    if (typeof a === 'string' && a.indexOf(':') > 0) { const p = a.split(':'); return Number(p[0]) / Number(p[1]); }
    return 9 / 16;
  }

  // ---------------------------------------------------------------------------
  // camera math (mirrors THREE.PerspectiveCamera with camera.up set to the rolled up vector)
  // ---------------------------------------------------------------------------
  function aimPose(pos, T, fov, roll, aspect, xNdc, yNdc) {
    const dh = sub(T, pos);
    const tanH = Math.tan(fov * DEG / 2);
    const ph = Math.atan2(dh[1], Math.hypot(dh[0], dh[2]));
    const yh = Math.atan2(dh[0], dh[2]);
    const pitch = ph - Math.atan(yNdc * tanH);
    const yaw = yh + Math.atan(xNdc * tanH * aspect);
    const f = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
    return { pos: pos.slice(), look: add(pos, mul(f, 10)), fov, roll: roll || 0 };
  }
  function project(p, cam, aspect) {
    const f = norm(sub(cam.look, cam.pos));
    let r = norm(cross(f, [0, 1, 0]));
    let u = cross(r, f);
    if (cam.roll) {
      const c = Math.cos(cam.roll * DEG), s = Math.sin(cam.roll * DEG);
      const r2 = add(mul(r, c), mul(u, s));
      const u2 = add(mul(u, c), mul(r, -s));
      r = r2; u = u2;
    }
    const d = sub(p, cam.pos);
    const z = dot(d, f);
    if (z <= 0.05) return null;
    const tanH = Math.tan(cam.fov * DEG / 2);
    return { x: dot(d, r) / (z * tanH * aspect), y: dot(d, u) / (z * tanH), depth: z };
  }
  function viewAngleDeg(pos, fwd, camPos) {
    const dx = camPos[0] - pos[0], dz = camPos[2] - pos[2];
    const l = Math.hypot(dx, dz);
    if (l < 1e-6) return 0;
    let a = Math.atan2(dx / l, dz / l) - Math.atan2(fwd[0], fwd[2]);
    while (a > Math.PI) a -= 2 * Math.PI;
    while (a < -Math.PI) a += 2 * Math.PI;
    return a / DEG;
  }
  function viewLabel(pos, fwd, camPos) {
    const deg = viewAngleDeg(pos, fwd, camPos);
    if (deg >= -28 && deg <= 28) return 'front';
    if (deg > 28 && deg <= 128) return 'front-left';
    if (deg < -28 && deg >= -128) return 'front-right';
    if (deg > 128 && deg <= 158) return 'back-left';
    if (deg < -128 && deg >= -158) return 'back-right';
    return 'back';
  }

  let PROP_TABLE = {};
  function setPropTable(t) { PROP_TABLE = t || {}; }

  // ---------------------------------------------------------------------------
  // compile
  // ---------------------------------------------------------------------------
  const ROOM_TEMPLATES = {
    living_room: {
      room: { size: [20, 9.5, 22], wall: '#dfd6c7', floor: '#7c5e44', ceiling: '#ece6da', arch: 'studio', floorPattern: 'planks', windows: 'left', lighting: 'daylight', sunbeam: false },
      props: [
        { id: 'tv', type: 'screen', at: [5.5, 0, -7.2], rot: 0 },
        { id: 'coffee_table', type: 'table', at: [-5.2, 0, -1.2] },
        { id: 'sofa', type: 'sofa', at: [-5.2, 0, 2.0], rot: 180 },
        { id: 'lamp', type: 'floor_lamp', at: [-8.0, 0, -6.5] },
        { id: 'shelf', type: 'shelf', at: [8.4, 0, 1.5], rot: -90 },
        { id: 'plant', type: 'plant', at: [7.5, 0, 6.0] }
      ]
    },
    bedroom: {
      room: { size: [18, 9.5, 18], wall: '#d6cfc4', floor: '#84654a', ceiling: '#ebe5db', arch: 'studio', floorPattern: 'planks', windows: 'right', lighting: 'golden_hour', sunbeam: false },
      props: [
        { id: 'bed', type: 'bed', at: [-5.2, 0, -2.0], rot: 90 },
        { id: 'nightstand', type: 'table', at: [-6.6, 0, -6.4] },
        { id: 'wardrobe', type: 'wardrobe', at: [7.0, 0, -4.5], rot: -90 },
        { id: 'desk', type: 'desk', at: [6.0, 0, 2.5], rot: -90 },
        { id: 'chair', type: 'chair', at: [4.0, 0, 2.5], rot: 90 },
        { id: 'lamp', type: 'floor_lamp', at: [6.8, 0, 5.8] }
      ]
    },
    hospital: {
      room: { size: [18, 9.5, 20], wall: '#dce6ee', floor: '#c5d0d8', ceiling: '#edf2f7', arch: 'industrial', floorPattern: 'checker', windows: 'right', lighting: 'daylight', sunbeam: false },
      props: [
        { id: 'bed', type: 'hospital_bed', at: [-5.2, 0, -2.0], rot: 90 },
        { id: 'monitor', type: 'screen', at: [-5.6, 0, -6.2], rot: 25 },
        { id: 'tray_table', type: 'table', at: [-6.4, 0, 3.5] },
        { id: 'chair', type: 'chair', at: [5.6, 0, -2.5], rot: -90 },
        { id: 'cabinet', type: 'cabinet', at: [7.2, 0, -6.5], rot: -90 },
        { id: 'plant', type: 'plant', at: [-6.8, 0, 7.2] }
      ]
    },
    gallery: {
      room: { size: [20, 10.5, 22], wall: '#e4dfd5', floor: '#cfc8bc', ceiling: '#f2efe9', arch: 'gallery', floorPattern: 'checker', skylight: true, lighting: 'dramatic_stage', sunbeam: false },
      props: [
        { id: 'painting', type: 'painting', at: [0, 0, -8.5] },
        { id: 'statue', type: 'statue', at: [-5.8, 0, -3.5] },
        { id: 'case', type: 'display_case', at: [5.8, 0, -3.5] },
        { id: 'bench', type: 'bench', at: [0, 0, 2.5] },
        { id: 'pillar_l', type: 'pillar', at: [-7.5, 0, 5.5] },
        { id: 'pillar_r', type: 'pillar', at: [7.5, 0, 5.5] }
      ]
    },
    office: {
      room: { size: [18, 9.5, 18], wall: '#d8dde3', floor: '#6d5746', ceiling: '#eceff2', arch: 'industrial', floorPattern: 'planks', windows: 'back', lighting: 'daylight', sunbeam: false },
      props: [
        { id: 'desk', type: 'desk', at: [0, 0, -3.6] },
        { id: 'laptop', type: 'laptop', on: 'desk' },
        { id: 'chair', type: 'chair', at: [0, 0, -5.6] },
        { id: 'shelf', type: 'shelf', at: [-7.4, 0, -2.5], rot: 90 },
        { id: 'cabinet', type: 'cabinet', at: [7.4, 0, -2.5], rot: -90 },
        { id: 'sofa', type: 'sofa', at: [5.2, 0, 3.8], rot: -90 },
        { id: 'plant', type: 'plant', at: [-6.5, 0, 5.0] }
      ]
    },
    street: {
      room: { size: [28, 12, 26], exterior: true, horizon: 'city', ground: '#5a6068', lighting: 'golden_hour', sunbeam: false },
      props: [
        { id: 'car', type: 'car', at: [-6.5, 0, -4.0], rot: 90 },
        { id: 'lamp_1', type: 'lamppost', at: [6.5, 0, -6.0] },
        { id: 'lamp_2', type: 'lamppost', at: [6.5, 0, 4.0] },
        { id: 'bench', type: 'bench', at: [5.2, 0, -1.0], rot: -90 },
        { id: 'booth', type: 'phone_booth', at: [-7.5, 0, 4.5] },
        { id: 'tree', type: 'tree', at: [9.5, 0, -8.5] }
      ]
    },
    beach: {
      room: { size: [44, 14, 48], exterior: true, horizon: 'coast', ground: '#e4cf9c', lighting: 'golden_hour', sunbeam: false },
      props: [
        { id: 'ocean', type: 'ocean_surface', at: [0, 0, -10.0] },
        { id: 'ripples', type: 'water_ripples', at: [0, 0, -16.0] },
        { id: 'umbrella', type: 'beach_umbrella', at: [-8.5, 0, 12.0] },
        { id: 'towel', type: 'towel', at: [-8.5, 0, 14.2] },
        { id: 'surfboard', type: 'surfboard', at: [8.8, 0, 11.5], rot: -20 },
        { id: 'boat', type: 'boat', at: [13.0, 0, -12.0], rot: 35 },
        { id: 'rock', type: 'rock', at: [-14.0, 0, -8.0] },
        { id: 'tree', type: 'tree', at: [13.5, 0, 16.0] }
      ]
    },
    hallway: {
      room: { size: [13, 9.5, 30], wall: '#4b688a', floor: '#445468', ceiling: '#334256', arch: 'industrial', floorPattern: 'checker', lighting: 'daylight', sunbeam: false },
      props: [
        { id: 'locker_1', type: 'locker', at: [-5.4, 0, -6.0] },
        { id: 'locker_2', type: 'locker', at: [-5.4, 0, 2.0] },
        { id: 'bench', type: 'bench', at: [4.6, 0, -2.0], rot: -90 },
        { id: 'clock', type: 'clock', at: [0, 0, 14.5], rot: 180 },
        { id: 'plant', type: 'plant', at: [4.8, 0, 7.0] }
      ]
    },
    vault: {
      room: { size: [18, 10, 20], wall: '#3b424c', floor: '#2b3038', ceiling: '#22262d', arch: 'vault', floorPattern: 'concrete', lighting: 'noir_night', sunbeam: false },
      props: [
        { id: 'safe', type: 'safe', at: [0, 0, -7.2] },
        { id: 'case', type: 'display_case', at: [-5.2, 0, -2.5] },
        { id: 'crate', type: 'crate', at: [5.5, 0, -3.0] },
        { id: 'shelf', type: 'shelf', at: [7.2, 0, 3.0], rot: -90 },
        { id: 'spotlight', type: 'spotlight', at: [-6.0, 0, 4.5] }
      ]
    },
    kitchen: {
      room: { size: [16, 9.5, 18], wall: '#e6dfd3', floor: '#b8aa96', ceiling: '#f2ede4', arch: 'studio', floorPattern: 'checker', windows: 'right', lighting: 'daylight', sunbeam: false },
      props: [
        { id: 'counter', type: 'counter', at: [-4.8, 0, -5.5] },
        { id: 'fridge', type: 'fridge', at: [5.2, 0, -5.8] },
        { id: 'stove', type: 'stove', at: [0, 0, -6.2] },
        { id: 'table', type: 'table', at: [0, 0, 1.5] },
        { id: 'chair', type: 'chair', at: [-2.2, 0, 1.5], rot: 90 },
        { id: 'plant', type: 'plant', at: [5.8, 0, 5.2] }
      ]
    },
    airplane_cabin: {
      room: { size: [16, 9.0, 26], wall: '#d6dde6', floor: '#3e5470', ceiling: '#e8edf2', arch: 'industrial', floorPattern: 'concrete', windows: 'both', windowSky: '#9bc4e8', lighting: 'daylight', sunbeam: false },
      props: [
        { id: 'seat_l1', type: 'chair', at: [-6.0, 0, 6.5], rot: 180 },
        { id: 'seat_r1', type: 'chair', at: [6.0, 0, 6.5], rot: 180 },
        { id: 'seat_l2', type: 'chair', at: [-6.0, 0, 0.5], rot: 180 },
        { id: 'seat_r2', type: 'chair', at: [6.0, 0, 0.5], rot: 180 },
        { id: 'seat_l3', type: 'chair', at: [-6.0, 0, -5.5], rot: 180 },
        { id: 'seat_r3', type: 'chair', at: [6.0, 0, -5.5], rot: 180 },
        { id: 'food_cart', type: 'cart', at: [-3.2, 0, -8.2] },
        { id: 'briefcase', type: 'briefcase', at: [4.2, 0, -8.5] }
      ]
    },
    snow_mountain: {
      room: { size: [34, 13, 28], exterior: true, horizon: 'hills', ground: '#e4ecf2', lighting: 'golden_hour', sunbeam: false },
      props: [
        { id: 'pine_1', type: 'tree', at: [-12.5, 0, -8.5] },
        { id: 'pine_2', type: 'tree', at: [12.5, 0, -8.0] },
        { id: 'pine_3', type: 'tree', at: [-12.5, 0, 8.5] },
        { id: 'pine_4', type: 'tree', at: [12.5, 0, 8.5] },
        { id: 'wreck_crate', type: 'crate', at: [-3.5, 0, -3.5], rot: 25 },
        { id: 'snow_rock', type: 'rock', at: [5.5, 0, -3.0] },
        { id: 'wreck_cart', type: 'cart', at: [-2.2, 0, -1.8], rot: -35 }
      ]
    },
    suburb_street: {
      room: { size: [46, 16, 40], exterior: true, horizon: 'city', floor: '#76985e', ground: '#6e8f56', lighting: 'golden_hour', sunbeam: false },
      props: [
        { id: 'cutaway_house', type: 'house_cutaway', at: [-7.5, 0, -8.0] },
        { id: 'target_house', type: 'house', at: [9.5, 0, -8.5] },
        { id: 'crane', type: 'wrecking_ball', at: [10.0, 0, -1.2], rot: 180 },
        { id: 'tree_1', type: 'tree', at: [-16.5, 0, -6.0] },
        { id: 'lamp_1', type: 'lamppost', at: [-15.5, 0, 4.0] }
      ]
    },
    cliff_railway: {
      room: { size: [48, 18, 42], exterior: true, horizon: 'hills', floor: '#9c7e5c', ground: '#8c6e4e', lighting: 'golden_hour', sunbeam: false },
      props: [
        { id: 'cliff', type: 'cliff', at: [0, 0, -8.5] },
        { id: 'tracks', type: 'train_tracks', on: 'cliff', offset: [0, -1.0], rot: 0 },
        { id: 'train', type: 'train', on: 'cliff', offset: [0, -2.0], rot: 0 },
        { id: 'bridge', type: 'bridge', at: [-14.0, 4.5, -8.5] },
        { id: 'tree_1', type: 'tree', at: [-14.5, 0, 5.0] },
        { id: 'rock_1', type: 'rock', at: [12.0, 0, 4.5] }
      ]
    },
    sky_exterior: {
      room: { size: [48, 20, 40], exterior: true, horizon: 'hills', ground: '#c8dce8', lighting: 'daylight', sunbeam: false },
      props: [
        { id: 'plane', type: 'airplane', at: [0, 4.5, -6.0], rot: 25 },
        { id: 'cloud_rock_1', type: 'rock', at: [-14.0, 0, -12.0] },
        { id: 'cloud_rock_2', type: 'rock', at: [14.0, 0, -10.0] },
        { id: 'tree_far', type: 'tree', at: [0, 0, -16.0] }
      ]
    },
    subway_station: {
      room: { size: [22, 10.0, 34], wall: '#c7ccd1', floor: '#5e636b', ceiling: '#3e444d', arch: 'industrial', floorPattern: 'checker', lighting: 'daylight', sunbeam: false },
      props: [
        { id: 'subway_tracks', type: 'train_tracks', at: [-6.8, 0, -2.0] },
        { id: 'subway_train', type: 'train', at: [-6.8, 0, -8.5], rot: 0 },
        { id: 'pillar_1', type: 'pillar', at: [7.6, 0, -8.0] },
        { id: 'pillar_2', type: 'pillar', at: [7.6, 0, 8.5] },
        { id: 'bench_1', type: 'bench', at: [6.8, 0, -3.0], rot: -90 },
        { id: 'vending_1', type: 'vending', at: [8.8, 0, 5.5], rot: -90 },
        { id: 'sign_1', type: 'sign', at: [6.5, 0, -10.5] },
        { id: 'clock_1', type: 'clock', at: [0, 0, -16.2] }
      ]
    },
    train_station: {
      room: { size: [26, 11.5, 34], wall: '#dfe3e8', floor: '#b8c0c8', ceiling: '#d4dae0', arch: 'industrial', floorPattern: 'checker', windows: 'right', lighting: 'daylight', sunbeam: false },
      props: [
        { id: 'tracks', type: 'train_tracks', at: [-4.4, 0, -2.0] },
        { id: 'train', type: 'train', at: [-4.4, 0, -1.5], rot: 0 },
        { id: 'bench_1', type: 'bench', at: [7.8, 0, -4.0], rot: -90 },
        { id: 'bench_2', type: 'bench', at: [7.8, 0, 4.0], rot: -90 },
        { id: 'clock', type: 'clock', at: [0, 0, -16.2] },
        { id: 'sign', type: 'sign', at: [3.2, 0, -9.5] },
        { id: 'pillar_1', type: 'pillar', at: [4.2, 0, -3.5] },
        { id: 'pillar_2', type: 'pillar', at: [4.2, 0, 5.5] },
        { id: 'vending', type: 'vending', at: [10.8, 0, -10.5], rot: -90 }
      ]
    },
    rooftop_night: {
      room: { size: [26, 14, 24], exterior: true, horizon: 'city', ground: '#4a4e57', lighting: 'noir_night', sunbeam: false },
      props: [
        { id: 'antenna_1', type: 'antenna', at: [-8.5, 0, -8.0] },
        { id: 'dish_1', type: 'satellite_dish', at: [8.5, 0, -7.5], rot: -35 },
        { id: 'crate_1', type: 'crate', at: [-7.5, 0, 4.5] },
        { id: 'barrel_1', type: 'barrel', at: [7.8, 0, 4.0] },
        { id: 'spot_1', type: 'spotlight', at: [-9.0, 0, 1.0], rot: 45 },
        { id: 'bench_1', type: 'bench', at: [0, 0, -8.5] }
      ]
    },
    diner_cafe: {
      room: { size: [20, 9.5, 20], wall: '#ebd8c3', floor: '#d6cfc4', ceiling: '#f4ece1', arch: 'studio', floorPattern: 'checker', windows: 'left', lighting: 'golden_hour', sunbeam: false },
      props: [
        { id: 'counter', type: 'counter', at: [6.2, 0, -3.0], rot: -90 },
        { id: 'table_1', type: 'table', at: [-4.5, 0, -4.0] },
        { id: 'chair_1', type: 'chair', at: [-4.5, 0, -1.8], rot: 180 },
        { id: 'table_2', type: 'table', at: [-4.5, 0, 3.5] },
        { id: 'vending', type: 'vending', at: [7.2, 0, 5.5], rot: -90 },
        { id: 'clock', type: 'clock', at: [0, 0, -9.4] },
        { id: 'plant', type: 'plant', at: [-7.5, 0, 6.5] }
      ]
    },
    museum_heist: {
      room: { size: [24, 11.5, 24], wall: '#3c4654', floor: '#c9c4ba', ceiling: '#2d3440', arch: 'gallery', floorPattern: 'checker', skylight: true, lighting: 'dramatic_stage', sunbeam: false },
      props: [
        { id: 'statue', type: 'statue', at: [0, 0, -7.5] },
        { id: 'case_l', type: 'display_case', at: [-6.5, 0, -2.5] },
        { id: 'case_r', type: 'display_case', at: [6.5, 0, -2.5] },
        { id: 'painting', type: 'painting', at: [0, 0, -11.2] },
        { id: 'pillar_l', type: 'pillar', at: [-8.5, 0, 5.5] },
        { id: 'pillar_r', type: 'pillar', at: [8.5, 0, 5.5] },
        { id: 'bench', type: 'bench', at: [0, 0, 4.0] }
      ]
    },
    harbor_dock: {
      room: { size: [34, 13, 28], exterior: true, horizon: 'coast', ground: '#8c7258', lighting: 'golden_hour', sunbeam: false },
      props: [
        { id: 'boat', type: 'boat', at: [-8.5, 0, -9.5], rot: 20 },
        { id: 'crate_1', type: 'crate', at: [6.8, 0, -5.5] },
        { id: 'barrel_1', type: 'barrel', at: [8.2, 0, -3.5] },
        { id: 'lamp_1', type: 'lamppost', at: [-6.5, 0, 4.5] },
        { id: 'lamp_2', type: 'lamppost', at: [6.5, 0, 5.5] },
        { id: 'buoy', type: 'buoy', at: [10.0, 0, -9.5] }
      ]
    },
    palace_court: {
      room: { size: [22, 11.5, 24], wall: '#465e9c', floor: '#7c6b98', ceiling: '#2e3e6e', trim: '#c8a248', arch: 'gallery', floorPattern: 'checker', windows: 'back', windowSky: '#a8cbe8', lighting: 'dramatic_stage', sunbeam: true },
      props: [
        { id: 'king_throne', type: 'throne', at: [-5.6, 0, -6.2], rot: 20 },
        { id: 'court_table', type: 'table', at: [-0.4, 0, -2.2] },
        { id: 'velvet_pillow', type: 'red_pillow', on: 'court_table', offset: [-0.65, 0.0] },
        { id: 'purple_bag', type: 'stone_bag', on: 'court_table', offset: [0.65, 0.0] },
        { id: 'black_stone_1', type: 'stone_black', on: 'court_table', offset: [0.15, 0.32] },
        { id: 'black_stone_2', type: 'stone_black', on: 'court_table', offset: [-0.15, 0.35] },
        { id: 'floor_white_stone', type: 'stone_white', at: [2.2, 0, 2.8] },
        { id: 'candle_l', type: 'candle_stand', at: [-8.6, 0, -6.8] },
        { id: 'candle_r', type: 'candle_stand', at: [8.6, 0, -6.8] },
        { id: 'pillar_l', type: 'pillar', at: [-9.4, 0, 4.0] },
        { id: 'pillar_r', type: 'pillar', at: [9.4, 0, 4.0] }
      ]
    },
    debono_study: {
      room: { size: [16, 9.5, 16], wall: '#383d5c', floor: '#58483c', ceiling: '#2a2d44', arch: 'studio', floorPattern: 'planks', lighting: 'golden_hour', sunbeam: false },
      props: [
        { id: 'study_desk', type: 'desk', at: [0, 0, -2.6] },
        { id: 'debono_book', type: 'open_book', on: 'study_desk', offset: [0.0, 0.0] },
        { id: 'pebble_1', type: 'stone_black', on: 'study_desk', offset: [0.62, 0.35] },
        { id: 'pebble_2', type: 'stone_black', on: 'study_desk', offset: [0.92, 0.22] },
        { id: 'study_candle', type: 'candle_stand', at: [3.2, 0, -3.5] },
        { id: 'study_shelf', type: 'shelf', at: [-6.4, 0, -2.5], rot: 90 },
        { id: 'study_chair', type: 'chair', at: [0, 0, -5.0] }
      ]
    },
    alaska_road: {
      room: { size: [46, 15, 40], exterior: true, horizon: 'hills', ground: '#dce6ee', lighting: 'noir_night', sunbeam: false },
      props: [
        { id: 'workshop', type: 'house', at: [-10.5, 0, -10.0], color: '#8a6242' },
        { id: 'family_house', type: 'house', at: [10.5, 0, -11.0], color: '#dfd6c7' },
        { id: 'patrol_car', type: 'car', at: [8.5, 0, 9.0], rot: -155, color: '#2b3e5c' },
        { id: 'buddy_dog', type: 'dog', at: [-2.0, 0, 2.0], rot: 0 },
        { id: 'pine_l', type: 'tree', at: [-16.0, 0, 2.0] },
        { id: 'pine_r', type: 'tree', at: [16.0, 0, 3.0] },
        { id: 'lamp_road', type: 'lamppost', at: [4.5, 0, -1.0] }
      ]
    },
    dock_marina: {
      room: { size: [46, 15, 40], exterior: true, horizon: 'coast', ground: '#6d5b49', lighting: 'noir_night', sunbeam: false },
      props: [
        { id: 'yacht', type: 'boat', at: [0, 0, -8.5], scale: 1.5, color: '#eae6dc' },
        { id: 'patrol_car', type: 'car', at: [-9.0, 0, 7.5], rot: 45, color: '#2b3e5c' },
        { id: 'dock_lamp_1', type: 'lamppost', at: [-6.5, 0, -3.5] },
        { id: 'dock_lamp_2', type: 'lamppost', at: [6.5, 0, -3.5] },
        { id: 'dock_crate', type: 'crate', at: [7.5, 0, 4.0] }
      ]
    },
    open_ocean: {
      room: { size: [52, 16, 44], exterior: true, water: true, horizon: 'coast', ground: '#2a6d9c', lighting: 'noir_night', sunbeam: false },
      props: [
        { id: 'boat', type: 'boat', at: [0, 0, -4.0], rot: 90 },
        { id: 'buoy', type: 'buoy', at: [14.5, 0, -10.0] },
        { id: 'rock_1', type: 'rock', at: [-14.0, 0, -12.0] },
        { id: 'rock_2', type: 'rock', at: [14.5, 0, -13.0] }
      ]
    },
    submarine_interior: {
      room: { size: [40, 14, 34], exterior: true, water: true, horizon: 'coast', ground: '#1a425e', lighting: 'noir_night', sunbeam: false },
      props: [
        { id: 'sub', type: 'submarine_cutaway', at: [0, 0, -6.0] },
        { id: 'rock_1', type: 'rock', at: [-12.0, 0, -10.0] },
        { id: 'rock_2', type: 'rock', at: [12.0, 0, -10.0] },
        { id: 'buoy', type: 'buoy', at: [9.0, 0, 4.0] }
      ]
    },
    car_interior: {
      room: { size: [38, 14, 34], exterior: true, horizon: 'city', ground: '#5c626a', lighting: 'golden_hour', sunbeam: false },
      props: [
        { id: 'car', type: 'car_cutaway', at: [0, 0, -4.0] },
        { id: 'lamp_1', type: 'lamppost', at: [-8.0, 0, -6.0] },
        { id: 'lamp_2', type: 'lamppost', at: [8.0, 0, -6.0] },
        { id: 'tree_1', type: 'tree', at: [-11.0, 0, 4.0] }
      ]
    },
    helicopter_cockpit: {
      room: { size: [44, 18, 38], exterior: true, horizon: 'hills', ground: '#9ab8cc', lighting: 'daylight', sunbeam: false },
      props: [
        { id: 'heli', type: 'helicopter_cutaway', at: [0, 2.5, -6.0] },
        { id: 'rock_1', type: 'rock', at: [-13.0, 0, -12.0] },
        { id: 'rock_2', type: 'rock', at: [13.0, 0, -12.0] },
        { id: 'tree_1', type: 'tree', at: [0, 0, -15.0] }
      ]
    },
    ocean_storm: {
      room: { size: [46, 16, 40], exterior: true, water: true, horizon: 'coast', floor: '#264666', ground: '#2a6d9c', lighting: 'noir_night', sunbeam: false },
      props: [
        { id: 'tugboat', type: 'boat', at: [0, 0, -6.5], rot: 25, scale: 1.8 },
        { id: 'buoy_1', type: 'buoy', at: [-10.5, 0, -2.5] },
        { id: 'buoy_2', type: 'buoy', at: [10.5, 0, -9.0] },
        { id: 'sea_rock', type: 'rock', at: [14.0, 0, -13.0] }
      ]
    },
    sunken_cabin: {
      room: { size: [16, 9.0, 18], wall: '#2c3d4d', floor: '#1e2c3a', ceiling: '#182430', arch: 'vault', floorPattern: 'concrete', lighting: 'noir_night', sunbeam: false },
      fx: 'underwater',
      props: [
        { id: 'air_bed', type: 'bed', at: [-4.6, 0, -3.5], rot: 90 },
        { id: 'crate_1', type: 'crate', at: [5.4, 0, -5.2] },
        { id: 'barrel_1', type: 'barrel', at: [5.8, 0, 2.5] },
        { id: 'cabinet', type: 'cabinet', at: [-6.4, 0, 3.8], rot: 90 },
        { id: 'flashlight_lamp', type: 'spotlight', at: [4.8, 0, 5.2] }
      ]
    }
  };

  function expandSemanticSpec(rawSpec) {
    const spec = Object.assign({}, rawSpec);
    const isV3 = Number(spec.version) >= 3;
    if (isV3 && (!spec.idea || typeof spec.idea === 'string')) {
      const text = typeof spec.idea === 'string' ? spec.idea : (spec.title || 'Procedural Short');
      spec.idea = { premise: text, world: spec.world || text, signature: spec.signature || (spec.title || text) };
    }
    if (spec.sets && typeof spec.sets === 'object') {
      const nextSets = {};
      Object.keys(spec.sets).forEach(id => {
        const s = Object.assign({}, spec.sets[id]);
        const tpl = s.template && ROOM_TEMPLATES[s.template];
        if (tpl) {
          const PALETTES = {
            warm:    { wall: '#e8d7c1', floor: '#8a6648', lighting: 'golden_hour' },
            cool:    { wall: '#cfdce8', floor: '#58687a', lighting: 'daylight' },
            noir:    { wall: '#3b424d', floor: '#2b3038', lighting: 'noir_night' },
            vintage: { wall: '#ded2ba', floor: '#7c6248', lighting: 'dramatic_stage' }
          };
          const pal = (s.palette && PALETTES[s.palette]) || {};
          s.room = Object.assign({}, tpl.room, pal, s.room || {});
          const baseProps = tpl.props.map(p => {
            const cp = Object.assign({}, p);
            if (s.mirror && Array.isArray(cp.at)) {
              cp.at = [-cp.at[0], cp.at[1], cp.at[2]];
              if (cp.rot) cp.rot = -cp.rot;
            }
            return cp;
          });
          const extraProps = Array.isArray(s.props) ? s.props : [];
          const byId = {};
          baseProps.forEach((p, idx) => { if (p.id) byId[p.id] = idx; });
          extraProps.forEach(ep => {
            if (ep.id && byId[ep.id] !== undefined) baseProps[byId[ep.id]] = Object.assign({}, baseProps[byId[ep.id]], ep);
            else baseProps.push(Object.assign({}, ep));
          });
          s.props = baseProps;
        }
        nextSets[id] = s;
      });
      spec.sets = nextSets;
    }
    if (isV3 && Array.isArray(spec.beats)) {
      const staticIds = new Set();
      Object.values(spec.sets || {}).forEach(s => (s.props || []).forEach(pr => { if (pr.id) staticIds.add(pr.id); }));
      const dynIds = new Set((spec.props || []).map(pr => pr.id));
      const firstCast = Object.keys(spec.cast || {})[0];
      spec.beats.forEach(b => {
        if (!b.screens) return;
        Object.keys(b.screens).forEach(pid => {
          if (!staticIds.has(pid) && !dynIds.has(pid) && /phone/i.test(pid)) {
            const holder = (b.actors && b.actors[0] && b.actors[0].id) || firstCast;
            if (holder) {
              spec.props = (spec.props || []).concat([{ id: pid, type: 'phone', heldBy: holder, hand: 'R' }]);
              dynIds.add(pid);
            }
          }
        });
      });
    }
    return spec;
  }

  function compile(rawSpec, options) {
    options = options || {};
    const spec = expandSemanticSpec(rawSpec);
    const M = { spec, fixes: [], warnings: [], jumps: [] };
    M.fps = Number(spec.fps) || 24;
    M.aspect = parseAspect(spec.aspect);
    M.hookSeconds = Number(spec.hookSeconds) || RULES.hookSeconds;
    M.propTable = options.propTable || PROP_TABLE;
    M.beats = normalizeBeats(spec);
    M.duration = Number(spec.duration) || M.beats[M.beats.length - 1].end;
    M.totalFrames = Math.max(1, Math.round(M.duration * M.fps));
    buildSets(M);
    buildPortals(M);
    attachHelpers(M);
    buildStaticProps(M);
    buildCast(M);
    buildActors(M);
    buildWords(M);
    buildDynProps(M);
    buildShots(M);
    buildExtras(M);
    buildDoors(M);
    finishModel(M);
    return M;
  }

  const SHOT_PRESETS = {
    establishing: { move: 'orbit', size: 'wide', sizeTo: 'full', azimuth: -34, azimuthTo: -16, elevation: 8, elevationTo: 5, fov: 56, fovTo: 50, headroom: 0.26 },
    wide:         { move: 'orbit', size: 'wide', sizeTo: 'full', azimuth: -18, azimuthTo: 16, elevation: 6, elevationTo: 4, fov: 54, fovTo: 48, headroom: 0.24 },
    medium:       { move: 'track', size: 'full', sizeTo: 'medium', azimuth: -12, azimuthTo: 12, elevation: 4, elevationTo: 3, fov: 46, fovTo: 42, headroom: 0.22 },
    closeup:      { move: 'push',  size: 'medium', sizeTo: 'medium', azimuth: -10, azimuthTo: 8, elevation: 2, elevationTo: 0, fov: 42, fovTo: 36, headroom: 0.22 },
    two_shot:     { move: 'orbit', size: 'full', sizeTo: 'full', azimuth: -14, azimuthTo: 14, elevation: 4, elevationTo: 3, fov: 50, fovTo: 46, headroom: 0.26 },
    prop_closeup: { move: 'push',  size: 'full', sizeTo: 'medium', azimuth: 8, azimuthTo: 0, elevation: 2, elevationTo: 0, fov: 44, fovTo: 34, headroom: 0.22 },
    over_shoulder:{ move: 'orbit', size: 'full', sizeTo: 'medium', azimuth: 120, azimuthTo: 95, elevation: 5, elevationTo: 3, fov: 46, fovTo: 42, headroom: 0.24 },
    hero:         { move: 'low_hero', size: 'full', sizeTo: 'medium', azimuth: 22, azimuthTo: 12, elevation: 2, elevationTo: -8, fov: 44, fovTo: 38, headroom: 0.20 },
    phone_ots:    { move: 'push', size: 'full', sizeTo: 'medium', azimuth: 34, azimuthTo: 20, elevation: 22, elevationTo: 14, fov: 38, fovTo: 28, headroom: 0.18, allowBackView: true },
    bedside_sleep:{ move: 'orbit', size: 'medium', sizeTo: 'medium', azimuth: -18, azimuthTo: 12, elevation: 26, elevationTo: 20, fov: 44, fovTo: 38, headroom: 0.24 },
    floor_collapse:{ move: 'push', size: 'medium', sizeTo: 'medium', azimuth: -16, azimuthTo: 12, elevation: 22, elevationTo: 16, fov: 46, fovTo: 40, headroom: 0.28 },
    reaction_closeup:{ move: 'push', size: 'medium', sizeTo: 'close', azimuth: -8, azimuthTo: 6, elevation: 2, elevationTo: 0, fov: 40, fovTo: 30, headroom: 0.16 },
    macro_wide:      { move: 'orbit', size: 'wide', sizeTo: 'wide', azimuth: -24, azimuthTo: 20, elevation: 16, elevationTo: 10, fov: 56, fovTo: 50, headroom: 0.18 },
    macro_spectacle: { move: 'crane', size: 'wide', sizeTo: 'full', azimuth: -30, azimuthTo: 18, elevation: 22, elevationTo: 12, fov: 58, fovTo: 48, headroom: 0.16 },
    ots_dialogue:    { move: 'orbit', size: 'full', sizeTo: 'medium', azimuth: 132, azimuthTo: 112, elevation: 6, elevationTo: 4, fov: 46, fovTo: 40, headroom: 0.22, allowBackView: true },
    dolly_focus:     { move: 'orbit', size: 'full', sizeTo: 'medium', azimuth: -46, azimuthTo: 28, elevation: 7, elevationTo: 3, fov: 48, fovTo: 40, headroom: 0.22 },
    spot_distant:    { move: 'orbit', size: 'wide', sizeTo: 'medium', azimuth: -16, azimuthTo: 8, elevation: 14, elevationTo: 6, fov: 52, fovTo: 32, blend: 1.45, headroom: 0.22 }
  };

  function expandShotPreset(s) {
    if (typeof s === 'string' && SHOT_PRESETS[s]) return Object.assign({ shot: s }, SHOT_PRESETS[s]);
    if (!s || typeof s !== 'object' || !s.shot || !SHOT_PRESETS[s.shot]) return s;
    return Object.assign({}, SHOT_PRESETS[s.shot], s);
  }

  function normalizeBeats(spec) {
    const src = (spec.beats || []).map(b => Object.assign({}, b));
    const hasExplicitStart = src.some(b => b.start !== undefined);
    if (hasExplicitStart) src.sort((a, b) => (Number(a.start) || 0) - (Number(b.start) || 0));
    let cursor = 0;
    return src.map((b, i) => {
      const start = b.start !== undefined ? Number(b.start) : cursor;
      let end;
      if (b.end !== undefined) {
        end = Number(b.end);
      } else if (b.dur !== undefined || b.duration !== undefined) {
        end = start + Math.max(0.5, Number(b.dur !== undefined ? b.dur : b.duration));
      } else if (src[i + 1] && src[i + 1].start !== undefined) {
        end = Number(src[i + 1].start);
      } else {
        const ws = Array.isArray(b.words) && b.words.length ? b.words : String(b.narration || b.text || '').split(/\s+/).filter(Boolean);
        const prevSet = i > 0 ? (src[i - 1].set || src[i - 1].scene) : null;
        const setChanged = prevSet && (b.set || b.scene) && prevSet !== (b.set || b.scene);
        const minDur = setChanged ? 5.0 : 1.8;
        const est = clamp(Math.max(minDur, ws.length / 2.4 + 0.45), minDur, 5.5);
        end = start + Number(est.toFixed(2));
      }
      if (!(end > start)) end = start + 0.5;
      cursor = end;
      return Object.assign(b, { start, end, index: i, set: b.set || b.scene });
    });
  }

  function buildSets(M) {
    const spec = M.spec;
    const src = spec.sets || spec.scenes || {};
    const ids = [];
    const firstBeat = {};
    M.beats.forEach(b => { if (b.set && firstBeat[b.set] === undefined) firstBeat[b.set] = b.index; });
    M.beats.forEach(b => { if (b.set && ids.indexOf(b.set) < 0) ids.push(b.set); });
    Object.keys(src).forEach(id => { if (ids.indexOf(id) < 0) ids.push(id); });
    ids.sort((a, b) => (firstBeat[a] === undefined ? 1e6 : firstBeat[a]) - (firstBeat[b] === undefined ? 1e6 : firstBeat[b]));

    const sets = [];
    let cursorZ = 0, chainOpen = true, prev = null, islandX = 0;
    ids.forEach(id => {
      const s = src[id] || {};
      let kind = 'room', info, preset = null, builtin = null, room = null;
      if (s.room) {
        room = s.room;
        const size = room.size || [16, 9.5, 20];
        info = { size, entry: [0, 0, size[2] / 2], exit: [0, 0, -size[2] / 2], bounds: { x: [-size[0] / 2 + 0.7, size[0] / 2 - 0.7], z: [-size[2] / 2 + 0.7, size[2] / 2 - 0.7] }, floorY: room.floorY || 0, exitOpen: true };
      } else if (s.preset && PRESET_INFO[s.preset]) {
        kind = 'preset'; preset = s.preset; info = JSON.parse(JSON.stringify(PRESET_INFO[s.preset]));
      } else if (BUILTIN_INFO[s.preset] || BUILTIN_INFO[id]) {
        kind = 'builtin'; builtin = s.preset || id; info = JSON.parse(JSON.stringify(BUILTIN_INFO[builtin] || BUILTIN_INFO.bedroom));
      } else {
        room = {};
        const size = [16, 9.5, 20];
        info = { size, entry: [0, 0, size[2] / 2], exit: [0, 0, -size[2] / 2], bounds: { x: [-7.3, 7.3], z: [-9.3, 9.3] }, floorY: 0, exitOpen: true };
        M.warnings.push({ code: 'UNKNOWN_SET', message: `Set "${id}" has no room/preset; using a default room.`, beat: firstBeat[id] });
      }
      const set = {
        id, kind, room, preset, builtin, info, size: info.size, bounds: info.bounds, floorY: info.floorY || 0,
        props: (s.props || []).map(p => Object.assign({}, p)), extras: s.extras, label: s.label || id, fx: s.fx,
        door: s.door, portalIn: null, portalOut: null
      };
      if (kind === 'builtin') {
        islandX += 400;
        set.origin = [islandX, 0, 0];
        set.entryZ = set.origin[2] + info.size[2] / 2;
        set.exitZ = set.origin[2] - info.size[2] / 2;
        chainOpen = false; prev = null;
      } else {
        const entryZ = cursorZ;
        set.origin = [0, 0, entryZ - info.entry[2]];
        set.entryZ = entryZ;
        set.exitZ = set.origin[2] + info.exit[2];
        if (prev && chainOpen && prev.kind !== 'builtin') set.portalIn = { x: 0, z: entryZ, from: prev.id, to: id };
        cursorZ = set.exitZ;
        chainOpen = info.exitOpen !== false;
        if (!chainOpen) M.warnings.push({ code: 'NO_EXIT', message: `Preset "${id}" has no exit; the next set change will be a cut.`, beat: firstBeat[id] });
        prev = set;
      }
      set.zMin = Math.min(set.entryZ, set.exitZ);
      set.zMax = Math.max(set.entryZ, set.exitZ);
      sets.push(set);
    });
    M.sets = sets;
    M.setsById = {};
    sets.forEach(s => { M.setsById[s.id] = s; });
    M.beats.forEach(b => { if (!M.setsById[b.set]) { M.warnings.push({ code: 'UNKNOWN_SET', beat: b.index, message: `Beat ${b.index} names unknown set "${b.set}".` }); b.set = sets[0].id; } });
  }

  function buildPortals(M) {
    M.portals = [];
    M.sets.forEach(s => {
      if (!s.portalIn) return;
      const a = M.setsById[s.portalIn.from], b = s;
      const leaf = (a.kind === 'room' && b.kind === 'room') ? (b.door !== false) : (b.door === true);
      const width = (b.door && b.door.width) || (a.kind === 'room' && b.kind === 'room' ? 3.4 : 4.6);
      const p = { id: `${a.id}>${b.id}`, x: s.portalIn.x, z: s.portalIn.z, from: a.id, to: b.id, width, leaf, wallWidth: Math.max(a.size[0], b.size[0]) };
      M.portals.push(p);
      a.portalOut = p; b.portalIn = p;
    });
  }

  function clampPointToRoom(pt, set) {
    if (!set || !set.bounds) return pt;
    const pad = 0.85;
    return [
      clamp(pt[0], set.origin[0] + set.bounds.x[0] + pad, set.origin[0] + set.bounds.x[1] - pad),
      pt[1],
      clamp(pt[2], set.zMin + pad, set.zMax - pad)
    ];
  }

  function nudgeClearOfProps(M, pos, setHint) {
    const set = M.setsById[setHint] || M.setAt(pos) || M.sets[0];
    let pt = clampPointToRoom(pos.slice(), set);
    const r = RULES.actorRadius + 0.16;
    if (!M.staticProps || !propBlocks(M, pt, r)) return pt;
    for (let rad = 0.65; rad <= 3.6; rad += 0.55) {
      for (let k = 0; k < 12; k++) {
        const ang = (k / 12) * Math.PI * 2;
        const cand = clampPointToRoom([pt[0] + Math.cos(ang) * rad, pt[1], pt[2] + Math.sin(ang) * rad], set);
        if (!propBlocks(M, cand, r)) return cand;
      }
    }
    return pt;
  }

  function resolveZoneInSet(M, zone, set) {
    const z = String(zone || '').trim().toLowerCase();
    const midX = set.origin[0], midZ = (set.zMin + set.zMax) / 2, w = set.size ? set.size[0] : 16;
    if (z === 'center') return [midX, set.floorY, midZ];
    if (z === 'left') return [midX - w * 0.25, set.floorY, midZ];
    if (z === 'right') return [midX + w * 0.25, set.floorY, midZ];
    if (z === 'back') return [midX, set.floorY, set.zMin + 2.6];
    if (z === 'front') return [midX, set.floorY, set.zMax - 2.6];
    if (z === 'fg_left') return [midX - w * 0.24, set.floorY, set.zMax - 3.0];
    if (z === 'fg_right') return [midX + w * 0.24, set.floorY, set.zMax - 3.0];
    if (z === 'mid_center') return [midX, set.floorY, midZ];
    if (z === 'bg_left') return [midX - w * 0.24, set.floorY, set.zMin + 3.2];
    if (z === 'bg_right') return [midX + w * 0.24, set.floorY, set.zMin + 3.2];
    if (z === 'doorway' || z === 'entry') return [midX, set.floorY, set.entryZ - 2.2];
    if (z === 'exit') return [midX, set.floorY, set.exitZ + 2.2];
    if (z === 'shore') return [midX, set.floorY, set.zMax - 15.0];
    if (z === 'far_water' || z === 'in_water') return [midX, set.floorY, set.zMin + 8.0];
    const onMatch = /^on_(.+)$/.exec(z);
    if (onMatch && M.staticProps) {
      const key = onMatch[1];
      const sp = M.staticProps.find(p => p.set === set.id && (p.id.toLowerCase() === key || p.type.toLowerCase() === key));
      if (sp) {
        const rad = (sp.rot || 0) * DEG;
        let fx = Math.sin(rad), fz = Math.cos(rad);
        if (Math.hypot(fx, fz) < 0.1) { fx = 0; fz = 1; }
        // Place seated/waking actor right on the front edge of the bed/sofa mattress
        return [sp.pos[0] + fx * (sp.hx + 0.18), set.floorY, sp.pos[2] + fz * (sp.hz + 0.18)];
      }
    }
    const byMatch = /^by_(.+)$/.exec(z);
    if (byMatch && M.staticProps) {
      const key = byMatch[1];
      const sp = M.staticProps.find(p => p.set === set.id && (p.id.toLowerCase() === key || p.type.toLowerCase() === key));
      if (sp) {
        const rad = (sp.rot || 0) * DEG;
        let fx = Math.sin(rad), fz = Math.cos(rad);
        if (Math.hypot(fx, fz) < 0.1) { fx = 0; fz = 1; }
        const step = Math.max(sp.hz || 0.8, sp.hx || 0.8) + 1.35;
        return nudgeClearOfProps(M, [sp.pos[0] + fx * step, set.floorY, sp.pos[2] + fz * step], set.id);
      }
    }
    return null;
  }

  function resolvePoint(M, p, setHint, opts) {
    const set = M.setsById[setHint] || M.sets[0];
    let pt = null, targetSetId = set ? set.id : null;
    if (Array.isArray(p)) {
      if (p.length === 2) pt = [p[0], set ? set.floorY : 0, p[1]];
      else pt = [Number(p[0]) || 0, p[1] !== undefined ? Number(p[1]) : (set ? set.floorY : 0), Number(p[2]) || 0];
    } else if (p && typeof p === 'object') {
      const s = M.setsById[p.set || setHint] || set;
      targetSetId = s ? s.id : targetSetId;
      if (typeof p.at === 'string') {
        const zPt = resolveZoneInSet(M, p.at, s);
        if (zPt) pt = zPt;
      }
      if (!pt) pt = [s.origin[0] + (Number(p.x) || 0), p.y !== undefined ? Number(p.y) : s.floorY, s.origin[2] + (Number(p.z) || 0)];
    } else if (typeof p === 'string') {
      const zDirect = set ? resolveZoneInSet(M, p, set) : null;
      if (zDirect) pt = zDirect;
      if (!pt) {
        const mz = /^([A-Za-z0-9_-]+)\s*:\s*([A-Za-z0-9_-]+)$/.exec(p);
        if (mz && M.setsById[mz[1]]) {
          targetSetId = mz[1];
          const zPt = resolveZoneInSet(M, mz[2], M.setsById[mz[1]]);
          if (zPt) pt = zPt;
        }
      }
      if (!pt) {
        const m = /^([A-Za-z0-9_-]+)\s*:\s*\[?\s*(-?[\d.]+)\s*[,\s]\s*(-?[\d.]+)\s*\]?$/.exec(p);
        if (m && M.setsById[m[1]]) return resolvePoint(M, { set: m[1], x: Number(m[2]), z: Number(m[3]) }, setHint, opts);
      }
    }
    if (!pt) pt = [set ? set.origin[0] : 0, set ? set.floorY : 0, set ? (set.zMin + set.zMax) / 2 : 0];
    const isOnZone = (typeof p === 'string' && /(^|:)on_/i.test(p)) || (p && typeof p === 'object' && typeof p.at === 'string' && /^on_/i.test(p.at));
    if (opts && opts.clearProps && !isOnZone) pt = nudgeClearOfProps(M, pt, targetSetId);
    return pt;
  }

  function resolveFace(M, faceRef, fromPos, actorPositions) {
    if (!faceRef) return null;
    const f = String(faceRef).trim();
    const fl = f.toLowerCase();
    if (fl === 'camera' || fl === 'front') return [0, 0, 1];
    if (fl === 'back') return [0, 0, -1];
    if (fl === 'left') return [-1, 0, 0];
    if (fl === 'right') return [1, 0, 0];
    if (fl === 'front_left') return norm([-0.5, 0, 0.866]);
    if (fl === 'front_right') return norm([0.5, 0, 0.866]);
    if (fl.indexOf('prop:') === 0 && M.propById) {
      const pr = M.propById(f.slice(5));
      if (pr) {
        const dx = pr.pos[0] - fromPos[0], dz = pr.pos[2] - fromPos[2];
        if (Math.hypot(dx, dz) > 0.05) return norm([dx, 0, dz]);
      }
    }
    if (actorPositions && actorPositions[f]) {
      const tp = actorPositions[f];
      const dx = tp[0] - fromPos[0], dz = tp[2] - fromPos[2];
      if (Math.hypot(dx, dz) > 0.05) return norm([dx, 0, dz]);
    }
    return null;
  }

  // props are authored in set-local coordinates
  function localPoint(set, at) {
    if (at && typeof at === 'object' && !Array.isArray(at)) return [set.origin[0] + (Number(at.x) || 0), at.y !== undefined ? Number(at.y) : set.floorY, set.origin[2] + (Number(at.z) || 0)];
    if (Array.isArray(at) && at.length === 2) return [set.origin[0] + (Number(at[0]) || 0), set.floorY, set.origin[2] + (Number(at[1]) || 0)];
    return [set.origin[0] + (Number(at[0]) || 0), at[1] !== undefined ? Number(at[1]) : set.floorY, set.origin[2] + (Number(at[2]) || 0)];
  }

  function buildCast(M) {
    M.cast = {};
    M.castStartPos = {};
    const cs = M.spec.cast || {};
    const defaultSetId = (M.beats[0] && M.beats[0].set) || (M.sets[0] && M.sets[0].id);
    Object.keys(cs).forEach(id => {
      M.cast[id] = Object.assign({ id }, cs[id]);
      if (cs[id].start !== undefined) {
        M.castStartPos[id] = resolvePoint(M, cs[id].start, defaultSetId, { clearProps: Number(M.spec.version) >= 3 || typeof cs[id].start === 'string' || Boolean(cs[id].start && cs[id].start.at) });
      }
    });
  }

  function buildPath(M, P0, P1, via) {
    let midVia = (via || []).slice();
    if (!midVia.length && M.staticProps) {
      const houses = M.staticProps.filter(p => p.type === 'house_cutaway' || p.type === 'house');
      for (let hi = 0; hi < houses.length; hi++) {
        const h = houses[hi];
        const inH = pt => Math.abs(pt[0] - h.pos[0]) < h.hx - 0.1 && Math.abs(pt[2] - h.pos[2]) < h.hz - 0.1;
        const p0In = inH(P0), p1In = inH(P1);
        if (p0In !== p1In) {
          const doorIn = [h.pos[0], P0[1], h.pos[2] + h.hz - 0.8];
          const doorOut = [h.pos[0], P0[1], h.pos[2] + h.hz + 2.0];
          midVia = p0In ? [doorIn, doorOut] : [doorOut, doorIn];
          break;
        }
      }
    }
    const pts = [P0].concat(midVia, [P1]);
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = out[out.length - 1], b = pts[i + 1];
      const crossings = M.portals.filter(p => (a[2] - p.z) * (b[2] - p.z) < 0)
        .sort((p, q) => Math.abs(a[2] - p.z) - Math.abs(b[2] - q.z));
      crossings.forEach(p => {
        const tt = (p.z - a[2]) / (b[2] - a[2]);
        const x = lerp(a[0], b[0], tt), y = lerp(a[1], b[1], tt);
        if (Math.abs(x - p.x) > p.width / 2 - 0.6) {
          const s = Math.sign(a[2] - p.z) || 1;
          out.push([p.x, y, p.z + s * 1.3]);
          out.push([p.x, y, p.z - s * 1.3]);
        }
      });
      out.push(b);
    }
    if (!M.staticProps || !M.staticProps.length) return out;
    // Detour around any solid prop hit along segments when v3/semantic paths are used
    if (Number(M.spec && M.spec.version) >= 3) {
      let cur = out;
      for (let pass = 0; pass < 3; pass++) {
        const clear = [cur[0]];
        let changed = false;
        for (let i = 0; i < cur.length - 1; i++) {
          const a = clear[clear.length - 1], b = cur[i + 1];
          const L = dist(a, b);
          if (L < 0.25) { clear.push(b); continue; }
          const steps = Math.max(2, Math.ceil(L / 0.4));
          let hit = null, hitAt = null;
          for (let k = 1; k < steps; k++) {
            const q = vlerp(a, b, k / steps);
            const blk = propBlocks(M, q, RULES.actorRadius + 0.1);
            if (blk && propBlocks(M, a, RULES.actorRadius + 0.1) !== blk && propBlocks(M, b, RULES.actorRadius + 0.1) !== blk) { hit = blk; hitAt = q; break; }
          }
          if (hit) {
            const set = M.setAt(hit.pos) || M.sets[0];
            const midX = set ? set.origin[0] : 0;
            const sideSign = Math.abs(hit.pos[0] - midX) > 1.0 ? Math.sign(midX - hit.pos[0]) : (hitAt[0] >= hit.pos[0] ? 1 : -1);
            const safeX = hit.pos[0] + sideSign * (hit.hx + 1.45);
            const dirZ = b[2] >= a[2] ? 1 : -1;
            const wp1 = nudgeClearOfProps(M, [safeX, a[1], hit.pos[2] - dirZ * (hit.hz + 1.15)], set ? set.id : undefined);
            const wp2 = nudgeClearOfProps(M, [safeX, a[1], hit.pos[2] + dirZ * (hit.hz + 1.15)], set ? set.id : undefined);
            const ab = sub(b, a);
            const ok1 = dist(a, wp1) > 0.25 && dist(wp1, b) > 0.25 && dot(sub(wp1, a), ab) > 0.1 && dot(sub(b, wp1), ab) > 0.1;
            const ok2 = dist(wp1, wp2) > 0.25 && dist(wp2, b) > 0.25 && dot(sub(wp2, a), ab) > 0.1 && dot(sub(b, wp2), ab) > 0.1;
            if (ok1) { clear.push(wp1); changed = true; }
            if (ok2) { clear.push(wp2); changed = true; }
          }
          clear.push(b);
        }
        cur = clear;
        if (!changed) break;
      }
      return cur;
    }
    return out;
  }
  function cumLengths(path) {
    const cum = [0];
    for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + dist(path[i - 1], path[i]));
    return cum;
  }
  function pointAlong(seg, d) {
    const n = seg.path.length;
    if (n === 1) return seg.path[0].slice();
    let i = 0;
    while (i < n - 2 && d > seg.cum[i + 1]) i++;
    const l = seg.cum[i + 1] - seg.cum[i];
    const t = l > 1e-9 ? clamp01((d - seg.cum[i]) / l) : 0;
    return vlerp(seg.path[i], seg.path[i + 1], t);
  }

  function buildActors(M) {
    const actors = {}, order = [];
    const get = (id, archetype) => {
      if (!actors[id]) {
        const c = M.cast[id] || {};
        const arch = archetype || c.archetype || 'ref_guy';
        const initPos = (M.castStartPos && M.castStartPos[id]) || [0, 0, 0];
        const initFwd = c.forward ? norm([c.forward[0], 0, c.forward[2]]) : (resolveFace(M, c.face, initPos, M.castStartPos) || [0, 0, 1]);
        actors[id] = { id, archetype: arch, segments: [], isExtra: false, start: null, visibility: c.visibility || null, visibleFrom: c.visibleFrom, visibleUntil: c.visibleUntil, startFwd: initFwd, height: ACTOR_HEIGHT * (ARCH_SCALE[c.build || ARCH_BUILD[arch]] || 1) };
        order.push(id);
      }
      return actors[id];
    };
    const pathSamples = [];
    const latestPos = Object.assign({}, M.castStartPos || {});
    const isV3Spec = Number(M.spec.version) >= 3;
    M.beats.forEach((beat, bi) => {
      const list = (beat.actors || []).map(raw => {
        const e = Object.assign({}, raw);
        if (e.react && typeof e.react === 'object') {
          const rAt = e.react.at !== undefined ? (Number(e.react.at) >= beat.start ? Number(e.react.at) : beat.start + Number(e.react.at)) : (beat.start + (beat.end - beat.start) * 0.45);
          if (e.react.expr) { e.exprAfter = e.react.expr; e.exprAt = rAt; }
          if (e.react.action) { e.actionAfter = e.react.action; e.actionAt = rAt; }
        }
        return e;
      });
      const counts = {};
      list.forEach(e => { if (!e.id) { const k = e.archetype || 'ref_guy'; counts[k] = (counts[k] || 0) + 1; e.id = k + (counts[k] > 1 ? '#' + counts[k] : ''); } });
      const seen = {};
      list.forEach(e => {
        if (seen[e.id]) { M.warnings.push({ code: 'UNKNOWN_ACTOR', beat: bi, message: `Actor "${e.id}" is listed twice in beat ${bi}.` }); return; }
        seen[e.id] = true;
        const a = get(e.id, e.archetype);
        const c = M.cast[e.id] || {};
        if (Array.isArray(e.actions) && e.actions.length > 0) {
          const steps = e.actions.map(st => Object.assign({}, st)).sort((x, y) => Number(x.at || 0) - Number(y.at || 0));
          steps.forEach((st, si) => {
            const pSeg = a.segments[a.segments.length - 1];
            const rawAt = Number(st.at || 0);
            const t0 = rawAt >= beat.start - 1e-6 && rawAt <= beat.end ? rawAt : Math.min(beat.end - 0.05, beat.start + Math.max(0, rawAt));
            const nextRaw = si + 1 < steps.length ? Number(steps[si + 1].at || 0) : null;
            const t1 = nextRaw !== null ? (nextRaw >= beat.start - 1e-6 && nextRaw <= beat.end ? nextRaw : Math.min(beat.end, beat.start + Math.max(0, nextRaw))) : beat.end;
            if (t1 <= t0 + 0.02) return;
            const sP0 = pSeg ? pSeg.P1 : (st.from !== undefined ? resolvePoint(M, st.from, beat.set, { clearProps: isV3Spec }) : (c.start !== undefined ? resolvePoint(M, c.start, beat.set, { clearProps: isV3Spec }) : [0, 0, 0]));
            const sP1 = st.to !== undefined ? resolvePoint(M, st.to, beat.set, { clearProps: isV3Spec }) : sP0;
            latestPos[e.id] = sP1;
            const sVia = (st.via || []).map(v => resolvePoint(M, v, beat.set));
            const sPath = buildPath(M, sP0, sP1, sVia);
            const sCum = cumLengths(sPath);
            const sTot = sCum[sCum.length - 1];
            const sFwd1 = st.forward ? norm([st.forward[0], 0, st.forward[2]]) : (resolveFace(M, st.face !== undefined ? st.face : e.face, sP1, latestPos) || null);
            const sFwd0 = pSeg ? pSeg.fwdEnd : a.startFwd;
            const sFwdEnd = (sTot > 0.05 && !sFwd1) ? norm(sub(sPath[sPath.length - 1], sPath[Math.max(0, sPath.length - 2)])) : (sFwd1 || sFwd0);
            const sSeg = {
              t0, t1, beat: bi, P0: sP0, P1: sP1, path: sPath, cum: sCum, len: sTot,
              ramp: Math.min(0.45, 0.3 / Math.max(0.2, t1 - t0)),
              action: st.action || (pSeg ? pSeg.actionEnd : 'idle'),
              actionAfter: null, actionAt: t0, blendDur: st.blendDur || e.blendDur || 0.32,
              expr: st.expr || (pSeg ? pSeg.exprEnd : 'neutral'),
              exprAfter: null, exprAt: t0,
              fwd0: sFwd0, fwd1: sFwd1, fwdEnd: sFwdEnd,
              mouth: st.mouth !== undefined ? st.mouth : e.mouth,
              lookAt: st.lookAt !== undefined ? st.lookAt : e.lookAt,
              coatWatch: Boolean(st.coatWatch !== undefined ? st.coatWatch : e.coatWatch),
              coatHole: Boolean(st.coatHole !== undefined ? st.coatHole : e.coatHole),
              fireAt: st.fireAt, declared: true, jump: 0, dist0: 0
            };
            sSeg.actionEnd = sSeg.action;
            sSeg.exprEnd = sSeg.expr;
            a.segments.push(sSeg);
            for (let pi = 1; pi < sPath.length; pi++) {
              const l = dist(sPath[pi - 1], sPath[pi]);
              const n = Math.max(1, Math.ceil(l / 0.5));
              for (let k = 0; k <= n; k++) pathSamples.push({ set: M.setAt(vlerp(sPath[pi - 1], sPath[pi], k / n)).id, p: vlerp(sPath[pi - 1], sPath[pi], k / n) });
            }
          });
          return;
        }
        const prev = a.segments[a.segments.length - 1];
        const beatHasFade = beat.transition === 'fade' || (Array.isArray(beat.camera) && beat.camera[0] && beat.camera[0].move === 'fade') || (beat.camera && !Array.isArray(beat.camera) && beat.camera.move === 'fade');
        let P0 = prev ? prev.P1 : (e.from !== undefined ? resolvePoint(M, e.from, beat.set, { clearProps: isV3Spec }) : (c.start !== undefined ? resolvePoint(M, c.start, beat.set, { clearProps: isV3Spec }) : [0, 0, 0]));
        const P1 = e.to !== undefined ? resolvePoint(M, e.to, beat.set, { clearProps: isV3Spec }) : P0;
        if (beatHasFade && prev && e.to !== undefined && M.setAt(prev.P1).id !== M.setAt(P1).id) {
          // Clean fade teleport: actor arrives instantly in the new set during the cross-fade (zero visibleFrom/visibleUntil needed!)
          P0 = P1.slice();
        }
        const jump = (beatHasFade && prev && M.setAt(prev.P1).id !== M.setAt(P1).id) ? 0 : (prev ? dist(prev.P1, P0) : 0);
        if (jump > 0.05) M.jumps.push({ id: e.id, beat: bi, time: beat.start, dist: Number(jump.toFixed(3)) });
        latestPos[e.id] = P1;
        const via = (e.via || []).map(v => resolvePoint(M, v, beat.set));
        const path = buildPath(M, P0, P1, via);
        const cum = cumLengths(path);
        const total = cum[cum.length - 1];
        const dur = beat.end - beat.start;
        const fwd1 = e.forward ? norm([e.forward[0], 0, e.forward[2]]) : (resolveFace(M, e.face, P1, latestPos) || null);
        const seg = {
          t0: beat.start, t1: beat.end, beat: bi, P0, P1, path, cum, len: total,
          ramp: Math.min(0.45, 0.3 / Math.max(0.2, dur)),
          action: e.action || (prev ? prev.actionEnd : 'idle'),
          actionAfter: e.actionAfter, actionAt: e.actionAt !== undefined ? e.actionAt : beat.start,
          blendDur: e.blendDur || 0.32,
          expr: e.expr || (prev ? prev.exprEnd : 'neutral'),
          exprAfter: e.exprAfter, exprAt: e.exprAt !== undefined ? e.exprAt : beat.start,
          fwd0: prev ? prev.fwdEnd : a.startFwd, fwd1,
          mouth: e.mouth, lookAt: e.lookAt, coatWatch: Boolean(e.coatWatch), coatHole: Boolean(e.coatHole),
          fireAt: e.fireAt, declared: Boolean(e.action), jump, dist0: 0
        };
        seg.actionEnd = seg.actionAfter || seg.action;
        seg.exprEnd = seg.exprAfter || seg.expr;
        seg.fwdEnd = (total > 0.05 && !fwd1) ? norm(sub(path[path.length - 1], path[Math.max(0, path.length - 2)])) : (fwd1 || seg.fwd0);
        if (e.arriveAt !== undefined && Number(e.arriveAt) > beat.start + 0.05 && Number(e.arriveAt) < beat.end - 0.05) {
          const at = Number(e.arriveAt);
          const A = Object.assign({}, seg, { t1: at, ramp: Math.min(0.45, 0.3 / Math.max(0.2, at - beat.start)), actionAfter: null, actionAt: at });
          const B = Object.assign({}, seg, { t0: at, P0: P1, path: [P1, P1], cum: [0, 0], len: 0, ramp: 0.2, action: e.actionAfter || seg.action, actionAfter: null, actionAt: at, fwd0: seg.fwdEnd, fwdEnd: fwd1 || seg.fwdEnd });
          A.actionEnd = A.action;
          if (e.exprAfter && e.exprAt !== undefined && Number(e.exprAt) < at) {
            A.exprAfter = e.exprAfter; A.exprAt = Number(e.exprAt); A.exprEnd = e.exprAfter;
            B.expr = e.exprAfter; B.exprEnd = e.exprAfter; B.exprAfter = null;
          } else {
            B.exprAfter = e.exprAfter; B.exprAt = e.exprAt !== undefined ? Number(e.exprAt) : at; B.exprEnd = B.exprAfter || B.expr;
          }
          a.segments.push(A, B);
        } else a.segments.push(seg);
        for (let i = 1; i < path.length; i++) {
          const l = dist(path[i - 1], path[i]);
          const n = Math.max(1, Math.ceil(l / 0.5));
          for (let k = 0; k <= n; k++) pathSamples.push({ set: M.setAt(vlerp(path[i - 1], path[i], k / n)).id, p: vlerp(path[i - 1], path[i], k / n) });
        }
      });
      order.forEach(id => {
        if (seen[id]) return;
        const a = actors[id];
        const prev = a.segments[a.segments.length - 1];
        if (!prev || prev.t1 > beat.start + 1e-6) return;
        a.segments.push({
          t0: beat.start, t1: beat.end, beat: bi, P0: prev.P1, P1: prev.P1, path: [prev.P1, prev.P1], cum: [0, 0], len: 0, ramp: 0.2,
          action: prev.actionEnd, actionAfter: null, actionAt: beat.start, blendDur: 0.32,
          actionEnd: prev.actionEnd, expr: prev.exprEnd, exprEnd: prev.exprEnd, exprAfter: null, exprAt: beat.start, fwd0: prev.fwdEnd, fwd1: null, fwdEnd: prev.fwdEnd,
          mouth: prev.mouth, lookAt: prev.lookAt, coatWatch: prev.coatWatch, coatHole: prev.coatHole, fireAt: undefined, declared: false, jump: 0, dist0: 0
        });
      });
    });
    order.forEach(id => finalizeActor(actors[id]));
    M.actors = actors;
    M.actorOrder = order;
    M.castPaths = pathSamples;
  }

  function finalizeActor(a) {
    let acc = 0;
    a.segments.forEach(seg => {
      seg.dist0 = acc; acc += seg.len;
      const dur = Math.max(1e-6, seg.t1 - seg.t0);
      const vmax = seg.len > 0 ? seg.len / (dur * (1 - seg.ramp)) : 0;
      const moves = seg.len > 0.35 && vmax > 0.3;
      const declared = seg.action || 'idle';
      let loco = vmax > RULES.walkSpeed ? 'run' : 'walk';
      if (declared === 'walk_hold' || declared === 'walk_groggy' || declared === 'skip' || declared === 'hold_painting' || declared === 'swim' || declared === 'run' || declared === 'jump') loco = declared;
      seg.loco = loco;
      seg.vmax = vmax;
      const spans = [];
      const push = (t0, t1, action, clock, blendDur) => { if (t1 - t0 > 0.02) spans.push({ t0, t1, action, clock, blendDur: blendDur || 0.3 }); };
      if (!moves) {
        push(seg.t0, seg.t1, declared, 'time', seg.blendDur);
      } else {
        const us = clamp(seg.ramp * 0.3 / vmax, 0, 0.45);
        const m0 = seg.t0 + us * dur, m1 = seg.t1 - us * dur;
        push(seg.t0, m0, isParked(declared) ? declared : 'idle', 'time', 0.2);
        push(m0, m1, loco, 'dist', 0.28);
        const endAct = isParked(declared) ? declared : loco;
        push(m1, seg.t1, endAct, isParked(endAct) ? 'time' : 'dist', 0.3);
      }
      if (seg.actionAfter) {
        const at = clamp(seg.actionAt, seg.t0, seg.t1);
        const next = [];
        spans.forEach(sp => {
          if (sp.t1 <= at) { next.push(sp); return; }
          if (sp.t0 < at) { const a1 = Object.assign({}, sp, { t1: at }); next.push(a1); }
          next.push({ t0: at, t1: sp.t1, action: seg.actionAfter, clock: 'time', blendDur: seg.blendDur });
        });
        spans.length = 0; spans.push.apply(spans, next);
      }
      if (!spans.length) spans.push({ t0: seg.t0, t1: seg.t1, action: declared, clock: 'time', blendDur: 0.3 });
      spans.forEach((sp, i) => {
        sp.prev = i > 0 ? spans[i - 1].action : (a.segments.length > 0 ? (a._lastAction || 'idle') : 'idle');
        sp.prevClock = isParked(sp.prev) ? 'time' : 'dist';
      });
      if (spans.length) a._lastAction = spans[spans.length - 1].action;
      seg.spans = spans;
      // expression spans
      const ex = [];
      if (seg.exprAfter) {
        const at = clamp(seg.exprAt, seg.t0, seg.t1);
        ex.push({ t0: seg.t0, t1: at, expr: seg.expr }, { t0: at, t1: seg.t1, expr: seg.exprAfter });
      } else ex.push({ t0: seg.t0, t1: seg.t1, expr: seg.expr });
      seg.exprSpans = ex;
    });
  }

  function spanAt(spans, t) {
    let s = spans[0];
    for (let i = 0; i < spans.length; i++) { if (t >= spans[i].t0) s = spans[i]; else break; }
    return s;
  }

  function actorVisible(M, id, t) {
    const a = M.actors[id];
    if (!a) return false;
    if (Array.isArray(a.visibility)) return a.visibility.some(v => t >= Number(v.from !== undefined ? v.from : v.start || 0) && t < Number(v.to !== undefined ? v.to : v.end === undefined ? M.duration : v.end));
    return t >= Number(a.visibleFrom || 0) && t < (a.visibleUntil === undefined ? M.duration + 1 : Number(a.visibleUntil));
  }

  function actorState(M, id, t) {
    const a = M.actors[id];
    if (!a || !a.segments.length) return null;
    let seg = a.segments[0];
    for (let i = 0; i < a.segments.length; i++) { if (t >= a.segments[i].t0) seg = a.segments[i]; else break; }
    const dur = Math.max(1e-6, seg.t1 - seg.t0);
    const u = clamp01((t - seg.t0) / dur);
    const d = trap(u, seg.ramp) * seg.len;
    const pos = pointAlong(seg, d);
    const speed = seg.len > 0 ? (seg.len / dur) * dTrap(u, seg.ramp) : 0;
    let fwd = seg.fwd0 || [0, 0, 1];
    if (seg.len > 0.05) {
      const dir = norm(sub(pointAlong(seg, Math.min(seg.len, d + 0.6)), pointAlong(seg, Math.max(0, d - 0.6))));
      fwd = slerpDir(fwd, dir, smooth(seg.t0, seg.t0 + 0.3, t));
    }
    if (seg.fwd1) fwd = slerpDir(fwd, seg.fwd1, seg.len > 0.05 ? smooth(seg.t1 - 0.45, seg.t1, t) : smooth(seg.t0, seg.t0 + 0.45, t));
    const travelled = seg.dist0 + d;
    const sp = spanAt(seg.spans, t);
    let action = sp.action, prevAction = sp.prev, w = smooth(sp.t0, sp.t0 + sp.blendDur, t);
    let time = sp.clock === 'dist' ? travelled / (STRIDE[action] || 1.25) : t;
    let prevTime = sp.prevClock === 'dist' ? travelled / (STRIDE[prevAction] || 1.25) : t;
    let autoFixed = false;
    if (speed > RULES.parkedSlideSpeed && isParked(action)) {
      prevAction = action; prevTime = t;
      action = speed > RULES.walkSpeed ? 'run' : 'walk';
      time = travelled / STRIDE[action];
      w = smooth(0.2, 0.7, speed);
      autoFixed = true;
    }
    const declared = (seg.actionAfter && t >= seg.actionAt) ? seg.actionAfter : seg.action;
    const ex = spanAt(seg.exprSpans, t);
    return {
      id, pos, fwd, speed, dist: travelled, action, prevAction, blendWeight: w, time, prevTime, expr: ex.expr, visible: actorVisible(M, id, t),
      action: (LOCOMOTION[action] && seg.len < 0.08) ? (action === 'walk_hold' ? 'hold_prop' : 'idle') : action, autoFixed, declared, seg, beat: seg.beat, mouth: seg.mouth, lookAt: seg.lookAt || null, coatWatch: seg.coatWatch, coatHole: seg.coatHole
    };
  }

  function buildExtras(M) {
    const spec = M.spec;
    const ARCH = ['student_boy', 'student_girl', 'ref_guy', 'vendor', 'aunt', 'uncle', 'girlfriend', 'expert', 'detective'];
    const ACTIVE = ['cheer', 'point_desk', 'inspect_table', 'hands_up', 'pull_rope'];
    const extras = [];
    M.sets.forEach(set => {
      if (set.kind === 'builtin') return;
      const raw = set.extras !== undefined ? set.extras : (spec.extras !== undefined ? spec.extras : 2);
      const list = Array.isArray(raw) ? raw : null;
      const want = list ? list.length : Number(raw);
      if (!(want > 0)) return;
      const pool = Array.isArray(set.extraActions) && set.extraActions.length ? set.extraActions : ACTIVE;
      const mood = set.extraMood || 'happy';
      const rng = rngFor(hashStr(set.id) + 17);
      const b = set.bounds;
      const depth = set.zMax - set.zMin;
      const avoid = M.castPaths.filter(p => p.set === set.id).concat(M.cameraPaths.filter(p => p.set === set.id));
      for (let i = 0; i < want; i++) {
        const ex = list ? (list[i] || {}) : {};
        let placed = null;
        if (ex.x !== undefined && ex.z !== undefined) placed = [set.origin[0] + Number(ex.x), set.floorY, set.origin[2] + Number(ex.z)];
        else for (let tries = 0; tries < 14 && !placed; tries++) {
          const side = (i + tries) % 2 === 0 ? -1 : 1;
          const x = side * lerp(Math.max(1.6, b.x[1] * 0.5), Math.max(2.0, b.x[1] * 0.92), rng());
          const z = set.zMin + 2 + (depth - 4) * clamp01((i + 0.5 + (rng() - 0.5) * 0.6) / want);
          const p = [x, set.floorY, z];
          if (avoid.every(q => dist(p, q.p) > 2.4) && !propBlocks(M, p, 1.0)) placed = p;
        }
        if (!placed) continue;
        const mode = ex.mode || (ex.action ? 'still' : (rng() < 0.55 ? 'patrol' : 'active'));
        const id = ex.id || `extra_${set.id}_${i}`;
        const archetype = ex.archetype || ARCH[Math.floor(rng() * ARCH.length)];
        const expr = ex.expr || mood;
        const fwd = ex.forward ? norm([ex.forward[0], 0, ex.forward[2]]) : norm([-Math.sign(placed[0]), 0, 0.4]);
        const a = { id, archetype, isExtra: true, set: set.id, mode, visibility: ex.visibility || null, visibleFrom: ex.visibleFrom, visibleUntil: ex.visibleUntil, segments: [], height: ACTOR_HEIGHT * (ARCH_SCALE[ARCH_BUILD[archetype]] || 1), start: placed, startFwd: fwd };
        if (mode === 'patrol') {
          const dz = (rng() < 0.5 ? -1 : 1) * lerp(2.5, 4.5, rng());
          const other = [placed[0], set.floorY, clamp(placed[2] + dz, set.zMin + 1.5, set.zMax - 1.5)];
          let t = 0, from = placed, to = other, k = 0;
          while (t < M.duration) {
            const l = dist(from, to);
            const d = Math.max(0.6, l / 1.5);
            const act = ex.action || pool[(i + k) % pool.length];
            const seg = makeSeg(M, t, Math.min(M.duration, t + d), from, to, 'walk', expr);
            a.segments.push(seg);
            const rest = 0.9;
            if (t + d + rest < M.duration) a.segments.push(makeSeg(M, t + d, t + d + rest, to, to, act, expr));
            t += d + rest; const tmp = from; from = to; to = tmp; k++;
          }
        } else {
          a.segments.push(makeSeg(M, 0, M.duration, placed, placed, ex.action || pool[(i + Math.floor(rng() * 3)) % pool.length], expr));
        }
        finalizeActor(a);
        extras.push(a);
        M.actors[id] = a;
      }
    });
    M.extras = extras;
  }
  function makeSeg(M, t0, t1, P0, P1, action, expr) {
    const path = buildPath(M, P0, P1, []);
    const cum = cumLengths(path);
    const total = cum[cum.length - 1];
    const dir = total > 0.05 ? norm(sub(P1, P0)) : norm([-Math.sign(P0[0]), 0, 0.4]);
    return {
      t0, t1, beat: -1, P0, P1, path, cum, len: total, ramp: Math.min(0.45, 0.3 / Math.max(0.2, t1 - t0)),
      action, actionAfter: null, actionAt: t0, blendDur: 0.3, expr, exprAfter: null, exprAt: t0,
      fwd0: dir, fwd1: null, fwdEnd: dir, mouth: 'closed', coatWatch: false, coatHole: false, declared: true, jump: 0, dist0: 0,
      actionEnd: action, exprEnd: expr
    };
  }

  function buildWords(M) {
    const words = [];
    M.beats.forEach((beat, bi) => {
      let ws = beat.words;
      if (!Array.isArray(ws) || !ws.length) ws = String(beat.narration || beat.text || '').split(/\s+/).filter(Boolean);
      const dur = beat.end - beat.start;
      let timings;
      if (Array.isArray(beat.wordTimings) && beat.wordTimings.length) {
        timings = beat.wordTimings.map(w => ({ word: w.word, start: Number(w.start), end: w.end !== undefined ? Number(w.end) : undefined }));
      } else {
        const lead = Math.min(0.12, dur * 0.06), tail = Math.min(0.1, dur * 0.05);
        const usable = Math.max(0.2, dur - lead - tail);
        const wts = ws.map(w => Math.max(2, normWord(w).length) + 2);
        const total = wts.reduce((a, b) => a + b, 0) || 1;
        let acc = 0;
        timings = ws.map((w, i) => {
          const s = beat.start + lead + usable * acc / total; acc += wts[i];
          return { word: w, start: s, end: beat.start + lead + usable * acc / total };
        });
      }
      for (let i = 0; i < timings.length; i++) if (timings[i].end === undefined) timings[i].end = i + 1 < timings.length ? timings[i + 1].start : beat.end;
      const hl = beat.highlight || (beat.reveal && beat.reveal.word);
      let heroIdx = -1;
      if (hl) {
        heroIdx = timings.findIndex(w => normWord(w.word) === normWord(hl));
        if (heroIdx < 0) M.warnings.push({ code: 'HIGHLIGHT_NOT_FOUND', beat: bi, message: `Highlight "${hl}" is not one of the words in beat ${bi}.` });
      }
      timings.forEach((w, i) => words.push({ word: w.word, start: w.start, end: w.end, beat: bi, index: i, hero: i === heroIdx }));
      beat.wordList = timings;
      beat.heroIdx = heroIdx;
      beat.revealTime = heroIdx >= 0 ? timings[heroIdx].start : null;
    });
    M.words = words;
  }

  function propInfo(M, type) {
    const info = M.propTable[type];
    if (info) return { hx: info.size[0], hz: info.size[1], h: info.size[2], solid: info.solid !== false };
    return { hx: 0.6, hz: 0.6, h: 1.2, solid: true, unknown: true };
  }
  function propBlocks(M, p, r) {
    const list = M.staticProps || [];
    for (let i = 0; i < list.length; i++) {
      const q = list[i];
      if (!q.solid) continue;
      if (p[1] > q.pos[1] + q.h + 0.1) continue;
      if (Math.abs(p[0] - q.pos[0]) < q.hx + r && Math.abs(p[2] - q.pos[2]) < q.hz + r) return q;
    }
    return null;
  }

  function buildStaticProps(M) {
    const statics = [];
    M.sets.forEach(set => {
      const byId = {};
      set.props.forEach((p, i) => {
        const info = propInfo(M, p.type);
        const id = p.id || `${set.id}.${p.type}${i}`;
        const rot = Number(p.rot) || 0;
        const swap = Math.abs(Math.sin(rot * DEG)) > 0.7;
        const sc = Number(p.scale) || 1;
        let y = p.at && p.at[1] !== undefined ? Number(p.at[1]) : 0;
        const q = { id, type: p.type, set: set.id, pos: null, rot, color: p.color, scale: sc, hx: (swap ? info.hz : info.hx) * sc, hz: (swap ? info.hx : info.hz) * sc, h: info.h * sc, solid: info.solid, unknown: info.unknown, wall: Boolean(WALL_MOUNTED[p.type]), on: p.on };
        if (p.at) q.pos = localPoint(set, p.at);
        else q.pos = [set.origin[0], set.floorY, (set.zMin + set.zMax) / 2];
        if (p.on) {
          const base = byId[p.on] || statics.find(s => s.id === p.on);
          if (base) { q.pos = [base.pos[0] + (Number(p.offset && p.offset[0]) || 0), base.pos[1] + base.h, base.pos[2] + (Number(p.offset && p.offset[1]) || 0)]; q.onId = base.id; }
          else M.warnings.push({ code: 'UNKNOWN_PROP', message: `Prop "${id}" rests on unknown prop "${p.on}".` });
        }
        if (q.unknown) M.warnings.push({ code: 'UNKNOWN_PROP', message: `Unknown prop type "${p.type}" in set "${set.id}".` });
        byId[id] = q;
        statics.push(q);
      });
    });
    M.staticProps = statics;
    M.propById = id => statics.find(s => s.id === id);
  }

  function buildDynProps(M) {
    // dynamic props: gripped, resting or falling. Fades are banned.
    const dyn = {};
    const addEntry = (p, start, beat) => {
      if (!p || !p.id) return;
      const d = dyn[p.id] || (dyn[p.id] = { id: p.id, type: p.type, color: p.color, scale: p.scale, entries: [] });
      const e = { start, beat, heldBy: p.heldBy, hand: p.hand || 'L', on: p.on, at: p.at, drop: p.drop, fade: p.fade, opacity: p.opacity, free: p.free };
      if (p.drop) {
        e.drop = Object.assign({}, p.drop);
        e.drop.from = resolvePoint(M, p.drop.from, M.beats[beat] ? M.beats[beat].set : undefined);
        e.drop.to = resolvePoint(M, p.drop.to, M.beats[beat] ? M.beats[beat].set : undefined);
        e.drop.at = p.drop.at !== undefined ? p.drop.at : start;
        e.drop.dur = p.drop.dur || 0.6;
        e.drop.arc = p.drop.arc !== undefined ? p.drop.arc : 1.2;
      }
      if (p.at) e.at = resolvePoint(M, p.at, M.beats[beat] ? M.beats[beat].set : undefined);
      if (p.on) {
        const base = M.propById(p.on);
        if (base) { e.rest = [base.pos[0] + (Number(p.offset && p.offset[0]) || 0), base.pos[1] + base.h, base.pos[2] + (Number(p.offset && p.offset[1]) || 0)]; e.onId = base.id; }
        else if (p.on === 'floor') e.rest = e.at || [0, 0, 0];
        else M.warnings.push({ code: 'UNKNOWN_PROP', beat, message: `Prop "${p.id}" rests on unknown prop "${p.on}".` });
      }
      d.entries.push(e);
    };
    (M.spec.props || []).forEach(p => addEntry(p, 0, 0));
    M.beats.forEach((beat, bi) => (beat.props || []).forEach(p => addEntry(p, beat.start, bi)));
    Object.keys(dyn).forEach(id => dyn[id].entries.sort((a, b) => a.start - b.start));
    M.dynProps = dyn;
  }

  function dynPropState(M, id, t) {
    const d = M.dynProps[id];
    if (!d || !d.entries.length) return null;
    let e = d.entries[0];
    for (let i = 0; i < d.entries.length; i++) { if (t >= d.entries[i].start) e = d.entries[i]; else break; }
    if (e.drop) {
      const u = clamp01((t - e.drop.at) / Math.max(0.05, e.drop.dur));
      const p = vlerp(e.drop.from, e.drop.to, u);
      p[1] += e.drop.arc * 4 * u * (1 - u);
      return { mode: u < 1 ? 'drop' : 'rest', pos: p, entry: e, landed: u >= 1 };
    }
    if (e.heldBy) return { mode: 'held', holder: e.heldBy, hand: e.hand, entry: e };
    if (e.rest || e.at) return { mode: 'rest', pos: (e.rest || e.at).slice(), entry: e };
    return { mode: 'free', entry: e };
  }

  // ---------------------------------------------------------------------------
  // camera
  // ---------------------------------------------------------------------------
  function resolveSubject(M, ref, beat) {
    if (ref && typeof ref === 'object' && ref.kind) return ref;
    if (Array.isArray(ref) || (ref && typeof ref === 'object')) return { kind: 'point', pos: resolvePoint(M, ref, beat.set), h: ref.h || 3.2, fwd: [0, 0, 1], ref };
    if (typeof ref === 'string') {
      if (ref.indexOf('face:') === 0 && M.actors[ref.slice(5)]) return { kind: 'face', id: ref.slice(5), h: M.actors[ref.slice(5)].height * 0.9, ref };
      if (M.actors[ref]) return { kind: 'actor', id: ref, h: M.actors[ref].height, ref };
      if (ref.indexOf('prop:') === 0) {
        const pid = ref.slice(5);
        if (M.dynProps && M.dynProps[pid]) return { kind: 'dyn_prop', id: pid, h: 1.05, ref };
        const p = (M.staticProps && M.staticProps.find(s => s.id === pid && s.set === beat.set)) || M.propById(pid);
        if (p) {
          if (p.type === 'screen' || p.type === 'phone' || p.type === 'painting' || p.type === 'laptop') {
            const r = (p.rot || 0) * Math.PI / 180, fx = Math.sin(r), fz = Math.cos(r), front = Math.max(p.hz || 0.3, 0.3) + 0.25;
            const sh = p.type === 'screen' ? 2.75 : Math.max(1.1, Math.min(2.4, p.h));
            const sy = p.type === 'screen' ? (p.pos[1] + 2.05) : p.pos[1];
            return { kind: 'point', pos: [p.pos[0] + fx * front, sy, p.pos[2] + fz * front], h: sh, fwd: [fx, 0, fz], ref };
          }
          const isMacro = p.type === 'house' || p.type === 'house_cutaway' || p.type === 'train' || p.type === 'airplane' || p.type === 'cliff' || p.type === 'wrecking_ball' || p.type === 'bridge' || p.type === 'boat';
          if (isMacro) return { kind: 'point', pos: [p.pos[0], p.pos[1] + 0.5, p.pos[2] + (p.hz || 2.0) + 0.5], h: Math.max(6.0, p.h), fwd: [0, 0, 1], ref };
          return { kind: 'point', pos: [p.pos[0], p.pos[1] + p.h, p.pos[2]], h: Math.max(1.2, p.h), fwd: [0, 0, 1], ref };
        }
      }
      const set = M.setsById[ref];
      if (set) return { kind: 'point', pos: [set.origin[0], set.floorY, (set.zMin + set.zMax) / 2], h: 3.2, fwd: [0, 0, 1], ref };
    }
    return { kind: 'point', pos: [0, 0, 0], h: 3.2, fwd: [0, 0, 1], ref: null };
  }
  function subjectState(M, subj, t) {
    if (subj.kind === 'dyn_prop') {
      const dst = dynPropState(M, subj.id, t);
      if (dst && dst.mode === 'held' && dst.holder && M.actors[dst.holder]) {
        const ast = actorState(M, dst.holder, t);
        if (ast && ast.pos) {
          const fl = Math.hypot(ast.fwd[0], ast.fwd[2]) || 1;
          const ux = ast.fwd[0] / fl, uz = ast.fwd[2] / fl;
          const rx = -uz, rz = ux;
          const seated = ast.action === 'sit_sofa' || ast.action === 'sit_chair' || ast.action === 'wake_up';
          const py = ast.pos[1] + (ast.action === 'wake_up' ? 2.15 : (seated ? 2.55 : 3.25));
          // Point fwd BACK toward over-the-shoulder camera looking past the actor's right shoulder onto the held phone!
          return { pos: [ast.pos[0] + ux * 0.42 + rx * 0.46, py, ast.pos[2] + uz * 0.42 + rz * 0.46], fwd: [-ux, 0, -uz], h: 0.82 };
        }
      }
      if (dst && dst.pos) return { pos: dst.pos, fwd: [0, 0, 1], h: 1.05 };
    }
    if (subj.kind === 'actor' || subj.kind === 'face') {
      const st = actorState(M, subj.id, t);
      if (st) {
        const h = M.actors[subj.id] ? M.actors[subj.id].height : subj.h;
                return subj.kind === 'face'
          ? { pos: [st.pos[0], st.pos[1] + h * 0.35, st.pos[2]], fwd: st.fwd, h: subj.h }
          : { pos: st.pos, fwd: st.fwd, h: subj.h };
      }
    }
    return { pos: subj.pos, fwd: subj.fwd || [0, 0, 1], h: subj.h || 3.2 };
  }
  function pickSubject(M, beat) {
    if (beat.focus && M.actors[beat.focus]) return beat.focus;
    const list = beat.actors || [];
    let best = null, bestLen = 0;
    list.forEach(e => {
      const id = e.id || e.archetype;
      const a = M.actors[id];
      if (!a) return;
      const seg = a.segments.find(s => s.beat === beat.index);
      const l = seg ? seg.len : 0;
      if (l > bestLen) { bestLen = l; best = id; }
    });
    if (best) return best;
    if (list.length) return list[0].id || list[0].archetype;
    return beat.set;
  }
  function subjectMoves(M, id, beat) {
    const a = M.actors[id];
    if (!a) return false;
    const seg = a.segments.find(s => s.beat === beat.index);
    return Boolean(seg && seg.len > 1.2);
  }

  function normalizeShot(M, beat, rawSpec) {
    const spec = expandShotPreset(rawSpec);
    const base = MOVES[spec.move] || MOVES.track;
    const s = Object.assign({}, base, spec);
    s.move = MOVES[spec.move] ? spec.move : 'track';
    s.subjectRef = spec.subject;
    s.subject = resolveSubject(M, spec.subject, beat);
    const num = (v, d) => (v !== undefined && v !== null && !Number.isNaN(Number(v)) ? Number(v) : d);
    s.az0 = num(spec.azimuth, num(spec.az0, base.az0));
    s.az1 = num(spec.azimuthTo, spec.azimuth !== undefined ? s.az0 : num(spec.az1, base.az1));
    s.el0 = num(spec.elevation, num(spec.el0, base.el0));
    s.el1 = num(spec.elevationTo, spec.elevation !== undefined ? s.el0 : num(spec.el1, base.el1));
    s.fov0 = num(spec.fov, num(spec.fov0, base.fov0));
    s.fov1 = num(spec.fovTo, spec.fov !== undefined ? s.fov0 : num(spec.fov1, base.fov1));
    s.roll = Number(spec.roll) || 0;
    s.lead = Number(spec.lead) || 0;
    s.headroom = spec.headroom !== undefined ? Number(spec.headroom) : (base.headroom !== undefined ? base.headroom : (s.subject.kind === 'face' ? 0.0 : RULES.headroom));
    s.allowBackView = Boolean(spec.allowBackView);
    s.allowWideWhip = Boolean(spec.allowWideWhip);
    s.transitionDuration = clamp(num(spec.transitionDuration, 0.72), 0.2, 1.5);
    s.blend = spec.blend !== undefined ? Number(spec.blend) : base.blend;
    s.ease = spec.ease || base.ease;
    s.arc = spec.arc !== undefined ? Number(spec.arc) : base.arc;
    s.size0 = spec.size || base.size0;
    s.size1 = spec.sizeTo || spec.size || base.size1;
    s.dur = spec.dur; s.at = spec.at;
    if (spec.from || spec.to) {
      s.move = 'linear';
      s.v1 = {
        from: resolvePoint(M, spec.from || spec.to, beat.set), to: resolvePoint(M, spec.to || spec.from, beat.set),
        lookFrom: resolvePoint(M, spec.lookFrom || spec.lookTo || [0, 3.6, 0], beat.set), lookTo: resolvePoint(M, spec.lookTo || spec.lookFrom || [0, 3.6, 0], beat.set),
        fovFrom: spec.fovFrom !== undefined ? spec.fovFrom : 45, fovTo: spec.fovTo !== undefined ? spec.fovTo : (spec.fovFrom !== undefined ? spec.fovFrom : 45),
        roll: Number(spec.roll) || 0
      };
      s.blend = spec.blend !== undefined ? Number(spec.blend) : 0.6;
      s.ease = 'linear';
    }
    return s;
  }

  function planShot(M, beat, bi, prevShot, variant, carry) {
    const prevBeat = bi > 0 ? M.beats[bi - 1] : null;
    const portal = prevBeat && prevBeat.set !== beat.set ? M.portalBetween(prevBeat.set, beat.set) : null;
    const subject = carry ? carry.subjectRef : pickSubject(M, beat);
    const moving = M.actors[subject] ? subjectMoves(M, subject, beat) : false;
    const prevSubject = prevShot ? prevShot.subjectRef : null;
    let move;
    if (portal) move = 'through_door';
    else if (variant > 0) {
      const last = prevShot ? prevShot.move : (carry ? carry.move : null);
      const opts = ROTATION.filter(m => m !== last);
      move = opts[(variant - 1) % opts.length];
    } else if (prevShot && prevSubject && prevSubject !== subject && M.actors[subject] && M.actors[prevSubject] && M.actors[subject].segments.length && M.actors[prevSubject].segments.length && dist(M.actors[subject].segments[0].P0, M.actors[prevSubject].segments[0].P0) > 3) move = 'whip';
    else if (moving) move = 'track';
    else move = ROTATION[bi % ROTATION.length];
    const spec = Object.assign({ move, subject }, MOVES[move]);
    if (move === 'through_door' && M.actors[subject]) { if (Number(M.spec && M.spec.version) >= 3) { spec.az0 = -16; spec.az1 = -24; spec.el0 = 5; spec.el1 = 5; spec.headroom = 0.18; } else { spec.az0 = 14; spec.az1 = 18; } }
    if (move !== 'through_door' && M.actors[subject] && Number(M.spec && M.spec.version) >= 3) {
      const ba = (beat.actors || []).find(e => (e.id || e.archetype) === subject);
      const tgtRef = (ba && (ba.lookAt || ba.face)) || '';
      if (String(tgtRef).indexOf('prop:') === 0) {
        const set = M.setsById[beat.set];
        const ast = M.actorState(subject, (beat.start + beat.end) * 0.5);
        const prp = M.propById ? M.propById(String(tgtRef).slice(5)) : null;
        // Put camera on the open room side opposite the prop so the prop never sits between lens and actor!
        const side = (prp && ast) ? (prp.pos[0] >= ast.pos[0] ? -1 : 1) : ((set && ast && ast.pos[0] < set.origin[0]) ? -1 : 1);
        spec.az0 = side * 52;
        spec.az1 = side * 34;
        spec.el0 = 6;
        spec.el1 = 4;
      }
    }
    return normalizeShot(M, beat, spec);
  }

  function buildShots(M) {
    const shots = [];
    let prev = null;
    M.beats.forEach((beat, bi) => {
      const dur = beat.end - beat.start;
      const inHook = beat.start < M.hookSeconds;
      const maxLen = inHook ? RULES.hookGapMax : 2.6;
      let specs = Array.isArray(beat.camera) ? beat.camera.slice() : [beat.camera || 'auto'];
      if (beat.transition === 'fade' && !(specs[0] && typeof specs[0] === 'object' && specs[0].move === 'fade')) {
        specs = [{ move: 'fade', subject: beat.set, size: 'wide', dur: 0.6 }].concat(specs);
      }
      let parts = specs.map((sp, i) => {
        if (typeof sp === 'string' && SHOT_PRESETS[sp]) return normalizeShot(M, beat, { shot: sp, subject: pickSubject(M, beat) });
        if (sp && sp !== 'auto' && typeof sp === 'object') return normalizeShot(M, beat, sp);
        return planShot(M, beat, bi, prev, i, null);
      });
      const autoSpec = specs.length === 1 && (!specs[0] || specs[0] === 'auto');
      const screenKeys = beat.screens ? Object.keys(beat.screens) : [];
      const isSinglePresetOrAuto = specs.length === 1 && (autoSpec || (typeof specs[0] === 'object' && specs[0].shot) || typeof specs[0] === 'string');
      const hasPropShot = parts.some(p => p.subject && p.subject.ref && String(p.subject.ref).indexOf('prop:') === 0);
      const hasExplicitCam = Boolean(beat.camera && beat.camera !== 'auto');
      if ((autoSpec || (Number(M.spec && M.spec.version) >= 3 && !hasExplicitCam)) && screenKeys.length > 0 && !hasPropShot && parts.length === 1 && parts[0].move !== 'through_door') {
        const key0 = screenKeys[0];
        const screenProp = 'prop:' + key0;
        const prevAlreadyOnProp = Boolean(prev && prev.subject && prev.subject.ref === screenProp);
        const shotName = (M.dynProps && M.dynProps[key0] && M.dynProps[key0].type === 'phone') ? 'phone_ots' : 'prop_closeup';
        if (prevAlreadyOnProp) {
          // Stay smoothly on the screen/subject without awkwardly pulling back and zooming in twice
          parts[0] = normalizeShot(M, beat, { shot: shotName, subject: screenProp });
        } else if (dur >= 1.6) {
          parts[0].dur = Number((dur * 0.48).toFixed(2));
          parts.push(normalizeShot(M, beat, { shot: shotName, subject: screenProp }));
        } else {
          parts[0] = normalizeShot(M, beat, { shot: shotName, subject: screenProp });
        }
      } else if (parts.length === 1 && isSinglePresetOrAuto && dur > maxLen + 0.25 && parts[0].move !== 'through_door') {
        const n = Math.max(2, Math.round(dur / (inHook ? 1.7 : 2.2)));
        const first = parts[0];
        parts = [first];
        // Monotonic smooth continuation — NEVER ping-pong zoom in/out/in/out on the same subject!
        for (let i = 1; i < n; i++) {
          const prevPart = parts[i - 1];
          const azStep = (prevPart.az1 >= prevPart.az0 ? 1 : -1) * 14;
          const nextSpec = {
            move: i % 2 === 1 ? 'track' : 'orbit',
            subject: first.subjectRef,
            size: prevPart.size1 || first.size1 || 'full',
            sizeTo: prevPart.size1 || first.size1 || 'full',
            azimuth: prevPart.az1,
            azimuthTo: clamp(prevPart.az1 + azStep, -42, 42),
            elevation: prevPart.el1,
            elevationTo: clamp(prevPart.el1 + (i % 2 === 1 ? -2 : 2), -6, 18),
            fov: prevPart.fov1,
            fovTo: Math.max(30, prevPart.fov1 - 3),
            headroom: first.headroom,
            blend: 0.75
          };
          parts.push(normalizeShot(M, beat, nextSpec));
        }
      }
      // time assignment
      let t = beat.start;
      parts.forEach((p, i) => {
        if (p.at !== undefined) p.t0 = beat.start + p.at;
        else p.t0 = t;
        if (i === parts.length - 1) p.t1 = beat.end;
        else if (p.dur) p.t1 = p.t0 + p.dur;
        else {
          const remaining = parts.slice(i).filter(q => !q.dur && q.at === undefined).length;
          p.t1 = p.t0 + Math.max(0.3, beat.end - p.t0) / remaining;
        }
        t = p.t1;
      });
      // reveal scheduling: the payoff is framed `lead` seconds before the word lands
      if (beat.revealTime !== null && parts.length) {
        const tw = beat.revealTime;
        const want = (beat.reveal && beat.reveal.lead !== undefined) ? Number(beat.reveal.lead) : (M.spec.revealLead !== undefined ? Number(M.spec.revealLead) : 0.45);
        const lead = clamp(want, RULES.revealLeadMin, RULES.revealLeadMax);
        const te = tw - lead;
        const rsubj = (beat.reveal && beat.reveal.subject) || parts[parts.length - 1].subjectRef;
        beat.revealSubject = rsubj;
        const rover = (beat.reveal && beat.reveal.camera) || {};
        const doorPart = parts.find(p => p.move === 'through_door');
        const trim = (limit) => {
          const out = [];
          parts.forEach(p => { if (p.t0 >= limit - 1e-6) return; p.t1 = Math.min(p.t1, limit); if (p.t1 - p.t0 > 0.05) out.push(p); });
          parts = out;
        };
        if (doorPart) {
          if (te - beat.start >= 0.7) {
            trim(te);
            const last = parts[parts.length - 1];
            if (beat.end - te >= 0.5) parts.push(normalizeShot(M, beat, Object.assign({ move: 'hold', subject: rsubj, t0: te, t1: beat.end, azimuth: last.az1, azimuthTo: last.az1 + 4, elevation: last.el1, fov: last.fov1, size: last.size1, headroom: last.headroom }, MOVES.hold)));
          } else M.warnings.push({ code: 'REVEAL_LATE', beat: bi, message: `Reveal word in beat ${bi} lands too early for the door move; move the word later.` });
        } else {
          const snapDur = clamp(Number(rover.duration) || 0.36, 0.3, 0.9);
          const ts = te - snapDur;
          if (ts - beat.start >= 0.3) {
            trim(ts);
            const snap = normalizeShot(M, beat, Object.assign({ move: 'snap_zoom', subject: rsubj, t0: ts, t1: te, dur: snapDur, blend: snapDur }, MOVES.snap_zoom, rover));
            parts.push(snap);
            if (beat.end - te >= 0.5) parts.push(normalizeShot(M, beat, Object.assign({ move: 'hold', subject: rsubj, t0: te, t1: beat.end, azimuth: snap.az1, azimuthTo: snap.az1 + 4, elevation: snap.el1, fov: snap.fov1, size: snap.size1, headroom: snap.headroom }, MOVES.hold)));
          } else M.warnings.push({ code: 'REVEAL_LATE', beat: bi, message: `Reveal word in beat ${bi} lands too early for a snap zoom; move the word later.` });
        }
        beat.revealLead = lead;
      }
      parts.forEach(p => {
        p.beat = bi; p.set = beat.set;
        if (p.move === 'through_door') {
          const pb = bi > 0 ? M.beats[bi - 1].set : null;
          p.portal = pb ? M.portalBetween(pb, beat.set) : null;
          if (!p.portal) p.move = 'cut';
        }
        if (!(p.move === 'snap_zoom' && p.blend > p.t1 - p.t0)) p.blend = Math.min(p.blend, Math.max(0.05, p.t1 - p.t0));
        shots.push(p);
        prev = p;
      });
    });
    M.shots = shots;
    // a whip pan must land exactly where the next shot starts, or the hand-off reads as a cut
    for (let i = 0; i < M.shots.length - 1; i++) {
      const w = M.shots[i], nx = M.shots[i + 1];
      if (w.move !== 'whip' || !w.subject || !nx.subject || nx.move === 'cut') continue;
      if ((w.subject.id || 'point') !== (nx.subject.id || 'point')) continue;
      w.az1 = nx.az0; w.el1 = nx.el0; w.fov1 = nx.fov0; w.size1 = nx.size0;
    }
    // where the camera will be (so extras never stand in its way)
    M.cameraPaths = [];
    for (let t = 0; t <= M.duration; t += 0.25) { const c = cameraPose(M, t).pos; M.cameraPaths.push({ set: M.setAt(c).id, p: c }); }
  }

  function clampToSet(M, pos, set) {
    const b = set.bounds, pad = 0.9;
    return [
      clamp(pos[0], set.origin[0] + b.x[0] - 0.5 + pad * 0.5, set.origin[0] + b.x[1] + 0.5 - pad * 0.5),
      clamp(pos[1], set.floorY + 0.6, (set.size[1] || 9.5) - 0.8),
      clamp(pos[2], set.zMin + pad, set.zMax - pad)
    ];
  }

  // Keep the subject visible through a real doorway when camera and subject are in different sets:
  // the camera is placed on the line subject -> door centre, on its own side of the wall.
  function sightThroughPortal(M, pos, S, want) {
    const sSet = M.setAt(S.pos), cSet = M.setAt(pos);
    if (!sSet || !cSet || sSet === cSet) return null;
    const portal = M.portalBetween(sSet.id, cSet.id);
    if (!portal) return null;
    const dx = portal.x - S.pos[0], dz = portal.z - S.pos[2];
    const along = Math.hypot(dx, dz);
    if (along < 1e-4) return null;
    const t = Math.max(RULES.cameraDoorClear, want - along);
    const onAxis = [portal.x + dx / along * t, Math.min(pos[1], RULES.cameraDoorMaxY), portal.z + dz / along * t];
    return vlerp(pos, onAxis, smooth(0, RULES.cameraDoorBlend, along));
  }

  // Is the straight line a->b cut by a wall (outside a doorway), a closed leaf, or a solid prop?
  function sightBlocked(M, a, b, t) {
    for (let i = 0; i < M.portals.length; i++) {
      const p = M.portals[i];
      const da = a[2] - p.z, db = b[2] - p.z;
      if (da * db >= 0) continue;
      const k = da / (da - db);
      const x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k);
      if (Math.abs(x - p.x) > p.width / 2 - 0.3 || y > (p.height || 7.4) - 0.25 || y < -0.05) return { kind: 'wall', portal: p.id };
      if (t !== undefined && M.doorOpen(p.id, t) < RULES.doorOpenBy) return { kind: 'door', portal: p.id };
    }
    const L = dist(a, b), n = Math.max(2, Math.ceil(L / 0.35));
    for (let i = 1; i < n; i++) {
      const q = vlerp(a, b, i / n);
      const hit = propBlocks(M, q, 0.05);
      if (hit && !(hit.type === 'hospital_bed' && dist(q, b) < 1.8)) return { kind: 'prop', prop: hit.id, type: hit.type };
    }
    return null;
  }

  function shotTarget(M, shot, t, baseOnly) {
    if (shot.v1) {
      const u = EASE.linear(clamp01((t - shot.t0) / Math.max(1e-6, shot.t1 - shot.t0)));
      const v = shot.v1;
      return { pos: vlerp(v.from, v.to, u), look: vlerp(v.lookFrom, v.lookTo, u), fov: lerp(v.fovFrom, v.fovTo, u), roll: v.roll };
    }
    const u = clamp01((t - shot.t0) / Math.max(1e-6, shot.t1 - shot.t0));
    const e = EASE[shot.ease](u);
    const S = subjectState(M, shot.subject, t);
    const az = lerp(shot.az0, shot.az1, e), el = lerp(shot.el0, shot.el1, e);
    let fov = lerp(shot.fov0, shot.fov1, e);
    const frac = lerp(SIZE_FRAC[shot.size0] || 0.58, SIZE_FRAC[shot.size1] || 0.58, e);
    const tanH = Math.tan(fov * DEG / 2);
    let d = S.h / (frac * 2 * tanH);
    const want = d;
    const fa = Math.atan2(S.fwd[0], S.fwd[2]);
    const th = fa + az * DEG, elr = el * DEG;
    const C = [S.pos[0], S.pos[1] + S.h * 0.5, S.pos[2]];
    let pos = [C[0] + Math.cos(elr) * Math.sin(th) * d, C[1] + Math.sin(elr) * d, C[2] + Math.cos(elr) * Math.cos(th) * d];
    // The camera may only leave its set through a through_door move: its "home" is the set it
    // starts the shot in (the destination set for door moves and cuts).
    if (!shot._home) {
      const idx = M.shots.indexOf(shot);
      if ((shot.move === 'through_door' || shot.move === 'cut' || shot.move === 'fade') && shot.set && M.setsById[shot.set]) shot._home = M.setsById[shot.set];
      else if (idx > 0) shot._home = M.setAt(poseInShot(M, idx - 1, shot.t0).pos);
      else shot._home = M.setAt(S.pos);
    }
    const set = shot._home;
    if (!shot.free && set && set.kind !== 'builtin') {
      pos = clampToSet(M, pos, set);
      // furniture: never stand in it, and never let it sit between the lens and the subject
      const head = [S.pos[0], S.pos[1] + S.h * 0.93, S.pos[2]], chest = [S.pos[0], S.pos[1] + S.h * 0.6, S.pos[2]];
      for (let i = 0; i < 14; i++) {
        let bad = propBlocks(M, pos, 0.6);
        if (!bad) {
          const a = sightBlocked(M, pos, head, t), b = sightBlocked(M, pos, chest, t);
          bad = (a && a.kind === 'prop') ? a : ((b && b.kind === 'prop') ? b : null);
        }
        if (!bad) break;
        if (Math.abs(pos[0] - set.origin[0]) < 0.35) { pos[1] = Math.min((set.size[1] || 9.5) - 0.8, pos[1] + 0.6); continue; }
        pos[0] = set.origin[0] + (pos[0] - set.origin[0]) * 0.86;
      }
      const dAct = Math.max(0.5, dist(pos, C));
      if (dAct < want - 1e-6) {
        const need = 2 * Math.atan(S.h / (frac * 2 * dAct)) / DEG;
        fov = clamp(Math.max(fov, need), 18, 62);
      }
    }
    const seen = sightThroughPortal(M, pos, S, want);
    if (seen) {
      pos = seen;
      const dAct = Math.max(0.5, dist(pos, C));
      if (dAct < want - 1e-6) {
        const need = 2 * Math.atan(S.h / (frac * 2 * dAct)) / DEG;
        fov = clamp(Math.max(fov, need), 18, 62);
      }
    }
    if (pos[1] < (set ? set.floorY : 0) + 0.5) pos[1] = (set ? set.floorY : 0) + 0.5;
    const pose = aimPose(pos, [S.pos[0], S.pos[1] + S.h, S.pos[2]], fov, shot.roll, M.aspect, shot.lead, 1 - 2 * shot.headroom);
    if (shot.move === 'through_door' && shot.portal && !baseOnly) {
      if (!shot._p0) {
        // a dolly path planned once: where the camera starts, the doorway, and where it ends
        const idx = M.shots.indexOf(shot);
        shot._p0 = idx > 0 ? poseInShot(M, idx - 1, shot.t0) : pose;
        shot._end = shotTarget(M, shot, shot.t1, true);
      }
      const p = shot.portal;
      const P0 = shot._p0.pos, E = shot._end.pos, L0 = shot._p0.look;
      const A = M.setsById[p.from], B = M.setsById[p.to];
      const dirZ = A && B ? (Math.sign(B.origin[2] - A.origin[2]) || -1) : -1;
      const doorY = clamp(P0[1], 3.2, 5.2);
      const wOff = clamp((P0[2] - p.z) * -dirZ, 0.5, 1.7);
      const W = [p.x, doorY, p.z - dirZ * wOff], D = [p.x, doorY, p.z + dirZ * 1.3];
      const posPath = catmull([P0, W, D, E], EASE.inout(u));
      const fov = lerp(shot._p0.fov, shot._end.fov, e);
      const roll = lerp(shot._p0.roll || 0, shot._end.roll, e);
      const aim = aimPose(posPath, [S.pos[0], S.pos[1] + S.h, S.pos[2]], fov, roll, M.aspect, shot.lead, 1 - 2 * shot.headroom);
      pose.pos = posPath;
      pose.fov = fov;
      pose.roll = roll;
      pose.look = vlerp(L0, aim.look, smooth(0, Number(M.spec && M.spec.version) >= 3 ? 0.28 : 0.45, u));
    }
    return pose;
  }

  // A blended path can still cut through furniture, or pass behind it: slide the lens clear of
  // whatever is in the way (shortest way out of its footprint) instead of filming the prop.
  function clearBlended(M, pose, shot, t) {
    const set = shot._home || M.setAt(pose.pos);
    if (!set || set.kind === 'builtin') return;
    const S = shot.subject ? subjectState(M, shot.subject, t) : null;
    const head = S ? [S.pos[0], S.pos[1] + S.h * 0.93, S.pos[2]] : null, chest = S ? [S.pos[0], S.pos[1] + S.h * 0.6, S.pos[2]] : null;
    for (let i = 0; i < 10; i++) {
      let hit = propBlocks(M, pose.pos, 0.6);
      if (!hit && head) {
        const a = sightBlocked(M, pose.pos, head, t), b = sightBlocked(M, pose.pos, chest, t);
        const q = (a && a.kind === 'prop') ? a : ((b && b.kind === 'prop') ? b : null);
        if (q) hit = M.propById(q.prop);
      }
      if (!hit) break;
      const dx = pose.pos[0] - hit.pos[0], dz = pose.pos[2] - hit.pos[2];
      const ex = hit.hx + 0.65 - Math.abs(dx), ez = hit.hz + 0.65 - Math.abs(dz);
      if (ex < ez) pose.pos[0] += (dx >= 0 ? 1 : -1) * (ex + 0.02);
      else pose.pos[2] += (dz >= 0 ? 1 : -1) * (ez + 0.02);
    }
  }

  function mixPose(a, b, w, arc) {
    const chord = sub(b.pos, a.pos);
    let pos = vlerp(a.pos, b.pos, w);
    if (arc) {
      const side = norm(cross(chord, [0, 1, 0]));
      const l = len(chord);
      if (l > 1e-6) pos = add(pos, mul(side, Math.sin(Math.PI * w) * arc * l));
    }
    // the look target is blended as a DIRECTION, so a whip pan turns at a bounded angular speed
    const dir = slerpVec(norm(sub(a.look, a.pos)), norm(sub(b.look, b.pos)), w);
    return { pos, look: add(pos, mul(dir, 10)), fov: lerp(a.fov, b.fov, w), roll: lerp(a.roll || 0, b.roll || 0, w) };
  }

  function transitionAlpha(M, t) {
    let alpha = 0;
    (M.shots || []).forEach(shot => {
      if (shot.move !== 'fade') return;
      const d = Math.min(shot.transitionDuration || 0.72, shot.t1 - shot.t0);
      const p = clamp01((t - shot.t0) / Math.max(0.2, d));
      const a = p < 0.5 ? smooth(0, 0.5, p) : 1 - smooth(0.5, 1, p);
      alpha = Math.max(alpha, a);
    });
    return alpha;
  }

  function poseInShot(M, k, t) {
    const shot = M.shots[k];
    if (shot.move === 'fade' && k > 0) {
      const d = Math.min(shot.transitionDuration || 0.72, shot.t1 - shot.t0);
      return t < shot.t0 + d * 0.5 ? poseInShot(M, k - 1, t) : shotTarget(M, shot, t);
    }
    const tgt = shotTarget(M, shot, t);
    if (k === 0 || shot.move === 'cut' || shot.move === 'fade' || shot.blend <= 0) return tgt;
    const defaultEase = shot.move === 'snap_zoom' ? 'outExpo' : 'inout';
    const w = (EASE[shot.ease] || EASE[defaultEase])(clamp01((t - shot.t0) / shot.blend));
    if (w >= 1) return tgt;
    const pose = mixPose(poseInShot(M, k - 1, t), tgt, w, shot.arc);
    clearBlended(M, pose, shot, t);
    // the shot's own subject never leaves the frame through the top, even mid-move
    if (shot.subject && shot.subject.kind === 'actor') {
      const S = subjectState(M, shot.subject, t);
      const pr = project([S.pos[0], S.pos[1] + S.h, S.pos[2]], pose, M.aspect);
      if (pr && pr.y > 0.97 && Math.abs(pr.x) < 1.1) {
        const f = norm(sub(pose.look, pose.pos));
        const tanH = Math.tan(pose.fov * DEG / 2);
        const pitch = Math.asin(clamp(f[1], -1, 1)) + Math.atan((pr.y - 0.97) * tanH);
        const yaw = Math.atan2(f[0], f[2]);
        pose.look = add(pose.pos, [Math.sin(yaw) * Math.cos(pitch) * 10, Math.sin(pitch) * 10, Math.cos(yaw) * Math.cos(pitch) * 10]);
      }
    }
    return pose;
  }
  function cameraPose(M, t) {
    let k = 0;
    for (let i = 0; i < M.shots.length; i++) { if (t >= M.shots[i].t0) k = i; else break; }
    return poseInShot(M, k, t);
  }
  function shotAt(M, t) {
    let k = 0;
    for (let i = 0; i < M.shots.length; i++) { if (t >= M.shots[i].t0) k = i; else break; }
    return M.shots[k];
  }

  // ---------------------------------------------------------------------------
  // doors: scheduled from real crossing times
  // ---------------------------------------------------------------------------
  function buildDoors(M) {
    const doors = {};
    M.portals.forEach(p => { if (p.leaf) doors[p.id] = { id: p.id, portal: p, events: [] }; });
    M.beats.forEach((beat, bi) => {
      const d = beat.door || beat.doors;
      if (!d) return;
      (Array.isArray(d) ? d : [d]).forEach(e => {
        const pb = bi > 0 ? M.beats[bi - 1].set : null;
        const pid = e.id || (pb && M.portalBetween(pb, beat.set) ? M.portalBetween(pb, beat.set).id : null);
        if (!pid || !doors[pid]) return;
        const open = e.openAt !== undefined ? Number(e.openAt) : (e.open !== undefined ? beat.start + Number(e.open) : beat.start);
        const close = e.closeAt !== undefined ? Number(e.closeAt) : (e.close !== undefined ? beat.start + Number(e.close) : null);
        doors[pid].events.push({ open, close, manual: true });
      });
    });
    const doorCrossings = M.crossings();
    Object.keys(doors).forEach(pid => {
      const d = doors[pid];
      const list = doorCrossings.filter(c => c.portal === pid);
      if (!list.length) return;
      const minT = Math.min.apply(null, list.map(c => c.time));
      const maxT = Math.max.apply(null, list.map(c => c.time));
      if (d.events.some(e => e.manual)) { d.auto = { open: minT - 1.0, close: maxT + 0.9 }; return; }
      d.events.push({ open: Math.max(0, minT - 1.0), close: maxT + 0.9, manual: false });
    });
    M.doors = doors;
  }

  function doorOpen(M, id, t) {
    const d = M.doors ? M.doors[id] : null;
    if (!d) return 1;
    let v = 0;
    d.events.forEach(ev => {
      let o = smooth(ev.open, ev.open + RULES.doorSwing, t);
      if (ev.close !== null && ev.close !== undefined) o *= 1 - smooth(ev.close, ev.close + RULES.doorSwing, t);
      v = Math.max(v, o);
    });
    return v;
  }

  function crossings(M) {
    if (M._cross) return M._cross;
    const out = [];
    const N = Math.max(1, Math.round(M.duration * M.fps));
    const dt = 1 / M.fps;
    const test = (getPos, kind, id) => {
      let prev = getPos(0);
      for (let f = 1; f <= N; f++) {
        const t = Math.min(M.duration, f * dt);
        const p = getPos(t);
        M.portals.forEach(portal => {
          if ((prev[2] - portal.z) * (p[2] - portal.z) < 0) {
            const tt = (portal.z - prev[2]) / (p[2] - prev[2]);
            const x = lerp(prev[0], p[0], tt);
            if (Math.abs(x - portal.x) < portal.width / 2 + 0.4) out.push({ portal: portal.id, time: t - dt * (1 - tt), kind, id });
          }
        });
        prev = p;
      }
    };
    M.actorOrder.forEach(id => { if (M.actors[id].segments.length) test(t => actorState(M, id, t).pos, 'actor', id); });
    test(t => cameraPose(M, t).pos, 'camera', 'camera');
    M._cross = out;
    return out;
  }

  // ---------------------------------------------------------------------------
  // finish: helpers the renderer and the audit share
  // ---------------------------------------------------------------------------
  function attachHelpers(M) {
    M.setAt = pos => {
      let best = M.sets[0], bd = 1e9;
      M.sets.forEach(s => {
        const dz = pos[2] < s.zMin ? s.zMin - pos[2] : (pos[2] > s.zMax ? pos[2] - s.zMax : 0);
        const dx = Math.max(0, Math.abs(pos[0] - s.origin[0]) - s.size[0] / 2);
        const d = dz + dx;
        if (d < bd) { bd = d; best = s; }
      });
      return best;
    };
    M.portalBetween = (a, b) => {
      const direct = M.portals.find(p => p.from === a && p.to === b);
      if (direct) return direct;
      const reverse = M.portals.find(p => p.from === b && p.to === a);
      return reverse ? Object.assign({}, reverse, { from: a, to: b, reverse: !reverse.reverse }) : null;
    };
    M.beatAt = t => {
      let b = M.beats[0];
      for (let i = 0; i < M.beats.length; i++) { if (t >= M.beats[i].start) b = M.beats[i]; else break; }
      return b;
    };
    M.wordAt = t => {
      let w = null;
      for (let i = 0; i < M.words.length; i++) { if (t >= M.words[i].start) w = M.words[i]; else break; }
      return w;
    };
    M.actorState = (id, t) => actorState(M, id, t);
    M.actorVisible = (id, t) => actorVisible(M, id, t);
    M.transitionAlpha = t => transitionAlpha(M, t);
    M.cameraPose = t => cameraPose(M, t);
    M.shotAt = t => shotAt(M, t);
    M.doorOpen = (id, t) => doorOpen(M, id, t);
    M.dynPropState = (id, t) => dynPropState(M, id, t);
    M.crossings = () => crossings(M);
    M.project = (p, cam) => project(p, cam, M.aspect);
  }

  function finishModel(M) {
    // Full color is the default so scenes read vividly from frame 0; use explicit splashAt for graphite->color reveals,
    // or beat.filter ("retro_tv" | "vintage" | "bw" | "sepia") for monochrome/archival backstories.
    M.splashAt = (M.spec.splashAt !== undefined && M.spec.splashAt !== null) ? Number(M.spec.splashAt) : null;
    M.colorProgress = t => {
      const b = M.beatAt(t);
      if (b && b.filter && b.filter !== 'none') return 0;
      return M.splashAt === null ? 1 : (t >= M.splashAt + 0.22 ? smooth(M.splashAt + 0.22, M.splashAt + 0.6, t) : 0);
    };
    M.moodAt = t => M.beatAt(t).mood || 'neutral';
    // auto-reaction: the framed face must change on the reveal
    M.beats.forEach((beat, bi) => {
      if (beat.revealTime === null) return;
      const shot = M.shots.filter(s => s.beat === bi && s.t1 <= beat.revealTime + 1e-6).pop() || M.shots.find(s => s.beat === bi);
      const who = (beat.revealSubject && M.actors[beat.revealSubject]) ? beat.revealSubject : (shot && shot.subject && (shot.subject.kind === 'actor' || shot.subject.kind === 'face') ? shot.subject.id : null);
      if (!who) return;
      const a = M.actors[who];
      const seg = a.segments.find(s => s.beat === bi && s.t0 <= beat.revealTime + 1e-6 && s.t1 >= beat.revealTime - 1e-6);
      if (!seg || !M.actorVisible(who, beat.revealTime)) return;
      const tw = beat.revealTime;
      const reacts = seg.exprSpans.some(x => x.expr !== 'neutral' && Math.abs(x.t0 - tw) <= 0.7) || seg.exprSpans.some(x => x.expr !== 'neutral' && x.t0 <= tw && x.t1 >= tw);
      if (reacts) return;
      const mood = beat.mood || 'neutral';
      const expr = mood === 'positive' ? 'happy' : (mood === 'sadness' ? 'sad' : 'shock');
      const at = Math.max(seg.t0, tw - 0.2);
      seg.exprAfter = expr; seg.exprAt = at; seg.exprEnd = expr;
      seg.exprSpans = [{ t0: seg.t0, t1: at, expr: seg.expr }, { t0: at, t1: seg.t1, expr }];
      M.fixes.push({ code: 'FACE_FLAT', beat: bi, time: tw, message: `No face reaction on the reveal in beat ${bi}; engine set "${expr}" on ${a.id}.` });
    });
  }

  // ---------------------------------------------------------------------------
  // audit — sample every frame, report measured numbers
  // ---------------------------------------------------------------------------
  function audit(M, options) {
    options = options || {};
    const V = [];
    const V3_NARRATION_BANS = { NARRATION_UNSEEN_PROP: 1, NARRATION_ACTION_MISMATCH: 1, MACRO_EVENT_UNSHOWN: 1, DECORATIVE_SCREEN_ONLY: 1, SETPIECE_SYNC_MISMATCH: 1 };
    const isV3Strict = Number(M.spec && M.spec.version) >= 3;
    const viol = (code, o) => {
      const baseSev = (isV3Strict && V3_NARRATION_BANS[code]) ? 'ban' : (SEVERITY[code] || 'warn');
      V.push(Object.assign({ code, severity: baseSev, beat: -1, time: -1, message: '', measured: null, fixed: false }, o));
    };
    const fps = M.fps, N = Math.max(1, Math.round(M.duration * fps)), dt = 1 / fps;
    const spec = M.spec;
    const castIds = M.actorOrder.filter(id => !M.actors[id].isExtra);

    // ---- idea / world
    if (!spec.idea || !spec.idea.premise || !spec.idea.signature) viol('MISSING_IDEA', { message: 'Storyboard has no idea block (premise + world + signature). This is what stops template reuse.' });
    const customRooms = M.sets.filter(s => s.kind === 'room' && s.room && Object.keys(s.room).length > 0);
    if (!customRooms.length) viol('TEMPLATE_REUSE', { message: 'No custom room set: every set is a preset. Build the world with sets.<id>.room + props.' });
    const kitTypes = {};
    M.staticProps.forEach(p => { kitTypes[p.type] = 1; });
    if (Object.keys(kitTypes).length < RULES.minKitProps) viol('THIN_WORLD', { message: `Only ${Object.keys(kitTypes).length} distinct prop types in the world (want ${RULES.minKitProps}+).` });
    customRooms.forEach(s => {
      const propsInSet = M.staticProps.filter(p => p.set === s.id);
      if (propsInSet.length < 4) {
        viol('SPARSE_SET', {
          message: `Custom set "${s.id}" only has ${propsInSet.length} background props (want 4+ plus architectural details like room.windows, room.arch, room.floorPattern, or room.horizon so scenery feels rich and intentional).`,
          measured: { set: s.id, propCount: propsInSet.length }
        });
      }
    });
    // ---- room shell variety: catch copy-pasted identical plain box rooms across sets
    const interiorRooms = customRooms.filter(s => !s.room.exterior);
    for (let i = 0; i < interiorRooms.length; i++) {
      for (let j = i + 1; j < interiorRooms.length; j++) {
        const a = interiorRooms[i], b = interiorRooms[j];
        const sa = a.room.size || [18, 9.5, 20], sb = b.room.size || [18, 9.5, 20];
        const sameSize = Math.abs(sa[0] - sb[0]) <= 1.5 && Math.abs(sa[1] - sb[1]) <= 1.0 && Math.abs(sa[2] - sb[2]) <= 1.5;
        const archA = a.room.arch || a.room.style || 'plain', archB = b.room.arch || b.room.style || 'plain';
        const floorA = a.room.floorPattern || 'plain', floorB = b.room.floorPattern || 'plain';
        const skyA = Boolean(a.room.skylight), skyB = Boolean(b.room.skylight);
        if (sameSize && archA === archB && floorA === floorB && skyA === skyB) {
          viol('IDENTICAL_ROOM_SHELLS', {
            message: `Custom rooms "${a.id}" and "${b.id}" reuse the same ${sa[0]}x${sa[1]}x${sa[2]} (${archA}) box shell. Vary room proportions, set room.arch (gallery/industrial/vault/studio), room.floorPattern, room.skylight, or mix in an exterior set so spaces do not look copy-pasted.`,
            measured: { a: a.id, b: b.id, sizeA: sa, sizeB: sb, arch: archA }
          });
        }
      }
    }
    M.warnings.forEach(w => viol(w.code, { beat: w.beat, message: w.message }));

    // ---- semantic camera coverage: movement around the same actor is not automatically a new story image
    const actorFocus = new Map();
    let totalShotTime = 0;
    M.shots.forEach(shot => {
      const dur = Math.max(0, shot.t1 - shot.t0);
      totalShotTime += dur;
      if (!shot.subject || (shot.subject.kind !== 'actor' && shot.subject.kind !== 'face')) return;
      const id = shot.subject.id;
      const row = actorFocus.get(id) || { duration: 0, shots: 0 };
      row.duration += dur;
      row.shots++;
      actorFocus.set(id, row);
    });
    const dominantFocus = Array.from(actorFocus.entries()).sort((a, b) => b[1].duration - a[1].duration)[0];
    if (dominantFocus && M.beats.length >= 4 && M.sets.length >= 2 && M.shots.length >= 8 && totalShotTime > 0) {
      const [id, row] = dominantFocus;
      const share = row.duration / totalShotTime;
      if (share >= 0.62) {
        viol('SUBJECT_MONOTONY', {
          message: `Camera focus stays on actor "${id}" for ${(share * 100).toFixed(0)}% of the runtime (${row.shots}/${M.shots.length} shots). Orbits, pushes, and angle changes around the same person are not new story coverage; when the narration names other events, objects, places, or people, plan visible evidence for those too.`,
          measured: { id, seconds: row.duration, share, shots: row.shots, totalShots: M.shots.length }
        });
      }
    }

    const estimatedTimingBeats = Number(M.spec.version) >= 3 ? [] : M.beats.filter(beat =>
      (Array.isArray(beat.words) && beat.words.length > 0 || beat.narration || beat.text) &&
      !(Array.isArray(beat.wordTimings) && beat.wordTimings.length > 0)
    );
    if (estimatedTimingBeats.length) {
      const labels = estimatedTimingBeats.map(beat => beat.index).join(', ');
      viol('WORD_TIMING_ESTIMATED', {
        message: `Beat(s) ${labels} lack exact wordTimings; captions are distributed from beat duration and cannot be called audio-synchronized.`,
        measured: { beats: estimatedTimingBeats.map(beat => beat.index) }
      });
    }

    // ---- captions
    const seenWord = {};
    const allowedRepeats = new Set((spec.allowRepeatedWords || []).map(normWord));
    for (let i = 0; i < M.words.length; i++) {
      const w = M.words[i], n = normWord(w.word);
      if (i > 0 && normWord(M.words[i - 1].word) === n) viol('DUPLICATE_WORD', { beat: w.beat, time: w.start, message: `Caption shows "${w.word}" twice in a row.`, measured: { word: w.word } });
      else if (Number(spec.version) < 3 && seenWord[n] && !FUNCTION_WORDS[n] && !allowedRepeats.has(n)) viol('REPEAT_WORD', { beat: w.beat, time: w.start, message: `Caption word "${w.word}" already appeared at ${seenWord[n].toFixed(2)}s.`, measured: { word: w.word, first: seenWord[n] } });
      seenWord[n] = w.start;
      if (w.end - w.start < RULES.minWordSeconds) viol('WORD_TOO_FAST', { beat: w.beat, time: w.start, message: `Caption word "${w.word}" is on screen for ${(w.end - w.start).toFixed(3)}s.`, measured: { seconds: w.end - w.start } });
    }

    // ---- frame sampling
    let prevCam = null, cuts = 0, maxStep = 0, maxStepInfo = null;
    let stillStart = -1, stillMax = 0, stillAt = -1;
    const prevActor = {};
    const back = {}, flat = {}, crop = {}, face = {}, slide = {}, occ = {};
    const events = [0];
    const camSamples = [];
    let firstMotion = -1;
    for (let f = 0; f <= N; f++) {
      const t = Math.min(M.duration - 1e-6, f * dt);
      const cam = M.cameraPose(t);
      camSamples.push(cam);
      const camSet = M.setAt(cam.pos);
      let motion = false;
      const inFadeWin = M.shots.some(s => s.move === 'fade' && t >= s.t0 - dt && t <= s.t1 + dt);
      if (prevCam) {
        const step = dist(cam.pos, prevCam.pos);
        const fa = norm(sub(cam.look, cam.pos)), fb = norm(sub(prevCam.look, prevCam.pos));
        const rot = Math.acos(clamp(dot(fa, fb), -1, 1)) / DEG;
        const fovStep = Math.abs(cam.fov - prevCam.fov);
        if (step > RULES.stillSpeed || rot > 0.02 || fovStep > 0.01) { motion = true; if (firstMotion < 0) firstMotion = t; }
        const maskedCut = inFadeWin || M.transitionAlpha(t) > 0.9 || M.transitionAlpha(Math.max(0, t - dt)) > 0.9;
        if (!maskedCut && (step > RULES.cutStep || rot > RULES.cutRot || fovStep > RULES.cutFov)) {
          cuts++;
          viol('CUT', { time: t, beat: M.beatAt(t).index, message: `Camera cut at ${t.toFixed(2)}s (jump ${step.toFixed(2)}u, ${rot.toFixed(1)} deg, fov ${fovStep.toFixed(1)}).`, measured: { step, rot, fovStep } });
        }
        const sh = M.shotAt(t);
        if (sh && t - sh.t0 >= 0 && t - sh.t0 < dt + 1e-6) events.push(t);
      }
      const shotNow = M.shotAt(t);
      // Intentional fade/blackout transitions can briefly cross walls; do not treat concealed frames as a visual defect.
      if (M.transitionAlpha(t) <= 0.1 && shotNow && shotNow.subject && (!(shotNow.subject.kind === 'actor' || shotNow.subject.kind === 'face') || M.actorVisible(shotNow.subject.id, t))) {
        const S = subjectState(M, shotNow.subject, t);
        if (S) {
          const head = [S.pos[0], S.pos[1] + S.h * 0.95, S.pos[2]];
          const chest = [S.pos[0], S.pos[1] + S.h * 0.6, S.pos[2]];
          const side = norm(cross(sub(head, cam.pos), [0, 1, 0]));
          const rays = [head, chest, add(chest, mul(side, 0.7)), add(chest, mul(side, -0.7))];
          let bad = null;
          for (let i = 0; i < rays.length && !bad; i++) bad = sightBlocked(M, cam.pos, rays[i], t);
          if (bad) {
            const key = `${shotNow.t0}|${shotNow.subject.id || 'point'}`;
            const cur = occ[key] || (occ[key] = { t0: t, t1: t, n: 0, beat: shotNow.beat, bad, subj: shotNow.subject.id || 'The reveal point' });
            cur.t1 = t; cur.n += dt;
          }
        }
      }
      castIds.forEach(id => {
        const st = M.actorState(id, t);
        if (!st) return;
        const p = prevActor[id];
        if (p) {
          const step = dist(st.pos, p.pos);
          if (step > maxStep) { maxStep = step; maxStepInfo = { id, time: t, from: p.pos, to: st.pos }; }
          if (step > RULES.teleportPerFrame && !inFadeWin && M.transitionAlpha(t) <= 0.1 && M.transitionAlpha(Math.max(0, t - dt)) <= 0.1) viol('TELEPORT', { time: t, beat: st.beat, message: `${id} jumps ${step.toFixed(2)}u in one frame at ${t.toFixed(2)}s (limit ${RULES.teleportPerFrame}u).`, measured: { id, step, from: p.pos, to: st.pos } });
          if (step > RULES.stillSpeed) motion = true;
          if (st.action !== p.action || st.expr !== p.expr) { motion = true; events.push(t); }
          if (st.blendWeight > 0.001 && st.blendWeight < 0.999) motion = true;
          if (st.speed > RULES.parkedSlideSpeed && isParked(st.declared)) {
            const k = `${id}|${st.beat}`;
            const cur = slide[k] || (slide[k] = { id, beat: st.beat, declared: st.declared, t0: t, t1: t, speed: 0 });
            cur.t1 = t; cur.speed = Math.max(cur.speed, st.speed);
          }
        }
        prevActor[id] = st;
        // view + framing
        const headTop = [st.pos[0], st.pos[1] + M.actors[id].height, st.pos[2]];
        const headC = [st.pos[0], st.pos[1] + M.actors[id].height * 0.93, st.pos[2]];
        const ph = project(headTop, cam, M.aspect), pc = project(headC, cam, M.aspect), pf = project(st.pos, cam, M.aspect);
        if (!pc || !ph || !M.actorVisible(id, t) || M.transitionAlpha(t) > 0.1) return;
        // an actor behind a wall or furniture is not "framed": only judge what the camera can see
        if (sightBlocked(M, cam.pos, headC, t)) return;
        const framed = Math.abs(pc.x) <= 1 - 2 * RULES.sideSafe && pc.y <= 0.98 && pc.y >= -1 + 2 * RULES.subtitleRoom;
        if (framed) {
          const deg = viewAngleDeg(st.pos, st.fwd, cam.pos);
          const shotAllowsBack = Boolean((M.shotAt(t) && M.shotAt(t).allowBackView) || M.transitionAlpha(t) > 0.1);
          if (!shotAllowsBack && Math.abs(deg) > 128) { back[id] = back[id] || { t0: t, t1: t, n: 0 }; back[id].t1 = t; back[id].n += dt; }
          if (!shotAllowsBack && Math.abs(deg) >= 78 && Math.abs(deg) <= 102) { flat[id] = flat[id] || { t0: t, t1: t, n: 0 }; flat[id].t1 = t; flat[id].n += dt; }
          if (pc.y < -1 + 2 * RULES.subtitleRoom + 0.04) face[id] = face[id] || { t0: t, t1: t };
          if (face[id]) face[id].t1 = t;
        }
        const isPropClose = Boolean(shotNow && shotNow.subject && shotNow.subject.ref && String(shotNow.subject.ref).indexOf('prop:') === 0);
        const focus = isPropClose ? '__prop__' : (shotNow && (shotNow.subject.kind === 'actor' || shotNow.subject.kind === 'face') ? shotNow.subject.id : null);
        // A close-up may intentionally crop background cast; only police headroom for its named subject.
        // Point/group shots still evaluate every visible actor, so ensemble framing stays strict.
        if ((!focus || focus === id) && Math.abs(pc.x) < 0.96 && ph.y > 0.985) { crop[id] = crop[id] || { t0: t, t1: t, n: 0 }; crop[id].t1 = t; crop[id].n += dt; }
      });
      Object.keys(M.doors).forEach(pid => { if (f > 0 && Math.abs(M.doorOpen(pid, t) - M.doorOpen(pid, t - dt)) > 0.002) { motion = true; events.push(t); } });
      if (!motion) { if (stillStart < 0) stillStart = t; }
      else {
        if (stillStart >= 0 && t - stillStart > stillMax) { stillMax = t - stillStart; stillAt = stillStart; }
        stillStart = -1;
      }
      prevCam = cam;
    }
    Object.keys(occ).forEach(k => {
      const o = occ[k];
      if (o.n < 0.2) return;
      const what = o.bad.kind === 'prop' ? `${o.bad.type} "${o.bad.prop}"` : (o.bad.kind === 'door' ? `the closed door ${o.bad.portal}` : `the wall beside door ${o.bad.portal}`);
      viol(o.bad.kind === 'door' ? 'DOOR_BLOCKS_VIEW' : 'OCCLUDED', { time: o.t0, beat: o.beat, message: `${o.subj} is hidden from the camera by ${what} (${o.t0.toFixed(2)}-${o.t1.toFixed(2)}s).`, measured: o });
    });
    M.shots.filter(sh => sh.move === 'whip' && !sh.allowBackView && !sh.allowWideWhip).forEach(sh => {
      const a = M.cameraPose(sh.t0 + 1e-4), b = M.cameraPose(sh.t1 - 1e-4);
      const fa = norm(sub(a.look, a.pos)), fb = norm(sub(b.look, b.pos));
      const rot = Math.acos(clamp(dot(fa, fb), -1, 1)) / DEG;
      if (rot > RULES.whipMaxDeg) viol('WHIP_WIDE', { time: sh.t0, beat: sh.beat, message: `Whip pan turns ${rot.toFixed(0)} deg (limit ${RULES.whipMaxDeg}); re-stage so the reveal sits nearer the subject, or use an orbit.`, measured: { deg: rot } });
    });
    Object.keys(slide).forEach(k => { const v = slide[k]; viol('PARKED_SLIDE', { time: v.t0, beat: v.beat, fixed: true, message: `${v.id} is declared "${v.declared}" while moving up to ${v.speed.toFixed(2)}u/s (${v.t0.toFixed(2)}-${v.t1.toFixed(2)}s); engine walks instead.`, measured: { id: v.id, declared: v.declared, speed: v.speed, from: v.t0, to: v.t1 } }); });
    if (stillStart >= 0 && M.duration - stillStart > stillMax) { stillMax = M.duration - stillStart; stillAt = stillStart; }
    if (stillMax > RULES.maxStillSeconds) viol('STILL_SPAN', { time: stillAt, beat: M.beatAt(stillAt).index, message: `Picture is frozen for ${stillMax.toFixed(2)}s from ${stillAt.toFixed(2)}s (limit ${RULES.maxStillSeconds}s).`, measured: { seconds: stillMax, start: stillAt } });
    if (cuts > RULES.maxCuts) viol('CUT', { message: `${cuts} cuts in the short (limit ${RULES.maxCuts}). The camera must move, not cut.`, measured: { cuts } });
    else if (cuts === 1) viol('CUT', { severity: 'warn', message: '1 cut used (allowed, but a move would carry retention better).', measured: { cuts } });

    Object.keys(back).forEach(id => { const b = back[id]; if (b.n > RULES.maxBackView) viol('BACK_VIEW', { time: b.t0, beat: M.beatAt(b.t0).index, message: `${id} is framed from behind for ${b.n.toFixed(2)}s (${b.t0.toFixed(2)}-${b.t1.toFixed(2)}s). Front or 3/4 front only.`, measured: { id, seconds: b.n } }); });
    Object.keys(flat).forEach(id => { const b = flat[id]; if (b.n > RULES.maxFlatProfile) viol('FLAT_PROFILE', { time: b.t0, beat: M.beatAt(b.t0).index, message: `${id} sits in a flat 90-degree profile for ${b.n.toFixed(2)}s (${b.t0.toFixed(2)}-${b.t1.toFixed(2)}s).`, measured: { id, seconds: b.n } }); });
    Object.keys(crop).forEach(id => { const b = crop[id]; if (b.n < 0.25) return; viol('HEAD_CROP', { time: b.t0, beat: M.beatAt(b.t0).index, message: `${id}'s head is cropped by the frame (${b.t0.toFixed(2)}-${b.t1.toFixed(2)}s).`, measured: { id, from: b.t0, to: b.t1 } }); });
    Object.keys(face).forEach(id => { const b = face[id]; viol('SUBTITLE_OVER_FACE', { time: b.t0, beat: M.beatAt(b.t0).index, message: `${id}'s face sits in the caption zone (${b.t0.toFixed(2)}-${b.t1.toFixed(2)}s).`, measured: { id, from: b.t0, to: b.t1 } }); });

    // ---- hook rhythm
    const hookEnd = Math.min(M.hookSeconds, M.duration);
    const rawEvents = events.filter(e => e <= hookEnd + 1e-6).sort((a, b) => a - b);
    const hev = [];
    rawEvents.forEach(e => { if (!hev.length || e - hev[hev.length - 1] >= 0.6) hev.push(e); });
    for (let i = 1; i < hev.length; i++) {
      const gap = hev[i] - hev[i - 1];
      if (gap > RULES.hookGapMax + 1e-6) viol('HOOK_GAP', { time: hev[i - 1], beat: M.beatAt(hev[i - 1]).index, message: `Hook goes ${gap.toFixed(2)}s without a change (${hev[i - 1].toFixed(2)}-${hev[i].toFixed(2)}s); limit ${RULES.hookGapMax}s.`, measured: { gap, from: hev[i - 1], to: hev[i] } });
      else if (gap < RULES.hookGapMin - 1e-6) viol('HOOK_TOO_FAST', { time: hev[i - 1], message: `Hook changes after only ${gap.toFixed(2)}s (${hev[i - 1].toFixed(2)}-${hev[i].toFixed(2)}s); keep ${RULES.hookGapMin}-${RULES.hookGapMax}s.`, measured: { gap } });
    }
    if (firstMotion < 0 || firstMotion > 0.5) viol('HOOK_GAP', { time: 0, message: `Nothing moves until ${firstMotion < 0 ? 'the end' : firstMotion.toFixed(2) + 's'}; the first frame must already be in motion.`, measured: { firstMotion } });

    // ---- linear zoom windows
    const win = Math.round(RULES.linearZoomSeconds * fps);
    let lastFlag = -1e9;
    for (let f0 = 0; f0 + win < camSamples.length; f0 += Math.round(fps * 0.5)) {
      const a = camSamples[f0], b = camSamples[f0 + win];
      const chord = sub(b.pos, a.pos);
      const L = len(chord);
      if (L < 1.2) continue;
      let pathLen = 0, speedSum = 0, speedSq = 0;
      for (let k = f0 + 1; k <= f0 + win; k++) { const s = dist(camSamples[k].pos, camSamples[k - 1].pos); pathLen += s; speedSum += s; speedSq += s * s; }
      const mean = speedSum / win;
      const cv = mean > 1e-9 ? Math.sqrt(Math.max(0, speedSq / win - mean * mean)) / mean : 0;
      const viewDir = norm(sub(vlerp(a.look, b.look, 0.5), vlerp(a.pos, b.pos, 0.5)));
      const lateral = Math.sqrt(Math.max(0, pathLen * pathLen - Math.pow(dot(chord, viewDir), 2)));
      const fovDelta = Math.abs(b.fov - a.fov);
      const yawA = Math.atan2(a.look[0] - a.pos[0], a.look[2] - a.pos[2]), yawB = Math.atan2(b.look[0] - b.pos[0], b.look[2] - b.pos[2]);
      let yaw = Math.abs(yawB - yawA); if (yaw > Math.PI) yaw = 2 * Math.PI - yaw;
      if (lateral / pathLen < 0.16 && yaw / DEG < 14 && fovDelta < 6 && cv < 0.35) {
        const t = f0 * dt;
        if (t - lastFlag < 2.0) continue;
        lastFlag = t;
        viol('LINEAR_ZOOM', { time: t, beat: M.beatAt(t).index, message: `Flat linear push from ${t.toFixed(2)}s to ${(t + RULES.linearZoomSeconds).toFixed(2)}s (${L.toFixed(2)}u dolly, ${(lateral / pathLen * 100).toFixed(0)}% parallax, ${(yaw / DEG).toFixed(0)} deg arc). Use orbit / low hero / snap zoom / angle change.`, measured: { dolly: L, parallax: lateral / pathLen, yawDeg: yaw / DEG, fovDelta, speedCv: cv } });
      }
    }

    M.shots.forEach(sh => {
      const dur = sh.t1 - sh.t0;
      if (dur < 2.2 || sh.move === 'through_door' || sh.move === 'fade' || sh.move === 'cut') return;
      const a = M.cameraPose(sh.t0 + 0.05), b = M.cameraPose(sh.t1 - 0.05);
      const fa = norm(sub(a.look, a.pos)), fb = norm(sub(b.look, b.pos));
      const rotation = Math.acos(clamp(dot(fa, fb), -1, 1)) / DEG;
      if (dist(a.pos, b.pos) < 0.85 && rotation < 8 && Math.abs(a.fov - b.fov) < 3)
        viol('CAMERA_STATIC', { severity: 'warn', time: sh.t0, beat: sh.beat, message: `Shot holds nearly the same camera position and angle for ${dur.toFixed(1)}s; add a motivated move or cutaway.`, measured: { duration: dur, move: sh.move } });
    });

    // ---- overspeed, bounds, clipping, doors
    M.actorOrder.forEach(id => {
      const a = M.actors[id];
      if (a.isExtra) return;
      a.segments.forEach(seg => {
        if (seg.vmax > (seg.loco === 'run' ? RULES.runSpeed : RULES.walkSpeed) + 0.05) viol('OVERSPEED', { time: seg.t0, beat: seg.beat, message: `${id} covers ${seg.len.toFixed(2)}u in ${(seg.t1 - seg.t0).toFixed(2)}s (${seg.vmax.toFixed(2)}u/s) — too fast for "${seg.loco}".`, measured: { id, speed: seg.vmax, len: seg.len } });
        for (let i = 1; i < seg.path.length; i++) {
          const p0 = seg.path[i - 1], p1 = seg.path[i];
          const l = dist(p0, p1), n = Math.max(1, Math.ceil(l / 0.3));
          for (let k = 0; k <= n; k++) {
            const p = vlerp(p0, p1, k / n);
            const set = M.setAt(p);
            const b = set.bounds;
            const nearPortal = M.portals.some(po => Math.abs(p[2] - po.z) < 2.6 && Math.abs(p[0] - po.x) < po.width / 2 + 0.4);
            if (!nearPortal && (p[0] < set.origin[0] + b.x[0] - 0.4 || p[0] > set.origin[0] + b.x[1] + 0.4 || p[2] < set.zMin - 0.4 || p[2] > set.zMax + 0.4)) {
              viol('OUT_OF_BOUNDS', { time: seg.t0, beat: seg.beat, severity: set.kind === 'builtin' ? 'warn' : 'ban', message: `${id} leaves set "${set.id}" at [${p[0].toFixed(1)}, ${p[2].toFixed(1)}].`, measured: { id, pos: p } });
              k = n + 1; i = seg.path.length;
            }
            const hit = propBlocks(M, p, RULES.actorRadius);
            const isFurniture = hit && (hit.type === 'bed' || hit.type === 'hospital_bed' || hit.type === 'sofa' || hit.type === 'chair');
            const seatedOnFurniture = isFurniture && (seg.action === 'wake_up' || seg.action === 'wake_stretch' || seg.action === 'sleep_bed' || seg.action === 'sit_sofa' || seg.action === 'sit_chair' || seg.action === 'check_phone' || dist(p, seg.P0) < 2.2);
            if (hit && !seatedOnFurniture) {
              viol('CLIP', { time: seg.t0, beat: seg.beat, message: `${id} walks through ${hit.type} "${hit.id}" at [${p[0].toFixed(1)}, ${p[2].toFixed(1)}].`, measured: { id, prop: hit.id, pos: p } });
              k = n + 1; i = seg.path.length;
            }
          }
        }
      });
    });
    for (let f = 0; f <= N; f += 2) {
      const t = Math.min(M.duration - 1e-6, f * dt);
      const cam = camSamples[f];
      const hit = propBlocks(M, cam.pos, 0.35);
      if (hit && cam.pos[1] < hit.pos[1] + hit.h + 0.3) { viol('CAMERA_CLIP', { time: t, beat: M.beatAt(t).index, message: `Camera passes through ${hit.type} "${hit.id}" at ${t.toFixed(2)}s.`, measured: { prop: hit.id } }); break; }
    }
    const doorCrossings = M.crossings();
    doorCrossings.forEach(c => {
      const d = M.doors[c.portal];
      if (!d) return;
      const open = M.doorOpen(c.portal, c.time);
      const ev = d.events.filter(e => e.open <= c.time).sort((a, b) => b.open - a.open)[0];
      if (open < RULES.doorOpenBy) viol(c.kind === 'camera' ? 'CAMERA_THROUGH_DOOR' : 'DOOR_LATE', { time: c.time, beat: M.beatAt(c.time).index, message: `${c.kind === 'camera' ? 'Camera' : c.id} reaches door ${c.portal} at ${c.time.toFixed(2)}s while it is only ${(open * 100).toFixed(0)}% open.`, measured: { open, time: c.time } });
      else if (ev && c.time - ev.open < RULES.doorLead) viol('DOOR_LATE', { time: c.time, beat: M.beatAt(c.time).index, message: `Door ${c.portal} starts opening only ${(c.time - ev.open).toFixed(2)}s before ${c.id} reaches it.`, measured: { lead: c.time - ev.open } });
      if (ev && c.kind === 'actor') {
        const st = M.actorState(c.id, ev.open);
        const po = d.portal;
        // Reaching for a knob is intentional contact choreography, not a collision. Keep the
        // clearance ban for walking/running actors, but don't reject a staged reach_door action.
        if (st && st.action !== 'reach_door' && Math.abs(st.pos[2] - po.z) < RULES.doorClear && Math.abs(st.pos[0] - po.x) < po.width) viol('DOOR_CLIP', { time: ev.open, beat: M.beatAt(ev.open).index, message: `Door ${c.portal} starts swinging while ${c.id} is ${Math.abs(st.pos[2] - po.z).toFixed(2)}u from it.`, measured: { distance: Math.abs(st.pos[2] - po.z) } });
      }
    });
    // A manual leaf swing scheduled long after everyone left can read as a distant, unrelated
    // character action. Compare it with the final actor OR camera crossing, not just beat timing.
    Object.entries(M.doors).forEach(([pid, door]) => {
      const lastCrossing = doorCrossings.filter(c => c.portal === pid).reduce((latest, c) => Math.max(latest, c.time), -Infinity);
      if (!Number.isFinite(lastCrossing)) return;
      door.events.forEach(ev => {
        if (!ev.manual || ev.close === null || ev.close === undefined) return;
        const lag = ev.close - lastCrossing;
        if (lag > RULES.doorCloseLag) viol('DOOR_CLOSE_LATE', {
          time: ev.close, beat: M.beatAt(ev.close).index,
          message: `Door ${pid} starts closing ${lag.toFixed(2)}s after the final crossing at ${lastCrossing.toFixed(2)}s; the distant swing may read as unrelated.`,
          measured: { portal: pid, close: ev.close, lastCrossing, lag }
        });
      });
    });

    // ---- props
    M.staticProps.forEach(p => {
      if (p.pos[1] > (M.setsById[p.set] ? M.setsById[p.set].floorY : 0) + 0.12 && !p.wall && !p.on) viol('FLOATING_PROP', { time: 0, message: `Prop "${p.id}" (${p.type}) floats at y=${p.pos[1].toFixed(2)} with nothing under it.`, measured: { id: p.id, y: p.pos[1] } });
    });
    Object.keys(M.dynProps).forEach(id => {
      const d = M.dynProps[id];
      const info = propInfo(M, d.type);
      if (info.unknown) viol('UNKNOWN_PROP', { message: `Unknown prop type "${d.type}" on prop "${id}".` });
      let prev = null;
      d.entries.forEach((e, i) => {
        if (e.fade !== undefined || e.opacity !== undefined) viol('GHOST_PROP', { time: e.start, beat: e.beat, message: `Prop "${id}" uses an opacity fade. Props are gripped, resting or falling — never faded.`, measured: { id } });
        const mode = e.drop ? 'drop' : (e.heldBy ? 'held' : (e.rest || e.at ? 'rest' : 'free'));
        if (mode === 'free') viol('FLOATING_PROP', { time: e.start, beat: e.beat, message: `Prop "${id}" has no heldBy / on / drop: it would float.`, measured: { id } });
        if (mode === 'held') {
          const a = M.actors[e.heldBy];
          if (!a) viol('UNKNOWN_ACTOR', { time: e.start, beat: e.beat, message: `Prop "${id}" is held by unknown actor "${e.heldBy}".` });
          else {
            const st = M.actorState(e.heldBy, e.start + 0.01);
            if (st && !GRIP[st.action] && !(st.action === 'walk' && a.segments.some(s => s.action === 'walk_hold'))) viol('LOOSE_GRIP', { time: e.start, beat: e.beat, message: `Prop "${id}" is held by ${e.heldBy} during "${st.action}", which has an open hand. Use a gripping action.`, measured: { id, action: st.action } });
          }
        }
        if (mode === 'rest' && e.rest && !e.on && e.rest[1] > (M.setsById[M.beatAt(e.start).set] || { floorY: 0 }).floorY + 0.12) viol('FLOATING_PROP', { time: e.start, beat: e.beat, message: `Prop "${id}" rests in mid-air at y=${e.rest[1].toFixed(2)}.`, measured: { id, y: e.rest[1] } });
        if (prev && prev.mode === 'held' && mode === 'rest' && e.rest) {
          const st = M.actorState(prev.holder, e.start);
          if (st) {
            const d2 = Math.hypot(st.pos[0] - e.rest[0], st.pos[2] - e.rest[2]);
            if (d2 > 1.8) viol('PROP_UNATTENDED', { time: e.start, beat: e.beat, message: `Prop "${id}" goes from ${prev.holder}'s hand to a surface ${d2.toFixed(2)}u away with nobody near it.`, measured: { id, distance: d2 } });
          }
        }
        e.mode = mode;
        prev = e;
      });
    });

    // ---- reveal lead + faces
    M.beats.forEach((beat, bi) => {
      if (beat.revealTime === null) return;
      const tw = beat.revealTime;
      const shot = M.shots.filter(s => s.beat === bi && s.t1 <= tw + 1e-6).pop() || M.shots.find(s => s.beat === bi);
      if (!shot) return;
      const subj = shot.subject;
      let framedSince = null;
      for (let f = Math.max(0, Math.round((tw - 4) * fps)); f <= Math.round(tw * fps); f++) {
        const t = Math.min(M.duration - 1e-6, f * dt);
        const cam = camSamples[Math.min(f, camSamples.length - 1)];
        const S = subjectState(M, subj, t);
        const focusPoint = subj.kind === 'face' ? [S.pos[0], S.pos[1] + S.h * 0.5, S.pos[2]] : [S.pos[0], S.pos[1] + S.h * 0.93, S.pos[2]];
        const pc = project(focusPoint, cam, M.aspect);
        const ok = pc && Math.abs(pc.x) <= 1 - 2 * RULES.sideSafe && pc.y <= 0.98 && pc.y >= -1 + 2 * RULES.subtitleRoom;
        if (ok) { if (framedSince === null) framedSince = t; } else framedSince = null;
      }
      const lead = framedSince === null ? -1 : tw - framedSince;
      const punch = M.shots.filter(s => s.t1 <= tw + 1e-6 && s.t1 > tw - 2.5 && (s.move === 'snap_zoom' || s.move === 'through_door' || s.move === 'whip')).pop();
      const punchLead = punch ? tw - punch.t1 : null;
      const word = (M.words.find(w => w.beat === bi && w.hero) || {}).word || '';
      if (lead < RULES.revealLeadMin) viol('REVEAL_LATE', { time: tw, beat: bi, message: `Payoff is framed only ${lead < 0 ? 'not at all' : lead.toFixed(2) + 's'} before "${word}" lands (want ${RULES.revealLeadMin}-${RULES.revealLeadMax}s).`, measured: { lead, punchLead } });
      else if (punchLead === null || punchLead > RULES.revealLeadMax + 0.05 || punchLead < RULES.revealLeadMin - 0.05) viol('REVEAL_EARLY', { time: tw, beat: bi, message: `Payoff has been framed for ${lead.toFixed(2)}s before "${word}" and the last punch-in lands ${punchLead === null ? 'nowhere' : punchLead.toFixed(2) + 's'} before it; punch it in ${RULES.revealLeadMin}-${RULES.revealLeadMax}s before.`, measured: { lead, punchLead } });
      if (subj.kind === 'actor' || subj.kind === 'face') {
        const a = M.actors[subj.id];
        const seg = a.segments.find(s => s.beat === bi && s.t0 <= tw + 1e-6 && s.t1 >= tw - 1e-6);
        const reacts = seg && seg.exprSpans.some(x => x.expr !== 'neutral' && x.t1 > tw - 0.4 && x.t0 < tw + 0.6);
        if (!reacts) viol('FACE_FLAT', { time: tw, beat: bi, message: `${subj.id}'s face does not react to the reveal in beat ${bi}.`, measured: { id: subj.id } });
      }
    });
    M.fixes.forEach(fx => viol(fx.code, { beat: fx.beat, time: fx.time, fixed: true, severity: 'warn', message: fx.message }));

    // ---- living world
    const setsSeen = {};
    camSamples.forEach((cam, f) => { const s = M.setAt(cam.pos); (setsSeen[s.id] = setsSeen[s.id] || []).push(f); });
    Object.keys(setsSeen).forEach(sid => {
      const set = M.setsById[sid];
      if (set.kind === 'builtin' || (set.room && set.room.exterior === true)) return;
      const mid = setsSeen[sid][Math.floor(setsSeen[sid].length / 2)] * dt;
      const alive = M.extras.filter(x => x.set === sid && M.actorVisible(x.id, mid) && x.segments.some(s => s.t0 <= mid && s.t1 > mid && (!isParked(s.action) || s.action !== 'idle')));
      const castPresent = M.actorOrder.some(id => !M.actors[id].isExtra && M.actorVisible(id, mid) && M.setAt(M.actorState(id, mid).pos).id === sid);
      const dressing = new Set(M.staticProps.filter(p => p.set === sid).map(p => p.type)).size;
      if (alive.length < RULES.minExtras && !castPresent && dressing < 3) viol('EMPTY_WORLD', { time: mid, beat: M.beatAt(mid).index, message: `Set "${sid}" has nobody in the background doing anything (want ${RULES.minExtras}+ extras; set extras: n).`, measured: { set: sid, extras: alive.length } });
    });

    // ---- narration-to-screen prop grounding: when narration names a concrete prop, verify it is modeled and visible on screen
    const NARRATION_PROP_MAP = {
      statue: ['statue'], statues: ['statue'],
      easel: ['easel'], microscope: ['microscope'], piano: ['piano'],
      fountain: ['fountain'], telescope: ['telescope'], briefcase: ['briefcase'], cart: ['cart'], trolley: ['cart'],
      gurney: ['gurney'], locker: ['locker'], lockers: ['locker'],
      trophy: ['trophy'], guitar: ['guitar'], globe: ['globe'], mirror: ['mirror'],
      crate: ['crate', 'box_stack'], crates: ['crate', 'box_stack'],
      barrel: ['barrel'], barrels: ['barrel'],
      gravestone: ['gravestone'], campfire: ['campfire'], tent: ['tent'],
      boat: ['boat'], tugboat: ['boat'], ship: ['boat'], vessel: ['boat'], submarine: ['submarine_cutaway'], helicopter: ['helicopter_cutaway'],
      rock: ['rock', 'meteor'], rocks: ['rock', 'meteor'], meteor: ['meteor', 'rock'], meteorite: ['meteor', 'rock'], asteroid: ['meteor', 'rock'], stone: ['rock', 'meteor'], exhibit: ['display_case', 'meteor', 'rock'], artifact: ['display_case', 'meteor', 'rock', 'statue'], museum: ['display_case', 'statue', 'painting'],
      beacon: ['spotlight'], spotlight: ['spotlight'],
      podium: ['podium'], stage: ['stage', 'podium'],
      laptop: ['laptop'], camera: ['camera'], screen: ['screen', 'board', 'phone', 'laptop'], radar: ['screen'], phone: ['phone'], remote: ['remote'], tv: ['screen'], monitor: ['screen'],
      bench: ['bench'], sofa: ['sofa'], chair: ['chair'],
      desk: ['desk'], table: ['table', 'round_table'],
      clock: ['clock'], tree: ['tree'], trees: ['tree'],
      car: ['car'], flag: ['flag'], fence: ['fence'], house: ['house', 'house_cutaway'], houses: ['house', 'house_cutaway'], train: ['train'], tracks: ['train_tracks'], tracks: ['train_tracks'], railway: ['train_tracks'], cliff: ['cliff'], bridge: ['bridge'], plane: ['airplane'], airplane: ['airplane'], jet: ['airplane'], wrecking: ['wrecking_ball'],    puppy: ['dog'], cat: ['cat'], meerkat: ['meerkat'], horse: ['horse'], bear: ['bear'], bird: ['bird'], deer: ['deer'], shark: ['shark'],
      bathtub: ['bathtub'], fridge: ['fridge'], stove: ['stove'],
      bottle: ['bottle'], cup: ['cup'], books: ['books', 'open_book'], bag: ['stone_bag', 'bag'], stone: ['stone_white', 'stone_black'], stones: ['stone_white', 'stone_black'], pebble: ['stone_white', 'stone_black'], pebbles: ['stone_white', 'stone_black'], throne: ['throne'],
      display: ['display_case'], vending: ['vending'],
      bedside: ['hospital_bed', 'bed'], bed: ['hospital_bed', 'bed'],
      chalkboard: ['board'], blackboard: ['board'],
      painting: ['painting', 'picture', 'easel'], picture: ['picture'],
      microphone: ['mic_stand'], mic: ['mic_stand'], speaker: ['speaker'],
      lamp: ['floor_lamp', 'lamppost', 'spotlight'], lamppost: ['lamppost'],
      violin: ['guitar'], case: ['briefcase', 'display_case', 'box']
    };
    M.words.forEach(w => {
      const clean = String(w.word || '').toLowerCase().replace(/[^a-z_]/g, '');
      const wanted = NARRATION_PROP_MAP[clean];
      if (!wanted) return;
      const beatSetId = M.beats[w.beat] ? M.beats[w.beat].set : null;
      const matchingStatic = M.staticProps.filter(sp => wanted.includes(sp.type) && (!beatSetId || sp.set === beatSetId));
      const matchingDyn = Object.values(M.dynProps).filter(dp => wanted.includes(dp.type));
      if (!matchingStatic.length && !matchingDyn.length) {
        viol('NARRATION_UNSEEN_PROP', {
          time: (w.start ?? w.t0 ?? 0), beat: w.beat,
          message: `Narration says "${w.word}" at ${(w.start ?? w.t0 ?? 0).toFixed(2)}s, but no matching prop (${wanted.join('/')}) exists in any set.`,
          measured: { word: w.word, wanted, modeled: 0 }
        });
        return;
      }
      const ws = (w.start ?? w.t0 ?? 0), we = (w.end ?? w.t1 ?? ws + 0.25);
      const f0 = Math.max(0, Math.floor((ws - 0.5) * fps));
      const f1 = Math.min(camSamples.length - 1, Math.ceil((we + 0.5) * fps));
      let seen = false;
      for (let f = f0; f <= f1 && !seen; f++) {
        const cam = camSamples[f];
        const t = Math.min(M.duration - 1e-6, f * dt);
        for (let si = 0; si < matchingStatic.length && !seen; si++) {
          const sp = matchingStatic[si];
          const info = propInfo(M, sp.type);
          const h = (info && info.size ? info.size[2] : 2.0) * (sp.scale || 1);
          const dCam = Math.hypot(sp.pos[0] - cam.pos[0], sp.pos[2] - cam.pos[2]);
          if (dCam > 52) continue;
          const pts = sp.type === 'screen' ? [[sp.pos[0], sp.pos[1] + 2.8, sp.pos[2]], [sp.pos[0], sp.pos[1] + 3.6, sp.pos[2]], [sp.pos[0], sp.pos[1] + h * 0.65, sp.pos[2]]] : (sp.type === 'train_tracks' ? [[sp.pos[0], sp.pos[1] + 0.2, sp.pos[2]], [sp.pos[0], sp.pos[1] + 0.2, sp.pos[2] + 7.5], [sp.pos[0], sp.pos[1] + 0.2, sp.pos[2] - 7.5]] : [[sp.pos[0], sp.pos[1] + h * 0.5, sp.pos[2]], [sp.pos[0], sp.pos[1] + h * 0.85, sp.pos[2]]]);
          if (pts.some(pt => { const pc = project(pt, cam, M.aspect); return pc && Math.abs(pc.x) <= 0.96 && Math.abs(pc.y) <= 0.96; })) seen = true;
        }
        for (let di = 0; di < matchingDyn.length && !seen; di++) {
          const dp = matchingDyn[di];
          const st = dynPropState(M, dp.id, t);
          if (!st) continue;
          let pt = st.pos;
          if (!pt && st.mode === 'held' && st.holder && M.actors[st.holder]) {
            const sSt = subjectState(M, { kind: 'dyn_prop', id: dp.id }, t);
            if (sSt && sSt.pos) pt = [sSt.pos[0], sSt.pos[1] + 0.54, sSt.pos[2]];
          }
          if (!pt) continue;
          const pc = project(pt, cam, M.aspect);
          if (pc && Math.abs(pc.x) <= 1.25 && Math.abs(pc.y) <= 1.25) seen = true;
        }
      }
      if (!seen) {
        viol('NARRATION_UNSEEN_PROP', {
          time: (w.start ?? w.t0 ?? 0), beat: w.beat,
          message: `Narration says "${w.word}" at ${(w.start ?? w.t0 ?? 0).toFixed(2)}s, but no matching prop (${wanted.join('/')}) is visible in the camera frame during that cue.`,
          measured: { word: w.word, wanted, modeled: matchingStatic.length + matchingDyn.length, visible: false }
        });
      }
    });

    // ---- static character action loop check: flag on-screen cast stuck in 1 non-locomotion pose for > 4.2s
    castIds.forEach(id => {
      let runAct = null, runStart = 0, runDur = 0;
      for (let f = 0; f < camSamples.length; f++) {
        const t = Math.min(M.duration - 1e-6, f * dt);
        const st = M.actorState(id, t);
        if (!st || !st.visible) { runAct = null; runDur = 0; continue; }
        const pc = project([st.pos[0], st.pos[1] + M.actors[id].height * 0.7, st.pos[2]], camSamples[f], M.aspect);
        const onScreen = pc && Math.abs(pc.x) <= 0.95 && Math.abs(pc.y) <= 0.95;
        if (!onScreen || LOCOMOTION[st.action]) { runAct = null; runDur = 0; continue; }
        if (st.action === runAct) {
          runDur += dt;
          if (runDur > 4.2) {
            viol('STATIC_ACTION_LOOP', {
              time: runStart, beat: M.beatAt(runStart).index,
              message: `Actor "${id}" loops the single static action "${runAct}" on screen for ${runDur.toFixed(1)}s+ starting at ${runStart.toFixed(2)}s. Chain expressive actions (actions: [...], talk_plead, shout_call, point_explain, gasp_recoil) so characters feel alive.`,
              measured: { id, action: runAct, duration: Number(runDur.toFixed(2)) }
            });
            runAct = null; runDur = 0;
          }
        } else {
          runAct = st.action; runStart = t; runDur = dt;
        }
      }
    });

    // ---- narration-to-verb action matching: decisive physical verbs in captions should match actual actor/prop choreography
    const VERB_MATCH = {
      rifle: { actions: ['aim_rifle'], label: 'aim_rifle (with visible long rifle)' },
      shotgun: { actions: ['aim_rifle'], label: 'aim_rifle (with visible long rifle)' },
      aimed: { actions: ['aim_pistol', 'aim_rifle'], label: 'aim_pistol/aim_rifle' },
      sleeping: { actions: ['sleep_bed'], label: 'sleep_bed' },
      asleep: { actions: ['sleep_bed'], label: 'sleep_bed' },
      stretched: { actions: ['wake_up', 'wake_stretch'], label: 'wake_stretch' },
      groggy: { actions: ['walk_groggy', 'wake_up', 'wake_stretch'], exprs: ['sleepy'], label: 'walk_groggy/sleepy' },
      shuffled: { actions: ['walk_groggy', 'walk'], label: 'walk_groggy' },
      skipped: { actions: ['skip'], label: 'skip' },
      skipping: { actions: ['skip'], label: 'skip' },
      sat: { actions: ['sit_sofa', 'sit_chair', 'wake_up'], label: 'sit_sofa/sit_chair' },
      punched: { actions: ['throw_punch', 'get_punched'], label: 'throw_punch/get_punched' },
      blown: { actions: ['blown_away', 'shield_face'], label: 'blown_away' },
      slipped: { actions: ['slip_fall', 'trip_fall'], label: 'slip_fall' },
      fainted: { actions: ['faint_drop', 'crawl_floor'], label: 'faint_drop' },
      waved: { actions: ['wave_hello'], label: 'wave_hello' },
      saluted: { actions: ['salute'], label: 'salute' },
      crawled: { actions: ['crawl_floor', 'crouch_reach'], label: 'crawl_floor' },
      climbed: { actions: ['climb_up'], label: 'climb_up' },
      drank: { actions: ['drink_cup'], label: 'drink_cup' },
      sipped: { actions: ['drink_cup'], label: 'drink_cup' },
      cried: { actions: ['talk_plead'], exprs: ['sad', 'crying_hard'], label: 'sad/crying_hard' },
      laughed: { actions: ['cheer'], exprs: ['laughing', 'happy'], label: 'laughing/happy' },
      gasped: { actions: ['gasp_recoil'], exprs: ['shock', 'terrified'], label: 'gasp_recoil/shock' },
      slept: { actions: ['sleep_bed'], label: 'sleep_bed' },
      woke: { actions: ['wake_up', 'wake_stretch', 'sit_sofa', 'sit_chair'], label: 'wake_up/wake_stretch' },
      examined: { actions: ['kneel_inspect', 'inspect_magnifier', 'crouch_reach', 'inspect_table'], label: 'kneel_inspect/inspect_magnifier' },
      inspected: { actions: ['kneel_inspect', 'inspect_magnifier', 'crouch_reach', 'inspect_table'], label: 'kneel_inspect/inspect_magnifier' },
      studied: { actions: ['kneel_inspect', 'inspect_magnifier', 'inspect_table'], label: 'kneel_inspect/inspect_magnifier' },
      drowning: { actions: ['drown_struggle', 'drown_thrash', 'swim'], label: 'drown_thrash' },
      drowned: { actions: ['drown_struggle', 'drown_thrash', 'swim'], label: 'drown_thrash' },
      swimming: { actions: ['swim_tread', 'swim'], label: 'swim_tread/swim' },
      swam: { actions: ['swim_tread', 'swim'], label: 'swim_tread/swim' },
      fainted: { actions: ['faint_drop', 'lie_floor'], label: 'faint_drop/lie_floor' },
      collapsed: { actions: ['faint_drop', 'lie_floor'], label: 'faint_drop/lie_floor' },
      buried: { actions: ['dig_bury', 'crouch_reach'], label: 'dig_bury/crouch_reach' },
      dug: { actions: ['dig_bury', 'crouch_reach'], label: 'dig_bury/crouch_reach' },
      shouted: { actions: ['shout_call', 'talk_plead', 'cheer', 'hands_up'], mouth: 'talk', label: 'shout_call/talk' },
      yelled: { actions: ['shout_call', 'talk_plead', 'point_desk', 'point_explain', 'hands_up'], mouth: 'talk', label: 'shout_call/point/talk' },
      begged: { actions: ['talk_plead', 'hands_up', 'kneel_hostage'], mouth: 'talk', label: 'talk_plead/hands_up' },
      pleaded: { actions: ['talk_plead', 'hands_up'], mouth: 'talk', label: 'talk_plead' },
      fell: { actions: ['fall_air', 'trip_fall', 'slip_fall', 'faint_drop'], label: 'fall_air/trip_fall' },
      tripped: { actions: ['trip_fall', 'slip_fall'], label: 'trip_fall/slip_fall' },
      smashed: { actions: ['shoulder_bash', 'throw_punch'], label: 'shoulder_bash/throw_punch' },
      hugged: { actions: ['hug_embrace'], label: 'hug_embrace' },
      jumped: { actions: ['jump', 'celebrate_jump', 'skip'], label: 'jump/celebrate_jump' },
      ran: { actions: ['run', 'walk', 'walk_hold', 'skip'], requireMove: true, setPieceAnims: ['animal_run', 'animal_hop', 'drive_forward'], label: 'actual running displacement (to: <dest> or animal_run)' },
      rushed: { actions: ['run', 'walk', 'walk_hold'], requireMove: true, setPieceAnims: ['animal_run', 'drive_forward'], label: 'actual running displacement (to: <dest>)' },
      sprinted: { actions: ['run', 'walk_hold', 'walk'], requireMove: true, setPieceAnims: ['animal_run', 'drive_forward'], label: 'actual running displacement (to: <dest>)' },
      chased: { actions: ['run', 'walk_hold', 'walk'], requireMove: true, setPieceAnims: ['animal_run', 'drive_forward'], label: 'actual running/chasing displacement' },
      fled: { actions: ['run', 'walk'], requireMove: true, setPieceAnims: ['animal_run', 'drive_forward'], label: 'actual fleeing displacement' }
    };
    M.words.forEach(w => {
      const clean = String(w.word || '').toLowerCase().replace(/[^a-z]/g, '');
      const rule = VERB_MATCH[clean];
      if (!rule) return;
      const ws = (w.start ?? w.t0 ?? 0), we = (w.end ?? w.t1 ?? ws + 0.25);
      const f0 = Math.max(0, Math.floor((ws - 0.5) * fps));
      const f1 = Math.min(camSamples.length - 1, Math.ceil((we + 0.5) * fps));
      let matched = false;
      const bObj = M.beats[w.beat];
      if (rule.setPieceAnims && bObj && bObj.setPieces) {
        if (Object.values(bObj.setPieces).some(sp => sp && rule.setPieceAnims.includes(sp.anim || sp.mode))) matched = true;
      }
      for (let f = f0; f <= f1 && !matched; f++) {
        const t = Math.min(M.duration - 1e-6, f * dt);
        for (let ci = 0; ci < castIds.length && !matched; ci++) {
          const st = M.actorState(castIds[ci], t);
          if (!st || !st.visible) continue;
          const actOk = rule.actions.includes(st.action) || (rule.mouth && st.mouth === rule.mouth) || (rule.exprs && rule.exprs.includes(st.expr));
          if (actOk && (!rule.requireMove || (st.seg && st.seg.len >= 1.4))) matched = true;
        }
      }
      if (!matched) {
        viol('NARRATION_ACTION_MISMATCH', {
          time: ws, beat: w.beat,
          message: `Narration says "${w.word}" at ${ws.toFixed(2)}s, but no visible cast actor performs ${rule.label} during that cue.`,
          measured: { word: w.word, expected: rule.actions }
        });
      }
    });

    // ---- on-camera expression change rule: never change a character's expression off-screen (viewer must see the head bounce!)
    castIds.forEach(id => {
      let lastEx = null;
      for (let f = 0; f < camSamples.length; f++) {
        const t = Math.min(M.duration - 1e-6, f * dt);
        const st = M.actorState(id, t);
        if (!st || !st.visible) { lastEx = null; continue; }
        const ex = st.expr || 'neutral';
        if (lastEx !== null && ex !== lastEx && M.transitionAlpha(t) <= 0.1) {
          const hc = [st.pos[0], st.pos[1] + M.actors[id].height * 0.88, st.pos[2]];
          const pc = project(hc, camSamples[f], M.aspect);
          const inFrame = pc && Math.abs(pc.x) <= 0.96 && Math.abs(pc.y) <= 0.96 && !sightBlocked(M, camSamples[f].pos, hc, t);
          if (!inFrame) {
            viol('OFFSCREEN_EXPR_CHANGE', {
              time: t, beat: M.beatAt(t).index,
              message: `Actor "${id}" changed expression (${lastEx} -> ${ex}) at ${t.toFixed(2)}s while NOT framed on camera. Focus the camera on the character (or use react: { at, expr } mid-beat) so viewers see the elastic head-bounce expression change.`,
              measured: { id, from: lastEx, to: ex }
            });
          }
        }
        lastEx = ex;
      }
    });

    // ---- expression variety check: flag actors spamming the same extreme face (e.g. shock) for 3+ consecutive beats
    castIds.forEach(id => {
      let streakExpr = null, streakCount = 0, streakStartBeat = 0;
      M.beats.forEach((beat, bi) => {
        const midT = (beat.start + beat.end) * 0.5;
        const st = M.actorState(id, midT);
        const midF = Math.min(camSamples.length - 1, Math.max(0, Math.round(midT * fps)));
        const pc = st ? project([st.pos[0], st.pos[1] + M.actors[id].height * 0.85, st.pos[2]], camSamples[midF], M.aspect) : null;
        const onScreen = Boolean(st && st.visible && M.setAt(st.pos).id === beat.set && pc && Math.abs(pc.x) <= 0.96 && Math.abs(pc.y) <= 0.96);
        if (!onScreen) { streakExpr = null; streakCount = 0; return; }
        const ex = st.expr || 'neutral';
        if (ex !== 'neutral' && ex === streakExpr) {
          streakCount++;
          if (streakCount === 3) {
            viol('REPEATED_EXPR_SPAM', {
              time: beat.start, beat: bi,
              message: `Actor "${id}" repeats expression "${ex}" across 3+ consecutive beats (starting beat ${streakStartBeat}). Progress emotions (sleepy -> confused -> worried -> shock -> relieved) instead of spamming one face.`,
              measured: { id, expr: ex, streak: streakCount }
            });
          }
        } else {
          streakExpr = ex; streakCount = 1; streakStartBeat = bi;
        }
      });
    });

    // ---- anti-lazy-spawn check: never pop a new actor into visibility right in front of the camera instead of moving the camera to spot them!
    castIds.forEach(id => {
      const a = M.actors[id];
      const vf = Number(a.visibleFrom || 0);
      if (vf <= 0.5 || vf >= M.duration - 0.1) return;
      if (M.transitionAlpha(vf) > 0.15) return;
      const f = Math.min(camSamples.length - 1, Math.round(vf * fps));
      const cam = camSamples[f];
      const st = M.actorState(id, vf);
      if (!st || !st.pos) return;
      const d = Math.hypot(st.pos[0] - cam.pos[0], st.pos[2] - cam.pos[2]);
      const pc = project([st.pos[0], st.pos[1] + a.height * 0.7, st.pos[2]], cam, M.aspect);
      if (d < 9.0 && pc && Math.abs(pc.x) < 0.7 && Math.abs(pc.y) < 0.7) {
        viol('LAZY_POP_IN', {
          time: vf, beat: M.beatAt(vf).index,
          message: `Actor "${id}" pops into visibility right in front of the camera (${d.toFixed(1)}u away) at ${vf.toFixed(2)}s. Never lazily spawn a spotted person in front of the lens—place them at their real distant location (e.g. far_water) from t=0 and sweep the camera (shot: "spot_distant") to spot them!`,
          measured: { id, dist: Number(d.toFixed(2)) }
        });
      }
    });

    // ---- sleep_bed furniture check: never float a sleeping character in mid-air with no bed/sofa beneath them!
    M.beats.forEach((beat, bi) => {
      (beat.actors || []).forEach(e => {
        if (e.action !== 'sleep_bed' && e.action !== 'wake_stretch') return;
        const hasFurniture = M.staticProps.some(sp => sp.set === beat.set && (sp.type === 'bed' || sp.type === 'hospital_bed' || sp.type === 'sofa'));
        if (!hasFurniture) {
          viol('SLEEP_WITHOUT_BED', {
            time: beat.start, beat: bi,
            message: `Actor "${e.id}" performs "${e.action}" in set "${beat.set}" without any bed, hospital_bed, or sofa in that set! Place a bed/sofa prop under them so they never float in mid-air.`,
            measured: { id: e.id, action: e.action, set: beat.set }
          });
        }
      });
    });

    // ---- anti-clone check: extras should not reuse a main cast member's archetype (prevents hero clones in background)
    const castArchSet = new Set(castIds.map(id => M.actors[id].archetype));
    M.extras.forEach(ex => {
      const ea = M.actors[ex.id];
      if (ea && castArchSet.has(ea.archetype)) {
        viol('DUPLICATE_CAST_ARCHETYPE', {
          message: `Background extra "${ex.id}" reuses main cast archetype "${ea.archetype}". Pick a distinct template from the 31-character roster so a main character is never cloned in the background.`,
          measured: { extra: ex.id, archetype: ea.archetype }
        });
      }
    });

    // ---- protagonist clarity check: flag if another actor walks closer to the camera directly overlapping a focused cast subject
    M.shots.forEach(shot => {
      if (!shot.subject || (shot.subject.kind !== 'actor' && shot.subject.kind !== 'face')) return;
      const focusId = shot.subject.id;
      const midF = Math.min(camSamples.length - 1, Math.max(0, Math.round(((shot.t0 + shot.t1) * 0.5) * fps)));
      const t = Math.min(M.duration - 1e-6, midF * dt);
      const cam = camSamples[midF];
      const fSt = M.actorState(focusId, t);
      if (!fSt || !fSt.visible) return;
      const fDist = Math.hypot(fSt.pos[0] - cam.pos[0], fSt.pos[2] - cam.pos[2]);
      const fProj = project([fSt.pos[0], fSt.pos[1] + 3.2, fSt.pos[2]], cam, M.aspect);
      if (!fProj) return;
      M.actorOrder.forEach(oid => {
        if (oid === focusId) return;
        const oSt = M.actorState(oid, t);
        if (!oSt || !oSt.visible) return;
        const oDist = Math.hypot(oSt.pos[0] - cam.pos[0], oSt.pos[2] - cam.pos[2]);
        if (oDist >= fDist - 1.2) return;
        const oProj = project([oSt.pos[0], oSt.pos[1] + 3.2, oSt.pos[2]], cam, M.aspect);
        if (oProj && Math.abs(oProj.x - fProj.x) < 0.28) {
          viol('PROTAGONIST_UPSTAGED', {
            time: t, beat: shot.beat,
            message: `Focused actor "${focusId}" is upstaged/blocked by "${oid}" standing closer to the camera at ${t.toFixed(2)}s. Keep the protagonist clearly readable and unobstructed.`,
            measured: { focus: focusId, blocker: oid, fDist: Number(fDist.toFixed(2)), oDist: Number(oDist.toFixed(2)) }
          });
        }
      });
    });

    // ---- swim-on-boat / swim-indoors guard: never allow swimming on top of a boat or inside a room!
    castIds.forEach(id => {
      const a = M.actors[id];
      a.segments.forEach(seg => {
        if (seg.action !== 'swim') return;
        const mid = vlerp(seg.P0, seg.P1, 0.5);
        const set = M.setAt(mid);
        const onBoat = M.staticProps.some(sp => sp.type === 'boat' && Math.abs(mid[0] - sp.pos[0]) < sp.hx + 1.4 && Math.abs(mid[2] - sp.pos[2]) < sp.hz + 1.4);
        const indoor = set && set.kind === 'room' && !(set.room && (set.room.exterior || set.room.water));
        if (onBoat || indoor) {
          viol('SWIM_ON_BOAT', {
            time: seg.t0, beat: seg.beat,
            message: `Actor "${id}" uses action "swim" while ${onBoat ? 'standing/sitting on a boat' : 'inside an indoor room'}. Use "sit_boat" or "row_boat" on a boat, and only use "swim" in open water away from the boat.`,
            measured: { id, onBoat, indoor }
          });
        }
      });
    });

    // ---- macro 3D spectacle check: never stay in a small room comfort zone when narration describes big 3D spectacles!
    const MACRO_WORDS = {
      house: ['house', 'house_cutaway'], houses: ['house', 'house_cutaway'],
      demolished: ['house', 'wrecking_ball'], wrecking: ['wrecking_ball'],
      train: ['train'], cliff: ['cliff'], bridge: ['bridge'],
      airplane: ['airplane'], plane: ['airplane'], meteor: ['meteor'], meteorite: ['meteor']
    };
    M.beats.forEach((beat, bi) => {
      const ws = (beat.words || []).map(w => String(w).toLowerCase().replace(/[^a-z]/g, ''));
      const hitWord = ws.find(w => MACRO_WORDS[w]);
      if (!hitWord) return;
      const wanted = MACRO_WORDS[hitWord];
      const hasMacroInSet = M.staticProps.some(sp => sp.set === beat.set && wanted.includes(sp.type));
      if (!hasMacroInSet) {
        viol('MACRO_EVENT_UNSHOWN', {
          time: beat.start, beat: bi,
          message: `Beat ${bi} narrates "${hitWord}" without showing the actual 3D macro set-piece (${wanted.join('/')}) in set "${beat.set}". Leave the small-room comfort zone: use house / house_cutaway (to show people inside!), train, cliff, airplane, bridge, or wrecking_ball with beat.setPieces animations!`,
          measured: { word: hitWord, set: beat.set, wanted }
        });
      }
      const spAnims = Object.values(beat.setPieces || {}).map(c => c && (c.anim || c.mode));
      if (ws.some(w => w === 'demolished' || w === 'demolishing') && !spAnims.includes('demolish') && !spAnims.includes('swing_hit')) {
        viol('SETPIECE_SYNC_MISMATCH', {
          time: beat.start, beat: bi,
          message: `Beat ${bi} narrates demolition without animating beat.setPieces (demolish / swing_hit). Narration and video mismatch is BANNED.`
        });
      }
      if (ws.includes('cliff') && (ws.includes('plunged') || ws.includes('fell') || ws.includes('thrown')) && !spAnims.includes('fall_cliff')) {
        viol('SETPIECE_SYNC_MISMATCH', {
          time: beat.start, beat: bi,
          message: `Beat ${bi} narrates plunging off a cliff without animating beat.setPieces (fall_cliff). Narration and video mismatch is BANNED.`
        });
      }
      if (ws.includes('inside') && (ws.includes('house') || ws.includes('houses')) && !spAnims.includes('reveal_interior')) {
        const hasCutaway = M.staticProps.some(sp => sp.set === beat.set && sp.type === 'house_cutaway');
        if (hasCutaway) {
          viol('SETPIECE_SYNC_MISMATCH', {
            time: beat.start, beat: bi,
            message: `Beat ${bi} narrates inside a house without fading out frontFacade via beat.setPieces (reveal_interior). Narration and video mismatch is BANNED.`
          });
        }
      }
    });

    // ---- elemental & living-animal grounding check: burning/fire/smoke MUST show real flames/smoke; dogs/animals MUST be 2.5D cast!
    const FIRE_WORDS = { fire: 1, burning: 1, burned: 1, flames: 1, flame: 1, blaze: 1, inferno: 1, smoke: 1 };
    const ANIMAL_WORDS = { dog: 1, shepherd: 1, puppy: 1, cat: 1, kitten: 1, fox: 1, rabbit: 1, duck: 1 };
    M.beats.forEach((beat, bi) => {
      const ws = (beat.words || []).map(w => String(w).toLowerCase().replace(/[^a-z]/g, ''));
      const fireHit = ws.find(w => FIRE_WORDS[w]);
      if (fireHit) {
        const hasFireProp = M.staticProps.some(sp => sp.set === beat.set && (sp.type === 'fire' || sp.type === 'smoke' || sp.type === 'campfire'));
        const hasBurnAnim = Boolean(beat.setPieces && Object.values(beat.setPieces).some(cfg => cfg && (cfg.anim === 'burn' || cfg.fire)));
        if (!hasFireProp && !hasBurnAnim) {
          viol('ELEMENTAL_EVENT_UNSHOWN', {
            time: beat.start, beat: bi,
            message: `Beat ${bi} narrates "${fireHit}" with NO fire or smoke visible in set "${beat.set}". Add a "fire" / "smoke" prop or beat.setPieces.<propId>: { anim: "burn" } — never narrate fire without showing flames!`,
            measured: { word: fireHit, set: beat.set }
          });
        }
      }
      const animHit = ws.find(w => ANIMAL_WORDS[w]);
      if (animHit) {
        const hasAnimalCast = castIds.some(id => /^(german_shepherd|animal_)/.test(M.actors[id].archetype || ''));
        if (!hasAnimalCast) {
          viol('ELEMENTAL_EVENT_UNSHOWN', {
            time: beat.start, beat: bi,
            message: `Beat ${bi} narrates "${animHit}" with no 2.5D animal archetype in cast. All living things (humans AND animals) MUST use 2.5D Character25D archetypes (german_shepherd, animal_dog, animal_cat, animal_fox, animal_rabbit, animal_duck) — NEVER blocky 3D props!`,
            measured: { word: animHit, set: beat.set }
          });
        }
      }
    });

    // ---- active device/screen focus check: never talk about a phone/TV/screen while leaving it as a dead background prop
    const SCREEN_WORDS = { phone: 1, tv: 1, screen: 1, radar: 1, monitor: 1, laptop: 1, alert: 1 };
    M.beats.forEach((beat, bi) => {
      const hasScreenWord = (beat.words || []).some(w => SCREEN_WORDS[String(w).toLowerCase().replace(/[^a-z]/g, '')]);
      if (!hasScreenWord) return;
      const hasInsert = Boolean(beat.screens && Object.keys(beat.screens).length > 0);
      const hasPropFocus = M.shots.some(s => s.beat === bi && s.subject && s.subject.ref && String(s.subject.ref).indexOf('prop:') === 0);
      if (!hasInsert && !hasPropFocus) {
        viol('DECORATIVE_SCREEN_ONLY', {
          time: beat.start, beat: bi,
          message: `Beat ${bi} narrates a screen/device without actively focusing on it (subject: "prop:<id>") and painting the actual 3D prop screen via beat.screens.<propId> (lockscreen / tv_broadcast / social_feed / message_chat / radar_alert). Never slap 2D overlays on top of the viewport—zoom the 3D camera directly onto the live 3D TV/phone/monitor mesh.`,
          measured: { beat: bi }
        });
      }
    });

    // ---- AIM_WRONG_DIRECTION (BAN): an actor aiming a pistol/rifle MUST actually face a visible target actor in the same set!
    castIds.forEach(id => {
      for (let f = 0; f < camSamples.length; f += 4) {
        const t = Math.min(M.duration - 1e-6, f * dt);
        const st = M.actorState(id, t);
        if (!st || !st.visible || (st.action !== 'aim_pistol' && st.action !== 'aim_rifle')) continue;
        const mySet = M.setAt(st.pos);
        const others = castIds.filter(oid => oid !== id).map(oid => M.actorState(oid, t)).filter(ost => ost && ost.visible && M.setAt(ost.pos) === mySet);
        if (!others.length) continue;
        const fl = Math.hypot(st.fwd[0], st.fwd[2]) || 1;
        const fx = st.fwd[0] / fl, fz = st.fwd[2] / fl;
        const aimedAtSomeone = others.some(ost => {
          const dx = ost.pos[0] - st.pos[0], dz = ost.pos[2] - st.pos[2];
          const dl = Math.hypot(dx, dz) || 1;
          return (fx * (dx / dl) + fz * (dz / dl)) >= Math.cos(48 * DEG);
        });
        if (!aimedAtSomeone) {
          viol('AIM_WRONG_DIRECTION', {
            time: t, beat: st.beat,
            message: `Actor "${id}" performs "${st.action}" at ${t.toFixed(2)}s while facing AWAY from every other actor in set "${mySet.id}". Set face: "<targetActorId>" so the weapon points directly at the target.`,
            measured: { id, action: st.action, fwd: st.fwd }
          });
          break;
        }
      }
    });

    // ---- SPAWNED_IN_ROOM (BAN): moving between two connected rooms without a fade/cut MUST show an actor actually walking through the door!
    const allCrossings = M.crossings();
    for (let bi = 1; bi < M.beats.length; bi++) {
      const prevB = M.beats[bi - 1], curB = M.beats[bi];
      if (!prevB.set || !curB.set || prevB.set === curB.set) continue;
      const portal = M.portalBetween(prevB.set, curB.set);
      if (!portal) continue;
      const firstShot = M.shots.find(s => s.beat === bi);
      const isTimeJump = firstShot && (firstShot.move === 'fade' || firstShot.move === 'cut');
      if (isTimeJump) continue;
      const hasActorCrossing = allCrossings.some(c => c.kind === 'actor' && c.portal === portal.id && c.time >= prevB.start - 0.5 && c.time <= curB.end + 0.5);
      if (!hasActorCrossing) {
        viol('SPAWNED_IN_ROOM', {
          time: curB.start, beat: bi,
          message: `Beat ${bi} moves from "${prevB.set}" to connected room "${curB.set}" without any cast actor walking through doorway "${portal.id}". Never spawn characters inside the next room — walk them physically through the door.`,
          measured: { from: prevB.set, to: curB.set, portal: portal.id }
        });
      }
    }

    // ---- FLAT_2D_STAGING (BAN): stop forcing 2.5D characters onto a flat left-right 2D line with a static straight-on camera!
    M.beats.forEach((beat, bi) => {
      const dur = beat.end - beat.start;
      if (dur < 2.6 || Number(M.spec.version) < 3) return;
      const midT = (beat.start + beat.end) * 0.5;
      const visInSet = castIds.map(id => M.actorState(id, midT)).filter(st => st && st.visible && M.setAt(st.pos).id === beat.set);
      if (visInSet.length < 2) return;
      const zs = visInSet.map(st => st.pos[2]);
      const xs = visInSet.map(st => st.pos[0]);
      const zSpread = Math.max(...zs) - Math.min(...zs);
      const xSpread = Math.max(...xs) - Math.min(...xs);
      const beatShots = M.shots.filter(s => s.beat === bi);
      const flatCam = beatShots.every(s => Math.abs(s.az0) < 20 && Math.abs(s.az1) < 20 && s.move !== 'through_door');
      if (zSpread < 1.35 && xSpread > 2.2 && flatCam) {
        viol('FLAT_2D_STAGING', {
          time: beat.start, beat: bi,
          message: `Beat ${bi} lines up ${visInSet.length} actors on a flat 2D left-right plane (zSpread=${zSpread.toFixed(2)}u, xSpread=${xSpread.toFixed(2)}u) with a flat straight-on camera. Use real 3D depth staging (fg_left / bg_right / mid_center) and dynamic 3D camera angles (ots_dialogue / dolly_focus / orbit)!`,
          measured: { beat: bi, zSpread: Number(zSpread.toFixed(2)), xSpread: Number(xSpread.toFixed(2)) }
        });
      }
    });

    // ---- dedupe + sort
    const uniq = [];
    const key = v => `${v.code}|${v.beat}|${v.time.toFixed ? v.time.toFixed(2) : v.time}|${v.message}`;
    V.forEach(v => { if (!uniq.some(u => key(u) === key(v))) uniq.push(v); });
    uniq.sort((a, b) => (a.time < 0 ? -1 : a.time) - (b.time < 0 ? -1 : b.time));
    const bans = uniq.filter(v => v.severity === 'ban' && !v.fixed);
    const warns = uniq.filter(v => v.severity === 'warn' || v.fixed);
    const score = Math.max(0, 100 - bans.length * 12 - warns.length * 3);
    return {
      ok: bans.length === 0, score, cuts, maxActorStep: maxStep, maxActorStepInfo: maxStepInfo,
      stillMax, hookEvents: hev, violations: uniq, counts: { ban: bans.length, warn: warns.length },
      summary: { beats: M.beats.length, shots: M.shots.length, actors: castIds.length, extras: M.extras.length, sets: M.sets.length, portals: M.portals.length, words: M.words.length, duration: M.duration, fps }
    };
  }

  function plan(M) {
    const lines = [];
    M.beats.forEach((beat, bi) => {
      const shots = M.shots.filter(s => s.beat === bi);
      shots.forEach(s => {
        const subj = (s.subject.kind === 'actor' || s.subject.kind === 'face') ? `${s.subject.kind === 'face' ? 'face:' : ''}${s.subject.id}` : 'point';
        lines.push(`${s.t0.toFixed(2).padStart(6)}-${s.t1.toFixed(2).padEnd(6)} beat ${String(bi).padStart(2)}  ${s.move.padEnd(13)} ${subj.padEnd(12)} az ${s.az0}->${s.az1}  el ${s.el0}->${s.el1}  fov ${s.fov0}->${s.fov1}  blend ${s.blend.toFixed(2)}s`);
      });
    });
    return lines;
  }

  function formatReport(rep) {
    const out = [];
    out.push(`score ${rep.score}/100  ${rep.ok ? 'PASS' : 'FAIL'}  (${rep.counts.ban} banned, ${rep.counts.warn} warnings)`);
    out.push(`beats ${rep.summary.beats}  shots ${rep.summary.shots}  cast ${rep.summary.actors}  extras ${rep.summary.extras}  sets ${rep.summary.sets}  doors ${rep.summary.portals}  words ${rep.summary.words}`);
    out.push(`cuts ${rep.cuts}  max actor step ${rep.maxActorStep.toFixed(3)}u/frame  longest still ${rep.stillMax.toFixed(2)}s`);
    rep.violations.forEach(v => {
      const tag = v.fixed ? 'FIXED' : v.severity.toUpperCase();
      out.push(`[${tag}] ${v.code}${v.time >= 0 ? ' @' + v.time.toFixed(2) + 's' : ''}${v.beat >= 0 ? ' beat ' + v.beat : ''}: ${v.message}`);
    });
    return out.join('\n');
  }

  return { RULES, SEVERITY, MOVES, SIZE_FRAC, STRIDE, GRIP, PRESET_INFO, BUILTIN_INFO, compile, audit, plan, formatReport, setPropTable, project, viewLabel, viewAngleDeg, aimPose };
});
