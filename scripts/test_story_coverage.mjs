#!/usr/bin/env node
// Regression test: camera motion around one actor must not hide subject monotony.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadCompiler, readJson } from './load_engine.mjs';

const compiler = loadCompiler();
const fixturePath = path.join(ROOT, 'storyboards', 'surprise_party.json');
const varied = readJson(fixturePath);
const variedReport = compiler.audit(compiler.compile(varied));
assert.equal(variedReport.violations.some(v => v.code === 'SUBJECT_MONOTONY'), false,
  'the existing varied coverage example should not trigger the warning');

const repetitive = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
for (const beat of repetitive.beats) {
  if (Array.isArray(beat.camera)) {
    beat.camera = beat.camera.map(shot => ({ ...shot, subject: 'mia' }));
  } else if (beat.camera && typeof beat.camera === 'object') {
    beat.camera = { ...beat.camera, subject: 'mia' };
  }
  if (beat.reveal) beat.reveal = { ...beat.reveal, subject: 'mia' };
}
const repetitiveReport = compiler.audit(compiler.compile(repetitive));
assert.equal(repetitiveReport.violations.some(v => v.code === 'SUBJECT_MONOTONY'), true,
  'the same storyboard focused on Mia in every shot should trigger a review warning');

const estimatedWords = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
for (const beat of estimatedWords.beats) delete beat.wordTimings;
const estimatedReport = compiler.audit(compiler.compile(estimatedWords));
assert.equal(estimatedReport.violations.some(v => v.code === 'WORD_TIMING_ESTIMATED'), true,
  'caption strings without exact word timings should not be described as audio synchronized');

const timed = readJson(path.join(ROOT, 'storyboards', 'watch_stopped_bullet.json'));
const timedReport = compiler.audit(compiler.compile(timed));
assert.equal(timedReport.violations.some(v => v.code === 'WORD_TIMING_ESTIMATED'), false,
  'beats with explicit word timings should not be marked as estimated');

// Regression for the TestRun #2 pursuit: world-space order alone is insufficient, so check
// that the chaser stays behind AND both heads remain distinct/in-frame at narration cues.
const pursuit = readJson(path.join(ROOT, 'storyboards', 'vault_trap.json'));
const pursuitModel = compiler.compile(pursuit);
assert.equal(compiler.audit(pursuitModel).ok, true,
  'the corrected pursuit should remain technically valid');
const firstPortal = 'lobby>vault_hall';
const firstPortalCrossings = pursuitModel.crossings().filter(c => c.portal === firstPortal);
const firstPortalLastCrossing = Math.max(...firstPortalCrossings.map(c => c.time));
const firstPortalClose = pursuitModel.doors[firstPortal].events.find(e => e.close !== null).close;
assert.ok(firstPortalClose - firstPortalLastCrossing <= 1.25,
  'the lobby door should close shortly after the camera and cast clear it');
const lateDoor = structuredClone(pursuit);
lateDoor.beats[2].door[0].closeAt = 13.0;
const lateDoorReport = compiler.audit(compiler.compile(lateDoor));
assert.ok(lateDoorReport.violations.some(v => v.code === 'DOOR_CLOSE_LATE'),
  'a door scheduled to close long after the final crossing should trigger a review warning');
for (const time of [7.58, 8.55, 10.085, 11.62, 12.185]) {
  const suspect = pursuitModel.actorState('detective', time);
  const guard = pursuitModel.actorState('guard', time);
  assert.ok(suspect.pos[2] < guard.pos[2],
    `the suspect must stay farther down the corridor than the guard at ${time}s`);
  const camera = pursuitModel.cameraPose(time);
  const head = state => compiler.project(
    [state.pos[0], state.pos[1] + pursuitModel.actors[state.id].height, state.pos[2]],
    camera, pursuitModel.aspect
  );
  const suspectHead = head(suspect), guardHead = head(guard);
  assert.ok(suspectHead && guardHead, `both actors must be in front of the camera at ${time}s`);
  for (const [id, point] of [['detective', suspectHead], ['guard', guardHead]]) {
    assert.ok(Math.abs(point.x) < 1.05, `${id}'s head leaves the horizontal frame at ${time}s`);
    assert.ok(point.y > -0.5 && point.y < 0.9, `${id}'s head is cropped at ${time}s`);
  }
  const screenGap = Math.hypot(suspectHead.x - guardHead.x, suspectHead.y - guardHead.y);
  assert.ok(screenGap > 0.3,
    `the chase reads as one overlapping silhouette at ${time}s (projected gap ${screenGap.toFixed(2)})`);
}
// Regression: identical plain box room shells should trigger IDENTICAL_ROOM_SHELLS,
// while varied proportions or room.arch/floorPattern should clear it.
const sameBox = structuredClone(pursuit);
const sameBoxReport = compiler.audit(compiler.compile(sameBox));
assert.ok(sameBoxReport.violations.some(v => v.code === 'IDENTICAL_ROOM_SHELLS'),
  'two custom rooms with identical 15x9.5x16 plain box shells should trigger IDENTICAL_ROOM_SHELLS');
const variedArch = structuredClone(pursuit);
variedArch.sets.lobby.room.arch = 'gallery';
variedArch.sets.lobby.room.floorPattern = 'checker';
variedArch.sets.vault_room.room.arch = 'vault';
variedArch.sets.vault_room.room.floorPattern = 'concrete';
const variedArchReport = compiler.audit(compiler.compile(variedArch));
assert.equal(variedArchReport.violations.some(v => v.code === 'IDENTICAL_ROOM_SHELLS'), false,
  'distinct architectural shells and floor patterns should clear IDENTICAL_ROOM_SHELLS');

// Regression: narration naming a concrete prop ("STATUE") that is not modeled or not visible
// in frame during the cue should trigger NARRATION_UNSEEN_PROP.
const unseenProp = structuredClone(varied);
unseenProp.beats[0].words = ['PAST', 'THE', 'STATUE'];
unseenProp.beats[0].wordTimings = [
  { word: 'PAST', start: 0.1, end: 0.6 },
  { word: 'THE', start: 0.6, end: 1.0 },
  { word: 'STATUE', start: 1.0, end: 1.8 }
];
const unseenReport = compiler.audit(compiler.compile(unseenProp));
assert.ok(unseenReport.violations.some(v => v.code === 'NARRATION_UNSEEN_PROP'),
  'narration mentioning STATUE with no statue prop visible should trigger NARRATION_UNSEEN_PROP');

// Regression: v2 shorts default to full color from frame 0 unless splashAt is explicit,
// while per-beat filter ("retro_tv") drops colorProgress to 0 only during the flashback beat.
const fullColorSpec = structuredClone(varied);
delete fullColorSpec.splashAt;
fullColorSpec.beats[1].filter = 'retro_tv';
const fullColorModel = compiler.compile(fullColorSpec);
assert.equal(fullColorModel.colorProgress(0.2), 1, 'present-day beat 0 should default to full color');
assert.equal(fullColorModel.colorProgress(fullColorSpec.beats[1].start + 0.5), 0, 'retro_tv flashback beat should render in monochrome');
assert.equal(fullColorModel.colorProgress(fullColorSpec.beats[2].start + 0.5), 1, 'return to present-day beat 2 should restore full color');

// Regression: multi-action choreography (actions: [...]) chains smoothly, while a >4.2s static loop
// triggers STATIC_ACTION_LOOP and an unacted verb ("BURIED") triggers NARRATION_ACTION_MISMATCH.
const chainedSpec = structuredClone(varied);
chainedSpec.beats[0].actors = [{
  id: 'mia',
  actions: [
    { at: 0.0, action: 'gasp_recoil', expr: 'shock' },
    { at: 0.9, action: 'talk_plead', expr: 'sad', mouth: 'talk' },
    { at: 1.8, action: 'shout_call', expr: 'excited', mouth: 'talk' }
  ]
}];
const chainedModel = compiler.compile(chainedSpec);
assert.equal(chainedModel.actorState('mia', 0.3).action, 'gasp_recoil', 'first chained action should run at 0.3s');
assert.equal(chainedModel.actorState('mia', 1.2).action, 'talk_plead', 'second chained action should run at 1.2s');
assert.equal(chainedModel.actorState('mia', 2.0).action, 'shout_call', 'third chained action should run at 2.0s');

const badVerbSpec = structuredClone(varied);
badVerbSpec.beats[0].words = ['HE', 'BURIED', 'IT'];
badVerbSpec.beats[0].wordTimings = [
  { word: 'HE', start: 0.1, end: 0.5 },
  { word: 'BURIED', start: 0.5, end: 1.2 },
  { word: 'IT', start: 1.2, end: 1.8 }
];
assert.ok(compiler.audit(compiler.compile(badVerbSpec)).violations.some(v => v.code === 'NARRATION_ACTION_MISMATCH'),
  'narration saying BURIED without dig_bury/crouch_reach should trigger NARRATION_ACTION_MISMATCH');


// Regression: v3 semantic authoring layer (room templates, named zones, semantic face, auto-timed beats, shot presets)
const v3Spec = readJson(path.join(ROOT, 'storyboards', 'midnight_phone_v3.json'));
const v3Model = compiler.compile(v3Spec);
const v3Report = compiler.audit(v3Model);
assert.equal(v3Report.ok, true, 'minimal v3 semantic storyboard should pass audit with zero bans');
assert.equal(v3Report.score, 100, 'minimal v3 semantic storyboard should score 100/100');
assert.ok(v3Model.sets.length === 2 && v3Model.staticProps.length >= 12, 'room templates should expand into richly furnished rooms');
assert.ok(v3Model.shots.some(s => s.subject && s.subject.ref === 'prop:phone'), 'beat.screens should auto-schedule prop_closeup on 3D phone');
assert.ok(v3Model.shots.some(s => s.subject && s.subject.ref === 'prop:tv'), 'beat.screens should auto-schedule prop_closeup on 3D tv');


// Regression (v24 HARD BANS): narration mismatch, wrong aim direction, spawning in connected room, and flat 2D staging MUST FAIL (ok: false)
assert.equal(unseenReport.ok, false, 'NARRATION_UNSEEN_PROP must be a HARD BAN (ok: false)');
assert.equal(compiler.audit(compiler.compile(badVerbSpec)).ok, false, 'NARRATION_ACTION_MISMATCH must be a HARD BAN (ok: false)');

const badAimSpec = {
  version: 3, title: 'Bad Aim Test', idea: 'Test wrong aim direction ban',
  sets: { room: { template: 'office', extras: 0 } },
  cast: {
    gunman: { archetype: 'gunman_plaid', start: 'room:fg_right', face: 'right' },
    principal: { archetype: 'principal', start: 'room:bg_left', face: 'front' }
  },
  beats: [{
    set: 'room', dur: 3.0, mood: 'fear', narration: 'He aimed a rifle away.',
    camera: { shot: 'dolly_focus', subject: 'gunman' },
    actors: [
      { id: 'gunman', action: 'aim_rifle', expr: 'angry_vein', face: 'right' },
      { id: 'principal', action: 'hands_up', expr: 'shock', face: 'gunman' }
    ]
  }]
};
const badAimRep = compiler.audit(compiler.compile(badAimSpec));
assert.equal(badAimRep.ok, false, 'AIM_WRONG_DIRECTION must FAIL the audit');
assert.ok(badAimRep.violations.some(v => v.code === 'AIM_WRONG_DIRECTION' && v.severity === 'ban'), 'aiming away from target must emit AIM_WRONG_DIRECTION ban');

const flat2dSpec = {
  version: 3, title: 'Flat 2D Test', idea: 'Test flat 2D staging ban',
  sets: { room: { template: 'office', extras: 0 } },
  cast: {
    a: { archetype: 'principal', start: { set: 'room', x: -3.5, z: 0 }, face: 'front' },
    b: { archetype: 'expert', start: { set: 'room', x: 3.5, z: 0 }, face: 'front' }
  },
  beats: [{
    set: 'room', dur: 3.0, mood: 'neutral', narration: 'They stood flat side by side.',
    camera: { move: 'hold', subject: 'room', azimuth: 0, azimuthTo: 4, size: 'wide' },
    actors: [
      { id: 'a', action: 'talk_plead', expr: 'neutral', face: 'front' },
      { id: 'b', action: 'talk_plead', expr: 'neutral', face: 'front' }
    ]
  }]
};
const flat2dRep = compiler.audit(compiler.compile(flat2dSpec));
assert.equal(flat2dRep.ok, false, 'FLAT_2D_STAGING must FAIL the audit');
assert.ok(flat2dRep.violations.some(v => v.code === 'FLAT_2D_STAGING' && v.severity === 'ban'), 'flat left-right staging with straight-on camera must emit FLAT_2D_STAGING ban');


// Regression: v24 100%-weak-model-ready single-protagonist fade teleport + no REPEAT_WORD busywork
const v24WeakModelSpec = {
  version: 3,
  title: 'Weak Model Fade Test',
  idea: 'One protagonist jumps from bedroom to hospital via 1-line transition: fade without visibleFrom or allowRepeatedWords.',
  sets: {
    home: { template: 'bedroom', extras: 0 },
    ward: { template: 'hospital', extras: 0 }
  },
  cast: { hero: { archetype: 'ref_guy', start: 'home:on_bed', face: 'right' } },
  beats: [
    { set: 'home', dur: 2.0, narration: 'He woke up on the bed.', camera: { shot: 'establishing', subject: 'hero' }, actors: [{ id: 'hero', action: 'wake_stretch', expr: 'sleepy', to: 'on_bed', face: 'right' }] },
    { set: 'ward', transition: 'fade', dur: 3.2, narration: 'Hours later, he lay on the bed in the hospital.', camera: { shot: 'bedside_sleep', subject: 'hero' }, actors: [{ id: 'hero', action: 'sleep_bed', expr: 'asleep', to: 'ward:on_bed', face: 'right' }] }
  ]
};
const v24Rep = compiler.audit(compiler.compile(v24WeakModelSpec));
assert.equal(v24Rep.ok, true, 'single-protagonist v3 transition:fade should pass audit with zero bans');
assert.equal(v24Rep.score, 100, 'single-protagonist v3 transition:fade should score 100/100 without allowRepeatedWords or visibleFrom');

console.log('Story coverage regression passed: varied targets/timed captions, monotony, estimated timing, pursuit separation, room shell variety, and narration-to-prop visibility are checked.');
