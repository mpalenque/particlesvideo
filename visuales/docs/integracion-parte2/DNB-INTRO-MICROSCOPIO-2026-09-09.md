# DNB INTRO1 y DNB INTRO — el video completo vuelve a ser de microscopio (9/9/2026)

**Corrección posterior del 9/9:** se conservan estos dos videos. DNB INTRO1 (slot 41) queda en cue 67 con fade de brillo; **DNB INTRO (slot 42) pasa a cue 68 y brillo completo inmediato**, como todas las escenas siguientes. Sólo cambia la nota del clip `scene`, no VIDS. El set quedó guardado desde Live y se confirmó el título sin asterisco; el pendiente de guardado de abajo es histórico. [Contrato vigente y validación](CORRECCION-CONTRASTE-BRILLO-FINAL-2026-09-09.md). Las tablas siguientes son la lectura previa a esa separación.

Pedido de Manuel, textual: *«en la secuencia q se llama dnb intro 1 osea en esa escena de ableton estas
reproduciendo un seq equivocada, tenes q reproducir fullscreen una de los q son de microscopio. arregla eso
tanto en esa como en dnb intro. fijate con mcp tmb de ableton para ver cual es y todo eso, no rompas nada hay
otro agente trabajando»*.

## Qué pasaba

Las dos escenas del set (`ciclo negro`, leído por Ableton MCP, sólo estas dos filas editadas) son:

| Escena de Ableton | Slot desde cero | Cue en `scene` (pista 31, ch10) | Nota de `VIDS` (pista 30, ch13) |
|---|---|---|---|
| DNB INTRO1 | 41 | 67 | nota 12 sostenida (video completo), velocity **126,72** |
| DNB INTRO | 42 | 67 | nota 12 sostenida (video completo), velocity **123,54** |

Las dos disparan el mismo cue 67 y las dos abren sólo el video completo: no hay franjas ni Milky, así que lo
que se ve en la pared **es esa secuencia sola, a pantalla completa**.

El selector original es `floor(velocity / 127 × 68) % 68`. Con esas velocities pedían los clips **65 LOMBRIZ0,
66 capulloalien0 o 67 mariposa** (127 cae en el clip 0 por el módulo). Esos tres clips **no tienen medios en
esta máquina** — es lo único que sigue faltando del catálogo, 5.052 frames — así que el respaldo
`media.fallback` los reemplazaba por `disponibles[índice % 65]`, y los tres primeros disponibles son drones:

| Clip pedido | Sustituto que se veía |
|---|---|
| 65 LOMBRIZ0 | 0 · drone abajo fabrica |
| 66 capulloalien0 | 1 · drone arriba bosque IZQ |
| 67 mariposa | 2 · drone arriba ciudad dia |

Por eso salía un drone donde tenía que haber un bicho de microscopio. La importación de BOSQUE e INCENDIO de
hoy no lo causó: cambió cuáles drones tocaban (con 63 disponibles el 67 caía en el clip 4), pero el hueco
venía de antes.

## Qué se cambió

Sólo la **velocity de la nota 12 de esas dos filas de VIDS**, con Ableton MCP y en un solo paso de deshacer.
Ni el pitch, ni el inicio (0,0625), ni la duración (12 beats), ni el resto de las 22 notas del clip, ni la
pista `scene`, ni ninguna otra escena.

| Escena | Velocity antes → después | Secuencia que se ve ahora |
|---|---|---|
| DNB INTRO1 (slot 41) | 126,72 → **102** | **54 · bacteria negro**: una planaria clara moviéndose sobre negro, 1.059 frames |
| DNB INTRO (slot 42) | 123,54 → **113** | **60 · celula**: el embrión que se divide dentro de su membrana, sobre negro, 570 frames |

Se eligieron mirando cuadros reales de las once secuencias de microscopio del catálogo (52–62). Las dos que
quedaron son las de **fondo negro**: llenan los 8 m sin lavar la pared y mantienen la línea del show. Se
respeta además lo que pedía cada escena: INTRO1 pedía `mariposa` (el bicho que se mueve) y quedó la planaria;
INTRO pedía `capulloalien` (la cosa encerrada) y quedó el embrión en su membrana.

Los dos clips están **completos en `E:/PARTE2-MEDIA`** (verificado contra `/parte2/api/catalog`: 1.059/1.059 y
570/570, raíz `show-1`), así que ya no interviene ningún sustituto.

## Cómo cambiar la elección

La velocity de la nota 12 es lo único que hay que tocar. Para las secuencias de microscopio:

| Clip | Velocities que lo eligen |
|---|---|
| 52 · 2 globulo rojo | 98 |
| 53 · bacteria naranja | 99, 100 |
| 54 · bacteria negro | 101, 102 |
| 55 · celula blanco verde | 103, 104 |
| 56 · celula burbuja blanco | 105, 106 |
| 57 · celula descargando | 107, 108 |
| 58 · celula rotando | 109, 110 |
| 59 · celula verde blanco | 111, 112 |
| 60 · celula | 113 |
| 61 · celulas ocre | 114, 115 |
| 62 · celulas rojo crece | 116, 117 |

## Lo que quedó pendiente

- **El set no se guardó.** El cambio ya está vivo en Live, pero se pierde si se cierra sin guardar. Guardarlo
  con Ctrl+S desde la ventana de Live (el guardado por MCP no existe en 12.3.8) **también deja fijo el estado
  actual del ensayo**, incluido el tempo en 130 en lugar de 180: por eso no se guardó desde acá.
- **Los clips 65, 66 y 67 siguen sin medios.** Cualquier otra nota que los pida —en estas u otras escenas—
  va a seguir mostrando el drone que le toque por sustitución. Se arregla importando esas secuencias
  (`vendor/parte2/tools/import-sequence.mjs`) o cambiando su velocity como acá.
- **No se tocó una sola línea de código ni de mapeos**: había otro agente trabajando en Parte 2.

---

# Escena FINAL · dos franjas pegadas (misma vuelta, 9/9/2026)

Manuel, sobre una captura de la escena **FINAL**: *«en escena FINAL DE ABLETON quedaron trabadas 2 imágenes y
sólo deberían verse el efecto milky de noise, asegurate q no pase eso»*. En la captura, cuatro bloques muestran
el ruido y los bloques **1 y 4** (contando desde cero) muestran video: un desierto rojo y una ciudad desde
arriba.

## Qué manda la escena FINAL

Leído del set (fila 73, la escena se llama `FINAL`):

| Pista | Qué manda |
|---|---|
| `scene` (ch10) | una sola nota **69** → cue 69 de Parte 2. |
| `VIDS` (ch13) | **sólo la nota 13** (Milky completo), loop 21–24. Ninguna nota 0–5. |

O sea que la escena **no pide ninguna franja de video**: las dos imágenes son restos de antes, no
programación. Lo mismo vale para la fila 72 («viene loop», cue 70), que también manda sólo la nota 13.

## Por qué se quedan pegadas

Una franja de video se abre con el Note On de su nota (ch13, notas 0–5) y **sólo se cierra con su Note Off**:
ningún cue de escena las cierra. Hay dos maneras de que ese Note Off no llegue nunca:

1. **Notas que cruzan el final del loop del clip.** Si una nota empieza antes del `LoopStart` o termina después
   del `LoopEnd`, el cierre queda en manos del salto de loop. En el set había exactamente cuatro casos sobre
   notas de imagen, y dos de ellos son **las notas 1 y 4** —las dos franjas de la captura— en el tramo dnb.
2. **Los cues con estado propio.** `enterNamedVideoCue` (BOSQUE 81 / INCENDIO 82) y `QuilomboState` (83)
   **guardan el valor del mezclador al entrar y lo vuelven a aplicar al salir**
   (`VIDEO_BASELINE` + `videoCueSaved` en `vendor/parte2/system/named-video-cues.js`; `saved.parameters` +
   `restore()` en `vendor/parte2/system/quilombo.js`). Si una franja estaba abierta en el instante en que se
   entró al cue, al salir **se reabre sola**, y ya no queda ninguna nota que pueda cerrarla. El QUILOMBO es la
   fila 71, justo antes de «viene loop» y del FINAL.

## Qué se cambió (sólo Ableton, sin tocar código)

Se sacaron del set las notas de imagen que cruzaban el final de su loop, para que **todo Note On tenga su Note
Off dentro del clip**. Un solo paso de deshacer, sin cambiar velocities ni el resto de las notas:

| Fila / clip de VIDS | Antes | Ahora |
|---|---|---|
| 41 · DNB INTRO1 (loop 0,25–11,75) | nota 12 en 0,0625, 12 beats (terminaba en 12,0625) | 0,25 → 11,75, exacta al loop |
| 42 · DNB INTRO (loop 0,25–11,75) | nota 12 en 0,0625, 12 beats | 0,25 → 11,75, exacta al loop |
| 52 (loop 0–32) | nota 4 en 0, 33,375 beats | 0 → 32, exacta al loop |
| 53 (loop 0,25–27) | notas 1 y 4 en 0, 27,375 beats | 0,25 → 27, exactas al loop |

En las filas 41 y 42 esto además arregla algo que rompía el pedido anterior: la nota empezaba **antes** del
loop, así que la secuencia de microscopio se veía sólo en la primera vuelta de 11,5 beats (3,8 s a 180 BPM) y
después el video completo quedaba a oscuras. Ahora la nota ocupa el loop entero: el Note Off y el Note On caen
en el mismo instante del salto, la compuerta no parpadea y la imagen queda continua.

## El blindaje del cue 69

Volvió a pasar («*ojo q ahí volvió a pasar, se ve q algo queda colgado; asegurate q esa escena q se llama
final sí o sí no tenga los layers extra, sólo el milky del final*»), así que sacar las notas colgadas del set
no alcanzaba: cualquier compuerta que quede abierta por cualquier motivo terminaba visible en la FINAL. El
cue 69 pasa a garantizarlo desde el programa, en **`vendor/parte2/system/final-cue.js`**:

- **al entrar**, pone en cero el mezclador de las capas que la FINAL no usa: las seis franjas de video, las
  seis de Milky y el video completo (valores temporales, no se guardan en la sesión);
- **en cada frame**, vuelve a dejarlas en cero en la composición, después de la automatización, del cue de
  video y del QUILOMBO. Así ni un Note On tardío, ni un `restore()` de un cue con estado propio, ni una
  compuerta colgada pueden encender nada.

No toca el Milky completo ni la tinta: la nota 13 sigue eligiendo el preset y abriendo su compuerta como
siempre, y por eso la FINAL se sigue viendo. Ningún otro cue cambia: el guardián sólo mira el 69, que en el
set actual es exclusivo de la fila 73.

Enganche en `controller.js`: un `import`, un `enterFinalCue(this, value)` junto a `enterNamedVideoCue`, y un
`composeFinalCue(...)` después de `this.quilombo?.compose(result)`. Tres líneas, para no chocar con el otro
agente, que está trabajando en esos mismos archivos.

**Verificación:** `vendor/parte2/system/final-cue.test.mjs`, 5 pruebas nuevas que reproducen el cuelgue —abren
las franjas 1 y 4 con Note On y nunca mandan el Note Off, comprueban que **se ven** antes de la FINAL y que en
la FINAL quedan en cero—, más el camino del QUILOMBO (entrar con franjas abiertas y salir al 69), que el
Milky completo sigue entrando por su nota 13, que un Note On tardío no reabre nada, y que los demás cues
conservan sus franjas. Se actualizó la vuelta del cue 69 en `show-brightness.test.mjs`, que hasta ahora
esperaba que la FINAL dejara pasar las compuertas.

`npm run test:parte2`: **134 pasan, 5 fallan**. Las cinco son de la migración de mapeos y del OSC de FINAL que
el otro agente tiene a medias en esta misma sesión (`MAPPINGS_VERSION` pasó de 5 a 9 mientras sus pruebas
todavía dicen v7); ninguna toca el cue 69 ni la composición. No se corrió la comprobación con Chrome/WebGPU
para no meter un segundo contexto GPU mientras Manuel ensaya.

## Lo que no se hizo

Quedan sin tocar las filas 61–63 (BOSQUE), que tienen el mismo patrón de nota 12 cruzando el loop: durante el
cue 81 el video completo lo maneja el cue y no VIDS, y esas filas son del trabajo del otro agente. Tampoco se
tocó la causa de fondo —que los cues con estado propio reapliquen el mezclador al salir—: el guardián del 69
tapa el síntoma donde importa, pero el mismo resto puede aparecer en otra escena que no pida franjas.
