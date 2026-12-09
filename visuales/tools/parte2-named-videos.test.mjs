import test from 'node:test';
import assert from 'node:assert/strict';
import { Parte2System } from '../vendor/parte2/system/controller.js';
import { DDSLibrary, SequenceDeck } from '../vendor/parte2/system/dds-player.js';
import { Mapper, DEFAULT_MAPPINGS } from '../vendor/parte2/system/mappings.js';
import { FxState } from '../vendor/parte2/system/fx.js';
import { sceneComposition } from '../vendor/parte2/system/compositor.js';
import { hostedSceneMappings } from '../vendor/parte2/system/named-video-cues.js';
import { Parte2Controller } from '../src/parte2/Parte2Controller.js';
import { parte2Number, PARTE2_SCENES } from '../src/parte2/scenes.js';
import { ShowInputRouter } from '../src/io/ShowInputRouter.js';

const note = (channel, pitch, velocity = 127) => ({ kind: 'note', channel, note: pitch, on: velocity > 0, velocity, deviceId: 'test' });
class MemoryLibrary extends DDSLibrary {
  peek(id, frame) { const clip = this.clip(id); return clip ? { clipId: clip.id, frame } : null; }
  get(id, frame) { return Promise.resolve(this.peek(id, frame)); }
  preload() { return Promise.resolve([]); }
}
function fixture(t) {
  const s = new Parte2System(null, { hosted: true, storage: null });
  s.engine = { settings: { final: {}, ink: {} }, states: new Map(), extraPresets: new Map(),
    trigger() {}, hostMaster: .2, hostBlackout: false };
  s.scheduleSave = () => {};
  const manifest = { clips: Array.from({ length: 68 }, (_, index) => ({ id: `clip-${index}`, index,
    name: `Clip ${index}`, frameCount: 301, fps: 30, complete: true, availableFrames: 301 })) };
  s.library = new MemoryLibrary({ device: { features: new Set() } }, manifest);
  s.decks = Array.from({ length: 7 }, (_, clipId) => new SequenceDeck(s.library, { clipId }));
  s.fx = new FxState({ params: s.params, random: () => .3 });
  s.mapper = new Mapper({ storage: null, defaults: hostedSceneMappings(DEFAULT_MAPPINGS),
    getDefinition: id => s.params.def(id), getValue: id => s.params.get(id),
    getScene: () => s.params.get('scene.current'), hasAction: id => s.params.actions.has(id),
    onControl: (id, value, meta) => s.applyControl(id, value, meta),
    onAction: (id, value, meta) => s.params.trigger(id, value, meta) });
  s.params.onChange((id, value, meta) => s.parameterChanged(id, value, meta));
  s.params.onAction((id, value, meta) => s.action(id, value, meta));
  s.controlMode = 'show';
  t.after(() => { s.releaseNamedVideoCue(); s.mapper.dispose(); });
  return s;
}
const stale = {
  'scene.current': 70, 'scene.automation': false, 'transport.playing': false,
  'output.master': .12, 'output.preview': 'fullMilky', 'fx.enabled': false,
  'mix.fullVideo': 0, 'mix.fullMilky': 1, 'final.button': true, 'final.loop': true,
  'composition.fullVideo.enabled': false, 'composition.fullVideo.brightness': .08,
  'composition.fullVideo.height': .01, 'composition.stripes.enabled': false,
  'player.full.clip': 17, 'player.full.playing': false, 'player.full.loop': false,
  'player.full.speed': .5, 'player.full.slow': 20, 'player.full.start': .2,
  'player.full.end': .4, 'player.full.reverse': true, 'player.full.pingpong': true,
};

test('dedicated notes extend only factory scene ranges and expose named editor scenes', () => {
  for (const range of [[0, 71], [60, 80], [60, 82], [60, 83]]) {
    const source = { kind: 'note', channel: 10, noteRange: range };
    const row = { id: 'vvvv.scene', source, enabled: false };
    const [next] = hostedSceneMappings([row]);
    assert.deepEqual(next.source.noteRange, [60, 83]); assert.equal(next.enabled, false);
    assert.deepEqual(row.source.noteRange, range);
  }
  const learned = { id: 'vvvv.scene', learned: true, source: { kind: 'note', channel: 8, note: 42 } };
  assert.deepEqual(hostedSceneMappings([learned]), [learned]);
  for (const [cue, name] of [[81, 'BOSQUE'], [82, 'INCENDIO']]) {
    assert.equal(parte2Number(`parte2:${cue}`), cue);
    assert.match(PARTE2_SCENES.find(s => s.id === `parte2:${cue}`).name, new RegExp(name));
    assert.equal(sceneComposition(cue, true).warpEnabled, true);
    assert.equal(sceneComposition(cue, false).warpEnabled, false);
    assert.equal(sceneComposition(cue, true).inkEnabled, false);
  }
  assert.equal(parte2Number('parte2:84'), null);
});

test('named scene notes work before preparation and retain note-off and primary routing rules', () => {
  const selected = [], primary = [];
  const ctx = { mapper: { dispatch: m => primary.push(m) }, bridge: { midiActivity() {} },
    parte2: {}, scenes: { goto: id => selected.push(id) } };
  const router = new ShowInputRouter(ctx);
  router.dispatch(note(10, 81)); router.dispatch(note(10, 81, 0));
  router.dispatch(note(10, 82)); router.dispatch(note(10, 82, 0)); router.dispatch(note(10, 26));
  assert.deepEqual(selected, ['parte2:81', 'parte2:82']); assert.equal(primary.at(-1).note, 26);
});

for (const [cue, clip] of [[81, 64], [82, 63]]) test(`${cue} prepares full-brightness playback from stale FINAL, with the MIDI gate reserved for 82`, t => {
  const s = fixture(t); s.params.apply(stale); s.fullVideoFade = 0;
  s.dispatchMidi(note(10, cue));
  if (cue === 82) {
    assert.equal(s.compositionParams().fullVideo.opacity, 0);
    assert.equal(s.decks[0].clip.index, 63);
    s.dispatchMidi(note(13, 12, 119));
  }
  const p = s.compositionParams(), d = s.decks[0];
  assert.equal(d.clip.index, clip); assert.equal(d.requestedClipIndex, clip); assert.equal(d.phase, 0);
  assert.equal(d.playing, true); assert.equal(d.loop, true); assert.equal(d.speed, 1);
  assert.equal(d.start, 0); assert.equal(d.end, 1); assert.equal(d.masLento, 0);
  assert.equal(d.reverse, false); assert.equal(d.pingpong, false);
  assert.equal(p.fullVideo.enabled, true); assert.equal(p.fullVideo.opacity, 1); assert.equal(p.fullVideo.brightness, 1);
  assert.equal(p.fullVideo.height, .7061); assert.equal(s.outputMaster(), 1); assert.equal(s.fullVideoFade, 1);
  assert.equal(s.params.get('transport.playing'), true); assert.equal(s.params.get('output.preview'), 'composition');
  assert.equal(s.fx.enabled, true); assert.equal(s.params.get('mix.fullMilky'), 0);
  assert.equal(s.params.get('final.button'), false); assert.equal(s.params.get('final.loop'), false);
  d.update(2); const phase = d.phase, count = s.fx.cueCount;
  s.dispatchMidi(note(10, cue)); s.dispatchMidi(note(10, cue, 0));
  assert.equal(d.phase, phase); assert.equal(s.fx.cueCount, count);
  d.seek(.99); d.update(.3); assert.ok(d.phase < .1); assert.equal(d.playing, true);
  s.params.set('output.blackout', true); assert.equal(s.outputMaster(), 0);
  s.params.set('output.blackout', false); s.engine.hostBlackout = true; assert.equal(s.outputMaster(), 0);
});

test('BOSQUE ignores conflicting VIDS selection/gates while every other MIDI and OSC effect remains available', t => {
  const s = fixture(t); s.dispatchMidi(note(10, 81));
  for (const velocity of [20, 119, 121]) { s.dispatchMidi(note(13, 12, velocity)); s.dispatchMidi(note(13, 12, 0)); }
  assert.equal(s.params.get('player.full.clip'), 64); assert.equal(s.params.get('mix.fullVideo'), 1);
  s.dispatchMidi(note(13, 0, 119)); assert.equal(s.params.get('players.0.clip'), 63);
  assert.equal(s.params.get('mix.stripes.0.video'), 1);
  s.dispatchMidi(note(13, 6, 80)); assert.equal(s.params.get('mix.stripes.0.milky'), 1);
  s.dispatchMidi(note(13, 13, 30)); assert.equal(s.params.get('mix.fullMilky'), 1);
  s.dispatchMidi(note(1, 48)); assert.equal(s.compositionParams().warp.enabled, true);
  s.dispatchMidi(note(1, 0)); s.dispatchMidi(note(1, 2)); s.dispatchMidi(note(2, 36));
  assert.equal(s.fx.pulseCount, 1); assert.equal(s.fx.bank.state('tear').count, 1); assert.ok(s.fx.frame()?.active);
  s.dispatchMidi({ kind: 'osc', address: '/fx1', args: [.6] }); assert.equal(s.params.get('final.fx1'), .6);
  assert.equal(s.decks[0].clip.index, 64);
});

test('INCENDIO obeys each VIDS velocity and rhythmic gate, including other clips and silent fullscreen gaps', t => {
  const s = fixture(t); s.dispatchMidi(note(10, 82));
  assert.equal(s.params.get('mix.fullVideo'), 0);
  for (const [velocity, clip] of [[119, 63], [121, 64], [20, 10], [119, 63]]) {
    const phase = s.decks[0].phase;
    s.dispatchMidi(note(13, 12, velocity));
    assert.equal(s.decks[0].clip.index, clip); assert.equal(s.decks[0].requestedClipIndex, clip);
    assert.equal(s.decks[0].phase, phase);
    assert.equal(s.compositionParams().fullVideo.opacity, 1);
    assert.equal(s.compositionParams().fullVideo.brightness, 1);
    s.decks[0].update(.1);
    const running = s.decks[0].phase;
    s.dispatchMidi(note(10, 82)); s.dispatchMidi(note(10, 82, 0));
    assert.equal(s.decks[0].phase, running); assert.equal(s.decks[0].clip.index, clip);
    s.dispatchMidi(note(13, 12, 0));
    assert.equal(s.params.get('mix.fullVideo'), 0); assert.equal(s.compositionParams().fullVideo.opacity, 0);
    s.dispatchMidi(note(10, 82)); assert.equal(s.compositionParams().fullVideo.opacity, 0);
  }
  s.dispatchMidi(note(13, 4, 107));
  assert.equal(s.params.get('players.4.clip'), 57); assert.equal(s.params.get('mix.stripes.4.video'), 1);
  assert.equal(s.compositionParams().fullVideo.opacity, 0);
  s.dispatchMidi(note(1, 0)); s.dispatchMidi(note(1, 2));
  assert.equal(s.fx.pulseCount, 1); assert.equal(s.fx.bank.state('tear').count, 1);
});

for (const previous of [68, 81]) test(`early VIDS arriving in ${previous} keeps its clip, phase and other layers on entry to INCENDIO`, t => {
  const s = fixture(t); s.dispatchMidi(note(10, previous));
  s.dispatchMidi(note(13, 12, 121)); s.dispatchMidi(note(13, 0, 119));
  s.dispatchMidi(note(13, 6, 80)); s.dispatchMidi(note(13, 13, 30));
  s.decks[0].update(2); const phase = s.decks[0].phase;
  s.dispatchMidi(note(10, 82));
  assert.equal(s.decks[0].clip.index, 64); assert.equal(s.decks[0].phase, phase);
  assert.equal(s.params.get('mix.fullVideo'), 1); assert.equal(s.compositionParams().fullVideo.opacity, 1);
  assert.equal(s.params.get('mix.stripes.0.video'), 1); assert.equal(s.params.get('players.0.clip'), 63);
  assert.equal(s.params.get('mix.stripes.0.milky'), 1); assert.equal(s.params.get('mix.fullMilky'), 1);
  s.dispatchMidi(note(13, 12, 0)); assert.equal(s.compositionParams().fullVideo.opacity, 0);
});

test('a VIDS note released before INCENDIO cannot leave the BOSQUE latch visible', t => {
  const s = fixture(t); s.dispatchMidi(note(10, 81));
  s.dispatchMidi(note(13, 12, 119)); s.dispatchMidi(note(13, 12, 0));
  assert.equal(s.params.get('mix.fullVideo'), 1); // BOSQUE still owns its fixed loop.
  s.dispatchMidi(note(10, 82));
  assert.equal(s.decks[0].clip.index, 63); assert.equal(s.decks[0].phase, 0);
  assert.equal(s.params.get('mix.fullVideo'), 0); assert.equal(s.compositionParams().fullVideo.opacity, 0);
});

test('81 to 82 restarts once, preserves the original scope, and generic exit restores controls and VIDS', t => {
  const s = fixture(t); s.params.apply(stale); s.decks[0].seek(.3);
  const before = s.exportSession().parameters;
  s.dispatchMidi(note(10, 81)); s.decks[0].update(2); s.dispatchMidi(note(10, 82));
  assert.equal(s.decks[0].clip.index, 63); assert.equal(s.decks[0].phase, 0);
  assert.equal(s.videoCueSaved.parameters['player.full.clip'], 17);
  s.params.set('fx.tear.amount', .75);
  const exported = s.exportSession().parameters;
  for (const key of Object.keys(s.videoCueSaved.parameters)) assert.equal(exported[key], before[key], key);
  assert.equal(exported['fx.tear.amount'], .75);
  s.dispatchMidi(note(10, 68));
  assert.equal(s.videoCue, null); assert.equal(s.decks[0].phase, .3);
  for (const [key, value] of Object.entries(stale)) {
    if (['scene.current', 'scene.automation'].includes(key)) continue;
    assert.equal(s.params.get(key), value, key);
  }
  assert.equal(s.params.get('fx.tear.amount'), .75); assert.equal(s.outputMaster(), 1);
  s.dispatchMidi(note(13, 12, 20)); assert.equal(s.decks[0].clip.index, 10);
  s.dispatchMidi(note(13, 12, 0)); assert.equal(s.params.get('mix.fullVideo'), 0);
});

test('host entry from manual FINAL snapshots before arming, and leaving Parte 2 releases the scope', t => {
  const s = fixture(t); s.params.apply(stale); s.controlMode = 'manual';
  const host = Object.create(Parte2Controller.prototype);
  Object.assign(host, { system: s, ctx: { renderer: { domElement: { style: {} } } },
    active: true, switching: false, generation: 0, queue: [], canvas: { style: {} } });
  host.applyCue(81, {});
  assert.equal(s.controlMode, 'show'); assert.equal(s.videoCueSaved.parameters['output.preview'], 'fullMilky');
  assert.equal(s.videoCueSaved.parameters['player.full.playing'], false);
  host.requestScene('26'); assert.equal(s.videoCue, null); assert.equal(host.ownsFrame, false);
  assert.equal(s.params.get('output.preview'), 'fullMilky'); assert.equal(s.params.get('player.full.playing'), false);
});

test('a manual look exits the named video override and its next cue restarts normally', t => {
  const s = fixture(t); s.params.apply(stale); s.dispatchMidi(note(10, 81)); s.decks[0].update(2);
  s.runLook('final');
  assert.equal(s.videoCue, null); assert.equal(s.controlMode, 'manual');
  assert.equal(s.params.get('output.master'), .12); assert.equal(s.params.get('fx.enabled'), false);
  assert.equal(s.compositionParams().fullVideo.opacity, 0); assert.equal(s.params.get('mix.fullMilky'), 1);
  assert.equal(s.params.get('final.button'), true); assert.equal(s.params.get('final.loop'), true);
  const host = Object.create(Parte2Controller.prototype); host.system = s; host.applyCue(81, {});
  assert.equal(s.videoCue.scene, 81); assert.equal(s.decks[0].phase, 0);
  assert.equal(s.compositionParams().fullVideo.opacity, 1); assert.equal(s.outputMaster(), 1);
});
