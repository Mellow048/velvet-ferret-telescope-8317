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

# Agent Playbook: Visual Storytelling and Camera Decisions

This is the reusable planning layer for agents authoring one v2 storyboard. It teaches transferable staging and camera decisions; it is not a story template. Reuse the reasoning, never copy a sample's characters, props, places, lines, sequence, or reveal unless the user asks for them.

## What “one-shot” means

One-shot authoring means the agent produces one complete v2 JSON spec and submits it once to `Engine.loadStoryboard(spec)` or the export script. It does not mean one uninterrupted take, and the engine does not convert prose into a storyboard by itself. The agent interprets the brief, plans the visual narrative, writes the spec, and checks the rendered result. See `ONE_SHOT_SCHEMA.md` and `STORYBOARD_V2.md` for the API.

## 1. Turn the brief into a story contract

Before writing JSON, record:

1. **Promise:** What should the viewer understand or feel by the end?
2. **Protagonist and visible verbs:** Who acts, and what do they physically do? Prefer “reaches,” “opens,” “finds,” “turns,” “grasps,” or “backs away” over internal summaries such as “realizes” or “is surprised.”
3. **Turn:** What new fact changes the scene's meaning, and what visible cue proves it?
4. **Withholding:** What must stay unseen or unknown, and exactly when may it first appear?
5. **No-go list:** Effects, shots, tones, or content the user rejected. Treat these as hard constraints.

Keep the contract specific to the brief. Do not force a stock hook, extra cast, effect, camera move, or reaction into a story that does not call for it.

## 2. Draw geography before shots

List each set's purpose, entry/exit, connecting doors, the actor's starting side, and direction of travel. Give important props stable set-local positions. Ask:

- Can a viewer tell where the actor is relative to the door, room, and other people?
- Does screen direction remain coherent across adjacent framings?
- Is each camera position physically possible without crossing an unopened wall or door?
- Is a doorway an actual portal in the set graph, or only decoration? If it is used for passage, model it as a real door.

Use set-local coordinates consistently. Move between sets using a modeled `through_door`, a motivated `fade`, or an intentional `cut`; do not fake a room change by following a character through walls. The current audit permits at most one cut and otherwise treats jumps as violations.

### Never reuse the same 3D background template across rooms or shorts

Do not stamp out identical plain rectangular box rooms (e.g., three chained `15×9.5×16` rooms with the same flat walls, flat ceiling, and `x = 0` straight-line corridor layout) across adjacent sets or across different stories. Even if you swap wall colors or props, repeated box geometry reads as the same recycled 3D template.

Differentiate every space deliberately:

- **Vary room proportions and scale:** contrast a tight study or narrow corridor (`w: 11–13`, `h: 8.5`) with a tall vaulted gallery or wide hall (`w: 20–24`, `h: 11.5–13`), or open onto an exterior set (`room.exterior: true`) instead of chaining three identical indoor boxes.
- **Specify architectural shell details & deep backgrounds:** set `room.arch` (`"gallery"`, `"industrial"`, `"vault"`, `"studio"`), `room.floorPattern` (`"planks"`, `"checker"`, `"concrete"`), `room.windows` (`"left"`, `"right"`, `"both"`, or `"back"` showing sky and trees outside), and `room.skylight: true` indoors, or `room.exterior: true` with `room.horizon` (`"hills"`, `"city"`, `"coast"`, `"campus"`) outdoors so locations are instantly recognizable and never feel cut off.
- **Full colour by default — DO NOT overuse flashbacks or `retro_tv`:** render scenes in full colour from frame 0. **Only use a flashback or `beat.filter: "retro_tv"` when the story genuinely requires a past event** (for example, a true multi-decade backstory); do not force a flashback into a story that works better as one continuous present-day timeline.
- **Put real craft into every background (`SPARSE_SET`):** never leave a set bare. Furnish every custom room with 4–8+ grounded props matching the location (desks, clocks, windows, benches, lamps, bookshelves, signage, trees, clouds/hills), choose deliberate `room.lighting` (`golden_hour`, `noir_night`, `dramatic_stage`, `daylight`), and never attach 2D `ocean_waves` overlays unless the action is literally in the water.
- **Break the 3-room straight-corridor formula:** do not default every story to "spot clue in room 1 → sprint down room 2 → trap in room 3." Match the set graph to the premise (exterior → interior, single dramatic multi-zone space, threshold surprise, split-time montage, etc.).
- The audit flags `IDENTICAL_ROOM_SHELLS` when two custom interior rooms in the same short share nearly identical dimensions and identical plain/architectural shell settings.

## 3. Make a visual-coverage map

Do this before choosing camera moves. Split narration into **claims and actions**, not just beats. For every phrase that carries information, write down what image would let a viewer infer it without the words.

| Narration unit | What must be visibly true? | Best evidence to show | Who/what/where should be framed? | What follows? |
|---|---|---|---|---|
| place, time, or scale | A recognizable spatial relationship | Establishing geometry, a landmark, or scale comparison | Set, prop, group, or character in context | A route or action begins |
| physical event | The cause and its visible consequence | Body motion, prop contact, environment/state change, or interaction | The actual event—not only the protagonist's face | Aftermath or response |
| object or clue | The object exists and matters | Readable insert, hand-to-object contact, or a change in state | Prop, hand, and relevant character | Discovery or reaction |
| discovery/reveal | The new fact is legible and was withheld | First unobstructed view on the cue | Target/group, then the discoverer | Reaction and payoff |
| emotion or outcome | Why the emotion is happening | The event that causes it, then a readable reaction | Relevant participants and relationship | New choice or final geography |

**A camera move is not camera coverage.** A track, orbit, push, and low angle that all keep the same person centered may be four camera motions but still one repeated image and one information source. Change the *visual evidence* when the narration changes. A wave overlay can suggest water, but it does not by itself show a vessel capsizing; a close-up of a face cannot prove a door opened, a hand made contact, or a rescue occurred.

Use as many coverage roles as the story needs, not as a quota: orientation/wide, protagonist action, hand/prop detail, point-of-view, another participant, environmental event, aftermath, reaction, and final geography. If the renderer cannot depict an important event, do not imply it with an unrelated effect. Stage the clearest supported evidence, revise the narration if the user allows it, or report the engine limitation.

A useful test: mute the audio and hide the captions. Can a viewer still identify the main event, the object's role, the reveal, and the consequence? If not, the coverage map is incomplete.

### Stage relationships for the screen, not only in world coordinates

A 3D plan can be physically valid and still tell the wrong story in a 9:16 image. A character farther along world `z` is not automatically legible as “ahead”; a front-on lens can collapse the depth, and perspective can make the pursuer look dominant or even reverse the apparent order. Before rendering, state each relationship at the cue: **who is leading, who is following, which way the action travels, and how both will be separated in the frame**.

For a chase, interception, handoff, or pursuit:

- Keep both participants visible together for the part where their relationship matters. Prefer a shared wide/master or a motivated pullback over alternating isolated close-ups.
- Give their paths stable, distinct screen lanes when useful; keep the world-space lead consistent all the way to the waypoint. Do not send the pursuer through the destination while the pursued character is still at the start.
- Choose an angle that preserves depth order and screen direction. A three-quarter/side view or a clear vanishing-point view can make progress readable; avoid a front-on composition that stacks both actors into one silhouette.
- At the exact narration cues, project both actors through the planned camera and check their screen-space positions, scale, and separation. In this engine, sample with `M.cameraPose(t)` and `StoryCompiler.project(...)`; confirm both remain inside the safe frame and are not hidden by each other or by the set.

The frame-by-frame audit catches several geometric failures, but it does not understand that a “chase” requires the guard to trail the suspect. A score of 100 cannot validate this relationship. Inspect the rendered frames at the action words and ask who appears to lead **on screen**, not only who has the smaller world-space `z` value.

## 4. Build beats from cause and effect

For each beat, write a compact row before writing camera JSON:

| Question | Planning note |
|---|---|
| What changes in this beat? | One principal action or discovery |
| What is the visible proof? | A specific actor, prop, interaction, or environment change |
| What is visible now? | Named actors/props and positions; who is hidden |
| What should the audience notice? | The visual subject, not a vague mood |
| What word or sound anchors it? | Exact audio timing when available |
| What is the next visual state? | Motivated action, reveal, transition, or reaction |

A reusable **threshold-reveal grammar** (adapt only when it fits):

1. Establish the destination and approach while preserving screen direction.
2. Show contact in context: hand, usable handle/prop, and actor share a readable composition.
3. Let the action complete before the lens enters the next space; use the real portal, a motivated fade, or an intentional cut.
4. If discovery is delayed, preview only what the protagonist could plausibly see; keep hidden people out of earlier frames.
5. Return to the protagonist at the threshold when their choice or anticipation matters.
6. Show the reveal clearly on its cue.
7. Give the protagonist's reaction a readable beat, then a distinct group/outcome payoff that restores geography.

This is a causal pattern, not a mandatory shot list. For a threshold surprise, preserve the requested order—approach, handle contact, opening/crossing, concealed preview, return, reveal, protagonist reaction, group payoff—without copying another story's details.

## 5. Give every shot a job

Before selecting numbers, complete: **“This shot lets the viewer see ___, while hiding/deferring ___.”** Also name its coverage role from the map. If adjacent shots have the same subject, evidence, and purpose, a different azimuth alone probably does not solve the storytelling problem.

| Camera choice | Use it to… | Check for… |
|---|---|---|
| Wide / establishing | Orient the viewer; show route, room, scale, or group geometry | Important action remains legible in portrait framing |
| Full / medium | Show a physical action and its consequence | Hands/props are not cropped or occluded |
| Detail / close | Isolate a meaningful face, hand, prop, or clue | The close-up is motivated and leaves caption room |
| Rear / 3/4 rear | Place the viewer with a character approaching or entering | Intentional direction; current audit may ban sustained back views |
| Profile / low / high | Express relation, scale, vulnerability, or power | Specific story purpose; current audit may ban sustained flat profiles |
| Track | Preserve movement and screen direction | It follows the action without passing through walls or arriving late |
| Orbit / crane | Reveal changing spatial relationships | The move changes what the viewer understands, not only the camera coordinates |
| Whip / snap | Transfer attention to a cue or land a reveal | The destination is visible immediately and the move matches the cue |
| `through_door` | Carry the lens through a modeled portal | Door is open enough and crossing reads clearly |
| `fade` / `cut` | Bridge a motivated time/set change or create an intentional abrupt transition | Do not replace required geography with an unexplained jump |
| `hold` | Let contact, a face, discovery, or reaction register | Holds long enough for the action/line, but does not stall |

`subject` can be an actor, face, point, prop, or set. Choose the target from the coverage map; do not default every shot to the protagonist. Camera values are relational: `azimuth` is measured against the subject's facing; `size` controls scale; `fov` controls perspective; `blend` and `ease` shape handoffs. Check actual frames rather than tuning numbers by intuition alone.

The audit's `SUBJECT_MONOTONY` warning flags a multi-beat/multi-set storyboard when one actor is the camera subject for at least 62% of shot time. It is a review prompt, not a shot quota: justify it if the story truly stays with one person, and otherwise diversify the evidence/targets—do not add meaningless cuts just to lower the percentage.

## 6. Make words and images agree

- For real narration, use `wordTimings` from that exact audio. Evenly distributing words across a beat is only an estimate, not synchronization.
- If no audio file or exact word timings exist, label the timing as provisional. Do not claim the narration and visuals are synchronized; caption strings alone are not a voice track.
- At a decisive noun/verb, show the corresponding person, object, or action—not a generic reaction unrelated to the line.
- **Named-prop grounding (never narrate what is not on screen):** If the narration names a concrete object or landmark (`statue`, `easel`, `microscope`, `piano`, `fountain`, `safe`, `briefcase`, `hospital_bed`, etc.), that exact prop must be physically modeled in the set **and** visibly framed inside the camera frustum when the word is spoken—never off-camera behind the lens or merely implied by a generic wall. The audit checks this with `NARRATION_UNSEEN_PROP`; if a landmark is meant to establish the location (e.g., a museum statue), frame it clearly on its cue rather than hiding it past the edge of the lens.
- For a reveal, establish the payoff shortly before its hero word (the compiler targets a 0.3–0.6 second lead) and keep it visible on the word.
- Preserve withholding: use actor visibility windows and camera sight lines. A character that appears early cannot be “revealed” later just because the camera returns to them.
- Separate physical contact, the resulting action, and the reaction when the story depends on them. A reach should meet the handle/prop; the handle moves; the door/object follows; the actor crosses only when the opening permits it.
- Time a closing door against the **last actor and camera crossing**. A `closeAt` several seconds later may animate in the background after the characters have left, reading as a distant, unrelated action. Keep the swing shortly after the final crossing and check the rendered frame; the audit now warns when a manual close is more than 1.25 seconds late.
- Effects are support, not evidence. Use them only when requested or physically/story motivated; never use a 2D overlay as a substitute for a described 3D action or environmental change.

## 7. Stage people deliberately

- Name who is foreground, background, hidden, and revealed in each beat.
- Keep important actors inside the safe frame for group shots; allow incidental cast to fall outside a solo close-up rather than pulling away from the intended face.
- Background life helps only when it supports the scene. Silence, emptiness, or unseen characters can be intentional information. **Never clone a main character's archetype into background extras** (`DUPLICATE_CAST_ARCHETYPE`)—draw from the 31 distinct character templates so crowds look genuinely diverse.
- Keep cast actions continuous and **alive** across and within beats. Never leave an on-screen character looping one static animation for an entire multi-second beat (`STATIC_ACTION_LOOP`). Use multi-step `actions: [{ at, action, expr, mouth }, ...]` (e.g., `walk` → `gasp_recoil` → `talk_plead` → `shout_call`) so characters physically react to every story turn, and pair named verbs (`buried` → `dig_bury`, `shouted` → `shout_call`, `pleaded` → `talk_plead`) with matching acting (`NARRATION_ACTION_MISMATCH`).

## 8. One-spec authoring workflow

1. **Plan:** write the story contract, geography, visual-coverage map, beat rows, and shot jobs.
2. **Encode once:** create one `version: 2` spec with `idea`, connected `sets`, `cast`, timed `beats`, camera lists, actions, door events, and exact word timings when available. Keep the story original; do not paste a worked example and rename its people.
3. **Compile and audit:**
   ```bash
   npm run check
   node scripts/audit_storyboard.mjs storyboards/<name>.json --plan
   ```
   Resolve technical bans without changing user intent. Read warnings such as `SUBJECT_MONOTONY`; a high score is a constraint check, not proof of good staging or storytelling.
4. **Render critical intervals:** inspect before/on/after every key word, contact, door swing, environment change, transition, first hidden preview, return, reveal, reaction, and final wide. Look at the actual frames, not only the camera plan/contact sheet.
5. **Review against the map:** mute audio and hide captions. Can a viewer infer the same geography, physical event, and cause/effect? Then play with the real audio. Do pictures change on the words/cues? If not, revise even if the audit passes.
6. **Deliver honestly:** report what it does, tested results, audio/timing status, and any visual compromise. Do not claim automatic prose conversion or audio sync that was not actually implemented and checked.


## Creator Preferences — Likes & Hard Don'ts

Every agent authoring a storyboard on this engine MUST follow these creator-stated standards:

### What the creator likes
- **Zelva & Zack D. Films clarity:** bold comic ink, rich full color from Frame 0, dramatic lighting (`golden_hour`, `noir_night`, `dramatic_stage`), and instantly recognizable locations (classrooms with sunlit windows, bunkers with glowing screens & server racks, vaulted halls).
- **Unmistakable protagonist identity:** establish ONE clear main character in Beat 0, keep their **exact same archetype/look** across scenes, and keep them center-stage/foreground when it is their beat (`PROTAGONIST_UPSTAGED` clean).
- **True 3D Live Screens (NEVER slap 2D UI overlays on the viewport):** Whenever the narrator mentions a TV, phone, monitor, or laptop, paint its live animated `THREE.CanvasTexture` **directly onto the 3D prop mesh** using `beat.screens.<propId>` (`lockscreen`, `tv_broadcast`, `social_feed`, `message_chat`, `radar_alert`) AND **physically move the 3D camera to `subject: "prop:<id>"`** so the viewer sees the live content on the actual 3D TV or 3D phone in the room.
- **Act like there is NO camera (use natural 3/4, side profile, and over-the-shoulder back views):** Do NOT force characters to stare straight into the lens. When two people talk, face them toward **each other**; when someone watches TV, checks a phone, or opens a door, face them toward **the TV, phone, or door** and shoot naturally from side profile, 3/4 front, or over-the-shoulder (`BACK_VIEW` and `FLAT_PROFILE` are unlocked so acting feels like a real 3D world).
- **100% literal word-to-screen sync:** every noun and verb the narrator speaks must be unmistakably visible on screen (`NARRATION_UNSEEN_PROP`, `NARRATION_ACTION_MISMATCH`). If the engine cannot clearly draw or animate an object/action (e.g., playing a violin), **do not fake it with an unrelated prop**—choose a story and narration whose hero objects and actions the engine draws unmistakably.
- **Living, evolving acting:** chain multiple expressive poses inside beats (`actions: [...]` with `gasp_recoil`, `shout_call`, `talk_plead`, `point_explain`, `sit_chair`, `pull_rope`, `play_piano`, `cheer`) so characters never loop one static pose (`STATIC_ACTION_LOOP`).
- **Rich, handcrafted scenery:** furnish every set with 4–8+ grounded props (`SPARSE_SET`), distinct room proportions, `arch`, `floorPattern`, `windows`/`skylight` or deep layered `horizon`—never copy-pasted plain boxes (`IDENTICAL_ROOM_SHELLS`) and never cloned background extras (`DUPLICATE_CAST_ARCHETYPE`).

### Hard don'ts (never do these)
- **Never narrate what isn't visibly on screen** (no mentioning a ship, rocks, statue, or instrument that isn't clearly framed and recognizable).
- **Never confuse who the main character is** (never swap the protagonist's archetype between scenes, and never let random commuters/extras walk in front of the camera stealing focus).
- **Never overuse flashbacks or `retro_tv` monochrome filters:** default to full color; use `retro_tv` ONLY when a story genuinely requires a historical backstory.
- **Never attach unmotivated 2D overlays** (e.g., blue `ocean_waves` floating over scenes that aren't in the water).
- **Never leave rooms looking cut off or template-reused.**

## Final review checklist

- [ ] Every important narration claim has visible evidence on screen.
- [ ] The camera shows places, objects, interactions, and consequences when those—not only the protagonist—carry the information.
- [ ] Reframing the same actor is not being mistaken for new visual coverage.
- [ ] Hidden information stays hidden until its requested cue.
- [ ] Action, audio/caption timing, reveal, and reaction agree.
- [ ] The ending pays off the premise and restores useful geography.
- [ ] No rejected effect, tone, or framing has crept in.
- [ ] Custom rooms use distinct proportions, architectural shells (`arch`, `floorPattern`, `skylight`, or `exterior`), and layouts—never a recycled box-room template (`IDENTICAL_ROOM_SHELLS` clean).
- [ ] Every concrete prop or landmark named in narration is visibly framed on screen during its cue (`NARRATION_UNSEEN_PROP` clean).
- [ ] The audit passes and the actual rendered frames have been inspected.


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
