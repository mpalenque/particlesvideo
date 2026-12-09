import assert from 'node:assert/strict';
import test from 'node:test';
import { DDSLibrary, SequenceDeck } from '../vendor/parte2/system/dds-player.js';
import { Parte2System } from '../vendor/parte2/system/controller.js';
import { Mapper, DEFAULT_MAPPINGS } from '../vendor/parte2/system/mappings.js';
import { armOriginalMidi } from '../vendor/parte2/system/show-midi.js';
import { advanceFinalInkTime, inkFrameFor } from '../vendor/parte2/final-engine.js';
import { createParte2MediaService } from './parte2-media-service.mjs';

const engine = { device: { features: new Set() }, bindCache: new Map() };
const manifest = () => ({ clips: Array.from({ length: 68 }, (_, index) => ({
  id: `clip-${String(index).padStart(2, '0')}`, name: `clip ${index}`, index,
  frameCount: 100, fps: 30, availableFrames: index < 63 ? 100 : 0, complete: index < 63,
})) });
class QuietLibrary extends DDSLibrary {
  get() { return new Promise(() => {}); }
  preload() { return Promise.resolve([]); }
}

test('show service does not silently serve offline stills when external media is missing', async () => {
  const service = await createParte2MediaService({ env: {
    PARTE2_PLACEHOLDERS: '0', PARTE2_DDS_ROOT: 'Z:/no-show-media', PARTE2_INK_ROOT: 'Z:/no-show-ink',
  } });
  const catalog = await service.catalog();
  assert.equal(catalog.totals.availableFrames, 0);
  assert.ok(catalog.clips.every(clip => !clip.placeholder));
  assert.equal(Boolean(service.paths.placeholderInkRoot), false);
});

test('real animation wins over a requested placeholder or corrupt header', () => {
  const catalog = manifest();
  Object.assign(catalog.clips[63], { placeholder: true, availableFrames: 1 });
  catalog.clips[2].headerError = 'truncated DDS';
  const library = new QuietLibrary(engine, catalog);
  assert.notEqual(library.substitute(63).index, 63);
  assert.notEqual(library.substitute(2).index, 2);
  assert.equal(library.substitute(3).index, 3);
});

test('all 127 velocities on seven video notes resolve to animation and preserve MIDI selection', () => {
  const s = new Parte2System(null, { hosted: true, storage: null });
  s.engine = { settings: { final: {}, ink: {} }, extraPresets: new Map(), states: new Map() };
  s.library = new QuietLibrary(engine, manifest());
  s.decks = Array.from({ length: 7 }, (_, clipId) => new SequenceDeck(s.library, { clipId }));
  s.params.onChange((id, value, meta) => s.parameterChanged(id, value, meta));
  s.mapper = new Mapper({ storage: null, defaults: DEFAULT_MAPPINGS,
    onControl: (id, value) => s.params.set(id, value), getValue: id => s.params.get(id),
    getDefinition: id => s.params.def(id) });
  try {
    s.params.set('media.fallback', false);
    armOriginalMidi(s);
    assert.equal(s.params.get('media.fallback'), true);
    for (const note of [0, 1, 2, 3, 4, 5, 12]) for (let velocity = 1; velocity <= 127; velocity++) {
      s.mapper.dispatch({ kind: 'note', channel: 13, note, velocity, on: true });
      const index = note === 12 ? 0 : note + 1, requested = Math.floor(velocity / 127 * 68) % 68;
      const prefix = note === 12 ? 'player.full' : `players.${note}`;
      assert.equal(s.params.get(prefix + '.clip'), requested);
      assert.equal(s.decks[index].clip.index, requested % 63);
      assert.ok(s.library.isPlayable(s.decks[index].clipId));
      s.mapper.dispatch({ kind: 'note', channel: 13, note, velocity: 0, on: false });
    }
  } finally { s.mapper.dispose(); clearTimeout(s.saveTimer); }
});

test('clip changes keep the last GPU frame pinned until the replacement is ready', () => {
  const library = new QuietLibrary(engine, manifest());
  const deck = new SequenceDeck(library, { clipId: 0 });
  const texture = { clipId: 'clip-00', frame: 0, destroyed: false };
  library.cache.set('clip-00/0', texture);
  deck.update(0);
  deck.setClip(63);
  assert.equal(deck.status, 'missing');
  assert.equal(deck.texture, texture);
  assert.equal(library.pins.get(deck.id), 'clip-00/0');
  deck.setClip(1);
  assert.equal(deck.texture, texture);
  assert.equal(library.pins.get(deck.id), 'clip-00/0');
  const replacement = { clipId: 'clip-01', frame: 0, destroyed: false };
  library.cache.set('clip-01/0', replacement);
  deck.update(0);
  assert.equal(deck.texture, replacement);
  assert.equal(library.pins.get(deck.id), 'clip-01/0');
  deck.dispose();
  assert.equal(library.pins.size, 0);
});

test('failed runtime reads exclude that sequence from subsequent substitutions', async () => {
  const library = new DDSLibrary(engine, manifest());
  library.load = async () => { throw Object.assign(new Error('HTTP 404'), { code: 'MISSING_FRAME' }); };
  await assert.rejects(library.get(5, 30), /404/);
  assert.equal(library.isPlayable(5), false);
  assert.notEqual(library.substitute(5).index, 5);
  for (let index = 63; index < 68; index++) assert.notEqual(library.substitute(index).index, 5);
  const restored = new QuietLibrary(engine, manifest());
  assert.equal(restored.substitute(5).index, 5);
});

test('FINAL envelope advances while hidden, resets on release and keeps explicit loop semantics', () => {
  const state = { inkTime: 0 }, settings = { button: true, attack: 3.04, loop: false };
  advanceFinalInkTime(state, settings, 2);
  assert.ok(inkFrameFor(state, settings) > 400);
  advanceFinalInkTime(state, settings, 2);
  assert.equal(inkFrameFor(state, settings), 600);
  advanceFinalInkTime(state, { ...settings, button: false }, 1 / 60);
  assert.equal(state.inkTime, 0);
  advanceFinalInkTime(state, { ...settings, loop: true, loopDuration: 4.5 }, 5);
  assert.equal(state.inkTime, .5);
  const s = new Parte2System(null, { hosted: true, storage: null });
  s.engine = { settings: { final: settings }, states: new Map([['final', state]]) };
  s.parameterChanged('final.button', false, { transient: true });
  assert.equal(state.inkTime, 0, 'Note Off clears stale INK progress even when FINAL is not rendering');
});
