import { parte2CueName, PARTE2_FIRST_CUE, PARTE2_LAST_CUE } from '../../vendor/parte2/system/named-video-cues.js';

export const parte2Number = id => /^parte2:(6\d|7\d|8[0-3])$/.test(String(id)) ? Number(String(id).split(':')[1]) : null;
export const PARTE2_SCENES = Array.from({ length: PARTE2_LAST_CUE - PARTE2_FIRST_CUE + 1 }, (_, i) => ({
  id: `parte2:${PARTE2_FIRST_CUE + i}`, name: `Parte 2 · ${PARTE2_FIRST_CUE + i}${parte2CueName(PARTE2_FIRST_CUE + i) ? ` · ${parte2CueName(PARTE2_FIRST_CUE + i)}` : ''}`,
  group: 'Parte 2', transition: 0,
}));
