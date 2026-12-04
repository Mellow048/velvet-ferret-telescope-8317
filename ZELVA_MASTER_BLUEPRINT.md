# Zelva Master Blueprint — Script & 1:1 Visual Directing Guide

Studied from *The Most Dangerous Man Is A Dad* (`Zelva's video #2.mp4`, 1:58): **why it works top-to-bottom**, and how any agent (including low-thinking models) can replicate its 100% narration-to-video match in `"version": 3`.

---

## 1. The Iron Law: ZERO "Believe Me Bro" Narration

In Zelva's video, **every single sentence is physically proven on screen the instant it is spoken**:
- *"He jumps onto a stranger's yacht"* → you see him **mid-air jumping onto the yacht**.
- *"and smashes his shoulder into the door over and over"* → you see him **ramming his shoulder (`shoulder_bash`) into the cabin door**.
- *"A strange car pulls up"* → the **3D car literally drives in** (`drive_forward`).
- *"She throws her arms around him"* → they **physically embrace** (`hug_embrace`).
- *"The owner ran to them"* → **FORBIDDEN to leave him standing still!** Any locomotion verb (`ran`, `rushed`, `sprinted`, `chased`, `fled`) MUST have real 3D displacement (`to: "<destination>"` >= 1.4u away, or `animal_run` / `drive_forward` in `beat.setPieces`).

**Rule for Agents:** Before keeping any narration sentence, ask: *"Can a muted viewer tell what happened just by watching the 3D viewport?"* If no, either stage the actual 3D prop/animal/movement/set-piece or rewrite the sentence to match what is visibly happening.

---

## 2. The 5-Act Zelva Script Formula (25s–60s Shorts)

1. **Act 1 — In-Medias-Res Action Hook (0–6s):**
   - Start **inside the climax**, mid-action (e.g. a dog sprinting ahead of a patrol car down a snowy road, or a father smashing a yacht door).
   - State the stakes in 1 punchy line (*"If the owners come back now, he's not walking off alive"*).
2. **Act 2 — Time-Jump Setup ("26 days earlier..." / "Minutes earlier..."):**
   - Use a clean `fade` into the starting location (`suburb_street`, `alaska_road`, `dock_marina`, `airplane_cabin`).
   - Introduce the protagonist with a distinct archetype (never clone) and an unmistakable physical event.
3. **Act 3 — Escalation & Concrete Evidence:**
   - Every escalation beat shows a **new subject or prop** (never camp on 1 character doing the same loop): close-up on a phone (`phone_ots`), a car pulling up (`drive_forward`), an animal running (`animal_run`), a house wall fading open (`reveal_interior`), or a building collapsing (`demolish`).
   - Trigger expression changes **ON-CAMERA** (`react: { at, expr, action }`) so the viewer sees the elastic squash-and-stretch head bounce.
4. **Act 4 — Climax & Physical Payoff:**
   - Return to the hook's moment and complete the action (door bursts open, rescue arrives, reunion `hug_embrace`).
5. **Act 5 — Twist / Final Punchline:**
   - End with a sharp visual reversal or hero payoff line (*"The most dangerous man on that dock was a dad"* / *"He never had a single day of rescue training"*).

---

## 3. Built-In 3D Animals & Macro Set-Pieces (Use Them!)

- **8 Hand-Sketched 3D Animals (`PROPS`):** `dog`, `cat`, `meerkat`, `horse`, `bear`, `bird`, `deer`, `shark`.
  - Animate them in `beat.setPieces`: `{ "buddy_dog": { "anim": "animal_run", "at": 0.2, "dur": 3.0, "distance": 12 } }` or `"anim": "animal_hop"`.
- **7 Big 3D Macro Set-Pieces:** `house`, `house_cutaway` (starts FULL closed house → fades front wall out via `reveal_interior` with smooth `closeAt` fade-back-in), `train`, `airplane`, `cliff`, `wrecking_ball`, `bridge`.
- **Zelva Action Poses:** `shoulder_bash`, `hug_embrace`, `jump`, `run`, `walk_groggy`, `skip`, `shout_call`, `talk_plead`, `point_explain`, `gasp_recoil`, `shield_face`, `blown_away`, `throw_punch`, `get_punched`, `sleep_bed`, `wake_stretch`, `check_phone`, `click_remote`, `celebrate_jump`.
- **17 Zero-Math Room/Exterior Templates:** `bedroom`, `living_room`, `kitchen`, `office`, `hallway`, `hospital`, `gallery`, `vault`, `street`, `beach`, `airplane_cabin`, `snow_mountain`, `suburb_street`, `cliff_railway`, `sky_exterior`, `alaska_road`, `dock_marina`.

---

## 4. Weak-Model Quick Checklist (Before Shipping)

1. Use `"version": 3` + room `template` + named zones (`center`, `left`, `right`, `on_bed`, `by_<prop>`).
2. Every time narration says someone **ran / rushed / chased / fled**, give that actor a real `to:` destination >= 2u away (or animate `animal_run` / `drive_forward`).
3. Every expression change must happen **while the actor is framed on camera** (`react: { at, expr }`).
4. Run `node scripts/audit_storyboard.mjs storyboards/<name>.json` and fix every `[BAN]` and `[WARN]` until it prints **`100/100 PASS`**.
