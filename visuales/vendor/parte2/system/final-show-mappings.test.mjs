import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Mapper, DEFAULT_MAPPINGS, MAPPINGS_VERSION, upgradeFinalShowMappings } from './mappings.js';

const IDS = ['vvvv.full.milky.preset', 'vvvv.full.milky.gate', 'vvvv.button'];
const inspectionRows = () => structuredClone(DEFAULT_MAPPINGS).map(row =>
  IDS.includes(row.id) ? { ...row, enabled: false } : row);
const memory = document => {
  const data = new Map([['parte2.mappings', JSON.stringify(document)]]);
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
};
const message = (channel, n, velocity) => ({ kind: 'note', channel, note: n,
  velocity: Math.round(velocity), on: velocity > 0, deviceId: 'Ableton' });
const fixture = JSON.parse(readFileSync(new URL('../../../tools/fixtures/final-show-midi.json', import.meta.url), 'utf8'));

test('v7 restores the complete temporary FINAL inspection triplet and persists it once', async t => {
  const rows = inspectionRows(), original = structuredClone(rows);
  const storage = memory({ version: 6, mappings: rows });
  const mapper = new Mapper({ storage }); t.after(() => mapper.dispose());
  await mapper.init();
  const restored = mapper.list();
  for (const id of IDS) assert.equal(restored.find(row => row.id === id).enabled, true, id);
  assert.deepEqual(restored.filter(row => !IDS.includes(row.id)), original.filter(row => !IDS.includes(row.id)));
  assert.deepEqual(rows, original, 'migration must not mutate caller-owned input');
  const saved = JSON.parse(storage.getItem('parte2.mappings'));
  assert.equal(saved.version, MAPPINGS_VERSION);
  mapper.setMappings(restored.map(row => IDS.includes(row.id) ? { ...row, enabled: false } : row), { persist: true });
  const reloaded = new Mapper({ storage }); t.after(() => reloaded.dispose());
  await reloaded.init();
  assert.ok(IDS.every(id => reloaded.list().find(row => row.id === id).enabled === false), 'later explicit choices survive reload');
});

test('FINAL recovery preserves learned/custom rows, partial disabling and removed rows', () => {
  const changes = [
    rows => { rows.find(row => row.id === IDS[0]).learned = true; },
    rows => { rows.find(row => row.id === IDS[0]).source.note = 14; },
    rows => { rows.find(row => row.id === IDS[1]).source.deviceId = 'custom-port'; },
    rows => { rows.find(row => row.id === IDS[0]).transform.quantize = 'floor'; },
    rows => { rows.find(row => row.id === IDS[1]).scenes = [70]; },
    rows => { rows.find(row => row.id === IDS[2]).mode = 'toggle'; },
    rows => { rows.find(row => row.id === IDS[2]).enabled = true; },
    rows => { rows.splice(rows.findIndex(row => row.id === IDS[2]), 1); },
  ];
  for (const change of changes) {
    const rows = inspectionRows(); change(rows);
    assert.deepEqual(upgradeFinalShowMappings(rows, 6), rows);
  }
  assert.deepEqual(upgradeFinalShowMappings([], 6), []);
  const rows = inspectionRows();
  assert.deepEqual(upgradeFinalShowMappings(rows, 7), rows);
  assert.ok(IDS.every(id => upgradeFinalShowMappings(rows).find(row => row.id === id).enabled));
});

test('actual last-show notes select FINAL, open its layer and hold BOTON independently', async t => {
  const values = new Map();
  const mapper = new Mapper({ storage: memory({ version: 6, mappings: inspectionRows() }),
    onControl: (id, value) => values.set(id, value), getValue: id => values.get(id) });
  t.after(() => mapper.dispose()); await mapper.init();
  const vids = fixture.tracks.find(track => track.name === 'VIDS' && track.clip_index === 74);
  const drum = fixture.tracks.find(track => track.name === 'DRUM' && track.clip_index === 74);
  const selector = vids.notes.find(note => note.pitch === 13 && note.start_time === vids.info.start_marker);
  const button = drum.notes.find(note => note.pitch === 0 && note.start_time === drum.info.start_marker);
  assert.equal(selector.velocity, 127);
  assert.equal(vids.info.loop_start, 21); assert.equal(vids.info.loop_end, 24);
  assert.ok(button.duration > drum.info.loop_end - drum.info.loop_start);
  mapper.dispatch(message(vids.channel, selector.pitch, selector.velocity));
  mapper.dispatch(message(drum.channel, button.pitch, button.velocity));
  assert.equal(values.get('milky.full.preset'), 'final');
  assert.equal(values.get('mix.fullMilky'), 1); assert.equal(values.get('final.button'), true);
  mapper.dispatch(message(vids.channel, selector.pitch, 0));
  assert.equal(values.get('mix.fullMilky'), 0); assert.equal(values.get('milky.full.preset'), 'full1');
  assert.equal(values.get('final.button'), true, 'VIDS gap must not release the independent DRUM gate');
  mapper.dispatch(message(vids.channel, selector.pitch, selector.velocity));
  assert.equal(values.get('milky.full.preset'), 'final'); assert.equal(values.get('mix.fullMilky'), 1);
  mapper.dispatch(message(drum.channel, button.pitch, 0));
  assert.equal(values.get('final.button'), false); assert.equal(values.get('mix.fullMilky'), 1);
});

test('actual transition row retains the full preset progression before its FINAL loop', async t => {
  const values = new Map();
  const mapper = new Mapper({ defaults: upgradeFinalShowMappings(inspectionRows(), 6), storage: null,
    onControl: (id, value) => values.set(id, value), getValue: id => values.get(id) });
  t.after(() => mapper.dispose());
  const track = fixture.tracks.find(track => track.name === 'VIDS' && track.clip_index === 73);
  assert.equal(track.info.start_marker, 0); assert.equal(track.info.loop_start, 21);
  const presets = [];
  for (const note of track.notes.filter(note => note.pitch === 13).sort((a, b) => a.start_time - b.start_time)) {
    mapper.dispatch(message(track.channel, 13, 0));
    mapper.dispatch(message(track.channel, 13, note.velocity));
    presets.push(values.get('milky.full.preset'));
  }
  assert.deepEqual(presets, ['full1', 'full3', 'full2', 'fullsplash', 'final', 'fullsplash', 'full3', 'final']);
});
