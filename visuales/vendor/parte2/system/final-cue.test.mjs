import test from 'node:test';
import assert from 'node:assert/strict';
import { Parte2System } from './controller.js';
import { DDSLibrary, SequenceDeck } from './dds-player.js';
import { Mapper, DEFAULT_MAPPINGS } from './mappings.js';
import { FxState } from './fx.js';
import { hostedSceneMappings } from './named-video-cues.js';
import { FINAL_CUE, isFinalCue, composeFinalCue, finalAutoFx } from './final-cue.js';

const note = (channel, pitch, velocity = 127, deviceId = 'test') =>
  ({ kind: 'note', channel, note: pitch, on: velocity > 0, velocity, deviceId });
class MemoryLibrary extends DDSLibrary {
  peek(id, frame) { const clip = this.clip(id); return clip ? { clipId: clip.id, frame } : null; }
  get(id, frame) { return Promise.resolve(this.peek(id, frame)); }
  preload() { return Promise.resolve([]); }
}
function fixture(t) {
  const s = new Parte2System(null, { hosted: true, storage: null });
  s.engine = { settings: { final: {}, ink: {} }, states: new Map(), extraPresets: new Map(),
    trigger() {}, hostMaster: 1, hostBlackout: false };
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
    onAction: (id, value, meta) => s.params.trigger(id, value, meta),
    onEvent: type => { if (type === 'mappings') s.quilombo?.releaseAll(); } });
  s.params.onChange((id, value, meta) => s.parameterChanged(id, value, meta));
  s.params.onAction((id, value, meta) => s.action(id, value, meta));
  s.controlMode = 'show';
  t.after(() => { s.releaseQuilomboCue(); s.releaseNamedVideoCue(); s.mapper.dispose(); });
  return s;
}
const layers = s => {
  const p = s.compositionParams();
  return { video: p.stripes.videoOpacity.slice(), milky: p.stripes.milkyOpacity.slice(),
    fullVideo: p.fullVideo.opacity, fullMilky: p.fullMilky.opacity };
};

test('69 es la escena FINAL y ningún otro cue cambia de comportamiento', () => {
  assert.equal(FINAL_CUE, 69);
  assert.ok(isFinalCue(69) && isFinalCue('69'));
  for (const cue of [60, 66, 67, 68, 70, 80, 81, 82, 83]) assert.equal(isFinalCue(cue), false);
  const composition = { fullVideo: { opacity: 1 }, stripes: { videoOpacity: [1, 1, 1, 1, 1, 1], milkyOpacity: [1, 1, 1, 1, 1, 1] } };
  assert.deepEqual(composeFinalCue(68, composition).stripes.videoOpacity, [1, 1, 1, 1, 1, 1]);
});

test('los cuatro FX automáticos de FINAL entran suavemente, quedan acotados y no afectan otros cues', () => {
  const base = { fx1: .12, fx2: .34, fx4: .56, warpAmount: -.04 };
  assert.equal(finalAutoFx(68, 10, base), null);
  assert.deepEqual(finalAutoFx(FINAL_CUE, 0, base), base);
  const ranges = { fx1: [.28, .78], fx2: [.2, .82], fx4: [.06, .62], warpAmount: [-.22, -.07] };
  let previous = finalAutoFx(FINAL_CUE, 3, base);
  for (let frame = 181; frame <= 60 * 60; frame++) {
    const current = finalAutoFx(FINAL_CUE, frame / 60, base);
    for (const [id, [min, max]] of Object.entries(ranges)) {
      assert.ok(current[id] >= min - 1e-12 && current[id] <= max + 1e-12, `${id} dentro de rango`);
      assert.ok(Math.abs(current[id] - previous[id]) < .01, `${id} continuo a 60 Hz`);
    }
    previous = current;
  }
});

test('FINAL aplica la oscilación al motor y al agua, y restaura los controles al apagarla o salir', t => {
  const s = fixture(t);
  s.params.set('final.fx1', .1); s.params.set('final.fx2', .2); s.params.set('final.fx4', .3);
  s.params.set('composition.warp.amount', -.04); s.params.set('composition.warp.enabled', false);
  s.dispatchMidi(note(10, FINAL_CUE)); s.time = 9; s.sceneEntered = 1;
  const expected = finalAutoFx(FINAL_CUE, 8, { fx1: .1, fx2: .2, fx4: .3, warpAmount: -.04 });
  assert.deepEqual(s.applyFinalFx(), expected);
  assert.deepEqual({ fx1: s.engine.settings.final.fx1, fx2: s.engine.settings.final.fx2,
    fx4: s.engine.settings.final.fx4 }, { fx1: expected.fx1, fx2: expected.fx2, fx4: expected.fx4 });
  assert.equal(s.compositionParams().warp.enabled, true);
  assert.equal(s.compositionParams().warp.amount, expected.warpAmount);

  s.params.set('final.autoFx', false); s.applyFinalFx();
  assert.deepEqual({ fx1: s.engine.settings.final.fx1, fx2: s.engine.settings.final.fx2,
    fx4: s.engine.settings.final.fx4 }, { fx1: .1, fx2: .2, fx4: .3 });
  assert.equal(s.compositionParams().warp.enabled, false);
  s.params.set('final.autoFx', true); s.params.set('scene.current', 68); s.applyFinalFx();
  assert.deepEqual({ fx1: s.engine.settings.final.fx1, fx2: s.engine.settings.final.fx2,
    fx4: s.engine.settings.final.fx4 }, { fx1: .1, fx2: .2, fx4: .3 });
  assert.equal(s.compositionParams().warp.enabled, false);
});

test('una franja que quedó colgada sin su Note Off no llega a la FINAL', t => {
  const s = fixture(t);
  // El tramo dnb: las notas 1 y 4 abren sus dos franjas y nunca llega su Note Off.
  s.dispatchMidi(note(10, 68));
  s.dispatchMidi(note(13, 1, 58));
  s.dispatchMidi(note(13, 4, 45));
  const before = layers(s);
  assert.ok(before.video[1] > 0 && before.video[4] > 0, 'la franja colgada se ve antes de la FINAL');
  assert.equal(s.mapper.states.get('vvvv.video.1.gate').held.size, 1);

  s.dispatchMidi(note(10, FINAL_CUE));
  const after = layers(s);
  assert.equal(s.params.get('scene.current'), FINAL_CUE);
  assert.deepEqual(after.video, [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(after.milky, [0, 0, 0, 0, 0, 0]);
  assert.equal(after.fullVideo, 0);
  for (let i = 0; i < 6; i++) {
    assert.equal(s.params.get(`mix.stripes.${i}.video`), 0);
    assert.equal(s.params.get(`mix.stripes.${i}.milky`), 0);
  }
  assert.equal(s.params.get('mix.fullVideo'), 0);

  // Un Note On tardío de la nota colgada tampoco puede reabrirla mientras dure la FINAL.
  s.dispatchMidi(note(13, 1, 58));
  s.dispatchMidi(note(13, 12, 118));
  const late = layers(s);
  assert.equal(late.video[1], 0);
  assert.equal(late.fullVideo, 0);
});

test('el Milky completo de la FINAL sigue entrando por su nota 13', t => {
  const s = fixture(t);
  s.dispatchMidi(note(10, FINAL_CUE));
  s.dispatchMidi(note(13, 13, 127));
  assert.equal(s.params.get('milky.full.preset'), 'final');
  assert.ok(layers(s).fullMilky > 0, 'la nota 13 abre el Milky completo dentro de la FINAL');
  assert.deepEqual(layers(s).video, [0, 0, 0, 0, 0, 0]);
  s.dispatchMidi(note(13, 13, 0));
  assert.equal(layers(s).fullMilky, 0);
});

test('salir del QUILOMBO no reabre franjas en la FINAL', t => {
  const s = fixture(t);
  s.dispatchMidi(note(10, 68));
  s.dispatchMidi(note(13, 1, 58));
  s.dispatchMidi(note(13, 4, 45));
  s.dispatchMidi(note(10, 83));                    // el cue guarda el mezclador con las dos franjas abiertas
  assert.ok(s.quilombo, 'el cue 83 armó su estado');
  s.dispatchMidi(note(13, 1, 0));
  s.dispatchMidi(note(13, 4, 0));                  // sus Note Off llegan durante el QUILOMBO
  s.dispatchMidi(note(10, FINAL_CUE));             // al salir, restore() reaplicaba el mezclador viejo
  assert.equal(s.quilombo, null);
  assert.deepEqual(layers(s).video, [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(layers(s).milky, [0, 0, 0, 0, 0, 0]);
  assert.equal(layers(s).fullVideo, 0);
});

test('los demás cues conservan sus franjas', t => {
  const s = fixture(t);
  s.dispatchMidi(note(10, FINAL_CUE));
  s.dispatchMidi(note(10, 68));
  s.dispatchMidi(note(13, 2, 40));
  const after = layers(s);
  assert.ok(after.video[2] > 0, 'la franja abre normalmente fuera de la FINAL');
  assert.equal(s.params.get('mix.stripes.2.video'), 1);
});
