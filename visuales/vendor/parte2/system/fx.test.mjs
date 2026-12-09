import test from 'node:test';
import assert from 'node:assert/strict';
import { Envelope, ImpulseBank, beatsToSeconds, resolveBank, registerBank } from './fx.js';

test('an envelope holds at full, then releases exponentially, and a zero release is a hard cut', () => {
  const cut = new Envelope({ hold: .1, release: 0 }).trigger();
  assert.equal(cut.advance(.05), 1); assert.equal(cut.advance(.06), 0); assert.equal(cut.active, false);
  const soft = new Envelope({ hold: 0, release: .3 }).trigger();
  const a = soft.advance(.05), b = soft.advance(.1), c = soft.advance(.2);
  assert.ok(a > b && b > c && c >= 0); assert.equal(soft.advance(1), 0);
  // Re-trigger while active restarts from the top without stacking.
  soft.trigger(); assert.equal(soft.value, 1);
  assert.equal(new Envelope().advance(1), 0);
});

test('beats follow the live tempo', () => {
  assert.equal(beatsToSeconds(1, 180), 60 / 180);
  assert.equal(beatsToSeconds(.5, 120), .25);
  assert.equal(beatsToSeconds(1, 0), .5);
});

test('impulses choose deterministically from the supplied PRNG and expose live timing', () => {
  const sequence = [.1, .9, .3]; let i = 0;
  const bank = new ImpulseBank([
    { id: 'cut', hold: .1, release: 0, choose: (random, ctx) => ({ vertical: random() < .5, count: ctx.count }) },
    { id: 'invert', hold: .05, release: .1 },
  ], { random: () => sequence[i++ % sequence.length] });
  assert.deepEqual(bank.trigger('cut'), { vertical: true, count: 1 });
  assert.deepEqual(bank.trigger('cut'), { vertical: false, count: 2 });
  assert.equal(bank.trigger('unknown'), null);
  assert.deepEqual(bank.active(), ['cut']);
  bank.advance(.2, id => id === 'cut' ? { hold: .5 } : {});
  assert.equal(bank.value('cut'), 1, 'live hold overrides the default');
  bank.trigger('invert'); bank.advance(.04); assert.equal(bank.value('invert'), 1);
  bank.advance(.5); assert.equal(bank.value('invert'), 0);
  bank.release(); assert.deepEqual(bank.active(), []);
});

test('bank resolution keeps the original by default, rotates per counter and survives unknown names', () => {
  const banks = registerBank({ original: ['1a', '3a', '2a', 'splash'] }, 'ikeda', ['g1', 'g2', 'g3', 'g4']);
  assert.equal(resolveBank(banks), 'original');
  assert.equal(resolveBank(banks, { selected: 'ikeda' }), 'ikeda');
  assert.equal(resolveBank(banks, { selected: 'borrado' }), 'original');
  assert.equal(resolveBank(banks, { selected: 'original', mode: 'cue', counter: 1 }), 'ikeda');
  assert.equal(resolveBank(banks, { selected: 'original', mode: 'cue', counter: 2 }), 'original');
  assert.equal(resolveBank(banks, { selected: 'ikeda', mode: 'kick', counter: 3, every: 4 }), 'ikeda');
  assert.equal(resolveBank(banks, { selected: 'ikeda', mode: 'kick', counter: 4, every: 4 }), 'original');
  assert.throws(() => registerBank(banks, 'vacio', []));
});

test('the compositor post hook records nothing when fx is absent or inactive, and copies the hold frame only on capture', async () => {
  const { Compositor } = await import('./compositor.js');
  const calls = [];
  const c = Object.create(Compositor.prototype);
  c.engine = { dummy: { name: 'dummy' }, pass: (...args) => calls.push(args) };
  c.hold = { name: 'hold' }; c.fxA = { name: 'fxA' }; c.fxB = { name: 'fxB' };
  const composed = { name: 'composed' };
  assert.equal(c.post(composed, null), composed); assert.equal(calls.length, 0);
  assert.equal(c.post(composed, { active: false, captureHold: false }), composed); assert.equal(calls.length, 0);
  assert.equal(c.post(composed, { active: false, captureHold: true }), composed);
  assert.deepEqual(calls.map(call => call[0]), ['copy']); assert.equal(calls[0][1], c.hold); assert.equal(calls[0][2], composed);
  calls.length = 0;
  const geom = new Array(16).fill(0), color = new Array(16).fill(0);
  assert.equal(c.post(composed, { active: true, captureHold: false, geom, color }), c.fxB);
  assert.deepEqual(calls.map(call => call[0]), ['fx_geom', 'fx_color']);
  assert.equal(calls[0][2], composed); assert.equal(calls[0][3], c.hold); assert.equal(calls[0][4], geom);
  assert.equal(calls[1][2], c.fxA); assert.equal(calls[1][4], color);
});

test('FxState packs impulses into the two uniform blocks, respects the master switch and per-impulse toggles', async () => {
  const { ParameterStore } = await import('./parameters.js');
  const { FxState } = await import('./fx.js');
  const params = new ParameterStore();
  const seq = [.2, .8, .4, .6]; let i = 0;
  const fx = new FxState({ params, random: () => seq[i++ % seq.length] });
  assert.equal(fx.frame(), null, 'nothing active → no passes');
  assert.equal(fx.trigger('cut'), 'cut');
  let frame = fx.frame();
  assert.equal(frame.active, true); assert.equal(frame.geom[2], .5);
  assert.ok([448 / 2688, 224 / 1008].some(px => Math.abs(Math.abs(frame.geom[0]) - px) < 1e-9), 'one block in X or 224 px in Y');
  fx.advance(.1); assert.equal(fx.frame().active, true, 'still inside the 167 ms hold');
  fx.advance(.1); assert.equal(fx.frame(), null, 'hard cut after the hold');
  // Percussion table: the negative is off by default (borders on the inverting band of scene 26).
  assert.equal(fx.trigger('perc', undefined, { source: { note: 48 } }), null);
  params.set('fx.neg.enabled', true);
  assert.equal(fx.trigger('perc', undefined, { source: { note: 48 } }), 'neg', 'note 48 → block 48 % 6 = 0');
  frame = fx.frame(); assert.equal(frame.color[0], 1); assert.equal(frame.color[1], 1 << 0);
  fx.trigger('perc', undefined, { source: { note: 50 } }); frame = fx.frame(); assert.equal(frame.color[1], 0, 'note 50 → whole frame');
  assert.equal(fx.trigger('perc', undefined, { source: { note: 20 } }), null, 'unmapped note does nothing');
  // Threshold is always 1 bit; its level climbs .35 → .5 → .65 with the steps.
  fx.trigger('release'); fx.trigger('threshold'); frame = fx.frame();
  assert.equal(frame.color[2], 1); assert.ok(Math.abs(frame.color[3] - .35) < 1e-9);
  fx.advance(.083 + .06); frame = fx.frame(); assert.equal(frame.color[2], 1); assert.ok(frame.color[3] > .35 && frame.color[3] < .66);
  // Freeze captures the hold frame exactly once, on the trigger frame.
  fx.trigger('release'); fx.trigger('freeze');
  frame = fx.frame(); assert.equal(frame.captureHold, true); assert.equal(frame.geom[12], 1);
  assert.equal(fx.frame().captureHold, false);
  // Kick pulse: warp envelope always; the black block only if fx.pulse.mute is on, every `fx.pulse.every` kicks.
  fx.trigger('release'); fx.pulseCount = 0;
  assert.equal(fx.trigger('pulse'), 'pulse'); assert.equal(fx.frame(), null, 'the envelope alone draws no post pass');
  params.set('fx.pulse.mute', true);
  assert.equal(fx.trigger('pulse'), 'pulse'); assert.equal(fx.trigger('pulse'), 'pulse');
  assert.equal(fx.trigger('pulse'), 'mute');
  frame = fx.frame(); assert.equal(frame.color[9], 1); assert.equal(frame.color[14], 1 << 0);
  assert.ok(fx.warpValue() > 0);
  // The tear impulse changes its seed every semiquaver while held.
  fx.trigger('release'); fx.trigger('tear'); const tearA = fx.frame().geom[6]; fx.advance(.09); const tearB = fx.frame().geom[6];
  assert.equal(tearB, tearA + 1); assert.equal(fx.frame().geom[7], 2);
  params.set('fx.pulse.every', 1);
  fx.trigger('release'); fx.trigger('pulse'); assert.equal(fx.frame().color[14], 1 << 1, 'next block');
  // Per-impulse toggle and master switch.
  params.set('fx.mute.enabled', false); fx.trigger('release'); assert.equal(fx.trigger('pulse'), 'pulse');
  params.set('fx.enabled', false); assert.equal(fx.trigger('cut'), null); assert.equal(fx.frame(), null); assert.equal(fx.warpValue(), 0);
  // Held blocks (canal 7) freeze only their stripes.
  params.set('fx.enabled', true); fx.setHeldBlocks((1 << 2) | (1 << 4));
  frame = fx.frame(); assert.equal(frame.captureHold, true); assert.equal(frame.geom[12], 1); assert.equal(frame.geom[15], 20);
  fx.setHeldBlocks(0); assert.equal(fx.frame(), null);
});

test('banks: fx.enabled false forces the original A/FULL presets; ikeda keeps final at index 4', async () => {
  const { Parte2System } = await import('./controller.js');
  const { FxState } = await import('./fx.js');
  const s = new Parte2System(null, { hosted: true, storage: null });
  s.fx = new FxState({ params: s.params });
  // Los dos bancos arrancan en `original`: el banco nuevo es opcional y no cambia el show por sí solo.
  assert.deepEqual(s.aIds(), ['1a', '3a', '2a', 'splash']);
  assert.equal(s.fullId('full1'), 'full1'); assert.equal(s.fullId('final'), 'final');
  s.params.set('milky.bank', 'ikeda'); s.params.set('milky.fullBank', 'ikeda');
  assert.deepEqual(s.aIds(), ['trama', 'barras', '2a', 'reticula']);
  // El Milky completo no tiene reemplazo en ningún índice: el banco es la identidad.
  for (const id of ['full1', 'full3', 'full2', 'fullsplash', 'final']) assert.equal(s.fullId(id), id);
  s.params.set('milky.bank', 'original'); assert.deepEqual(s.aIds(), ['1a', '3a', '2a', 'splash']);
  s.params.set('milky.bank', 'ikeda'); s.params.set('milky.bankRotate', 'cue');
  s.fx.cueCount = 1; assert.deepEqual(s.aIds(), ['1a', '3a', '2a', 'splash'], 'odd cue alternates');
  s.fx.cueCount = 2; assert.deepEqual(s.aIds(), ['trama', 'barras', '2a', 'reticula']);
  s.params.set('fx.enabled', false);
  assert.deepEqual(s.aIds(), ['1a', '3a', '2a', 'splash']); assert.equal(s.fullId('full1'), 'full1');
  s.params.set('graphics.blocks.1', true); s.params.set('graphics.blocks.5', true);
  assert.equal(s.heldBlocksMask(), (1 << 1) | (1 << 5));
});
