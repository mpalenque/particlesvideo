import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Parte2System } from '../vendor/parte2/system/controller.js';
import { DDSLibrary, SequenceDeck } from '../vendor/parte2/system/dds-player.js';
import { Mapper, DEFAULT_MAPPINGS, MAPPINGS_VERSION } from '../vendor/parte2/system/mappings.js';
import { FxState } from '../vendor/parte2/system/fx.js';
import { QUILOMBO_FULL, QUILOMBO_CLIPS, QUILOMBO_DISABLED_FX } from '../vendor/parte2/system/quilombo.js';
import { QUILOMBO_MAPPINGS, QUILOMBO_BEAM_NOTES, QUILOMBO_DRUM_NOTES, upgradeQuilomboMappings } from '../vendor/parte2/system/quilombo-mappings.js';
import { hostedSceneMappings, namedVideoCue } from '../vendor/parte2/system/named-video-cues.js';
import { isOriginalShowNote } from '../vendor/parte2/system/show-midi.js';
import { Parte2Controller } from '../src/parte2/Parte2Controller.js';
import { parte2Number, PARTE2_SCENES } from '../src/parte2/scenes.js';

const note = (channel, pitch, velocity = 127, deviceId = 'test') => ({ kind: 'note', channel, note: pitch, on: velocity > 0, velocity, deviceId });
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
    onAction: (id, value, meta) => s.params.trigger(id, value, meta),
    onEvent: type => { if (type === 'mappings') s.quilombo?.releaseAll(); } });
  s.params.onChange((id, value, meta) => s.parameterChanged(id, value, meta));
  s.params.onAction((id, value, meta) => s.action(id, value, meta));
  s.controlMode = 'show';
  t.after(() => { s.releaseQuilomboCue(); s.releaseNamedVideoCue(); s.mapper.dispose(); });
  return s;
}

test('83 is a separate cue and its three editable note rows migrate without replacing learned/disabled choices', async t => {
  const s = fixture(t);
  assert.equal(parte2Number('parte2:83'), 83); assert.equal(namedVideoCue(83), null);
  assert.match(PARTE2_SCENES.find(s => s.id === 'parte2:83').name, /QUILOMBO/);
  assert.ok(QUILOMBO_MAPPINGS.every(row => row.scenes.length === 1 && row.scenes[0] === 83));
  const rows = structuredClone(hostedSceneMappings(DEFAULT_MAPPINGS)).filter(row => !row.id.startsWith('web.quilombo.'));
  rows.find(row => row.id === 'vvvv.full.milky.gate').enabled = false;
  rows.find(row => row.id === 'vvvv.button').enabled = false;
  rows.push({ ...QUILOMBO_MAPPINGS[0], source: { kind: 'note', channel: 9, note: 57 }, learned: true, enabled: false });
  let saved = JSON.stringify({ version: 5, mappings: rows });
  s.mapper.storage = { getItem: () => saved, setItem: (_key, value) => { saved = value; } };
  await s.mapper.init();
  const actual = s.mapper.list();
  assert.equal(JSON.parse(saved).version, MAPPINGS_VERSION);
  for (const row of rows) assert.deepEqual(actual.find(next => next.id === row.id), row);
  assert.equal(actual.filter(row => row.id.startsWith('web.quilombo.')).length, 3);
  assert.deepEqual(upgradeQuilomboMappings([], 5), []);
  assert.deepEqual(upgradeQuilomboMappings(rows.slice(0, -1), 6), rows.slice(0, -1));
});

test('83 prepares original Milky at full gain but starts black and preserves blackout', t => {
  const s = fixture(t);
  s.params.apply({ 'output.master': .12, 'output.preview': 'fullMilky', 'fx.enabled': false,
    'transport.playing': false, 'composition.fullMilky.height': .01, 'composition.fullMilky.brightness': .08,
    'milky.full.preset': 'final', 'mix.fullMilky': 0, 'final.loop': true, 'player.full.playing': false });
  s.controlMode = 'manual';
  const host = Object.create(Parte2Controller.prototype); host.system = s; host.applyCue(83, {});
  assert.equal(s.controlMode, 'show'); assert.equal(s.params.get('output.master'), 1); assert.equal(s.outputMaster(), 1);
  assert.equal(s.params.get('output.preview'), 'composition'); assert.equal(s.params.get('transport.playing'), true);
  const p = s.compositionParams();
  assert.equal(p.fullMilky.opacity, 0); assert.equal(p.fullMilky.brightness, 1); assert.equal(p.fullMilky.height, .7061);
  assert.equal(p.fullVideo.opacity, 0);
  assert.ok(p.stripes.videoOpacity.every(value => value === 0));
  assert.ok(p.stripes.milkyOpacity.every(value => value === 0));
  assert.equal(s.params.get('milky.full.preset'), 'full1'); assert.equal(s.fx.enabled, true);
  assert.ok(QUILOMBO_FULL.every(id => s.activeEffects().includes(id)));
  assert.ok(s.decks.every(deck => deck.playing && deck.loop));
  assert.equal(s.params.get('final.loop'), false);
  s.dispatchMidi(note(13, 22)); assert.equal(s.compositionParams().fullMilky.opacity, 1);
  s.dispatchMidi(note(13, 22, 0)); assert.equal(s.compositionParams().fullMilky.opacity, 0);
  s.params.set('output.blackout', true); assert.equal(s.outputMaster(), 0);
  s.params.set('output.blackout', false); s.engine.hostBlackout = true; assert.equal(s.outputMaster(), 0);
});

test('old session imports gain QUILOMBO and cue 83 while version-6 deletions and learned rows survive', t => {
  const s = fixture(t), document = s.exportSession();
  document.mappingVersion = 5;
  document.mappings = document.mappings.filter(row => !row.id.startsWith('web.quilombo.'));
  document.mappings.find(row => row.id === 'vvvv.scene').source.noteRange = [60, 82];
  const final = document.mappings.find(row => row.id === 'vvvv.full.milky.gate'); final.enabled = false;
  const learned = document.mappings.find(row => row.id === 'vvvv.full.milky.preset');
  learned.learned = true; learned.source = { kind: 'note', channel: 9, note: 57 };
  s.dispatchMidi(note(10, 83)); s.dispatchMidi(note(11, 12)); s.importSession(document);
  assert.equal(s.quilombo, null);
  assert.deepEqual(s.mapper.list().find(row => row.id === final.id), final);
  assert.deepEqual(s.mapper.list().find(row => row.id === learned.id), learned);
  assert.deepEqual(s.mapper.list().find(row => row.id === 'vvvv.scene').source.noteRange, [60, 83]);
  assert.equal(s.mapper.list().filter(row => row.id.startsWith('web.quilombo.')).length, 3);
  const next = s.exportSession(); assert.equal(next.mappingVersion, MAPPINGS_VERSION);
  next.mappings = next.mappings.filter(row => row.id !== 'web.quilombo.vids');
  s.importSession(next); assert.ok(!s.mapper.list().some(row => row.id === 'web.quilombo.vids'));
});

test('VIDS 22 pulses images, changes original Milky and applies effects without restarting the cue', t => {
  const s = fixture(t); s.dispatchMidi(note(10, 83));
  for (let i = 0; i < 17; i++) {
    s.dispatchMidi(note(13, 22));
    assert.equal(s.compositionParams().fullVideo.opacity, i % 4 === 0 ? .55 : 0);
    assert.equal(s.compositionParams().fullMilky.opacity, i % 4 === 0 ? 1 : 0);
    if (i % 4) assert.equal(s.compositionParams().stripes.milkyOpacity[i % 6], 1);
    assert.equal(s.params.get('milky.full.preset'), QUILOMBO_FULL[Math.floor(i / 4) % 4]);
    assert.equal(s.params.get('player.full.clip'), QUILOMBO_CLIPS[Math.floor(i / 4) % QUILOMBO_CLIPS.length]);
    assert.ok(s.fx.frame()?.active);
    s.dispatchMidi(note(13, 22, 0)); assert.equal(s.compositionParams().fullVideo.opacity, 0);
    assert.equal(s.compositionParams().fullMilky.opacity, 0);
  }
  const scope = s.quilombo; s.dispatchMidi(note(10, 83)); s.dispatchMidi(note(10, 83, 0));
  assert.equal(s.quilombo, scope); assert.equal(s.quilombo.diagnostics().counts.vids, 17);
});

test('BEAM chords aggregate by note and device, while note-off, disconnect and all-notes-off release the right layers', t => {
  const s = fixture(t); s.dispatchMidi(note(10, 83));
  s.dispatchMidi(note(11, 0, 127, 'a')); s.dispatchMidi(note(11, 12, 127, 'b')); s.dispatchMidi(note(11, 6, 127, 'a'));
  let d = s.quilombo.diagnostics(); assert.equal(d.videoMask, 1); assert.equal(d.milkyMask, 1);
  assert.equal(s.compositionParams().stripes.videoOpacity[0], .85);
  s.dispatchMidi(note(11, 0, 0, 'a')); assert.equal(s.quilombo.diagnostics().videoMask, 1);
  s.dispatchMidi({ kind: 'device', action: 'disconnected', deviceId: 'b' });
  d = s.quilombo.diagnostics(); assert.equal(d.videoMask, 0); assert.equal(d.milkyMask, 1);
  s.dispatchMidi(note(11, 43, 127, 'a')); assert.equal(s.quilombo.diagnostics().fullVideoOpacity, .65);
  assert.equal(s.compositionParams().fullMilky.opacity, 1);
  s.dispatchMidi({ kind: 'cc', channel: 11, cc: 123, value: 0, deviceId: 'a' });
  assert.equal(s.quilombo.diagnostics().held, 0); assert.equal(s.compositionParams().fullVideo.opacity, 0);
  assert.equal(s.compositionParams().fullMilky.opacity, 0);
});

test('full Milky follows overlapping VIDS and BEAM gates without leaving a background after the last release', t => {
  const s = fixture(t); s.dispatchMidi(note(10, 83));
  s.dispatchMidi(note(13, 22, 127, 'vids')); s.dispatchMidi(note(11, 43, 127, 'beam'));
  s.dispatchMidi(note(13, 22, 0, 'vids')); assert.equal(s.compositionParams().fullMilky.opacity, 1);
  s.dispatchMidi({ kind: 'device', action: 'disconnected', deviceId: 'beam' });
  const p = s.compositionParams();
  assert.equal(p.fullMilky.opacity, 0); assert.equal(p.fullVideo.opacity, 0);
  assert.equal(p.fullMilky.brightness, 1); assert.equal(p.fullVideo.brightness, 1);
  // Ordinary VIDS gates still control the original graph independently.
  s.dispatchMidi(note(13, 13)); assert.equal(s.compositionParams().fullMilky.opacity, 1);
  s.dispatchMidi(note(13, 13, 0)); assert.equal(s.compositionParams().fullMilky.opacity, 0);
});

test('83 preserves resolution and blocks pixel/noise post effects even through ordinary PERC actions', t => {
  const s = fixture(t), resolution = s.params.get('output.resolution');
  for (const effect of QUILOMBO_DISABLED_FX) s.params.set(`fx.${effect}.enabled`, true);
  s.dispatchMidi(note(10, 83));
  for (const effect of QUILOMBO_DISABLED_FX) {
    assert.equal(s.params.get(`fx.${effect}.enabled`), false);
    assert.equal(s.fx.trigger(effect), null);
  }
  for (const pitch of [38, 39, 41, 45, 46, 47]) s.dispatchMidi(note(2, pitch));
  for (const pitch of QUILOMBO_BEAM_NOTES) s.dispatchMidi(note(11, pitch));
  for (const pitch of QUILOMBO_DRUM_NOTES) s.dispatchMidi(note(1, pitch));
  for (let i = 0; i < 8; i++) s.dispatchMidi(note(13, 22));
  const frame = s.fx.frame();
  assert.equal(frame.geom[8], 0, 'No mosaic pixel sampling');
  assert.equal(frame.color[2], 0, 'No binary threshold');
  assert.equal(frame.color[10], 0, 'No generated noise');
  assert.equal(frame.color[15], 0, 'No collapsed barcode image');
  assert.ok(frame.active, 'Image cuts and musical effects still respond');
  for (const effect of QUILOMBO_DISABLED_FX) assert.equal(s.fx.bank.state(effect).count, 0);
  assert.equal(s.params.get('output.resolution'), resolution);
  s.dispatchMidi(note(10, 68));
  for (const effect of QUILOMBO_DISABLED_FX) assert.equal(s.params.get(`fx.${effect}.enabled`), true);
});

test('contiguous Ableton notes alternate fullscreen accents with original Milky blocks', t => {
  const s = fixture(t); s.dispatchMidi(note(10, 83));
  let fullHits = 0;
  for (let i = 0; i < 82; i++) {
    s.dispatchMidi(note(13, 22));
    const p = s.compositionParams();
    if (p.fullMilky.opacity > 0) fullHits++;
    else assert.ok(p.stripes.milkyOpacity.some(value => value === 1));
    s.dispatchMidi(note(13, 22, 0));
  }
  assert.equal(fullHits, 21);
  for (const pitch of [43, 44, 45, 46, 47]) {
    s.dispatchMidi(note(11, pitch));
    const p = s.compositionParams();
    assert.equal(p.fullMilky.opacity, [43, 47].includes(pitch) ? 1 : 0);
    if (![43, 47].includes(pitch)) assert.equal(p.stripes.milkyOpacity[pitch % 6], 1);
    s.dispatchMidi(note(11, pitch, 0));
  }
});

test('every originally unused QUILOMBO note in the real 20-beat fixture has a visible layer or effect consumer', t => {
  const s = fixture(t); s.dispatchMidi(note(10, 83));
  const data = JSON.parse(readFileSync(new URL('./fixtures/quilombo-midi.json', import.meta.url), 'utf8'));
  const channels = new Map([[30, 13], [28, 11], [10, 1]]), expected = { vids: 0, beam: 0, drum: 0 };
  for (const [index, track] of data.noteTracks.entries()) {
    for (const item of data.notes.results[index].result.notes) {
      if (item.mute || item.velocity <= 0 || item.start_time >= 20) continue;
      const channel = channels.get(track), group = channel === 13 && item.pitch === 22 ? 'vids'
        : channel === 11 && QUILOMBO_BEAM_NOTES.includes(item.pitch) ? 'beam'
          : channel === 1 && QUILOMBO_DRUM_NOTES.includes(item.pitch) ? 'drum' : null;
      s.dispatchMidi(note(channel, item.pitch, item.velocity));
      if (group) {
        expected[group]++;
        assert.ok(s.quilombo.diagnostics().held > 0);
        assert.ok(s.fx.frame()?.active || s.compositionParams().fullMilky.opacity > 0);
      }
      s.dispatchMidi(note(channel, item.pitch, 0));
    }
  }
  assert.equal(expected.vids, 82); assert.equal(expected.beam, 198); assert.ok(expected.drum > 0);
  assert.deepEqual(s.quilombo.diagnostics().counts, expected); assert.equal(s.quilombo.diagnostics().held, 0);
});

test('editing or disabling QUILOMBO mappings clears held gates and Learn sources remain effective', t => {
  const s = fixture(t); s.dispatchMidi(note(10, 83)); s.dispatchMidi(note(13, 22));
  const rows = s.mapper.list(), row = rows.find(row => row.id === 'web.quilombo.vids');
  row.enabled = false; s.mapper.setMappings(rows);
  assert.equal(s.quilombo.diagnostics().held, 0);
  s.dispatchMidi(note(13, 22)); assert.equal(s.quilombo.diagnostics().counts.vids, 1);
  row.enabled = true; row.learned = true; row.source = { kind: 'note', channel: 9, note: 57 };
  s.mapper.setMappings(rows); s.dispatchMidi(note(9, 57));
  assert.equal(s.quilombo.diagnostics().counts.vids, 2); assert.equal(s.compositionParams().stripes.milkyOpacity[1], 1);
});

test('unused sources cannot arm or modify other scenes, and 83 restores scoped settings before 81 and 82', t => {
  const s = fixture(t); const before = s.exportSession().parameters;
  for (const message of [note(13, 22), note(11, 12), note(1, 3)]) assert.equal(isOriginalShowNote(message), false);
  s.dispatchMidi(note(10, 83)); s.dispatchMidi(note(11, 12)); s.dispatchMidi(note(13, 22));
  const saved = s.quilombo.saved.parameters;
  for (const key of Object.keys(saved)) assert.equal(s.exportSession().parameters[key], before[key], key);
  s.dispatchMidi(note(10, 68)); assert.equal(s.quilombo, null);
  for (const [key, value] of Object.entries(saved)) if (key !== 'scene.automation') assert.equal(s.params.get(key), value, key);
  for (const cue of [81, 82]) {
    s.dispatchMidi(note(10, 83)); s.dispatchMidi(note(10, cue));
    assert.equal(s.quilombo, null); assert.equal(s.videoCue.scene, cue);
    const previous = s.params.snapshot();
    s.dispatchMidi(note(13, 22)); s.dispatchMidi(note(11, 12)); s.dispatchMidi(note(1, 3));
    assert.deepEqual(s.params.snapshot(), previous);
  }
});
