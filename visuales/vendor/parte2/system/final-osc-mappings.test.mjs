import test from 'node:test';
import assert from 'node:assert/strict';
import { Mapper, DEFAULT_MAPPINGS, MAPPINGS_VERSION } from './mappings.js';
import { FINAL_OSC_MAPPINGS, upgradeFinalOscMappings } from './final-osc-mappings.js';
import { createSystemParameters } from './registry.js';
import { Parte2System } from './controller.js';

const oldRows = () => structuredClone(DEFAULT_MAPPINGS.filter(row => row.profile !== 'ableton-final-osc-v1'));
const memory = document => {
  const data = new Map([['parte2.mappings', JSON.stringify(document)]]);
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
};
const dispatch = (mapper, address, value) => mapper.dispatch({ kind: 'osc', address, args: [value], udpPort: 2346 });

test('ripple /3 and water /4 are independent continuous controls, with /1 feedback preserved', t => {
  const params = createSystemParameters();
  const mapper = new Mapper({ storage: null, getDefinition: id => params.def(id),
    onControl: (id, value, meta) => Parte2System.prototype.applyControl.call({ params }, id, value, meta) });
  t.after(() => mapper.dispose());
  const frame = params.snapshot();
  for (const value of [0, .25, .5, .875, 1, 0]) {
    assert.deepEqual(dispatch(mapper, '/4', value), ['ableton.osc.4']);
    assert.equal(params.get('composition.warp.amount'), value * -.31 || 0);
    assert.equal(params.get('composition.warp.enabled'), value !== 0);
    assert.deepEqual(dispatch(mapper, '/1', 1 - value), ['ableton.osc.1']);
    assert.equal(params.get('final.fx1'), 1 - value);
  }
  for (const value of [0, .1, .4, .7, 1, 0]) {
    assert.deepEqual(dispatch(mapper, '/3', value), ['ableton.osc.3']);
    assert.equal(params.get('final.fx4'), value, 'main fader restores the original ring ripple');
    assert.equal(params.get('composition.warp.amount'), 0);
    assert.equal(params.get('composition.warp.enabled'), false);
  }
  dispatch(mapper, '/4', 2); assert.equal(params.get('composition.warp.amount'), -.31);
  dispatch(mapper, '/4', -1); assert.equal(params.get('composition.warp.amount'), 0);
  dispatch(mapper, '/4', 'invalid'); assert.equal(params.get('composition.warp.amount'), 0);
  assert.equal(params.get('composition.warp.enabled'), false);
  for (const id of ['final.fx2', 'final.fx4', 'final.button', 'composition.fullMilky.height', 'composition.fullMilky.brightness', 'mix.fullMilky']) {
    assert.equal(params.get(id), frame[id], id);
  }
  assert.deepEqual(dispatch(mapper, '/fx3', .8), [], 'no invented legacy FX3');
  dispatch(mapper, '/fx4', .75); assert.equal(params.get('final.fx4'), .75);
  dispatch(mapper, '/fx1', .125); assert.equal(params.get('final.fx1'), .125);
  dispatch(mapper, '/4', .5);
  dispatch(mapper, '/2', .4); dispatch(mapper, '/3', .8);
  assert.equal(params.get('final.fx2'), .4); assert.equal(params.get('final.fx4'), .8);
  assert.equal(params.get('composition.warp.amount'), -.155);
  assert.equal(params.get('composition.warp.enabled'), true, 'new controls preserve the water');
});

test('valid water mapping alone owns its switch; disabling, deletion and Learn leave no orphan OSC gate', t => {
  const params = createSystemParameters();
  const mapper = new Mapper({ storage: null, getDefinition: id => params.def(id),
    onControl: (id, value, meta) => Parte2System.prototype.applyControl.call({ params }, id, value, meta) });
  t.after(() => mapper.dispose());
  assert.deepEqual(dispatch(mapper, '/4', 'bad'), []);
  assert.equal(params.get('composition.warp.enabled'), false);
  const rows = mapper.list();
  mapper.setMappings(rows.map(row => row.id === 'ableton.osc.4' ? { ...row, enabled: false } : row));
  assert.deepEqual(dispatch(mapper, '/4', .5), []); assert.equal(params.get('composition.warp.enabled'), false);
  mapper.setMappings(rows); mapper.learn('ableton.osc.4'); dispatch(mapper, '/learned', .5);
  assert.deepEqual(dispatch(mapper, '/4', .5), []); assert.equal(params.get('composition.warp.enabled'), false);
  dispatch(mapper, '/learned', .5); assert.equal(params.get('composition.warp.enabled'), true);
  dispatch(mapper, '/learned', 0); assert.equal(params.get('composition.warp.enabled'), false);
  mapper.setMappings(mapper.list().filter(row => row.id !== 'ableton.osc.4'));
  assert.deepEqual(dispatch(mapper, '/4', 1), []); assert.equal(params.get('composition.warp.enabled'), false);
});

test('old stock FX4 stays on /3 and only the obsolete stock v9 companion is removed', () => {
  const previous = { ...FINAL_OSC_MAPPINGS[0], target: 'final.fx4', max: 1, label: 'Ableton /3 · Deformación completa' };
  for (const enabled of [true, false]) {
    const rows = [...oldRows(), { ...previous, enabled }];
    const migrated = upgradeFinalOscMappings(rows, 8);
    assert.equal(migrated.find(row => row.id === previous.id).target, 'final.fx4');
    assert.equal(migrated.find(row => row.id === previous.id).enabled, enabled);
    assert.ok(migrated.some(row => row.id === 'ableton.osc.2'));
    assert.ok(migrated.some(row => row.id === 'ableton.osc.4'));
  }
  const customized = { ...previous, learned: true };
  assert.deepEqual(upgradeFinalOscMappings([...oldRows(), customized], 8).find(row => row.id === previous.id), customized);
  const companion = { id: 'ableton.osc.3.enable', source: { kind: 'osc', address: '/3' },
    target: 'composition.warp.enabled', mode: 'set', output: 'control', value: true,
    enabled: true, profile: 'ableton-final-osc-v1', label: 'Ableton /3 · Habilitar agua manual' };
  assert.ok(!upgradeFinalOscMappings([...DEFAULT_MAPPINGS, companion], 9).some(row => row.id === companion.id));
  assert.ok(upgradeFinalOscMappings([...DEFAULT_MAPPINGS, { ...companion, learned: true }], 9).some(row => row.id === companion.id));
});

test('manual water works during FINAL automation while original kick gates stay available', () => {
  const params = createSystemParameters(), system = { params, engine: { settings: { final: {} } },
    automaticFinalFx: () => null };
  const compose = () => Parte2System.prototype.compositionParams.call(system);
  params.set('final.autoFx', false);
  params.set('scene.automation', true); params.set('scene.current', 69);
  assert.equal(compose().warp.enabled, false);
  params.set('composition.warp.enabled', true); assert.equal(compose().warp.enabled, true);
  params.set('composition.warp.enabled', false); assert.equal(compose().warp.enabled, false);
  for (const scene of [65, 66, 67, 68]) {
    params.set('scene.current', scene); params.set('events.kickWarp', true);
    assert.equal(compose().warp.enabled, true);
    params.set('events.kickWarp', false); assert.equal(compose().warp.enabled, false);
  }
});

test('v11 restores stock /3 ripple and keeps water on /4 through reload and session import', async t => {
  const water3 = { ...FINAL_OSC_MAPPINGS[0], target: 'composition.warp.amount', max: -.31, label: 'Ableton /3 · Agua / expansión Milky' };
  const ripple4 = { ...FINAL_OSC_MAPPINGS[3], target: 'final.fx4', max: 1, label: 'Ableton /4 · Deformación del anillo' };
  const before = [...oldRows(), water3, ripple4];
  const storage = memory({ version: 10, mappings: before });
  const mapper = new Mapper({ storage }); t.after(() => mapper.dispose()); await mapper.init();
  assert.deepEqual(mapper.list().find(row => row.id === water3.id), FINAL_OSC_MAPPINGS[0]);
  assert.deepEqual(mapper.list().find(row => row.id === ripple4.id), FINAL_OSC_MAPPINGS[3]);
  assert.equal(JSON.parse(storage.getItem('parte2.mappings')).version, 11);
  assert.deepEqual(before, [...oldRows(), water3, ripple4], 'migration leaves the source untouched');
  const disabled = upgradeFinalOscMappings([...oldRows(), { ...water3, enabled: false }, { ...ripple4, enabled: false }], 10);
  assert.ok(disabled.filter(row => row.id.startsWith('ableton.osc.')).every(row => row.enabled === false));
  for (const edit of [{ learned: true }, { source: { kind: 'osc', address: '/custom' } }, { min: .1 }, { label: 'My ripple' }]) {
    const custom = { ...water3, ...edit };
    assert.deepEqual(upgradeFinalOscMappings([...oldRows(), custom], 10).find(row => row.id === custom.id), custom);
  }
  assert.deepEqual(upgradeFinalOscMappings(oldRows(), 10), oldRows(), 'do not re-add deleted v10 routes');
  mapper.importJson({ version: 10, mappings: before });
  assert.equal(mapper.list().find(row => row.id === water3.id).target, 'final.fx4');
  const params = createSystemParameters();
  const system = { params, mapper, sceneSnapshots: {}, hosted: true,
    releaseQuilomboCue() {}, releaseNamedVideoCue() {}, scheduleSave() {}, emit() {}, exportSession() { return {}; } };
  Parte2System.prototype.importSession.call(system, { version: 1, system: 'parte2', mappingVersion: 10,
    parameters: { 'composition.warp.amount': -.2015, 'composition.warp.enabled': true }, mappings: before, scenes: {} });
  assert.equal(mapper.list().find(row => row.id === ripple4.id).target, 'composition.warp.amount');
  assert.equal(params.get('composition.warp.amount'), -.2015, 'existing water amount survives');
  assert.equal(params.get('composition.warp.enabled'), true);
});

test('v7 sessions gain aliases once; later disabling, Learn and deletion survive reload', async t => {
  const storage = memory({ version: 7, mappings: oldRows() });
  const mapper = new Mapper({ storage }); t.after(() => mapper.dispose()); await mapper.init();
  assert.ok(FINAL_OSC_MAPPINGS.every(row => mapper.list().some(saved => saved.id === row.id)));
  assert.equal(JSON.parse(storage.getItem('parte2.mappings')).version, MAPPINGS_VERSION);
  mapper.learn('ableton.osc.1'); dispatch(mapper, '/custom', .5);
  mapper.setMappings(mapper.list().map(row => row.id === 'ableton.osc.3' ? { ...row, enabled: false } : row), { persist: true });
  const saved = mapper.list();
  const reload = new Mapper({ storage }); t.after(() => reload.dispose()); await reload.init();
  assert.deepEqual(reload.list(), saved);
  assert.deepEqual(dispatch(reload, '/3', 1), []);
  assert.deepEqual(dispatch(reload, '/custom', .75), ['ableton.osc.1']);
  reload.setMappings(reload.list().filter(row => row.id !== 'ableton.osc.3'), { persist: true });
  const deleted = new Mapper({ storage }); t.after(() => deleted.dispose()); await deleted.init();
  assert.ok(!deleted.list().some(row => row.id === 'ableton.osc.3'));
});

test('migration preserves existing routes, disabled rows, custom sources and empty tables', () => {
  const rows = oldRows();
  rows.push({ id: 'custom', source: { kind: 'osc', address: '/3' }, target: 'final.fx2', enabled: false, mode: 'range', learned: true });
  const before = structuredClone(rows), migrated = upgradeFinalOscMappings(rows, 7);
  assert.deepEqual(rows, before);
  assert.ok(!migrated.some(row => row.id === 'ableton.osc.3'));
  assert.deepEqual(migrated.slice(0, rows.length), rows);
  const changed = [...oldRows(), { ...FINAL_OSC_MAPPINGS[0], source: { kind: 'cc', channel: 2, cc: 5 }, learned: true }];
  assert.equal(upgradeFinalOscMappings(changed, 7).filter(row => row.id === 'ableton.osc.3').length, 1);
  assert.deepEqual(upgradeFinalOscMappings([], 7), []);
  assert.deepEqual(upgradeFinalOscMappings(oldRows(), MAPPINGS_VERSION), oldRows());
});

test('versioned mapping imports migrate legacy tables and respect current deletions', t => {
  const mapper = new Mapper({ storage: null }); t.after(() => mapper.dispose());
  mapper.importJson({ version: 7, mappings: oldRows() });
  assert.deepEqual(dispatch(mapper, '/3', .3), ['ableton.osc.3']);
  mapper.importJson({ version: 8, mappings: oldRows() });
  assert.deepEqual(dispatch(mapper, '/3', .3), []);
});

test('full session imports add aliases without modifying saved parameters or MIDI choices', t => {
  const params = createSystemParameters(), mapper = new Mapper({ storage: null });
  t.after(() => mapper.dispose());
  const system = { params, mapper, sceneSnapshots: {}, hosted: true,
    releaseQuilomboCue() {}, releaseNamedVideoCue() {}, scheduleSave() {}, emit() {}, exportSession() { return {}; } };
  const rows = oldRows(); rows.find(row => row.id === 'vvvv.button').enabled = false;
  Parte2System.prototype.importSession.call(system, { version: 1, system: 'parte2', mappingVersion: 7,
    parameters: { 'final.fx1': .35, 'final.fx4': .6 }, mappings: rows, scenes: {} });
  assert.equal(params.get('final.fx1'), .35); assert.equal(params.get('final.fx4'), .6);
  assert.equal(mapper.list().find(row => row.id === 'vvvv.button').enabled, false);
  assert.deepEqual(dispatch(mapper, '/3', .7), ['ableton.osc.3']);
});
