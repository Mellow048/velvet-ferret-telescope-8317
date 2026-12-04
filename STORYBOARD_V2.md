> **HARD LAW — NARRATION & VIDEO MISMATCH IS BANNED (INSTANT FAIL — NEVER CALL IT 100/100 PASS):**
> The video MUST literally obey every word the narrator speaks, 1:1, at the exact beat it is spoken. On `"version": 3`, `NARRATION_UNSEEN_PROP`, `NARRATION_ACTION_MISMATCH` (35+ physical verbs), `MACRO_EVENT_UNSHOWN`, `DECORATIVE_SCREEN_ONLY`, and `SETPIECE_SYNC_MISMATCH` are **HARD BANS** — `Engine.loadStoryboard(spec)` and `audit_storyboard.mjs` REJECT the Short (`FAIL`) whenever the picture ignores or lags behind the narration.

> **Must-Read Script & 1:1 Visual Match Guide:** See `ZELVA_MASTER_BLUEPRINT.md` (Zero "believe me bro" narration, 8 sketched 3D animals, 17 zero-math templates, monotonic camera framing).

# Storyboard v3 Semantic Short-Cut (Zero-Math One-Shot Mode)

> **Recommended for fast / low-thinking models (e.g. Gemini 4 Hydrogen LOW):** Use `"version": 3` to skip manual `[x, z]` coordinates, `[fx, 0, fz]` unit vectors, `start`/`end`/`wordTimings` math, and manual camera angles. The compiler automatically furnishes rooms, nudges actors clear of props, detours walk paths around furniture, computes word timings, and schedules `prop_closeup` shots for any `beat.screens`.

```json
{
  "version": 3,
  "title": "10 PM Alert",
  "idea": "A man wakes up late at night, checks his phone, and turns on the TV.",
  "sets": {
    "bedroom": { "template": "bedroom", "extras": 0 },
    "living": { "template": "living_room", "extras": 0 }
  },
  "cast": {
    "alex": { "archetype": "ref_guy", "start": "bedroom:by_bed", "face": "prop:phone" }
  },
  "beats": [
    {
      "set": "bedroom",
      "mood": "neutral",
      "narration": "He woke up groggy and checked his phone.",
      "camera": { "shot": "establishing", "subject": "alex" },
      "actors": [{ "id": "alex", "action": "gasp_recoil", "expr": "shock", "to": "by_bed", "lookAt": "prop:phone" }],
      "screens": { "phone": { "mode": "lockscreen", "onAt": 0.4, "time": "10:00 PM", "bannerTitle": "MESSAGES", "banner": "Turn on the TV right now!" } }
    }
  ]
}
```

**v3 Semantic Features (zero math):**
- **Room Templates (`sets.<id>.template`):** `"living_room"`, `"bedroom"`, `"hospital"`, `"gallery"`, `"office"`, `"street"`, `"beach"`, `"hallway"`, `"vault"`, `"kitchen"` (each includes 5–7 grounded props + architectural shell + automatic prop-clearance nudging).
- **Named Zones (`start` / `to`):** `"center"`, `"left"`, `"right"`, `"back"`, `"front"`, `"doorway"`, `"by_<propIdOrType>"` (e.g. `"by_bed"`, `"by_tv"`, `"by_sofa"`, `"by_desk"`, or `"bedroom:by_bed"`). Walk paths automatically detour around solid props.
- **Semantic Facing (`face` & `lookAt`):** `"<actorId>"`, `"prop:<id>"`, `"camera"`, `"front"`, `"back"`, `"left"`, `"right"`, `"front_left"`, `"front_right"` (use `lookAt` so shoulders stay 3/4 front while eyes glance sideways at the person/prop).
- **Auto-Timed Beats & Captions:** Omit `start`, `end`, `duration`, and `wordTimings` (or pass optional `dur`). The compiler chains beat timings and word timings automatically.
- **Zero-Math Camera Presets (`shot` or omit `camera`):** `"establishing"`, `"wide"`, `"medium"`, `"closeup"`, `"two_shot"`, `"prop_closeup"`, `"phone_ots"` (glides behind actor's shoulder into the 3D phone in their hand), `"over_shoulder"`, `"hero"`. Any `beat.screens.phone` auto-equips a held 3D phone and schedules `phone_ots`; any `beat.screens.tv` auto-schedules `prop_closeup` on the sketched TV.
- **MANDATORY — CREATE NEW TEMPLATES WHEN NONE EXIST:** You **cannot** just rely on existing templates when a story needs a new setting, vehicle, or physical action (e.g., inside a submarine, boat deck, car interior, helicopter cockpit, storm lightning, swimming, falling, tripping). **You MUST build a new custom `room` shell, new 3D prop/cutaway, or new pose** whenever the story calls for one.
- **Water, Boats & Storms (v24):** Use `room.water: true` (real 3D blue sketched waves + foam crests), `open_ocean` / `ocean_storm` / `submarine_interior` / `car_interior` / `helicopter_cockpit` templates (19 total), `beat.fx: "storm"` (driving rain) + `beat.lightningAt` (forked lightning bolt!), `setPieces.<boatId>: { anim: "capsize" }`, horizontal freestyle `swim`, L-shaped `sit_sofa`/`sit_chair`, horizontal mid-air `fall_air`, and pitched `trip_fall`/`slip_fall`.
- **NEVER LAZILY SPAWN A SPOTTED PERSON IN FRONT OF THE CAMERA (`LAZY_POP_IN`):** When a character spots someone far away (e.g. a boy drowning out in the ocean), place that person at their real distant spot (`beach:far_water`) from `t=0` and sweep/tele-zoom the camera out to them using `shot: "spot_distant"` — NEVER pop them into existence in front of the lens.
- **REAL SUBMERGED WATER & RIPPLES (`drown_thrash` / `swim_tread`):** NEVER make a drowning or swimming character stand upright on a flat blue floor! Use `action: "drown_thrash"` or `"swim_tread"` (which submerges their lower body below the waterline with animated sketched concentric water ripples & splashes), `beach:far_water` on the 3D `ocean_surface`, and animate `ripples` with `setPieces: { "ripples": { "anim": "ripple" } }`.
- **SELF-VERIFY FIRST — TREAT THE CREATOR AS THE FINAL JUDGE:** Never ask the user *"is this good?"*, *"is this great?"*, or *"should I fix X?"* every millisecond. Run `audit_storyboard.mjs` until `100/100 PASS`, render actual frames, inspect them with your own vision to catch clipping, wrong colors, bad lighting, or staging flaws, and fix every issue BEFORE handing the finished Short to the creator for final judgment.
- **6 Sketched Animal Templates (41 Total Archetypes):** `animal_cat`, `animal_dog`, `animal_duck`, `animal_meerkat`, `animal_fox`, `animal_rabbit` — pet-scaled (`0.56`), full articulated rigs, recognizable faces + all expressions + elastic head bounce + white paper-cutout sticker rim halo matching the 2.5D style.
- **Cinematic Lighting & Grade (v24):** `teal_amber`, `golden_hour`, `dramatic_stage`, `noir_night`, `daylight` — with camera-following `2048px` soft PCF shadows, 3-point warm-vs-cool rim lighting, `FogExp2` depth, volumetric diagonal sunbeams + floating dust motes, vibrant contrast/saturation grade, and white cutout character halos.
- **HARD ART RULE — ALL LIVING THINGS MUST BE 2.5D (`Character25D`), NEVER UGLY 3D PRIMITIVES:** Architecture, furniture, vehicles, and props are 3D; **every living creature (humans AND animals)** MUST be rendered as a 2.5D hand-drawn sprite (`german_shepherd`, `animal_dog`, `animal_cat`, `animal_fox`, `animal_rabbit`, `animal_duck`, `animal_meerkat`). NEVER build a dog or animal out of 3D boxes!
- **NEVER RELY PASSIVELY ON MISSING EFFECTS (`ELEMENTAL_EVENT_UNSHOWN`):** If the narration says *burning*, *fire*, *flames*, or *smoke*, you MUST show live sketched flames/smoke (`PROPS.fire`, `PROPS.smoke`, or `beat.setPieces.<houseId>: { anim: "burn", scale: 2.2 }`). If a story needs a visual element or 2.5D animal not yet in the engine, **build it into the engine/video** instead of shipping a narration-to-video mismatch.
- **v24 HARD BANS (Zero-Tolerance — Audit REFUSES to Pass):**
  1. **`FLAT_2D_STAGING` (BAN):** Never force 2.5D characters into a flat left-and-right 2D puppet line (`zSpread < 1.35u`) with a flat straight-on camera! This is a 3D room with a 3D camera — stagger actors across **real 3D depth** using `fg_left`, `fg_right`, `mid_center`, `bg_left`, `bg_right`, and weave the 3D camera between speakers using `ots_dialogue`, `dolly_focus`, `over_shoulder`, and `orbit`.
  2. **`AIM_WRONG_DIRECTION` (BAN):** Any actor performing `aim_pistol` or `aim_rifle` MUST face their actual target (`face: "<targetId>"`) — never aim right when the target is on the left. Use `aim_rifle` (long wooden-stock rifle) whenever narration says *rifle* or *shotgun*, never a pistol.
  3. **`SPAWNED_IN_ROOM` (BAN):** When moving between two connected rooms (e.g. `hall -> classroom`), the character MUST physically walk through the open doorway — never spawn them inside the next room.
  4. **`NARRATION_UNSEEN_PROP` / `NARRATION_ACTION_MISMATCH` / `MACRO_EVENT_UNSHOWN` / `DECORATIVE_SCREEN_ONLY` (ALL UPGRADED TO BAN):** Any mismatch between narration and visible 3D props, actions, screens, or macro spectacles now **FAILS** the audit instead of passing as a warning.
- **NEVER PHASE THROUGH HOUSE WALLS & NEVER FLOAT PHONES (v24):** Actors entering or exiting a `house_cutaway` are automatically routed through its front door (`buildPath`) — never walk through side/back walls. Held phones snap directly into the actor's live hand palm (`getHandWorld`), never floating in mid-air.
- **21 DISTINCT MAPS — NEVER REUSE THE SAME MAP OVER AND OVER:** Choose fresh locations from all 21 templates (`subway_station`, `rooftop_night`, `diner_cafe`, `museum_heist`, `harbor_dock`, `palace_court`, `airplane_cabin`, `snow_mountain`, `suburb_street`, `cliff_railway`, `sky_exterior`, `bedroom`, `living_room`, `hospital`, `gallery`, `office`, `street`, `beach`, `hallway`, `vault`, `kitchen`) and use `mirror: true` or `palette: "warm"|"cool"|"noir"|"vintage"` whenever reusing a room type so every Short feels visually fresh.
- **NEVER STAY IN THE COMFORT ZONE — SHOW BIG 3D SET-PIECES (`MACRO_EVENT_UNSHOWN`):** When the narration describes big real-world spectacles — *people inside a house*, *a house being demolished*, *a train plunging off a cliff*, *an airplane tearing apart*, or *a bridge* — **actually show the giant 3D set-piece**, never hide inside a small interior box room! Use macro props (`house`, `house_cutaway` with open front facade so viewers see people inside, `train`, `airplane`, `cliff`, `wrecking_ball`, `bridge`), macro room templates (`suburb_street`, `cliff_railway`, `sky_exterior`), `shot: "macro_wide"` / `"macro_spectacle"`, and animate them in 3D via `beat.setPieces`: `{ "<propId>": { "anim": "reveal_interior" | "demolish" | "fall_cliff" | "swing_hit" | "break_apart" | "drive_forward" | "fly_across", "at": 0.4, "dur": 2.5 } }`.
- **ON-CAMERA EXPRESSION RULE (`OFFSCREEN_EXPR_CHANGE`):** Never change a character's expression while they are off-screen or unfocused — the camera must show their face when the expression switches so the viewer sees the elastic squash-and-stretch head bounce! Use the 1-line `react: { at: 1.0, expr: "shock", action: "gasp_recoil" }` shorthand mid-beat while the camera is on them.
- **12 Room Templates (`sets.<id>.template`):** `living_room`, `bedroom`, `hospital`, `gallery`, `office`, `street`, `beach`, `hallway`, `vault`, `kitchen`, `airplane_cabin`, `snow_mountain`.
- **35 Character Archetypes:** includes `pilot_uniform`, `flight_attendant`, `hiker_jacket`, `reporter_mic` (plus the 31 existing templates).
- **Expanded Poses & Expressions (v1):** added `crawl_floor`, `climb_up`, `shield_face`, `celebrate_jump`, `faint_drop`, `salute`, and `terrified`, `determined`, `awkward`, `laughing`, plus `bedside_sleep` and `reaction_closeup` camera presets.
- **NEVER BE LAZY — Build a New Template When Needed:** If your story calls for a character, room, prop, or animation that doesn't exist in the starter templates, **insist on creating a new tailored archetype, custom `room` shell, prop, or pose** instead of lazily recycling a mismatched template or cloning an existing character.
- **Everyday, Accidental & Action Poses (`character_25d.js`):** `sleep_bed` (horizontal asleep under blanket), `wake_up` / `wake_stretch` (sitting up in bed stretching both arms), `walk_groggy` (slouched drowsy shuffle), `skip` (bouncy skip), `check_phone`, `click_remote`, `sit_sofa`, `drink_cup`, `wave_hello`, `think_chin`, `reach_grab`, `head_shake`, `trip_fall`, `slip_fall`, `blown_away`, `throw_punch`, `get_punched`, `talk_plead`, `point_explain`, `gasp_recoil`, `shout_call`, `run`, `walk`.
- **Expressions (with automatic squash-and-stretch head bounce on every change):** `asleep`, `sleepy`, `confused`, `worried`, `focused`, `relieved`, `shock`, `happy`, `excited`, `sad`, `angry_vein`, `angry_steam`, `dizzy`, `smug`, `crying_hard`, `embarrassed`.
- **FORBIDDEN — Never Leave a Character Standing When Narration Says Otherwise:** If the narrator says a character *woke up*, *was sleeping*, *sat on the couch*, *knelt*, or *lay down*, you are **strictly forbidden** from leaving them standing upright on the floor next to the furniture. Put them ON the bed/sofa with matching posture (`start: "bedroom:on_bed"` + `action: "wake_up"` + `expr: "sleepy"`, `to: "living:on_sofa"` + `action: "sit_sofa"`, or `sit_chair` / `crouch_reach` / `kneel_hostage`).
- **Everyday Actions & Varied Expressions (anti-shock-spam):** Use `wake_up`, `check_phone`, `sit_sofa`, `think_chin`, `reach_grab`, `head_shake` (plus `talk_plead`, `point_explain`, `gasp_recoil`, `shout_call`, `run`, `walk`) and progress faces (`sleepy` → `confused` → `worried` → `focused` → `shock` → `relieved` / `happy`). Repeating the same extreme expression for 3+ beats triggers `REPEATED_EXPR_SPAM`.

---

# Storyboard v2 — one declarative spec, audited before it renders

`"version": 2` storyboards are compiled by `js/story_compiler.js` into continuous tracks
(camera, actors, doors, props, captions) and rendered by `js/story_director.js` from **one spec**.
Actor motion and camera handoffs remain continuous by default; an authored `fade` or motivated
`cut` is allowed when the story needs it (the current audit permits at most one cut). Before anything renders, the compiled model is measured
frame by frame and refused when it breaks a continuity rule. “One-shot” means one complete JSON
spec/load, not one unbroken camera take. For the agent's prompt-to-storyboard planning method, see
`AGENT_STORYTELLING_PLAYBOOK.md`.

Legacy storyboards (no `version`) still use the v1 per-beat renderer — see `ONE_SHOT_SCHEMA.md`.

---

## 1. The loop an agent must follow

Use `AGENT_STORYTELLING_PLAYBOOK.md` to plan the story contract, geography, beat intent, and camera jobs before encoding the spec.

```bash
# 1. write storyboards/<name>.json  (start from storyboards/hallway_door.json)
# 2. measure it — no browser needed
node scripts/audit_storyboard.mjs storyboards/<name>.json --plan
# 3. fix every [BAN] (and the [WARN]s worth fixing), re-run until it says PASS
# 4. render sample frames and LOOK at them
node playwright_export_example.mjs --aspect=9:16 --storyboard=storyboards/<name>.json --chunk=0 --chunks=6 --outDir=./frames_out
# or, in a page: Engine.loadStoryboard(spec) then Engine.selfReview() and read the contact sheet
```

`Engine.loadStoryboard(spec)` **refuses** a v2 storyboard that has a banned violation. That is the
point: a broken short never reaches a viewer. `npm run audit` runs the same audit over every
storyboard in the repo and is a required CI check.

---

## 2. Coordinates and sets

* Every position is **set-local**: `x` across the room, `y` up, `z` along it. `+z` is the entry
  side, `-z` the exit side. Sets are chained along `-z` in the order the beats first use them, and
  two neighbouring room sets are joined by a doorway at `x = 0`.
* A point is `[x, z]`, `[x, y, z]` or `{ "set": "hall", "x": 0, "z": 12 }`.

```json
"sets": {
  "hall": {
    "label": "Hallway",
    "room": { "size": [13, 9.5, 34], "wall": "#3e628c", "floor": "#3b4d63", "ceiling": "#2c3c52", "sunbeam": false },
    "extras": [ { "archetype": "student_boy", "x": 3.9, "z": 10.5, "mode": "patrol", "expr": "happy" } ],
    "extraActions": ["inspect_magnifier", "point_desk"],
    "props": [ { "type": "locker", "at": [-5.85, 0, -14] }, { "type": "clock", "at": [0, 0, 16.7], "rot": 180 } ]
  },
  "room": { "label": "Classroom", "room": { "size": [24, 9.5, 22] }, "extras": 2, "door": { "width": 3.4, "leafColor": "#8a6f5a" } }
}
```

| key | meaning |
|---|---|
| `room` | custom room: `size [w, h, d]`, `wall` / `floor` / `ceiling` / `trim` colours, `arch` (`gallery` \| `industrial` \| `vault` \| `studio`), `floorPattern` (`planks` \| `checker` \| `concrete`), `windows` (`left` \| `right` \| `both` \| `back` with sky & trees outside), `skylight`, `exterior`, `horizon` (`hills` \| `city` \| `coast` \| `campus`), `sunbeam` |
| `preset` | one of `hallway classroom beach underwater auditorium` (no door leaf) |
| *(neither)* | a built-in engine scene: `bedroom atelier street childhood_wall art_lab observatory` (islands: no door) |
| `props` | static furniture, set-local `at`, plus `rot` (deg), `scale`, `color`, `id`; stack with `{ "on": "<propId>", "offset": [dx, dz] }` |
| `extras` | background actors: a count (random placement, kept clear of cast and camera paths) or a list of `{ archetype, x, z, forward, mode, action, expr }` |
| `extraActions` / `extraMood` | what random extras do / how they feel |
| `door` | `false` = open archway between two rooms, `true` = force a leaf, or `{ width, leafColor }` |
| `fx` | `none`, `ocean_waves`, `underwater` |

At least one set must be a custom `room`, and the world needs 3+ distinct prop types — a short made
only of presets reads as a template.

**Prop types** (footprint is solid unless noted): `desk chair table round_table bed hospital_bed sofa
bench shelf locker cabinet counter wardrobe fridge stove sink toilet bathtub piano safe display_case
vending server_rack podium stage plant floor_lamp rug picture clock mirror window board screen sign
pillar arch stairs ladder tree bush rock fence car lamppost cone mailbox phone_booth dumpster barrier
boat tent campfire gravestone fountain statue buoy beach_umbrella towel surfboard ball flag market_stall
cart well antenna satellite_dish solar_panel tripod spotlight speaker mic_stand easel crate barrel
box_stack gurney laptop books papers briefcase bag bottle cup tray trophy cash key phone letter
clipboard box camera globe telescope microscope weights hoop drum guitar`.

---

## 3. Cast and beats

```json
"cast": {
  "principal": { "archetype": "principal", "start": { "set": "hall", "x": 0, "z": 12 }, "forward": [0, 0, -1] },
  "shooter":   { "archetype": "shooter",   "start": { "set": "room", "x": -0.6, "z": -6 }, "forward": [0.258, 0, 0.966] }
},
"beats": [
  { "start": 0, "end": 2, "set": "hall", "label": "Hallway Walk", "mood": "neutral",
    "words": ["THE", "PRINCIPAL", "WALKS"],
    "actors": [ { "id": "principal", "action": "walk", "to": { "set": "hall", "x": 0, "z": 6.3 } } ] },
  { "start": 10, "end": 14, "set": "room", "mood": "fear",
    "words": ["AND", "THEN", "HE", "FINDS", "A", "SHOOTER"], "highlight": "SHOOTER",
    "camera": [ { "move": "track", "subject": "principal", "azimuth": 0, "size": "medium", "dur": 1.7 },
                { "move": "whip",  "subject": "shooter", "size": "full" } ],
    "reveal": { "word": "SHOOTER", "lead": 0.45, "camera": { "size": "full", "sizeTo": "medium", "azimuth": 30, "azimuthTo": 26, "fov": 44, "fovTo": 34 } },
    "actors": [ { "id": "principal", "action": "walk", "to": { "set": "room", "x": 0.9, "z": 8.6 }, "arriveAt": 11.5, "actionAfter": "hands_up", "exprAfter": "shock", "exprAt": 11.2 },
                { "id": "shooter", "action": "aim_pistol", "expr": "angry_vein" } ] }
]
```

**Cast**: `archetype` (31 distinct templates: `principal`, `dan_medals`, `young_dan`, `gunman_plaid`, `shooter`, `police_chief`, `officer_young`, `drowning_man`, `beach_friend`, `beach_girlfriend`, `kid_striped`, `kid_spiky`, `kid_pigtails`, `kid_redhead`, `student_boy`, `student_girl`, `mayor_presenter`, `parent_tall`, `parent_curly`, `bystander_sweater`, `bystander_cap`, `doctor_coat`, `chef_apron`, `commuter_coat`, `expert`, `detective`, `artist`, `aunt`, `aunt_young`, `uncle`, `vendor`, `girlfriend`, `ref_guy`), optional `build` (`child`, `broad_hero`, `stocky`), `start`, `forward [x, z]`.
An actor that is not mentioned in a beat simply keeps doing what it was doing, where it was.

**Beat**: `start`, `end`, `set`, `label`, `mood` (`neutral sadness fear positive`), captions
(`words`, or `narration` / `text`, or exact `wordTimings`), `highlight` (the hero word),
`camera`, `reveal`, `focus` (default subject), `actors`, `props`, `door`, `fx`, `speedLines`,
`flashAt`, `impactAt` / `impactScreen`, `broll` / `brollLabel`, `screens` (`{ "<propId>": { mode: "lockscreen"|"tv_broadcast"|"social_feed"|"message_chat"|"radar_alert", onAt, time, date, bannerTitle, banner, bannerColor, headline, ticker, caption, likes, contact, messages, clear, blips } }` — rendered directly as a live 3D `THREE.CanvasTexture` on the 3D `screen`, `phone`, or `laptop` mesh), `speaker`, `valuation` / `valuationFrom` / `valuationTo`.
`impactAt` is an absolute time in seconds and `impactScreen` is normalized `[x, y]` (default `[0.52, 0.44]`); `broll` selects the existing rendered cutaway overlay for that beat, while `"scene"` or omission keeps the main scene visible.

`wordTimings` is `[ { "word", "start", "end" } ]` in **absolute seconds**: use it to pin the
captions to a recorded voice track. The hero word's `start` is also the reveal time, so keep it
where the voice says it. A caption stays on screen until the next word starts.

**Beat actor**: `id`, `action` (or multi-step `actions: [{ at, action, to, expr, mouth, forward }, ...]` to chain multiple expressive gestures inside one beat), `to` (and `from`, `via`), `arriveAt` + `actionAfter` / `actionAt`. Expressive acting poses include `talk_plead`, `shout_call`, `dig_bury`, `point_explain`, `gasp_recoil`, `play_piano`, `hands_up`, `sit_chair`, `crouch_reach`, `point_desk`, `inspect_magnifier`, `cheer`, `reach_door`.
(walk, then do something on arrival), `expr` / `exprAfter` / `exprAt`, `forward`, `blendDur`,
`mouth`, `lookAt` (`"<actorId>"` | `"prop:<id>"` | `"left"` | `"right"` | `"camera"` — body faces 3/4 front while eyes glance sideways toward the person/object they're talking to), `fireAt`. A "parked" action (`hands_up`, `kneel_hostage`, `aim_pistol`, …) on a moving
path is a violation: walk first, then act. Moving character poses and animated expressions redraw at the storyboard FPS; the graphite boil remains intentionally 12 FPS.

**Dynamic props** (`beats[].props` or top-level `props`) are gripped, resting or falling — never
faded: `{ "id", "type", "heldBy", "hand": "L" | "R" }`, `{ "id", "type", "on": "<propId>" | "floor", "at" }`,
`{ "id", "type", "drop": { "from", "to", "at", "dur", "arc" } }`. A held prop needs a gripping action.

**Doors** open and close automatically around real crossings. Override with
`"door": [{ "openAt": 5.2, "closeAt": 9.0 }]` (absolute) or `{ "open": 0.4, "close": 3 }` (beat-relative).

**Colour & backstory filters**: v2 shorts now render in **full colour from frame 0** by default. Set top-level `"splashAt": <seconds>` only when a story specifically calls for a graphite-to-colour splash. For flashbacks or historical backstories, set `"filter": "retro_tv"` (1900s B&W TV scanlines + grain + vignette), `"vintage"` / `"sepia"`, or `"bw"` on those beats.

---

## 4. Camera

```json
"camera": { "move": "orbit", "subject": "principal", "azimuth": -30, "azimuthTo": 30, "elevation": 6, "elevationTo": 11, "size": "full", "sizeTo": "medium", "fov": 44, "fovTo": 38, "blend": 0.9 }
```

* `subject`: a cast id, a point `{ "set", "x", "z", "h" }`, `"prop:<id>"`, or a set id.
* `azimuth` is measured from the subject's facing: `0` = straight in front, `±30` = 3/4 front,
  `±90` = profile (banned over 0.5 s), `180` = behind (banned over 0.5 s). `elevation` is degrees
  above the subject's centre (negative = low hero angle).
* `size` = how much of the frame height the subject fills: `wide 0.40`, `full 0.58`, `medium 0.92`,
  `close 1.45`. `fov` is the vertical field of view.
* `azimuthTo` / `elevationTo` / `sizeTo` / `fovTo` are the values at the end of the shot; `blend`
  is how long the camera takes to arrive from the previous shot's live pose (that is what makes
  the film one take); `dur` / `at` place a shot inside a beat when `camera` is a list.
* `headroom` (default `0.06`) is the fraction of the frame height kept above the subject's head.
  Raise it when a taller actor stands behind the subject; the `hold` that follows a reveal keeps
  the reveal's value. `ease` overrides the move's easing (`inout`, `out`, `outExpo`, `in`,
  `linear`).
* `reveal.camera` may override `size` / `fov` freely — a snap zoom does not have to push in: a
  fast pull-back to `wide` is a reveal too (it is how `surprise_party.json` shows the whole room).
* Zero-math camera presets for low-thinking models: `{ "shot": "establishing" | "closeup" | "two_shot" | "prop_closeup" | "over_shoulder", "subject": "<id>", "dur": 2.0 }`. `camera: "auto"` (or omitted) lets the planner choose; a beat longer than 2.6 s is split into
  several moves.

| move | what it does |
|---|---|
| `track` | follows a moving subject, drifting 6°→26° |
| `orbit` | arcs −38°→34° around the subject |
| `push` | dollies in from full to medium on a slight arc |
| `low_hero` | drops below eye level, 3°→−9° |
| `crane` | starts high (26°) and comes down to a full shot |
| `whip` | fast pan to another subject; lands exactly where the next shot starts |
| `snap_zoom` | punch-in (full → medium, fov 44 → 33); scheduled to end 0.3–0.6 s before the hero word |
| `hold` | slow 4° drift on the framed subject |
| `through_door` | the camera travels through the doorway into the next set (automatic on a set change) |
| `cut` | the only cut; the audit allows one per short |
| `linear` | `from` / `to` / `lookFrom` / `lookTo` / `fovFrom` / `fovTo` (v1-style path) |

The camera stays inside its set and out of furniture, and when it looks back through a doorway it
is placed on the subject→door line so the wall and lintel never hide the subject.

---

## 5. What the audit measures (`scripts/audit_storyboard.mjs`)

Every frame is sampled: camera step and rotation, actor steps, sight lines from the lens to the
subject, projected head position, view angle of every framed actor, door state at crossings.

**Banned** (the storyboard is refused):

| code | meaning | usual fix |
|---|---|---|
| `MISSING_IDEA` | no `idea.premise` + `idea.signature` | write the idea block |
| `TEMPLATE_REUSE` | no custom room set, or a signature reused by another storyboard | build a real room |
| `EMPTY_WORLD` | at a sampled time, a room set has fewer than the required extras, no cast actor present, and fewer than 3 dressing props | add motivated extras, put an actor in the set, or furnish it; do not add arbitrary background activity just to silence the gate |
| `CUT` | more than one cut, or a jump > 5 u / 45° / 14° fov in a frame | use a move; let a whip land on the next shot |
| `TELEPORT` | an actor moves > 0.42 u in one frame | give the walk enough time |
| `PARKED_SLIDE` | a parked pose is sliding | walk first, then act (`arriveAt` + `actionAfter`) |
| `STILL_SPAN` | nothing moves for more than 2 s | add motion or a new move |
| `HOOK_GAP` | more than 2 s without a change in the first 6 s, or nothing moving in the first 0.5 s | shorter shots in the hook |
| `LINEAR_ZOOM` | a flat push longer than 3 s | orbit, crane, snap zoom |
| `BACK_VIEW` / `FLAT_PROFILE` | a framed actor is seen from behind (>128°) or in profile (78–102°) for more than 0.5 s | change the camera azimuth or the actor's `forward` |
| `HEAD_CROP` / `SUBTITLE_OVER_FACE` | head cut by the frame for 0.25 s+, or face in the caption zone | bigger `size`, more headroom |
| `OCCLUDED` / `DOOR_BLOCKS_VIEW` | the subject is hidden by furniture, a wall or a closed door for 0.2 s+ | move the prop or the action; let the door open earlier |
| `CAMERA_CLIP` / `CAMERA_THROUGH_DOOR` | the lens passes through a prop, or through a door that is not open | move the prop, change the azimuth |
| `CLIP` | an actor's path crosses furniture or a wall | move the prop or the path |
| `DOOR_LATE` / `DOOR_CLIP` | a door is not open in time, or swings into an actor | `door.openAt` earlier |
| `DOOR_CLOSE_LATE` | a manually scheduled door starts closing more than 1.25 s after the last cast/camera crossing, making the distant leaf swing read as unrelated | time `door.closeAt` shortly after the last crossing; include the camera crossing, not only the actors |
| `GHOST_PROP` / `FLOATING_PROP` / `LOOSE_GRIP` / `PROP_UNATTENDED` | a prop fades, floats, is held by an open hand, or is left in mid-air | grip it, rest it, or drop it |
| `FACE_FLAT` | the framed face does not react to the reveal | `expr` / `exprAfter` on the reveal |
| `DUPLICATE_WORD` | the same caption word twice in a row | fix the narration |
| `REVEAL_LATE` | the payoff is not framed 0.3–0.6 s before the hero word | move the word later or the shot earlier |
| `UNKNOWN_SET` / `UNKNOWN_ACTOR` / `UNKNOWN_PROP` | a name that does not exist | check the catalog |

**Warnings**: `HOOK_TOO_FAST` (hook changes faster than every 1.3 s), `REVEAL_EARLY`, `OVERSPEED`,
`OUT_OF_BOUNDS` (built-in sets only), `WORD_TOO_FAST`, `THIN_WORLD` (fewer than 3 prop types),
`HIGHLIGHT_NOT_FOUND`, `REPEAT_WORD`, `SUBJECT_MONOTONY` (one actor is the camera subject for at least 62% of a multi-beat/multi-set storyboard; different moves on the same target are not automatically new visual coverage), `IDENTICAL_ROOM_SHELLS` (two custom interior rooms share nearly identical dimensions and identical shell style/floor pattern—vary proportions, `room.arch`, `room.floorPattern`, `room.skylight`, or use an `exterior` set), `NARRATION_UNSEEN_PROP` (narration names a concrete prop such as `statue`, `easel`, `piano`, or `safe` that is missing or not prominently visible in frame when spoken), `NARRATION_ACTION_MISMATCH` (narration states a decisive physical verb such as `buried`, `shouted`, `begged`, or `sprinted` with no actor performing the matching action), `STATIC_ACTION_LOOP` (an on-screen cast member loops one static non-locomotion pose for >4.2 s without evolving their acting), `DUPLICATE_CAST_ARCHETYPE` (a background extra clones a main cast member's archetype—pick a distinct template from the 31-character roster), `SPARSE_SET` (a custom room set has fewer than 4 dressing props—add rich domain-appropriate background props, windows, and lighting), `PROTAGONIST_UPSTAGED` (another actor stands closer to the camera directly overlapping a focused cast subject—keep the protagonist clear and unobstructed), `DECORATIVE_SCREEN_ONLY` (beat narrates a phone/TV/screen/alert without focusing on `prop:<id>` or attaching a live `beat.deviceInsert`), `WORD_TIMING_ESTIMATED` (one or more captioned beats lack exact `wordTimings` and use estimated spacing), `NO_EXIT` (a preset with no door: the next set change is a
cut), `WHIP_WIDE` (a whip wider than 135°), plus `[FIXED]` notes for things the compiler repaired
(e.g. it set a reaction face).

```bash
node scripts/audit_storyboard.mjs storyboards/hallway_door.json [--plan] [--json]
node scripts/audit_storyboard.mjs --all          # every storyboards/*.json + example_zelva_storyboard.json
node scripts/audit_storyboard.mjs --all --v1     # also gate legacy v1 specs (migration)
```

Exit code 1 when a gated storyboard has a ban or does not compile. Legacy v1 specs are audited for
information only. A storyboard that throws is always a failure — never a silent pass.

---

## 6. Engine API

| call | result |
|---|---|
| `Engine.loadStoryboard(spec, { strict })` | v2: compile → audit → refuse on bans (unless `strict: false`) → render. v1: legacy renderer. Returns `true` / `false`; `Engine.lastError` holds the report of a refusal |
| `Engine.auditStoryboard(spec)` | the measured report (score, violations, plan) without rendering |
| `Engine.getAudit()` | the report of the last load |
| `Engine.selfReview({ step, maxFrames, width, columns, images })` | `{ audit, frames, findings, sheet }` — renders sample frames, measures the live picture (headroom, view label, caption zone, idle actors) and returns a contact sheet (`sheet` is a data URL) to look at |
| `Engine.getStage()` | `{ camera, scene, renderer, config, storyDirector }` |
| `Engine.resetToDefaultStory()` | dispose the storyboard and put the built-in stage back exactly as it was |

`selfReview()` findings are per-frame live checks: `HEAD_CROP`, `SUBTITLE_OVER_FACE`, `BACK_VIEW`,
`IDLE_ON_SCREEN`. They are the last line of defence — the audit works on the plan, the review on
the pixels. In the plan audit, a named `actor`/`face` shot checks headroom for its focus actor;
point/group shots still check every visible cast member. A `reach_door` action is intentional
hand-to-handle contact (not a body collision), and fade transitions ignore transient occlusion. Animated doors
turn a visible lever before the leaf swings, so a `reach_door` beat reads as handle contact.

---

## 7. Worked example

`storyboards/hallway_door.json` — 17 s, six beats, hall → classroom: the principal walks the hall
(track, low hero, orbit), the camera goes through the door and looks back at him (`through_door`),
he steps in with his hands up, a whip lands on the shooter, a snap zoom hits the word `SHOOTER`,
then a two-shot and a snap zoom on the hostage. It scores 100/100 with no cuts.

`storyboards/surprise_party.json` — 12.2 s, five beats, front yard → entry hall → waiting room:
a moving rear approach establishes the flowered yard and facade, a side-angle insert holds Mia and
the front-door handle together, and a fade carries us indoors. Mia reaches the second door; the
camera scouts the quiet room and its hidden friends, then returns to her before the ensemble reveal.
The group owns “EVERYONE SHOUTS”; a snap lands on Mia's shocked face with `SURPRISE`, followed by
an unobstructed wide group reaction. The storyboard scores 100/100 with no bans or warnings and
no cuts. Its voice track is `audio/surprise_party.mp3`; captions use `wordTimings`.


## Creator Preferences — Likes & Hard Don'ts (v1 Framework)


### The 3-Second "Godly Short" Opening (Reaction-First Hook Formula)
Do **NOT** open a dramatic/rescue story with a flat wide shot showing both the victim and a passive bystander just standing there at `0.0s`. Instead, hook viewers with **curiosity → reaction → payoff**:
1. **0.0s – 1.2s (Front View on Witness/Hero):** Open on a tight front-view shot (`shot: "medium"` or `"closeup"`) of the main person looking ahead calmly.
2. **1.2s – 2.0s (On-Camera Expression Pop):** Trigger a sharp mid-beat expression change (`react: { at: 1.1, expr: "shock" }`) while the camera is locked on their face so the viewer sees the elastic squash-and-stretch head bounce as they spot something terrifying.
3. **2.0s – 3.2s (Fast Whip/Focus onto the Danger):** Immediately whip/push (`move: "whip"` or `shot: "reaction_closeup"`) onto the actual threat (e.g., the person struggling in the `in_water` 3D blue ocean zone with `action: "drown_struggle"`).
- **Water Accuracy Rule:** Never place a drowning/swimming character on dry sand — always use `sets.<id>.template: "beach"` (which includes the 3D blue `water_zone` ocean plane) and place the swimmer at `"beach:in_water"` with `action: "drown_struggle"` (while rescuers/witnesses stand on `"beach:shore"`).

### What the Creator Likes
- **Full-House → Smooth Fade-Out → Smooth Fade-In Cutaways:** Start `house_cutaway` as a full closed house, smoothly fade out `frontFacade` (`reveal_interior`) to show people inside, and smoothly fade it back in (`closeAt` / `close_interior`) on exit — never abruptly pop walls back in.
- **Big 3D Macro Spectacles:** Actually show houses being demolished (`wrecking_ball` + `demolish`), trains plunging off cliffs (`train` + `cliff` + `fall_cliff`), airplanes breaking apart (`airplane` + `break_apart`), and wide exterior `macro_wide` / `macro_spectacle` framing.
- **Literal Posture & Expressive Life:** Horizontal sleeping (`sleep_bed` + `bedside_sleep`), morning V-arm stretch in bed (`wake_stretch`), groggy eye-rubbing walk (`walk_groggy`), skipping (`skip`), accidental/action poses (`trip_fall`, `slip_fall`, `blown_away`, `throw_punch`, `get_punched`), and punchy **on-camera elastic head squash-and-stretch** on every expression change (`react: { at, expr, action }`).
- **Cohesive Sketchbook Craft:** Hand-drawn wooden TV cabinet with quick CRT power-on animation (`onAt`) and `Character25D`-matched fine-graphite TV anchor; clean slim held 3D phone viewed over-the-shoulder (`phone_ots`); contrasting wooden doors; 35 distinct archetypes & 15 zero-math v3 templates.

### Hard Don'ts
- **NEVER abruptly pop a faded cutaway house wall back in** — always fade it in smoothly on exit.
- **NEVER use `action: "swim"` on top of a boat or indoors (`SWIM_ON_BOAT` BAN):** Use `sit_boat` or `row_boat` while on a boat, and move the actor into open water away from the boat before using `swim`.
- **NEVER leave a character standing** when narration says they are sleeping, waking up in bed, sitting, kneeling, or falling.
- **NEVER change a character's expression off-screen** (`OFFSCREEN_EXPR_CHANGE`) — the camera must show their face so viewers see the head bounce.
- **NEVER zoom into a phone/TV, back off, and zoom into the exact same screen again** across consecutive beats.
- **NEVER put thick-outline cartoon characters inside the TV**, glue blocky cubes onto phones, or float remotes below hands.
- **NEVER stay in a small-room comfort zone** when narration describes big 3D events (`MACRO_EVENT_UNSHOWN`), and **NEVER lazily recycle a mismatched template** when a story needs a new archetype, room, or pose.


## v24 — 100% Weak-Model-Ready & Zack D. Films Masterprompt Rules
- **Single Protagonist Across Time/Location Jumps (`transition: "fade"`):** Write `"transition": "fade"` on any beat that jumps to a new set or time — the compiler automatically inserts a `0.6s` cross-fade and teleports actors cleanly to their `to` zone during the fade (zero `visibleFrom`/`visibleUntil` splitting needed!).
- **No `allowRepeatedWords` Busywork in v3:** `"version": 3` allows natural English word repetition across long 60s scripts while still catching accidental back-to-back duplicate captions (`DUPLICATE_WORD`).
- **Zack D. Films Core Law — Camera Goes Where the Words Go:**
  - Constant motion (never a locked-off frame); every beat lands on the named object/person/action by the time the key word is spoken.
  - Size ladder: `establishing` / `macro_wide` → `medium` → `closeup` / `reaction_closeup` → `prop_closeup` / `phone_ots` (end tight on the payoff).
  - Pop-in payoff graphics (at most 1 per beat): `beat.arrow` (`{ "x": 0.5, "y": 0.52, "dir": "up" }`), `beat.callout` (`{ "label": "33,330 FT", "x": 0.5, "y": 0.22 }`), `beat.valuationFrom`/`valuationTo`, or `beat.screens.<id>` (`calendar_flip` / `picasso_painting` / `tv_broadcast` / `lockscreen`).


### v24 Hard Storytelling Fixes (Zero "Trust Me Bro" Narration)
- **SLEEPING REQUIRES A REAL BED/SOFA (`SLEEP_WITHOUT_BED`):** Never use `sleep_bed` or `wake_stretch` over an empty floor or rug inside a cutaway house! Always place a `bed`, `hospital_bed`, or `sofa` directly beneath the actor (`on_bed` / `on_sofa`).
- **DRAMATIC METEOR / IMPACT SPECTACLES:** Use `type: "meteor"` with `setPieces: { "<id>": { "anim": "meteor_strike", "at": 0.4, "dur": 1.2 } }` + `flashAt` so the blazing meteor screams diagonally down from the sky with a fire/smoke tail before landing as a smoking space rock.
- **LITERAL EXAMINING / INSPECTING (`kneel_inspect`):** When narration says someone *examined*, *inspected*, or *studied* an object/rock/clue, use `action: "kneel_inspect"` (kneels low holding a magnifying glass) or `inspect_magnifier` — never leave them standing around waving empty hands (`NARRATION_ACTION_MISMATCH`).
- **KEY STORY OBJECT CONTINUITY IN FINAL SETS (MUSEUM / LAB / COURT):** If the story's hero object (e.g. a meteorite, painting, watch, or artifact) ends up in a museum or gallery, you **MUST physically place that exact prop inside the final set** (e.g. `{ "id": "museum_meteor", "type": "meteor", "on": "case" }`) and frame it on camera — never show someone celebrating in an empty museum without the object! `NARRATION_UNSEEN_PROP` strictly verifies props in the **current beat's set**.
