import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ParameterStore } from './parameters.js';
import { Parte2System } from './controller.js';
import { enterShowBrightness, advanceShowBrightness, showVideoBrightness } from './show-brightness.js';
import { isFinalCue } from './final-cue.js';

const system = () => ({ params: new ParameterStore(), fullVideoFade: 0 });
const cue = (s, value, options) => {
  s.params.set('scene.current', value);
  return enterShowBrightness(s, value, options);
};

test('DNB INTRO1 starts black and reaches full brightness over its 60-second attack', () => {
  const s = system();
  assert.equal(cue(s, 67), 0);
  assert.equal(showVideoBrightness(s, .2), 0);
  assert.equal(advanceShowBrightness(s, 15), .25);
  assert.equal(showVideoBrightness(s, .2), .25, 'stored brightness cannot reduce the fade');
  assert.equal(advanceShowBrightness(s, 45), 1);
  assert.equal(advanceShowBrightness(s, 30), 1);
  assert.equal(showVideoBrightness(s, .2), 1);
});

test('repeated INTRO1 cue notes preserve the fade; leaving and reentering restarts it', () => {
  const s = system();
  cue(s, 67); advanceShowBrightness(s, 24);
  assert.equal(cue(s, 67), .4);
  cue(s, 68);
  assert.equal(cue(s, 67), 0);
  advanceShowBrightness(s, 12);
  assert.equal(cue(s, 67, { restart: true }), 0);
});

test('DNB INTRO and every later cue enter at full brightness before any render step', () => {
  for (let scene = 68; scene <= 83; scene++) {
    const s = system();
    cue(s, 67); advanceShowBrightness(s, .1);
    assert.equal(cue(s, scene), 1, `intro interrupted by cue ${scene}`);
    assert.equal(showVideoBrightness(s, .01), 1);
    assert.equal(advanceShowBrightness(s, 0), 1);
  }
});

test('direct entry and transport reset in later scenes never repeat the intro fade', () => {
  for (const scene of [68, 69, 80, 81, 82, 83]) {
    const s = system();
    assert.equal(cue(s, scene), 1);
    assert.equal(cue(s, scene, { restart: true }), 1);
    s.fullVideoFade = 0; // stale state from rearming or an old session
    assert.equal(showVideoBrightness(s, .1), 1, `first composed frame in cue ${scene}`);
    assert.equal(advanceShowBrightness(s, 1 / 60), 1);
  }
});

test('brightness changes preserve independent MIDI video opacity and other mix gates', () => {
  const s = system();
  s.params.set('mix.fullVideo', .3);
  s.params.set('mix.fullMilky', 0);
  cue(s, 67); advanceShowBrightness(s, 10);
  cue(s, 68); advanceShowBrightness(s, 10);
  assert.equal(showVideoBrightness(s, 0), 1);
  assert.equal(s.params.get('mix.fullVideo'), .3);
  assert.equal(s.params.get('mix.fullMilky'), 0);
});

test('intro duration follows its attack control, including an immediate attack', () => {
  const s = system();
  s.params.set('mix.fullVideoAttack', 4);
  cue(s, 67);
  assert.equal(advanceShowBrightness(s, 1), .25);
  assert.equal(advanceShowBrightness(s, 3), 1);
  cue(s, 67, { restart: true });
  s.params.set('mix.fullVideoAttack', 0);
  assert.equal(advanceShowBrightness(s, 1 / 60), 1);
});

test('cues before INTRO1 preserve the existing decay and configured brightness', () => {
  const s = system();
  cue(s, 68); cue(s, 66);
  assert.equal(showVideoBrightness(s, .5), .5);
  assert.equal(advanceShowBrightness(s, .25), .75);
  assert.equal(showVideoBrightness(s, .5), .375);
  assert.equal(advanceShowBrightness(s, 1), 0);
});

test('the intro fade depends on elapsed seconds across different render rates', () => {
  for (const rate of [30, 60, 120]) {
    const s = system();
    cue(s, 67);
    for (let frame = 0; frame < rate * 30; frame++) advanceShowBrightness(s, 1 / rate);
    assert.ok(Math.abs(s.fullVideoFade - .5) < 1e-10, `${rate} fps reaches half brightness at 30 seconds`);
  }
});

function integratedSystem() {
  const s = new Parte2System(null, { hosted: true, storage: null });
  s.engine = { settings: { final: {} }, hostMaster: .1, hostBlackout: false };
  s.scheduleSave = () => {};
  s.params.onChange((id, value, meta) => s.parameterChanged(id, value, meta));
  s.controlMode = 'show';
  return s;
}

test('the controller composes the intro fade and immediately brightens the next scene', () => {
  const s = integratedSystem();
  s.params.set('composition.fullVideo.brightness', .1);
  s.params.set('scene.current', 67);
  assert.equal(s.compositionParams().fullVideo.brightness, 0);
  advanceShowBrightness(s, 15);
  assert.equal(s.compositionParams().fullVideo.brightness, .25);
  s.params.set('scene.current', 67);
  assert.equal(s.compositionParams().fullVideo.brightness, .25, 'repeated scene notes do not restart the intro');
  s.params.set('scene.current', 68);
  assert.equal(s.fullVideoFade, 1);
  assert.equal(s.compositionParams().fullVideo.brightness, 1, 'next scene is bright before rendering');
});

test('later show scenes compose video and Milky at full brightness while preserving every note gate', () => {
  const s = integratedSystem();
  const videoGates = [0, .2, .4, .6, .8, 1], milkyGates = [...videoGates].reverse();
  s.params.apply({
    'composition.fullVideo.brightness': .1, 'composition.fullMilky.brightness': .2,
    'composition.stripes.videoBrightness': .3, 'composition.stripes.milkyBrightness': .4,
    'mix.fullVideo': .25, 'mix.fullMilky': 0,
  });
  for (let i = 0; i < 6; i++) {
    s.params.set(`mix.stripes.${i}.video`, videoGates[i]);
    s.params.set(`mix.stripes.${i}.milky`, milkyGates[i]);
  }
  for (const scene of [68, 69, 72, 80, 81, 82, 83]) {
    s.params.set('scene.current', scene);
    const p = s.compositionParams();
    assert.equal(p.fullVideo.brightness, 1, `video in cue ${scene}`);
    assert.equal(p.fullMilky.brightness, 1, `Milky in cue ${scene}`);
    assert.equal(p.stripes.videoBrightness, 1);
    assert.equal(p.stripes.milkyBrightness, 1);
    assert.equal(p.fullMilky.opacity, 0, 'brightness does not open a silent Milky gate');
    // La escena FINAL es la excepción y cierra las capas de más: ver final-cue.js.
    if (isFinalCue(scene)) {
      assert.equal(p.fullVideo.opacity, 0, `la FINAL no muestra el video completo`);
      assert.ok(p.stripes.videoOpacity.every(value => value === 0), 'la FINAL no muestra franjas de video');
      assert.ok(p.stripes.milkyOpacity.every(value => value === 0), 'la FINAL no muestra franjas de Milky');
      continue;
    }
    assert.equal(p.fullVideo.opacity, .25);
    assert.deepEqual(p.stripes.videoOpacity, videoGates);
    assert.deepEqual(p.stripes.milkyOpacity, milkyGates);
  }
  assert.equal(s.params.get('composition.fullMilky.brightness'), .2, 'manual values remain saved');
});

test('show master stays at one from INTRO1 onward and both blackout controls still close output', () => {
  const s = integratedSystem();
  s.params.set('output.master', .2);
  for (const scene of [67, 68, 69, 80, 81, 82, 83]) {
    s.params.set('scene.current', scene);
    assert.equal(s.outputMaster(), 1, `low host and local masters cannot dim cue ${scene}`);
    s.params.set('output.blackout', true);
    assert.equal(s.outputMaster(), 0);
    s.params.set('output.blackout', false);
    s.engine.hostBlackout = true;
    assert.equal(s.outputMaster(), 0);
    s.engine.hostBlackout = false;
    assert.equal(s.outputMaster(), 1);
  }
});

test('manual looks retain their configured master and layer brightness outside show automation', () => {
  const s = integratedSystem();
  s.params.apply({
    'scene.current': 69, 'scene.automation': false, 'output.master': .2,
    'composition.fullVideo.brightness': .1, 'composition.fullMilky.brightness': .2,
    'composition.stripes.videoBrightness': .3, 'composition.stripes.milkyBrightness': .4,
  });
  s.controlMode = 'manual';
  const p = s.compositionParams();
  assert.equal(s.outputMaster(), .2 * .1);
  assert.equal(p.fullVideo.brightness, .1);
  assert.equal(p.fullMilky.brightness, .2);
  assert.equal(p.stripes.videoBrightness, .3);
  assert.equal(p.stripes.milkyBrightness, .4);
});
