export const QUILOMBO_CUE = 83;
export const isQuilomboCue = number => Number(number) === QUILOMBO_CUE;
export const QUILOMBO_BEAM_NOTES = [...Array.from({ length: 35 }, (_, i) => i), 43, 44, 45, 46, 47];
export const QUILOMBO_DRUM_NOTES = [1, 3, 5, 8, 38, 43, 49, 51, 52, 53];
export const QUILOMBO_MAPPINGS = [
  ['vids', { kind: 'note', channel: 13, note: 22 }, 'VIDS 22 · imágenes, Milky y cortes'],
  ['beam', { kind: 'note', channel: 11, notes: QUILOMBO_BEAM_NOTES }, 'BEAM · bloques y acentos completos'],
  ['drum', { kind: 'note', channel: 1, notes: QUILOMBO_DRUM_NOTES }, 'DRUM · notas complementarias'],
].map(([group, source, label]) => ({ id: `web.quilombo.${group}`, source, target: 'quilombo.note',
  arg: group, mode: 'trigger', output: 'action', edge: 'both', scenes: [QUILOMBO_CUE],
  origin: 'webextension', profile: 'quilombo-v1', label }));

/** Version 6 introduces these three rows. Preserve learned/disabled rows, empty
 * custom tables and any intentional deletion saved by version 6 or later. */
export function upgradeQuilomboMappings(rows, version = 5) {
  if (version >= 6 || !rows.some(row => row.id === 'vvvv.scene')) return rows;
  const ids = new Set(rows.map(row => row.id));
  return [...rows, ...QUILOMBO_MAPPINGS.filter(row => !ids.has(row.id)).map(row => structuredClone(row))];
}
