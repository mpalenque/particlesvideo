// Ableton's numbered addresses are separate from the original /fx1, /fx2, /fx4.
// /3 restores the original ring ripple; /4 keeps the softer NormalGlow water.
// The user identified the missing effect by its repeated wavy lines.
export const FINAL_OSC_MAPPINGS = [
  { id: 'ableton.osc.3', source: { kind: 'osc', address: '/3' },
    target: 'final.fx4', mode: 'range', output: 'control', in: [0, 1], min: 0, max: 1,
    enabled: true, profile: 'ableton-final-osc-v1', label: 'Ableton /3 · Ripple / líneas onduladas' },
  { id: 'ableton.osc.1', source: { kind: 'osc', address: '/1' },
    target: 'final.fx1', mode: 'range', output: 'control', in: [0, 1], min: 0, max: 1,
    enabled: true, profile: 'ableton-final-osc-v1', label: 'Ableton /1 · Deriva X / anillo' },
  { id: 'ableton.osc.2', source: { kind: 'osc', address: '/2' },
    target: 'final.fx2', mode: 'range', output: 'control', in: [0, 1], min: 0, max: 1,
    enabled: true, profile: 'ableton-final-osc-v1', label: 'Ableton /2 · Flujo Y / profundidad' },
  { id: 'ableton.osc.4', source: { kind: 'osc', address: '/4' },
    target: 'composition.warp.amount', mode: 'range', output: 'control', in: [0, 1], min: 0, max: -.31,
    enabled: true, profile: 'ableton-final-osc-v1', label: 'Ableton /4 · Agua / expansión Milky' },
];
const previousWater3 = { ...FINAL_OSC_MAPPINGS[0], target: 'composition.warp.amount', max: -.31,
  label: 'Ableton /3 · Agua / expansión Milky' };
const previousRipple4 = { ...FINAL_OSC_MAPPINGS[3], target: 'final.fx4', max: 1,
  label: 'Ableton /4 · Deformación del anillo' };
const previousEnable = { id: 'ableton.osc.3.enable', source: { kind: 'osc', address: '/3' },
  target: 'composition.warp.enabled', mode: 'set', output: 'control', value: true,
  enabled: true, profile: 'ableton-final-osc-v1', label: 'Ableton /3 · Habilitar agua manual' };
const previous3 = { id: 'ableton.osc.3', source: { kind: 'osc', address: '/3' },
  target: 'final.fx4', mode: 'range', output: 'control', in: [0, 1], min: 0, max: 1,
  enabled: true, profile: 'ableton-final-osc-v1', label: 'Ableton /3 · Deformación completa' };
const stable = value => JSON.stringify(value, (_key, item) => item && !Array.isArray(item) && typeof item === 'object'
  ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => a.localeCompare(b))) : item);

/** v11 restores ripple to /3 and moves the stock soft-water assignment to /4.
 * Only the exact earlier rows move; learned/custom/disabled/deleted choices survive.
 * v10 kept the water control, added /2 and /4, and removed only its temporary
 * stock companion: the system now enables water after a valid mapped write.
 * v9 corrected the stock v8 /3 to the water warp requested in the rehearsal.
 * Adds the requested controls once, without replacing learned routes or
 * reviving deleted/disabled rows in a current document or an empty custom table. */
export function upgradeFinalOscMappings(rows, version = 7) {
  if (version >= 11 || !rows.some(row => row.id === 'vvvv.scene')) return rows;
  const migrated = rows.filter(row => !(row.id === previousEnable.id && stable(row) === stable({ ...previousEnable, enabled: row.enabled })))
    .map(row => {
      const previous = [previous3, previousWater3, previousRipple4].find(old => row.id === old.id
        && stable(row) === stable({ ...old, enabled: row.enabled }));
      return previous ? { ...structuredClone(FINAL_OSC_MAPPINGS.find(fresh => fresh.id === row.id)), enabled: row.enabled }
        : structuredClone(row);
    });
    for (const fresh of FINAL_OSC_MAPPINGS.filter(row => version < 8 || version < 10 && ['ableton.osc.2', 'ableton.osc.4'].includes(row.id))) {
      if (!migrated.some(row => row.id === fresh.id || row.source?.kind === 'osc' && row.source.address === fresh.source.address)) {
        migrated.push(structuredClone(fresh));
      }
    }
  return migrated;
}
