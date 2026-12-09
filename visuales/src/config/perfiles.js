// PERFILES DE MÁQUINA: un solo control (`master.perfil`) que deja la calidad como la necesita
// cada computadora. Son datos: cada perfil lista SÓLO lo que cambia respecto de los valores de
// fábrica, y todo lo que no lista vuelve a fábrica al elegirlo.
//
// El show se armó y se midió en una RTX 3090, donde sobra: ése es `completo` y no toca nada.
// Los otros dos son para la MacBook Pro M4 Pro, que tiene entre un tercio y dos quintos de esa
// GPU y además corre Ableton al lado. Los números de cada palanca están en
// `docs/perf/PALANCAS.md`, medidos en la 3090 con `tools/bench-show.mjs`; los perfiles se
// armaron con las palancas que más tiempo devuelven por lo que se pierde a la vista.
//
// Reglas para tocar esta tabla:
//   · Sólo params con `sceneReset: false` que ninguna escena lista. Un param de escena acá no
//     se guarda (Settings lo rechaza) y el perfil quedaría a medias al recargar.
//   · `particles.count` y `master.bloomEnabled` NO: los pisa `master.quality` en cada arranque.
//     Para cambiar la cantidad de palitos se lista `master.quality`.
//   · Elegir un perfil pisa esos params aunque se hubieran tocado a mano en el editor. Lo que
//     se toque DESPUÉS de elegirlo queda guardado, como cualquier ajuste.
export const PERFILES = {
  completo: {},
  // El primero a probar en la Mac: lo que devuelve tiempo sin que se note sobre un proyector.
  //   · sleepHidden: la simulación duerme mientras los palitos están ocultos (escenas 1–9 y
  //     27–29). De 1,4 a 0,3 ms en esas escenas y no cambia nada de lo que se ve.
  //   · msaa: −15 a −20 % en las escenas de palitos. Se pierde el suavizado de las aristas, que
  //     a 1:1 es sutil y la óptica de un proyector termina de borrar.
  //   · supersample 1,5: el costo medio de Fluids casi no baja, pero los picos de la 25 sí
  //     (p95 de 9,1 a 4,9 ms), y el buffer sigue siendo 4032 px de ancho: de sobra para un
  //     proyector. El rayado que motivó el 2× recién vuelve en 1.
  mac: {
    'particles.sleepHidden': true,
    'render.msaa': false,
    'fluids.supersample': 1.5,
  },
  // Si con `mac` no alcanzan los 60. Acá SÍ se pierde imagen, y por eso va aparte:
  //   · quality medium: la mitad de los palitos (65 536). −30 a −40 % en Parte 1, y las masas
  //     se ven más ralas, con huecos donde antes eran compactas.
  //   · campo de luz a 512²: −60 % en Fluids. La luz queda más blanda y a 1:1 aparece un damero
  //     fino en los degradados.
  // Si sólo afloja uno de los dos motores, conviene quedarse en `mac` y bajar a mano la palanca
  // de ese motor: lo que se toca después de elegir el perfil queda guardado.
  macLiviano: {
    'particles.sleepHidden': true,
    'render.msaa': false,
    'fluids.supersample': 1.5,
    'master.quality': 'medium',
    'fluids.quality': 'balanced',
  },
};
