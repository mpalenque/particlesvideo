# Palancas de rendimiento: cuánto devuelve cada una y qué se pierde

Medido el 2026-12-09 en la RTX 3090 con `tools/bench-show.mjs`, Chrome headless a 2688 × 1008.
Es la base para decidir qué bajar en la MacBook Pro M4 Pro; el plan completo está en
[PLAN-MAC-M4PRO.md](../../../../PLAN-MAC-M4PRO.md).

Archivos de esta carpeta:

| Archivo | Qué es |
|---|---|
| `base-rtx3090.json` / `.md` | El show completo con el tope normal de 60 fps. Es contra lo que compara `--comparar`. |
| `libre-rtx3090.json` / `.md` | El show completo **sin tope**, con las variantes de cada palanca. De acá salen los números de abajo. |

## Cómo leer los números (la trampa que costó una vuelta)

**Con el tope de 60 fps los milisegundos de GPU no sirven para comparar.** La placa trabaja un
rato, descansa hasta el próximo vsync y baja de frecuencia: una escena vacía "cuesta" 5 ms y sacar
el AO parece no devolver nada. Los números con tope sólo contestan una pregunta: *¿llega a 60 con
aire?* (intervalo real entre frames y porcentaje de frames de más de 20 ms).

Para comparar palancas se mide con `--libre`, que le saca a Chrome el vsync: la placa va al 100 %
y **el intervalo real entre frames es el costo del frame**. Todos los números de este documento son
de ese modo, p50 en milisegundos.

Dos casos donde ni así vale el intervalo:

- **Parte 2** lleva su propio ritmo de frames, así que sin tope el intervalo no mide nada. Para
  Parte 2 se mira el tiempo de GPU del render, que queda inflado igual que con tope: sirve para
  ordenar los cues entre sí, no como costo absoluto.
- **La 24** (previa de Fluids) tiene el timeline detenido y casi no dibuja.

## Parte 1 (escenas 1–23 y 27–29)

Costo de fábrica, sin tope: **1,2 a 1,9 ms** las escenas 2D y de piso (1–10, 27–29) y **3,0 a
4,0 ms** las de palitos (11–23). La más cara es la 19 (4,0 ms, p95 5,1).

| Palanca | Param | Efecto medido | Qué se pierde |
|---|---|---|---|
| Dormir la simulación oculta | `particles.sleepHidden: true` | Escenas 1–9 y 27–29: de 1,4 a **0,3 ms** (−80 %) | Nada: los palitos están ocultos en esas escenas |
| Mitad de palitos | `master.quality: medium` (65 536) | **−28 a −40 %** en las de palitos: la 12 de 4,0 a 2,6 · la 19 de 4,0 a 2,9 | Se nota: masas más ralas, con huecos donde eran compactas |
| Sin MSAA | `render.msaa: false` | **−14 a −20 %** en las de palitos: la 12 de 4,0 a 3,4 · la 14 de 3,5 a 3,0 | Suavizado de aristas; a 1:1 es sutil y un proyector lo termina de borrar |
| Sin AO | `ao.enabled: false` | −3 a −11 % (la 14 de 3,5 a 3,1) | El contacto entre palitos: la masa queda más plana |
| AO a 8 muestras | `ao.samples: 8` | Dentro del ruido | — |
| AO a un cuarto | `ao.resolutionScale: 0.25` | Dentro del ruido | — |
| Sin bloom | `master.bloomEnabled: false` | Dentro del ruido (−3 a −7 %) | El resplandor |
| Buffer al 71 % | sólo en el banco (`escala07`) | −7 a −11 % | Nitidez; no existe como param del show |

Lectura: en Parte 1 pesan **la cantidad de palitos** y **el MSAA**. El AO, su resolución y el
bloom en la 3090 no mueven la aguja; en la Mac pueden pesar distinto (otra arquitectura de GPU),
así que son palancas *a probar allá*, no descartadas.

`master.quality` pisa `particles.count` y `master.bloomEnabled` en cada arranque: para cambiar la
cantidad de palitos se toca `master.quality`, nunca `particles.count` directo.

## Fluids (24, 25 y 26)

Costo de fábrica, sin tope: la **25** 4,0 ms con **p95 de 9,1 a 9,4** (tiene picos), la **26**
4,6 a 4,7 ms con p95 5,5.

| Palanca | Param | 25 (p50 / p95) | 26 (p50) | Qué se pierde |
|---|---|---|---|---|
| Fábrica | `fluids.quality: high` · `fluids.supersample: 2` | 4,0 / 9,1 | 4,6 | — |
| Supersampling 1,5 | `fluids.supersample: 1.5` | 4,0 / **4,9** | 4,3 | Nada visible a 1:1. Los picos de la 25 bajan a la mitad |
| Supersampling 1 | `fluids.supersample: 1` | 3,8 / 4,7 | 4,1 | Vuelve el rayado de ~2 px que motivó el 2× |
| Campo de luz 512² | `fluids.quality: balanced` | **1,6** / 2,5 | **1,7** | Luz más blanda y un damero fino en los degradados |
| Campo 512² + ss 1,5 | las dos | 1,3 / 2,1 | 1,2 | Lo mismo que 512² |
| Campo de luz 256² | `fluids.quality: safe` | 0,4–0,7 | 0,5 | Sin juzgar a ojo: último recurso |

Lectura: **lo que cuesta en Fluids es la resolución del campo de luz, no el supersampling de la
salida.** Bajar el campo a 512² devuelve el 60 % pero se ve; el supersampling 1,5 no baja el
costo medio pero saca los picos, que son los que se convierten en un frame perdido.

Aparte de la GPU, Fluids tiene un solver en WASM que corre en un hilo de **CPU**. En la Mac ese
hilo compite con Ableton: si la 25 pierde frames con la GPU holgada, el cuello es ése y ninguna
palanca de esta tabla lo arregla.

La base del solver en la PC (está en `base-rtx3090.md`, tabla «Fluids: el solver»): en la 25
arranca en **56 pasos por segundo** con 8 400 partículas (9 ms por paso) y termina en **22** con
19 400 (45 ms por paso); en la 26 da 31. O sea que el solver ya va por debajo de 60 en la PC y
el look validado es con esos ritmos: en la Mac hay que comparar contra eso, no contra 60.

Si el proyector es de ~1920 px de ancho, `fluids.supersample: 1` sigue dando 1,4 píxeles de
buffer por píxel físico: ahí el rayado puede no volver. Es para probar mirando la pared.

## Parte 2 (cues 60–83)

Sin palancas propias: el costo es decodificar y componer las franjas DDS. Tiempo de GPU del
render, de más caro a más barato: vacía 4,2 · 6 franjas de video 4,1 · Milky *fullsplash* 4,0 ·
video completo 3,9 · Milky *full1* 3,8 · 83 QUILOMBO 3,4 · *full2* 3,2 · 81 BOSQUE y 82 INCENDIO
2,5 · 6 franjas Milky 2,3 · final + BOTÓN 2,2 · *full3* 1,7. Que la escena vacía sea la más cara
es la marca de que el número está inflado por la frecuencia de la placa: sirve el orden, no el
valor. En la Mac lo que hay que mirar en Parte 2 es el **disco** (medios en el SSD interno o en
un externo rápido) antes que la GPU.

## Los perfiles

`master.perfil` junta las palancas en tres juegos (`src/config/perfiles.js`):

| Perfil | Lista | Para qué |
|---|---|---|
| `completo` | nada | La 3090. Es el valor de fábrica y no toca nada |
| `mac` | `sleepHidden`, sin MSAA, supersample 1,5 | Lo que devuelve tiempo sin que se note. El primero a probar |
| `macLiviano` | lo de `mac` + `quality: medium` + campo 512² | Si `mac` no llega a 60. Acá sí se pierde imagen |

Si sólo afloja un motor conviene quedarse en `mac` y bajar a mano la palanca de ese motor: lo que
se toca después de elegir el perfil queda guardado.

## Cómo repetir la medición

```bash
npm run dev                                   # en otra terminal
node tools/bench-show.mjs --etiqueta m4pro --ventana --comparar docs/perf/base-rtx3090.json
node tools/bench-show.mjs --libre --ventana --variantes base,sinMsaa,sinAo,p65k,dormir --grupos parte1
node tools/bench-show.mjs --libre --ventana --variantes base,ss15,ss1,campo512 --grupos fluids --tramos 3
```

Un solo Chrome midiendo a la vez, sin tocar `src/` mientras corre, y con la ventana en la
pantalla donde va a salir el show. Los resultados y las capturas quedan en
`performance-check/bench/<etiqueta>-<fecha>/`, que no se sube a git.
