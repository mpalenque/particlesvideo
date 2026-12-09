# Referencia MIDI / OSC — Visuales LED

Generado 9/12/2026, 05:51:23 desde el registro de parámetros.

## Escenas

| id | nombre | fuente MIDI/OSC |
|---|---|---|
| 1 | Placa de advertencia | Nota 1 ch10 |
| 2 | Marco + línea móvil | Nota 2 ch10 |
| 3 | Grilla gruesa por bloque | Nota 3 ch10 |
| 4 | Grillas finas | Nota 4 ch10 |
| 5 | Grillas finas (negativa de la 4) | Nota 5 ch10 |
| 6 | Grillas + barridos | Nota 6 ch10 |
| 7 | Piso con fuga (+ grilla) | Nota 7 ch10 |
| 8 | Piso + barridos | Nota 8 ch10 |
| 9 | Piso rápido + grilla gruesa | Nota 9 ch10 |
| 10 | Caja + palitos blancos | Nota 10 ch10 |
| 11 | Piso + palitos rojos | Nota 11 ch10 |
| 12 | Flujo azul que sube | Nota 12 ch10 |
| 13 | Caja + rojos (turbulencia) | Nota 13 ch10 |
| 14 | Rueda azul (empuja a la izquierda) | Nota 14 ch10 |
| 15 | Rueda azul (empuja a la derecha) | Nota 15 ch10 |
| 16 | Caja + rayos | Nota 16 ch10 |
| 17 | Caja a la izquierda + rayos | Nota 17 ch10 |
| 18 | Caja a la derecha + rayos | Nota 18 ch10 |
| 19 | Caja frontal ancha | Nota 19 ch10 |
| 20 | Partículas libres + atractor | Nota 20 ch10 |
| 21 | Torbellino | Nota 21 ch10 |
| 22 | Torbellino en la caja | Nota 22 ch10 |
| 23 | A punto de explotar | Nota 23 ch10 |
| 24 | Fluids · previa | Nota 24 ch10 |
| 25 | Fluids · secuencia | Nota 25 ch10 |
| 26 | Fluids · final reactivo | Nota 26 ch10 |
| 27 | Libre 4 | Nota 27 ch10 |
| 28 | Libre 5 | Nota 28 ch10 |
| 29 | Libre 6 | Nota 29 ch10 |
| parte2:60 | Parte 2 · 60 |  |
| parte2:61 | Parte 2 · 61 |  |
| parte2:62 | Parte 2 · 62 |  |
| parte2:63 | Parte 2 · 63 |  |
| parte2:64 | Parte 2 · 64 |  |
| parte2:65 | Parte 2 · 65 |  |
| parte2:66 | Parte 2 · 66 |  |
| parte2:67 | Parte 2 · 67 |  |
| parte2:68 | Parte 2 · 68 |  |
| parte2:69 | Parte 2 · 69 |  |
| parte2:70 | Parte 2 · 70 |  |
| parte2:71 | Parte 2 · 71 |  |
| parte2:72 | Parte 2 · 72 |  |
| parte2:73 | Parte 2 · 73 |  |
| parte2:74 | Parte 2 · 74 |  |
| parte2:75 | Parte 2 · 75 |  |
| parte2:76 | Parte 2 · 76 |  |
| parte2:77 | Parte 2 · 77 |  |
| parte2:78 | Parte 2 · 78 |  |
| parte2:79 | Parte 2 · 79 |  |
| parte2:80 | Parte 2 · 80 |  |
| parte2:81 | Parte 2 · 81 · BOSQUE |  |
| parte2:82 | Parte 2 · 82 · INCENDIO |  |
| parte2:83 | Parte 2 · 83 · QUILOMBO |  |

## Parámetros y acciones

### master

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `master.brightness` | Brillo master | float | 0 .. 1 | `/p/master/brightness` | `/pn/master/brightness` |  |
| `master.blackout` | Blackout | bool | false \| true | `/p/master/blackout` | `/pn/master/blackout` |  |
| `master.bloomEnabled` | Bloom on | bool | false \| true | `/p/master/bloomEnabled` | `/pn/master/bloomEnabled` |  |
| `master.quality` | Calidad | enum | ultra \| high \| medium \| low | `/p/master/quality` | `/pn/master/quality` |  |
| `master.perfil` | Perfil de máquina | enum | completo \| mac \| macLiviano | `/p/master/perfil` | `/pn/master/perfil` |  |

### bloom

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `bloom.strength` | Bloom fuerza | float | 0 .. 2 | `/p/bloom/strength` | `/pn/bloom/strength` |  |
| `bloom.radius` | Bloom radio | float | 0 .. 1 | `/p/bloom/radius` | `/pn/bloom/radius` |  |
| `bloom.threshold` | Bloom umbral | float | 0 .. 1 | `/p/bloom/threshold` | `/pn/bloom/threshold` |  |

### ao

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `ao.enabled` | Ambient occlusion | bool | false \| true | `/p/ao/enabled` | `/pn/ao/enabled` |  |
| `ao.amount` | Intensidad AO | float | 0 .. 1 | `/p/ao/amount` | `/pn/ao/amount` |  |
| `ao.distance` | Radio AO (m) | float | 0.01 .. 1 | `/p/ao/distance` | `/pn/ao/distance` |  |
| `ao.thickness` | Grosor AO | float | 0.05 .. 4 | `/p/ao/thickness` | `/pn/ao/thickness` |  |
| `ao.contrast` | Contraste AO | float | 0.25 .. 4 | `/p/ao/contrast` | `/pn/ao/contrast` |  |
| `ao.samples` | Muestras AO | int | 4 .. 32 | `/p/ao/samples` | `/pn/ao/samples` |  |
| `ao.resolutionScale` | Resolución AO | float | 0.25 .. 1 | `/p/ao/resolutionScale` | `/pn/ao/resolutionScale` |  |
| `ao.denoise` | Suavizado AO | float | 0 .. 12 | `/p/ao/denoise` | `/pn/ao/denoise` |  |

### render

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `render.msaa` | Antialiasing 3D (MSAA) | bool | false \| true | `/p/render/msaa` | `/pn/render/msaa` |  |

### scene

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `scene.current` | Escena actual | enum | 1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 \| 9 \| 10 \| 11 \| 12 \| 13 \| 14 \| 15 \| 16 \| 17 \| 18 \| 19 \| 20 \| 21 \| 22 \| 23 \| 24 \| 25 \| 26 \| 27 \| 28 \| 29 \| parte2:60 \| parte2:61 \| parte2:62 \| parte2:63 \| parte2:64 \| parte2:65 \| parte2:66 \| parte2:67 \| parte2:68 \| parte2:69 \| parte2:70 \| parte2:71 \| parte2:72 \| parte2:73 \| parte2:74 \| parte2:75 \| parte2:76 \| parte2:77 \| parte2:78 \| parte2:79 \| parte2:80 \| parte2:81 \| parte2:82 \| parte2:83 | `/p/scene/current` | `/pn/scene/current` |  |
| `scene.goto` | Ir a escena | acción | id de escena | `/a/scene/goto` |  | Nota 1 ch10, Nota 2 ch10, Nota 3 ch10, Nota 4 ch10, Nota 5 ch10, Nota 6 ch10, Nota 7 ch10, Nota 8 ch10, Nota 9 ch10, Nota 10 ch10, Nota 11 ch10, Nota 12 ch10, Nota 13 ch10, Nota 14 ch10, Nota 15 ch10, Nota 16 ch10, Nota 17 ch10, Nota 18 ch10, Nota 19 ch10, Nota 20 ch10, Nota 21 ch10, Nota 22 ch10, Nota 23 ch10, Nota 24 ch10, Nota 25 ch10, Nota 26 ch10, Nota 27 ch10, Nota 28 ch10, Nota 29 ch10 |
| `scene.next` | Escena siguiente | acción |  | `/a/scene/next` |  |  |
| `scene.prev` | Escena anterior | acción |  | `/a/scene/prev` |  |  |

### warning

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `warning.band` | Banda | float | 0 .. 1 | `/p/warning/band` | `/pn/warning/band` |  |
| `warning.bg` | Fondo (chevrones) | float | 0 .. 1 | `/p/warning/bg` | `/pn/warning/bg` |  |
| `warning.scroll` | Scroll texto (px/s) | float | -200 .. 200 | `/p/warning/scroll` | `/pn/warning/scroll` |  |
| `warning.pulseAttack` | Pulso ataque (s) | float | 0.1 .. 10 | `/p/warning/pulseAttack` | `/pn/warning/pulseAttack` |  |
| `warning.pulseRelease` | Pulso caída (s) | float | 0.1 .. 10 | `/p/warning/pulseRelease` | `/pn/warning/pulseRelease` |  |
| `warning.bgPulse` | Latido del fondo | float | 0 .. 1 | `/p/warning/bgPulse` | `/pn/warning/bgPulse` |  |
| `warning.bgPulseRate` | Latido (Hz) | float | 0.05 .. 6 | `/p/warning/bgPulseRate` | `/pn/warning/bgPulseRate` |  |
| `warning.pulse` | Pulso de fondo | acción |  | `/a/warning/pulse` |  |  |
| `warning.bgOff` | Apagar fondo (1b) | acción |  | `/a/warning/bgOff` |  |  |
| `warning.bgOn` | Prender fondo | acción |  | `/a/warning/bgOn` |  |  |

### grid

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `grid.opacity` | Grillas | float | 0 .. 1 | `/p/grid/opacity` | `/pn/grid/opacity` |  |
| `grid.lineWidth` | Grosor línea (px) | int | 1 .. 8 | `/p/grid/lineWidth` | `/pn/grid/lineWidth` |  |
| `grid.brightness` | Brillo | float | 0 .. 1 | `/p/grid/brightness` | `/pn/grid/brightness` |  |
| `grid.cellW` | Celda ancho (px) | int | 8 .. 1008 | `/p/grid/cellW` | `/pn/grid/cellW` |  |
| `grid.cellH` | Celda alto (px) | int | 8 .. 1008 | `/p/grid/cellH` | `/pn/grid/cellH` |  |
| `grid.coarse` | Celdas gruesas | bool | false \| true | `/p/grid/coarse` | `/pn/grid/coarse` |  |
| `grid.scrollSpeed` | Scroll (px/s) | float | 0 .. 400 | `/p/grid/scrollSpeed` | `/pn/grid/scrollSpeed` |  |
| `grid.pixelSnap` | Ajuste a píxel | bool | false \| true | `/p/grid/pixelSnap` | `/pn/grid/pixelSnap` |  |
| `grid.fadeTime` | Fade grilla gruesa (s) | float | 0 .. 2 | `/p/grid/fadeTime` | `/pn/grid/fadeTime` |  |
| `grid.offsetTime` | Corrimiento: duración (s) | float | 0 .. 3 | `/p/grid/offsetTime` | `/pn/grid/offsetTime` |  |
| `grid.offsetStep` | Corrimiento: paso (px) | float | 1 .. 1008 | `/p/grid/offsetStep` | `/pn/grid/offsetStep` |  |
| `grid.offsetEase` | Corrimiento: curva | enum | smooth \| out \| linear | `/p/grid/offsetEase` | `/pn/grid/offsetEase` |  |
| `grid.offsetAxis` | Corrimiento: eje | enum | vertical \| horizontal \| ambos \| random | `/p/grid/offsetAxis` | `/pn/grid/offsetAxis` |  |
| `grid.b1.enabled` | Bloque 1 | bool | false \| true | `/p/grid/b1/enabled` | `/pn/grid/b1/enabled` |  |
| `grid.b1.dir` | Bloque 1 sentido | int | -1 .. 1 | `/p/grid/b1/dir` | `/pn/grid/b1/dir` |  |
| `grid.b1.speedMul` | Bloque 1 vel. | float | 0 .. 3 | `/p/grid/b1/speedMul` | `/pn/grid/b1/speedMul` |  |
| `grid.b1.offsetY` | Bloque 1 offset Y | float | 0 .. 1008 | `/p/grid/b1/offsetY` | `/pn/grid/b1/offsetY` |  |
| `grid.b1.offsetX` | Bloque 1 offset X | float | -1008 .. 1008 | `/p/grid/b1/offsetX` | `/pn/grid/b1/offsetX` |  |
| `grid.b2.enabled` | Bloque 2 | bool | false \| true | `/p/grid/b2/enabled` | `/pn/grid/b2/enabled` |  |
| `grid.b2.dir` | Bloque 2 sentido | int | -1 .. 1 | `/p/grid/b2/dir` | `/pn/grid/b2/dir` |  |
| `grid.b2.speedMul` | Bloque 2 vel. | float | 0 .. 3 | `/p/grid/b2/speedMul` | `/pn/grid/b2/speedMul` |  |
| `grid.b2.offsetY` | Bloque 2 offset Y | float | 0 .. 1008 | `/p/grid/b2/offsetY` | `/pn/grid/b2/offsetY` |  |
| `grid.b2.offsetX` | Bloque 2 offset X | float | -1008 .. 1008 | `/p/grid/b2/offsetX` | `/pn/grid/b2/offsetX` |  |
| `grid.b3.enabled` | Bloque 3 | bool | false \| true | `/p/grid/b3/enabled` | `/pn/grid/b3/enabled` |  |
| `grid.b3.dir` | Bloque 3 sentido | int | -1 .. 1 | `/p/grid/b3/dir` | `/pn/grid/b3/dir` |  |
| `grid.b3.speedMul` | Bloque 3 vel. | float | 0 .. 3 | `/p/grid/b3/speedMul` | `/pn/grid/b3/speedMul` |  |
| `grid.b3.offsetY` | Bloque 3 offset Y | float | 0 .. 1008 | `/p/grid/b3/offsetY` | `/pn/grid/b3/offsetY` |  |
| `grid.b3.offsetX` | Bloque 3 offset X | float | -1008 .. 1008 | `/p/grid/b3/offsetX` | `/pn/grid/b3/offsetX` |  |
| `grid.b4.enabled` | Bloque 4 | bool | false \| true | `/p/grid/b4/enabled` | `/pn/grid/b4/enabled` |  |
| `grid.b4.dir` | Bloque 4 sentido | int | -1 .. 1 | `/p/grid/b4/dir` | `/pn/grid/b4/dir` |  |
| `grid.b4.speedMul` | Bloque 4 vel. | float | 0 .. 3 | `/p/grid/b4/speedMul` | `/pn/grid/b4/speedMul` |  |
| `grid.b4.offsetY` | Bloque 4 offset Y | float | 0 .. 1008 | `/p/grid/b4/offsetY` | `/pn/grid/b4/offsetY` |  |
| `grid.b4.offsetX` | Bloque 4 offset X | float | -1008 .. 1008 | `/p/grid/b4/offsetX` | `/pn/grid/b4/offsetX` |  |
| `grid.b5.enabled` | Bloque 5 | bool | false \| true | `/p/grid/b5/enabled` | `/pn/grid/b5/enabled` |  |
| `grid.b5.dir` | Bloque 5 sentido | int | -1 .. 1 | `/p/grid/b5/dir` | `/pn/grid/b5/dir` |  |
| `grid.b5.speedMul` | Bloque 5 vel. | float | 0 .. 3 | `/p/grid/b5/speedMul` | `/pn/grid/b5/speedMul` |  |
| `grid.b5.offsetY` | Bloque 5 offset Y | float | 0 .. 1008 | `/p/grid/b5/offsetY` | `/pn/grid/b5/offsetY` |  |
| `grid.b5.offsetX` | Bloque 5 offset X | float | -1008 .. 1008 | `/p/grid/b5/offsetX` | `/pn/grid/b5/offsetX` |  |
| `grid.b1.toggle` | Bloque 1 on/off | acción |  | `/a/grid/b1/toggle` |  |  |
| `grid.b1.flip` | Bloque 1 invertir | acción |  | `/a/grid/b1/flip` |  |  |
| `grid.b1.nudge` | Bloque 1 corrimiento | acción | v \| h \| ambos \| random \| px | `/a/grid/b1/nudge` |  |  |
| `grid.b2.toggle` | Bloque 2 on/off | acción |  | `/a/grid/b2/toggle` |  |  |
| `grid.b2.flip` | Bloque 2 invertir | acción |  | `/a/grid/b2/flip` |  |  |
| `grid.b2.nudge` | Bloque 2 corrimiento | acción | v \| h \| ambos \| random \| px | `/a/grid/b2/nudge` |  |  |
| `grid.b3.toggle` | Bloque 3 on/off | acción |  | `/a/grid/b3/toggle` |  |  |
| `grid.b3.flip` | Bloque 3 invertir | acción |  | `/a/grid/b3/flip` |  |  |
| `grid.b3.nudge` | Bloque 3 corrimiento | acción | v \| h \| ambos \| random \| px | `/a/grid/b3/nudge` |  |  |
| `grid.b4.toggle` | Bloque 4 on/off | acción |  | `/a/grid/b4/toggle` |  |  |
| `grid.b4.flip` | Bloque 4 invertir | acción |  | `/a/grid/b4/flip` |  |  |
| `grid.b4.nudge` | Bloque 4 corrimiento | acción | v \| h \| ambos \| random \| px | `/a/grid/b4/nudge` |  |  |
| `grid.b5.toggle` | Bloque 5 on/off | acción |  | `/a/grid/b5/toggle` |  |  |
| `grid.b5.flip` | Bloque 5 invertir | acción |  | `/a/grid/b5/flip` |  |  |
| `grid.b5.nudge` | Bloque 5 corrimiento | acción | v \| h \| ambos \| random \| px | `/a/grid/b5/nudge` |  |  |
| `grid.toggleAll` | Todas on/off | acción |  | `/a/grid/toggleAll` |  |  |
| `grid.visibilityRandom` | Cambiar bloques visibles al azar | acción |  | `/a/grid/visibilityRandom` |  | Nota 0 ch1 |
| `grid.nudge` | Corrimiento suave (todas) | acción | v \| h \| ambos \| random \| px | `/a/grid/nudge` |  |  |
| `grid.nudgeRandom` | Corrimiento aleatorio por bloques | acción |  | `/a/grid/nudgeRandom` |  | Cualquier nota ch6, Nota 41 ch2 |
| `grid.randomize` | Offsets al azar (suave) | acción |  | `/a/grid/randomize` |  |  |
| `grid.offsetReset` | Volver los offsets a cero | acción |  | `/a/grid/offsetReset` |  |  |
| `grid.reveal` | Cargar grilla | acción | duración en s (opcional) | `/a/grid/reveal` |  |  |
| `grid.reveal.cancel` | Completar carga de grilla | acción |  | `/a/grid/reveal/cancel` |  |  |

### sweep

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `sweep.enabled` | Barridos | bool | false \| true | `/p/sweep/enabled` | `/pn/sweep/enabled` |  |
| `sweep.opacity` | Opacidad | float | 0 .. 1 | `/p/sweep/opacity` | `/pn/sweep/opacity` |  |
| `sweep.duration` | Duración (s) | float | 0.1 .. 6 | `/p/sweep/duration` | `/pn/sweep/duration` |  |
| `sweep.length` | Largo (frac. alto) | float | 0.1 .. 1.5 | `/p/sweep/length` | `/pn/sweep/length` |  |
| `sweep.solidHeight` | Alto sólido (frac.) | float | 0.1 .. 1 | `/p/sweep/solidHeight` | `/pn/sweep/solidHeight` |  |
| `sweep.solidDuration` | Sólido: entrada (s) | float | 0.1 .. 6 | `/p/sweep/solidDuration` | `/pn/sweep/solidDuration` |  |
| `sweep.solidHold` | Sólido: se queda (s) | float | 0 .. 8 | `/p/sweep/solidHold` | `/pn/sweep/solidHold` |  |
| `sweep.solidFade` | Sólido: se apaga (s) | float | 0.05 .. 4 | `/p/sweep/solidFade` | `/pn/sweep/solidFade` |  |
| `sweep.dirBlue` | Sentido azul | enum | down \| up \| random | `/p/sweep/dirBlue` | `/pn/sweep/dirBlue` |  |
| `sweep.dirWhite` | Sentido blanco | enum | down \| up \| random | `/p/sweep/dirWhite` | `/pn/sweep/dirWhite` |  |
| `sweep.dirSolid` | Sentido sólido | enum | down \| up \| random | `/p/sweep/dirSolid` | `/pn/sweep/dirSolid` |  |
| `sweep.blueColor` | Azul | color | hex #RRGGBB | `/p/sweep/blueColor` | `/pn/sweep/blueColor` |  |
| `sweep.whiteColor` | Blanco | color | hex #RRGGBB | `/p/sweep/whiteColor` | `/pn/sweep/whiteColor` |  |
| `sweep.avoidRepeat` | No repetir bloque | bool | false \| true | `/p/sweep/avoidRepeat` | `/pn/sweep/avoidRepeat` |  |
| `sweep.blue` | Barrido azul (6) | acción | random \| 1..5 | `/a/sweep/blue` |  | Nota 48 ch8, Nota 44 ch2 |
| `sweep.white` | Barrido blanco (6b) | acción | random \| 1..5 | `/a/sweep/white` |  | Nota 51 ch8, Nota 39 ch2 |
| `sweep.solid` | Bloque sólido (6c) | acción | random \| 1..5 | `/a/sweep/solid` |  | Nota 24 ch4, Nota 36 ch7 |

### frame

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `frame.opacity` | Marco | float | 0 .. 1 | `/p/frame/opacity` | `/pn/frame/opacity` |  |
| `frame.thickness` | Grosor (px) | int | 1 .. 60 | `/p/frame/thickness` | `/pn/frame/thickness` |  |
| `frame.color` | Color | color | hex #RRGGBB | `/p/frame/color` | `/pn/frame/color` |  |

### line

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `line.opacity` | Línea | float | 0 .. 1 | `/p/line/opacity` | `/pn/line/opacity` |  |
| `line.mode` | Modo | enum | strike \| loop | `/p/line/mode` | `/pn/line/mode` |  |
| `line.width` | Ancho (px) | int | 1 .. 20 | `/p/line/width` | `/pn/line/width` |  |
| `line.speed` | Velocidad (px/s) | float | 0 .. 600 | `/p/line/speed` | `/pn/line/speed` |  |
| `line.direction` | Sentido | int | -1 .. 1 | `/p/line/direction` | `/pn/line/direction` |  |
| `line.orientation` | Orientación | enum | vertical \| horizontal | `/p/line/orientation` | `/pn/line/orientation` |  |
| `line.strikeTime` | Caída (s) | float | 0.02 .. 1 | `/p/line/strikeTime` | `/pn/line/strikeTime` |  |
| `line.fadeOut` | Apagado (s) | float | 0 .. 2 | `/p/line/fadeOut` | `/pn/line/fadeOut` |  |
| `line.maxLines` | Líneas simultáneas | int | 1 .. 8 | `/p/line/maxLines` | `/pn/line/maxLines` |  |
| `line.wrap` | Wrap (modo loop) | bool | false \| true | `/p/line/wrap` | `/pn/line/wrap` |  |
| `line.x` | Posición | float | 0 .. 2688 | `/p/line/x` | `/pn/line/x` |  |
| `line.strike` | Disparar línea | acción | edge \| center \| random \| px | `/a/line/strike` |  | Nota 33 ch4 |
| `line.flip` | Invertir sentido (2b) | acción |  | `/a/line/flip` |  | Nota 36 ch2 |
| `line.rotate` | Girar 90° | acción |  | `/a/line/rotate` |  |  |
| `line.hide` | Apagar línea | acción |  | `/a/line/hide` |  |  |

### layer3d

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `layer3d.opacity` | Capa 3D | float | 0 .. 1 | `/p/layer3d/opacity` | `/pn/layer3d/opacity` |  |

### camera

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `camera.eyeX` | Ojo X (m) | float | -4 .. 4 | `/p/camera/eyeX` | `/pn/camera/eyeX` |  |
| `camera.eyeY` | Ojo Y (m) | float | 0 .. 3 | `/p/camera/eyeY` | `/pn/camera/eyeY` |  |
| `camera.eyeZ` | Ojo Z (m) | float | 1 .. 10 | `/p/camera/eyeZ` | `/pn/camera/eyeZ` |  |

### light

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `light.ambient` | Ambiente | float | 0 .. 3 | `/p/light/ambient` | `/pn/light/ambient` |  |
| `light.ambientColor` | Color ambiente | color | hex #RRGGBB | `/p/light/ambientColor` | `/pn/light/ambientColor` |  |
| `light.key` | Luz principal | float | 0 .. 10 | `/p/light/key` | `/pn/light/key` |  |
| `light.keyColor` | Color principal | color | hex #RRGGBB | `/p/light/keyColor` | `/pn/light/keyColor` |  |
| `light.keyX` | Principal X (m) | float | -8 .. 8 | `/p/light/keyX` | `/pn/light/keyX` |  |
| `light.keyY` | Principal Y (m) | float | 0 .. 8 | `/p/light/keyY` | `/pn/light/keyY` |  |
| `light.keyZ` | Principal Z (m) | float | -8 .. 8 | `/p/light/keyZ` | `/pn/light/keyZ` |  |
| `light.fill` | Relleno | float | 0 .. 10 | `/p/light/fill` | `/pn/light/fill` |  |
| `light.fillColor` | Color relleno | color | hex #RRGGBB | `/p/light/fillColor` | `/pn/light/fillColor` |  |

### floor

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `floor.opacity` | Piso | float | 0 .. 1 | `/p/floor/opacity` | `/pn/floor/opacity` |  |
| `floor.brightness` | Brillo | float | 0 .. 1 | `/p/floor/brightness` | `/pn/floor/brightness` |  |
| `floor.laneSpacing` | Separación carriles (m) | float | 0.1 .. 3 | `/p/floor/laneSpacing` | `/pn/floor/laneSpacing` |  |
| `floor.dashLength` | Largo dash (m) | float | 0.05 .. 3 | `/p/floor/dashLength` | `/pn/floor/dashLength` |  |
| `floor.dashPeriod` | Período dash (m) | float | 0.1 .. 6 | `/p/floor/dashPeriod` | `/pn/floor/dashPeriod` |  |
| `floor.dashWidth` | Ancho dash (m) | float | 0.01 .. 0.5 | `/p/floor/dashWidth` | `/pn/floor/dashWidth` |  |
| `floor.dashHeight` | Alto dash (m) | float | 0.002 .. 0.3 | `/p/floor/dashHeight` | `/pn/floor/dashHeight` |  |
| `floor.scrollSpeed` | Avance (m/s) | float | -5 .. 5 | `/p/floor/scrollSpeed` | `/pn/floor/scrollSpeed` |  |
| `floor.revealDuration` | Duración aparición (s) | float | 0.1 .. 20 | `/p/floor/revealDuration` | `/pn/floor/revealDuration` |  |
| `floor.fadeFar` | Alcance (m) | float | 5 .. 120 | `/p/floor/fadeFar` | `/pn/floor/fadeFar` |  |
| `floor.revealDist` | Alcance actual (m) | float | 0 .. 120 | `/p/floor/revealDist` | `/pn/floor/revealDist` |  |
| `floor.reveal` | Extender piso | acción |  | `/a/floor/reveal` |  |  |
| `floor.hide` | Retraer piso | acción |  | `/a/floor/hide` |  |  |

### box

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `box.visible` | Aristas | float | 0 .. 1 | `/p/box/visible` | `/pn/box/visible` |  |
| `box.enabled` | Límite activo | bool | false \| true | `/p/box/enabled` | `/pn/box/enabled` |  |
| `box.preset` | Posición | enum | left \| center \| right | `/p/box/preset` | `/pn/box/preset` |  |
| `box.x` | X (m) | float | -6 .. 6 | `/p/box/x` | `/pn/box/x` |  |
| `box.y` | Y (m) | float | 0 .. 4 | `/p/box/y` | `/pn/box/y` |  |
| `box.z` | Z (m) | float | -5 .. 0 | `/p/box/z` | `/pn/box/z` |  |
| `box.width` | Ancho (m) | float | 0.5 .. 11 | `/p/box/width` | `/pn/box/width` |  |
| `box.height` | Alto (m) | float | 0.5 .. 8 | `/p/box/height` | `/pn/box/height` |  |
| `box.depth` | Profundidad (m) | float | 0.5 .. 8 | `/p/box/depth` | `/pn/box/depth` |  |
| `box.yaw` | Giro Y (°) | float | -180 .. 180 | `/p/box/yaw` | `/pn/box/yaw` |  |
| `box.yawSpeed` | Giro continuo (°/s) | float | -90 .. 90 | `/p/box/yawSpeed` | `/pn/box/yawSpeed` |  |
| `box.wallStiffness` | Rigidez pared | float | 0 .. 2 | `/p/box/wallStiffness` | `/pn/box/wallStiffness` |  |
| `box.wallMaxPush` | Empuje máximo | float | 0 .. 40 | `/p/box/wallMaxPush` | `/pn/box/wallMaxPush` |  |
| `box.hardClamp` | Clamp duro | bool | false \| true | `/p/box/hardClamp` | `/pn/box/hardClamp` |  |
| `box.wallBounce` | Rebote en la pared | float | 0 .. 1 | `/p/box/wallBounce` | `/pn/box/wallBounce` |  |
| `box.flicker` | Titileo | bool | false \| true | `/p/box/flicker` | `/pn/box/flicker` |  |
| `box.flickerRate` | Titileo (Hz) | float | 0.5 .. 30 | `/p/box/flickerRate` | `/pn/box/flickerRate` |  |
| `box.flickerDuty` | Titileo duty | float | 0 .. 1 | `/p/box/flickerDuty` | `/pn/box/flickerDuty` |  |
| `box.color` | Color | color | hex #RRGGBB | `/p/box/color` | `/pn/box/color` |  |
| `box.growDuration` | Crecer desde la base (s) | float | 0 .. 8 | `/p/box/growDuration` | `/pn/box/growDuration` |  |
| `box.grow` | Crecer desde la base | acción |  | `/a/box/grow` |  |  |

### redBlock

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `redBlock.opacity` | Bloque rojo | float | 0 .. 1 | `/p/redBlock/opacity` | `/pn/redBlock/opacity` |  |
| `redBlock.side` | Lado | enum | left \| right | `/p/redBlock/side` | `/pn/redBlock/side` |  |
| `redBlock.x` | X (m) | float | 0 .. 6 | `/p/redBlock/x` | `/pn/redBlock/x` |  |
| `redBlock.z` | Z (m) | float | -5 .. 0 | `/p/redBlock/z` | `/pn/redBlock/z` |  |
| `redBlock.width` | Ancho (m) | float | 0.2 .. 12 | `/p/redBlock/width` | `/pn/redBlock/width` |  |
| `redBlock.height` | Alto (m) | float | 0.2 .. 16 | `/p/redBlock/height` | `/pn/redBlock/height` |  |
| `redBlock.y` | Centro Y (m) | float | -4 .. 6 | `/p/redBlock/y` | `/pn/redBlock/y` |  |
| `redBlock.yaw` | Giro (°) | float | -90 .. 90 | `/p/redBlock/yaw` | `/pn/redBlock/yaw` |  |
| `redBlock.color` | Color | color | hex #RRGGBB | `/p/redBlock/color` | `/pn/redBlock/color` |  |
| `redBlock.attract` | Atracción | float | 0 .. 400 | `/p/redBlock/attract` | `/pn/redBlock/attract` |  |
| `redBlock.attractRadius` | Radio atracción (m) | float | 0.2 .. 12 | `/p/redBlock/attractRadius` | `/pn/redBlock/attractRadius` |  |
| `redBlock.attractDir` | Dirección vs. punto | float | 0 .. 1 | `/p/redBlock/attractDir` | `/pn/redBlock/attractDir` |  |
| `redBlock.attractPulse` | Pulso de la fuerza | float | 0 .. 2 | `/p/redBlock/attractPulse` | `/pn/redBlock/attractPulse` |  |
| `redBlock.attractPulseRate` | Pulso (Hz) | float | 0.2 .. 30 | `/p/redBlock/attractPulseRate` | `/pn/redBlock/attractPulseRate` |  |
| `redBlock.vibrate` | Vibración (m) | float | 0 .. 0.8 | `/p/redBlock/vibrate` | `/pn/redBlock/vibrate` |  |
| `redBlock.vibrateRate` | Vibración (Hz) | float | 0.5 .. 40 | `/p/redBlock/vibrateRate` | `/pn/redBlock/vibrateRate` |  |
| `redBlock.flicker` | Titileo del rojo | float | 0 .. 1 | `/p/redBlock/flicker` | `/pn/redBlock/flicker` |  |
| `redBlock.flickerRate` | Titileo (Hz) | float | 0.2 .. 30 | `/p/redBlock/flickerRate` | `/pn/redBlock/flickerRate` |  |

### orb

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `orb.opacity` | Orbe | float | 0 .. 1 | `/p/orb/opacity` | `/pn/orb/opacity` |  |
| `orb.color` | Color | color | hex #RRGGBB | `/p/orb/color` | `/pn/orb/color` |  |
| `orb.pull` | Atracción | float | 0 .. 300 | `/p/orb/pull` | `/pn/orb/pull` |  |
| `orb.radius` | Radio atracción (m) | float | 0.3 .. 8 | `/p/orb/radius` | `/pn/orb/radius` |  |
| `orb.light` | Luz | float | 0 .. 60 | `/p/orb/light` | `/pn/orb/light` |  |
| `orb.lightRange` | Alcance de la luz (m) | float | 0.5 .. 14 | `/p/orb/lightRange` | `/pn/orb/lightRange` |  |
| `orb.darken` | Apagado de los palitos | float | 0 .. 1 | `/p/orb/darken` | `/pn/orb/darken` |  |
| `orb.darkenRadius` | Radio del apagado (m) | float | 0.3 .. 8 | `/p/orb/darkenRadius` | `/pn/orb/darkenRadius` |  |
| `orb.darkenJitter` | Dispersión del apagado | float | 0 .. 1 | `/p/orb/darkenJitter` | `/pn/orb/darkenJitter` |  |
| `orb.core` | Núcleo visible | float | 0 .. 1 | `/p/orb/core` | `/pn/orb/core` |  |
| `orb.size` | Tamaño del núcleo (m) | float | 0.02 .. 1 | `/p/orb/size` | `/pn/orb/size` |  |
| `orb.bloom` | Bloom | float | 0 .. 1 | `/p/orb/bloom` | `/pn/orb/bloom` |  |
| `orb.x` | Centro X (m) | float | -5 .. 5 | `/p/orb/x` | `/pn/orb/x` |  |
| `orb.y` | Centro Y (m) | float | 0 .. 5 | `/p/orb/y` | `/pn/orb/y` |  |
| `orb.z` | Centro Z (m) | float | -5 .. 0 | `/p/orb/z` | `/pn/orb/z` |  |
| `orb.travelX` | Paseo X (m) | float | 0 .. 5 | `/p/orb/travelX` | `/pn/orb/travelX` |  |
| `orb.travelY` | Paseo Y (m) | float | 0 .. 3 | `/p/orb/travelY` | `/pn/orb/travelY` |  |
| `orb.travelZ` | Paseo Z (m) | float | 0 .. 3 | `/p/orb/travelZ` | `/pn/orb/travelZ` |  |
| `orb.travelRate` | Paseo (Hz) | float | 0.01 .. 1 | `/p/orb/travelRate` | `/pn/orb/travelRate` |  |
| `orb.attack` | Ataque (s) | float | 0 .. 1.5 | `/p/orb/attack` | `/pn/orb/attack` |  |
| `orb.decay` | Caída (s) | float | 0.1 .. 12 | `/p/orb/decay` | `/pn/orb/decay` |  |
| `orb.push` | Empujón al soltar | float | 0 .. 1.5 | `/p/orb/push` | `/pn/orb/push` |  |
| `orb.auto` | Automático (Hz) | float | 0 .. 2 | `/p/orb/auto` | `/pn/orb/auto` |  |
| `orb.flash` | Aparecer | acción |  | `/a/orb/flash` |  |  |

### debris

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `debris.opacity` | Esquirlas | float | 0 .. 1 | `/p/debris/opacity` | `/pn/debris/opacity` |  |
| `debris.count` | Por impacto | int | 0 .. 300 | `/p/debris/count` | `/pn/debris/count` |  |
| `debris.size` | Tamaño (m) | float | 0.01 .. 0.3 | `/p/debris/size` | `/pn/debris/size` |  |
| `debris.speed` | Velocidad (m/s) | float | 0 .. 40 | `/p/debris/speed` | `/pn/debris/speed` |  |
| `debris.lifetime` | Duración (s) | float | 0.05 .. 10 | `/p/debris/lifetime` | `/pn/debris/lifetime` |  |
| `debris.fadeFraction` | Fracción de fade | float | 0.05 .. 1 | `/p/debris/fadeFraction` | `/pn/debris/fadeFraction` |  |
| `debris.spread` | Apertura (0=vertical) | float | 0 .. 1 | `/p/debris/spread` | `/pn/debris/spread` |  |
| `debris.drag` | Frenado (1/s) | float | 0 .. 30 | `/p/debris/drag` | `/pn/debris/drag` |  |
| `debris.floorCollision` | Choca con el piso | bool | false \| true | `/p/debris/floorCollision` | `/pn/debris/floorCollision` |  |
| `debris.gravity` | Gravedad | float | 0 .. 20 | `/p/debris/gravity` | `/pn/debris/gravity` |  |
| `debris.bounce` | Rebote | float | 0 .. 1 | `/p/debris/bounce` | `/pn/debris/bounce` |  |
| `debris.friction` | Fricción | float | 0 .. 1 | `/p/debris/friction` | `/pn/debris/friction` |  |

### rays

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `rays.enabled` | Rayos | bool | false \| true | `/p/rays/enabled` | `/pn/rays/enabled` |  |
| `rays.opacity` | Opacidad | float | 0 .. 1 | `/p/rays/opacity` | `/pn/rays/opacity` |  |
| `rays.fallSpeed` | Velocidad (m/s) | float | 0.5 .. 30 | `/p/rays/fallSpeed` | `/pn/rays/fallSpeed` |  |
| `rays.length` | Largo (m) | float | 0.1 .. 4 | `/p/rays/length` | `/pn/rays/length` |  |
| `rays.width` | Ancho (m) | float | 0.002 .. 0.5 | `/p/rays/width` | `/pn/rays/width` |  |
| `rays.lightIntensity` | Luz del rayo | float | 0 .. 30 | `/p/rays/lightIntensity` | `/pn/rays/lightIntensity` |  |
| `rays.lightRange` | Alcance de luz (m) | float | 0.1 .. 6 | `/p/rays/lightRange` | `/pn/rays/lightRange` |  |
| `rays.startY` | Altura inicial (m) | float | 3 .. 8 | `/p/rays/startY` | `/pn/rays/startY` |  |
| `rays.zMin` | Z mínimo (m) | float | -5 .. 0 | `/p/rays/zMin` | `/pn/rays/zMin` |  |
| `rays.zMax` | Z máximo (m) | float | -5 .. 0 | `/p/rays/zMax` | `/pn/rays/zMax` |  |
| `rays.repelRadius` | Radio repulsión (m) | float | 0.1 .. 5 | `/p/rays/repelRadius` | `/pn/rays/repelRadius` |  |
| `rays.repelStrength` | Fuerza repulsión | float | 0 .. 400 | `/p/rays/repelStrength` | `/pn/rays/repelStrength` |  |
| `rays.impactRadius` | Radio impacto (m) | float | 0.1 .. 6 | `/p/rays/impactRadius` | `/pn/rays/impactRadius` |  |
| `rays.impactStrength` | Fuerza impacto | float | 0 .. 400 | `/p/rays/impactStrength` | `/pn/rays/impactStrength` |  |
| `rays.impactTime` | Duración del impacto (s) | float | 0.1 .. 1.5 | `/p/rays/impactTime` | `/pn/rays/impactTime` |  |
| `rays.bloom` | Bloom | float | 0 .. 4 | `/p/rays/bloom` | `/pn/rays/bloom` |  |
| `rays.color` | Color | color | hex #RRGGBB | `/p/rays/color` | `/pn/rays/color` |  |
| `ray.spawn` | Disparar rayo | acción | random \| left \| center \| right \| número | `/a/ray/spawn` |  | Nota 0 ch1 |

### particles

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `particles.opacity` | Partículas | float | 0 .. 1 | `/p/particles/opacity` | `/pn/particles/opacity` |  |
| `particles.count` | Cantidad | int | 4096 .. 524288 | `/p/particles/count` | `/pn/particles/count` |  |
| `particles.fraction` | Fracción de palitos | float | 0.02 .. 1 | `/p/particles/fraction` | `/pn/particles/fraction` |  |
| `particles.sleepHidden` | Dormir el fluido si no se ve | bool | false \| true | `/p/particles/sleepHidden` | `/pn/particles/sleepHidden` |  |
| `particles.baseColor` | Color base | color | hex #RRGGBB | `/p/particles/baseColor` | `/pn/particles/baseColor` |  |
| `particles.altColor` | Color alterno | color | hex #RRGGBB | `/p/particles/altColor` | `/pn/particles/altColor` |  |
| `particles.blackChance` | Probabilidad mitad negra | float | 0 .. 1 | `/p/particles/blackChance` | `/pn/particles/blackChance` |  |
| `particles.blackHalf` | Mitad negra activa | bool | false \| true | `/p/particles/blackHalf` | `/pn/particles/blackHalf` |  |
| `particles.blackSeed` | Selección negra | int | 0 .. 65535 | `/p/particles/blackSeed` | `/pn/particles/blackSeed` |  |
| `particles.blackAllChance` | Probabilidad negro total | float | 0 .. 1 | `/p/particles/blackAllChance` | `/pn/particles/blackAllChance` |  |
| `particles.blackAll` | Negro total activo | bool | false \| true | `/p/particles/blackAll` | `/pn/particles/blackAll` |  |
| `particles.whiteEnabled` | Blanco por velocidad | bool | false \| true | `/p/particles/whiteEnabled` | `/pn/particles/whiteEnabled` |  |
| `particles.whiteSpeedMin` | Blanco desde | float | 0 .. 20 | `/p/particles/whiteSpeedMin` | `/pn/particles/whiteSpeedMin` |  |
| `particles.whiteSpeedMax` | Blanco hasta | float | 0 .. 40 | `/p/particles/whiteSpeedMax` | `/pn/particles/whiteSpeedMax` |  |
| `particles.size` | Tamaño | float | 0.5 .. 6 | `/p/particles/size` | `/pn/particles/size` |  |
| `particles.length` | Largo | float | 0.02 .. 4 | `/p/particles/length` | `/pn/particles/length` |  |
| `particles.speed` | Velocidad sim | float | 0 .. 2 | `/p/particles/speed` | `/pn/particles/speed` |  |
| `particles.turbulence` | Turbulencia | float | 0 .. 2 | `/p/particles/turbulence` | `/pn/particles/turbulence` |  |
| `particles.turbulenceScale` | Escala turbulencia | float | 0.005 .. 0.05 | `/p/particles/turbulenceScale` | `/pn/particles/turbulenceScale` |  |
| `particles.turbulenceSpeed` | Vel. turbulencia | float | 0 .. 2 | `/p/particles/turbulenceSpeed` | `/pn/particles/turbulenceSpeed` |  |
| `particles.density` | Densidad | float | 0.15 .. 2 | `/p/particles/density` | `/pn/particles/density` |  |
| `particles.stiffness` | Rigidez | float | 0.5 .. 10 | `/p/particles/stiffness` | `/pn/particles/stiffness` |  |
| `particles.viscosity` | Viscosidad | float | 0.01 .. 0.4 | `/p/particles/viscosity` | `/pn/particles/viscosity` |  |
| `particles.gravityY` | Gravedad Y | float | -1 .. 1 | `/p/particles/gravityY` | `/pn/particles/gravityY` |  |
| `particles.bloom` | Bloom | float | 0 .. 1 | `/p/particles/bloom` | `/pn/particles/bloom` |  |
| `particles.raysOnly` | Iluminar sólo con rayos | bool | false \| true | `/p/particles/raysOnly` | `/pn/particles/raysOnly` |  |
| `particles.ageGrow` | Crecer con la edad (s) | float | 0.05 .. 6 | `/p/particles/ageGrow` | `/pn/particles/ageGrow` |  |
| `particles.sizeJitter` | Variación de tamaño | float | 0 .. 1 | `/p/particles/sizeJitter` | `/pn/particles/sizeJitter` |  |
| `particles.taper` | Punta (cola más fina) | float | 0 .. 0.95 | `/p/particles/taper` | `/pn/particles/taper` |  |
| `particles.headTail` | Degradado cabeza/cola | float | 0 .. 1 | `/p/particles/headTail` | `/pn/particles/headTail` |  |
| `particles.whiteJitter` | Dispersión del blanco | float | 0 .. 2 | `/p/particles/whiteJitter` | `/pn/particles/whiteJitter` |  |
| `particles.roughness` | Rugosidad | float | 0 .. 1 | `/p/particles/roughness` | `/pn/particles/roughness` |  |
| `particles.metalness` | Metalicidad | float | 0 .. 1 | `/p/particles/metalness` | `/pn/particles/metalness` |  |
| `particles.emissive` | Emisión propia | float | 0 .. 2 | `/p/particles/emissive` | `/pn/particles/emissive` |  |
| `particles.speedSmooth` | Suavizado de velocidad (1/s) | float | 0.5 .. 40 | `/p/particles/speedSmooth` | `/pn/particles/speedSmooth` |  |
| `particles.turnRate` | Giro del palito (1/s) | float | 0.5 .. 40 | `/p/particles/turnRate` | `/pn/particles/turnRate` |  |
| `particles.flicker` | Titileo | float | 0 .. 1 | `/p/particles/flicker` | `/pn/particles/flicker` |  |
| `particles.flickerRate` | Titileo (Hz) | float | 0.1 .. 40 | `/p/particles/flickerRate` | `/pn/particles/flickerRate` |  |
| `particles.birthTime` | Nacimiento (s) | float | 0 .. 8 | `/p/particles/birthTime` | `/pn/particles/birthTime` |  |
| `particles.birthAxis` | Eje del nacimiento | enum | y \| x \| z \| radial | `/p/particles/birthAxis` | `/pn/particles/birthAxis` |  |
| `particles.birthSpread` | Desorden del frente | float | 0 .. 1 | `/p/particles/birthSpread` | `/pn/particles/birthSpread` |  |
| `particles.flowX` | Flujo X | float | -3 .. 3 | `/p/particles/flowX` | `/pn/particles/flowX` |  |
| `particles.flowY` | Flujo Y | float | -3 .. 3 | `/p/particles/flowY` | `/pn/particles/flowY` |  |
| `particles.flowZ` | Flujo Z | float | -3 .. 3 | `/p/particles/flowZ` | `/pn/particles/flowZ` |  |
| `particles.drag` | Rozamiento | float | 0 .. 1 | `/p/particles/drag` | `/pn/particles/drag` |  |
| `particles.wrapMode` | Emisión continua | enum | off \| vertical \| horizontal \| radial | `/p/particles/wrapMode` | `/pn/particles/wrapMode` |  |
| `particles.wrapTop` | Margen fuera de cuadro (m) | float | 0 .. 4 | `/p/particles/wrapTop` | `/pn/particles/wrapTop` |  |
| `particles.emitSpread` | Alto del emisor (m) | float | 0 .. 2 | `/p/particles/emitSpread` | `/pn/particles/emitSpread` |  |
| `particles.kickAmount` | Golpe | float | 0 .. 3 | `/p/particles/kickAmount` | `/pn/particles/kickAmount` |  |
| `particles.kickDecay` | Caída del golpe (s) | float | 0.05 .. 3 | `/p/particles/kickDecay` | `/pn/particles/kickDecay` |  |
| `particles.localPushAmount` | Empuje local | float | 0 .. 120 | `/p/particles/localPushAmount` | `/pn/particles/localPushAmount` |  |
| `particles.localPushRadiusMin` | Empuje radio mínimo (m) | float | 0.2 .. 3 | `/p/particles/localPushRadiusMin` | `/pn/particles/localPushRadiusMin` |  |
| `particles.localPushRadiusMax` | Empuje radio máximo (m) | float | 0.2 .. 4 | `/p/particles/localPushRadiusMax` | `/pn/particles/localPushRadiusMax` |  |
| `particles.localPushDecay` | Empuje caída (s) | float | 0.05 .. 2 | `/p/particles/localPushDecay` | `/pn/particles/localPushDecay` |  |
| `particles.colorFlip` | Alternar color | acción |  | `/a/particles/colorFlip` |  |  |
| `particles.colorKickRandom` | Kick rojo/azul/negro | acción |  | `/a/particles/colorKickRandom` |  | Nota 0 ch1 |
| `particles.resetInBox` | Reubicar en la caja | acción |  | `/a/particles/resetInBox` |  |  |
| `particles.fillColumn` | Llenar la columna de flujo | acción |  | `/a/particles/fillColumn` |  |  |
| `particles.kick` | Golpe de turbulencia | acción |  | `/a/particles/kick` |  | Nota 0 ch1 |
| `particles.localPush` | Empujar zona al azar | acción |  | `/a/particles/localPush` |  | Nota 43 ch2 |

### vortex

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `vortex.swirl` | Torbellino giro (− = al revés) | float | -30 .. 30 | `/p/vortex/swirl` | `/pn/vortex/swirl` |  |
| `vortex.pull` | Torbellino atracción (− = repele) | float | -60 .. 60 | `/p/vortex/pull` | `/pn/vortex/pull` |  |
| `vortex.lift` | Torbellino ascenso | float | -2 .. 2 | `/p/vortex/lift` | `/pn/vortex/lift` |  |
| `vortex.radius` | Torbellino radio (m) | float | 0.2 .. 6 | `/p/vortex/radius` | `/pn/vortex/radius` |  |
| `vortex.outwardDamping` | Cohesión radial | float | 0 .. 1 | `/p/vortex/outwardDamping` | `/pn/vortex/outwardDamping` |  |
| `vortex.response` | Transformación directa (1/s) | float | 0 .. 60 | `/p/vortex/response` | `/pn/vortex/response` |  |
| `vortex.cutoff` | Torbellino corte (× radio) | float | 0 .. 8 | `/p/vortex/cutoff` | `/pn/vortex/cutoff` |  |
| `vortex.x` | Torbellino X (m) | float | -4 .. 4 | `/p/vortex/x` | `/pn/vortex/x` |  |
| `vortex.z` | Torbellino Z (m) | float | -5 .. 0 | `/p/vortex/z` | `/pn/vortex/z` |  |
| `vortex.axis` | Eje del torbellino | enum | y \| x \| z | `/p/vortex/axis` | `/pn/vortex/axis` |  |
| `vortex.y` | Torbellino Y (m) | float | 0 .. 5 | `/p/vortex/y` | `/pn/vortex/y` |  |
| `vortex.travelX` | Paseo X (m) | float | 0 .. 4 | `/p/vortex/travelX` | `/pn/vortex/travelX` |  |
| `vortex.travelZ` | Paseo Z (m) | float | 0 .. 2 | `/p/vortex/travelZ` | `/pn/vortex/travelZ` |  |
| `vortex.travelRate` | Paseo (Hz) | float | 0 .. 0.5 | `/p/vortex/travelRate` | `/pn/vortex/travelRate` |  |
| `vortex.strobe` | Estrobo | float | 0 .. 1 | `/p/vortex/strobe` | `/pn/vortex/strobe` |  |
| `vortex.strobeRate` | Estrobo (Hz) | float | 0.2 .. 40 | `/p/vortex/strobeRate` | `/pn/vortex/strobeRate` |  |
| `vortex.strobeDuty` | Estrobo duty | float | 0.05 .. 0.95 | `/p/vortex/strobeDuty` | `/pn/vortex/strobeDuty` |  |
| `vortex.axisFlipXY` | Alternar eje Y/X | acción |  | `/a/vortex/axisFlipXY` |  | Nota 0 ch1 |

### field

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `field.amount` | Campo fuerza | float | 0 .. 6 | `/p/field/amount` | `/pn/field/amount` |  |
| `field.align` | Campo alineación (1/s) | float | 0 .. 12 | `/p/field/align` | `/pn/field/align` |  |
| `field.scale` | Campo escala | float | 0.002 .. 0.06 | `/p/field/scale` | `/pn/field/scale` |  |
| `field.speed` | Campo velocidad | float | 0 .. 3 | `/p/field/speed` | `/pn/field/speed` |  |
| `field.sectors` | Sectores | int | 1 .. 5 | `/p/field/sectors` | `/pn/field/sectors` |  |
| `field.variation` | Variación entre sectores | float | 0 .. 1 | `/p/field/variation` | `/pn/field/variation` |  |
| `field.speedSpread` | Dif. de velocidad | float | 0 .. 1 | `/p/field/speedSpread` | `/pn/field/speedSpread` |  |

### fluids

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `fluids.audioMode` | Audio del show (web = desde la página) | enum | web \| external | `/p/fluids/audioMode` | `/pn/fluids/audioMode` |  |
| `fluids.volume` | Volumen del track | float | 0 .. 1 | `/p/fluids/volume` | `/pn/fluids/volume` |  |
| `fluids.gain` | Ganancia de luz · Fluids | float | 0.4 .. 2.5 | `/p/fluids/gain` | `/pn/fluids/gain` |  |
| `fluids.supersample` | Supersampling (2 = sin rayado) | float | 1 .. 2 | `/p/fluids/supersample` | `/pn/fluids/supersample` |  |
| `fluids.quality` | Campo de luz (high 1024 · balanced 512 · safe 256) | enum | high \| balanced \| safe | `/p/fluids/quality` | `/pn/fluids/quality` |  |
| `fluids.arm` | Preparar motor Fluids | acción |  | `/a/fluids/arm` |  |  |
| `fluids.standby` | Previa · escena 24 | acción |  | `/a/fluids/standby` |  |  |
| `fluids.play` | Play · escena 25 | acción |  | `/a/fluids/play` |  |  |
| `fluids.pause` | Pausa · escena 25 | acción |  | `/a/fluids/pause` |  |  |
| `fluids.restart` | Reiniciar · escena 25 | acción |  | `/a/fluids/restart` |  |  |
| `fluids.seek` | Buscar · escena 25 | acción | segundos | `/a/fluids/seek` |  |  |
| `fluids.live` | Final reactivo · escena 26 | acción |  | `/a/fluids/live` |  |  |

### fluids.live

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `fluids.live.emission` | Emisión · motor libre (sin escena) | float | 0 .. 0.25 | `/p/fluids/live/emission` | `/pn/fluids/live/emission` |  |
| `fluids.live.x` | Emisor X · motor libre (sin escena) | float | 0 .. 1 | `/p/fluids/live/x` | `/pn/fluids/live/x` |  |
| `fluids.live.y` | Emisor Y · motor libre (sin escena) | float | 0 .. 1 | `/p/fluids/live/y` | `/pn/fluids/live/y` |  |
| `fluids.live.hue` | Color del emisor · motor libre (sin escena) | float | 0 .. 1 | `/p/fluids/live/hue` | `/pn/fluids/live/hue` |  |
| `fluids.live.gravity` | Gravedad · motor libre (sin escena) | float | -1 .. 1 | `/p/fluids/live/gravity` | `/pn/fluids/live/gravity` |  |
| `fluids.live.viscosity` | Viscosidad · motor libre (sin escena) | float | 0 .. 1 | `/p/fluids/live/viscosity` | `/pn/fluids/live/viscosity` |  |
| `fluids.live.cohesion` | Cohesión · motor libre (sin escena) | float | 0 .. 1 | `/p/fluids/live/cohesion` | `/pn/fluids/live/cohesion` |  |
| `fluids.live.light` | Luz · motor libre (sin escena) | float | 0 .. 3 | `/p/fluids/live/light` | `/pn/fluids/live/light` |  |
| `fluids.live.forceX` | Fuerza X · motor libre (sin escena) | float | -1 .. 1 | `/p/fluids/live/forceX` | `/pn/fluids/live/forceX` |  |
| `fluids.live.forceY` | Fuerza Y · motor libre (sin escena) | float | -1 .. 1 | `/p/fluids/live/forceY` | `/pn/fluids/live/forceY` |  |
| `fluids.live.burst` | Ráfaga · motor libre | acción | cantidad de partículas | `/a/fluids/live/burst` |  |  |
| `fluids.live.attractor` | Atractor · motor libre | acción |  | `/a/fluids/live/attractor` |  |  |
| `fluids.live.reset` | Reiniciar fluido · motor libre | acción |  | `/a/fluids/live/reset` |  |  |

### fluids.seq

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `fluids.seq.gravity` | Gravedad (curva) · final reactivo (26) | float | -1 .. 1 | `/p/fluids/seq/gravity` | `/pn/fluids/seq/gravity` |  |
| `fluids.seq.cohesion` | Atasco (curva) · final reactivo (26) | float | 0 .. 1 | `/p/fluids/seq/cohesion` | `/pn/fluids/seq/cohesion` |  |
| `fluids.seq.viscosity` | Viscosidad (curva) · final reactivo (26) | float | 0 .. 1 | `/p/fluids/seq/viscosity` | `/pn/fluids/seq/viscosity` |  |
| `fluids.seq.light` | Luz de las partículas (curva) · final reactivo (26) | float | 0 .. 1 | `/p/fluids/seq/light` | `/pn/fluids/seq/light` |  |
| `fluids.seq.exposure` | Exposición (curva) · final reactivo (26) | float | 0 .. 2 | `/p/fluids/seq/exposure` | `/pn/fluids/seq/exposure` |  |
| `fluids.seq.bodies` | Cuerpos (curva) · final reactivo (26) | float | 0 .. 1 | `/p/fluids/seq/bodies` | `/pn/fluids/seq/bodies` |  |
| `fluids.seq.grid` | Losetas todas chicas (> 0,5) · final reactivo (26) | float | 0 .. 1 | `/p/fluids/seq/grid` | `/pn/fluids/seq/grid` |  |
| `fluids.seq.mono` | Monocromo · final reactivo (26) | float | 0 .. 1 | `/p/fluids/seq/mono` | `/pn/fluids/seq/mono` |  |
| `fluids.seq.tileLife` | Vida de las losetas y del congelado (negras) · final reactivo (26) | float | 0.25 .. 32 | `/p/fluids/seq/tileLife` | `/pn/fluids/seq/tileLife` |  |
| `fluids.seq.amb` | amb 1 sostenido → glow azul · final reactivo (26) | float | 0 .. 1 | `/p/fluids/seq/amb` | `/pn/fluids/seq/amb` | Cualquier nota ch11 |
| `fluids.seq.attract` | atractor sostenido (canal 3) · final reactivo (26) | float | 0 .. 1 | `/p/fluids/seq/attract` | `/pn/fluids/seq/attract` | Cualquier nota ch3 |
| `fluids.seq.pulse` | Pulso · flash + empujón desde el centro · final reactivo (26) | acción |  | `/a/fluids/seq/pulse` |  | Nota 0 ch1 |
| `fluids.seq.strobe` | Relámpago · sortea y destella las 4 losetas emisivas · final reactivo (26) | acción |  | `/a/fluids/seq/strobe` |  | Nota 2 ch1 |
| `fluids.seq.step` | Paso cruzado de las losetas · segundo kick · final reactivo (26) | acción |  | `/a/fluids/seq/step` |  | Nota 2 ch1 |
| `fluids.seq.tile` | Loseta · 50 cm o 1 m según la serie · final reactivo (26) | acción |  | `/a/fluids/seq/tile` |  | Nota 4 ch1 |
| `fluids.seq.tileBig` | Loseta · 1 m · final reactivo (26) | acción |  | `/a/fluids/seq/tileBig` |  | Nota 40 ch2 |
| `fluids.seq.sweep` | Barrido de sombra · final reactivo (26) | acción |  | `/a/fluids/seq/sweep` |  | Nota 38 ch2 |
| `fluids.seq.crack` | Fractura en el centro de masa · final reactivo (26) | acción |  | `/a/fluids/seq/crack` |  | Nota 39 ch2, Nota 49 ch2 |
| `fluids.seq.dark` | Apagón 0,3 s · final reactivo (26) | acción |  | `/a/fluids/seq/dark` |  | Nota 47 ch2 |
| `fluids.seq.freeze` | Congelar el fluido (vida de loseta) · final reactivo (26) | acción |  | `/a/fluids/seq/freeze` |  | Nota 45 ch2 |
| `fluids.seq.flip` | Sortear qué losetas emiten (sin destello) · final reactivo (26) | acción |  | `/a/fluids/seq/flip` |  | Nota 38 ch2 |
| `fluids.seq.clear` | Borrar losetas · final reactivo (26) | acción |  | `/a/fluids/seq/clear` |  |  |
| `fluids.seq.reset` | Vaciar el fluido · final reactivo (26) | acción |  | `/a/fluids/seq/reset` |  |  |

### Parte 2 / Sistema

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.transport.playing` | Reproducir | bool | false \| true | `/p/parte2/transport/playing` | `/pn/parte2/transport/playing` |  |
| `parte2.transport.rate` | Pasos de efectos / s | enum | 30 \| 60 \| 120 | `/p/parte2/transport/rate` | `/pn/parte2/transport/rate` |  |
| `parte2.transport.bpm` | Tempo | float | 20 .. 300 | `/p/parte2/transport/bpm` | `/pn/parte2/transport/bpm` |  |
| `parte2.transport.sync` | Reloj | enum | internal \| midi | `/p/parte2/transport/sync` | `/pn/parte2/transport/sync` |  |
| `parte2.transport.followMidi` | Seguir Start / Stop MIDI | bool | false \| true | `/p/parte2/transport/followMidi` | `/pn/parte2/transport/followMidi` |  |
| `parte2.scene.current` | Escena vvvv | int | 0 .. 127 | `/p/parte2/scene/current` | `/pn/parte2/scene/current` |  |
| `parte2.scene.automation` | Automatización original por escena | bool | false \| true | `/p/parte2/scene/automation` | `/pn/parte2/scene/automation` |  |

### Parte 2 / Salida

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.output.resolution` | Resolución de salida | enum | 2688x1008 \| 1920x600 \| 3840x1200 \| 5760x1800 \| 3840x2160 | `/p/parte2/output/resolution` | `/pn/parte2/output/resolution` |  |
| `parte2.output.master` | Master | float | 0 .. 1 | `/p/parte2/output/master` | `/pn/parte2/output/master` |  |
| `parte2.output.blackout` | Blackout | bool | false \| true | `/p/parte2/output/blackout` | `/pn/parte2/output/blackout` |  |
| `parte2.output.preview` | Vista | enum | composition \| fullVideo \| fullMilky \| ink \| distort \| 1a \| 3a \| 2a \| splash \| deck0 \| deck1 \| deck2 \| deck3 \| deck4 \| deck5 | `/p/parte2/output/preview` | `/pn/parte2/output/preview` |  |
| `parte2.composition.view.mode` | Encuadre | enum | show-strip \| reference | `/p/parte2/composition/view/mode` | `/pn/parte2/composition/view/mode` |  |
| `parte2.composition.view.x` | Cámara X | float | -2 .. 2 | `/p/parte2/composition/view/x` | `/pn/parte2/composition/view/x` |  |
| `parte2.composition.view.y` | Cámara Y | float | -2 .. 2 | `/p/parte2/composition/view/y` | `/pn/parte2/composition/view/y` |  |
| `parte2.composition.view.scaleX` | Escala de cámara X | float | 0.1 .. 4 | `/p/parte2/composition/view/scaleX` | `/pn/parte2/composition/view/scaleX` |  |
| `parte2.composition.view.scaleY` | Escala de cámara Y | float | 0.1 .. 4 | `/p/parte2/composition/view/scaleY` | `/pn/parte2/composition/view/scaleY` |  |
| `parte2.composition.view.outputX` | Salida X | float | -2 .. 2 | `/p/parte2/composition/view/outputX` | `/pn/parte2/composition/view/outputX` |  |
| `parte2.composition.view.outputY` | Salida Y | float | -2 .. 2 | `/p/parte2/composition/view/outputY` | `/pn/parte2/composition/view/outputY` |  |
| `parte2.composition.view.outputScaleX` | Escala de salida X | float | 0.1 .. 3 | `/p/parte2/composition/view/outputScaleX` | `/pn/parte2/composition/view/outputScaleX` |  |
| `parte2.composition.view.outputScaleY` | Escala de salida Y | float | 0.1 .. 3 | `/p/parte2/composition/view/outputScaleY` | `/pn/parte2/composition/view/outputScaleY` |  |

### Parte 2 / Mezcla

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.mix.fullVideo` | DDS completo | float | 0 .. 1 | `/p/parte2/mix/fullVideo` | `/pn/parte2/mix/fullVideo` |  |
| `parte2.mix.fullVideoAttack` | Ataque de brillo DDS full (s) | float | 0 .. 120 | `/p/parte2/mix/fullVideoAttack` | `/pn/parte2/mix/fullVideoAttack` |  |
| `parte2.mix.fullVideoDecay` | Caída de brillo DDS full (s) | float | 0 .. 60 | `/p/parte2/mix/fullVideoDecay` | `/pn/parte2/mix/fullVideoDecay` |  |
| `parte2.mix.fullMilky` | Milky completo | float | 0 .. 1 | `/p/parte2/mix/fullMilky` | `/pn/parte2/mix/fullMilky` |  |
| `parte2.milky.full.preset` | Milky full | enum | full1 \| full3 \| full2 \| fullsplash \| final | `/p/parte2/milky/full/preset` | `/pn/parte2/milky/full/preset` |  |
| `parte2.milky.externalSeed` | DDS como entrada Milky full | bool | false \| true | `/p/parte2/milky/externalSeed` | `/pn/parte2/milky/externalSeed` |  |
| `parte2.milky.full.ddsBlend` | Exclusion con DDS | float | 0 .. 1 | `/p/parte2/milky/full/ddsBlend` | `/pn/parte2/milky/full/ddsBlend` |  |
| `parte2.milky.full.ddsContrast` | Contraste de DDS en Milky | float | -2 .. 4 | `/p/parte2/milky/full/ddsContrast` | `/pn/parte2/milky/full/ddsContrast` |  |
| `parte2.milky.full.bypass` | Bypass Milky full | bool | false \| true | `/p/parte2/milky/full/bypass` | `/pn/parte2/milky/full/bypass` |  |
| `parte2.milky.autoSeed` | Semillas automáticas | bool | false \| true | `/p/parte2/milky/autoSeed` | `/pn/parte2/milky/autoSeed` |  |
| `parte2.milky.warp` | Multiplicador deformación | float | 0 .. 2 | `/p/parte2/milky/warp` | `/pn/parte2/milky/warp` |  |
| `parte2.milky.detail` | Multiplicador detalle | float | 0 .. 2 | `/p/parte2/milky/detail` | `/pn/parte2/milky/detail` |  |

### Parte 2 / Medios

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.media.fallback` | Sustituir secuencias DDS faltantes | bool | false \| true | `/p/parte2/media/fallback` | `/pn/parte2/media/fallback` |  |

### Parte 2 / Tinta / INK

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.ink.enabled` | INK dripping | bool | false \| true | `/p/parte2/ink/enabled` | `/pn/parte2/ink/enabled` |  |
| `parte2.ink.opacity` | Opacidad INK | float | 0 .. 1 | `/p/parte2/ink/opacity` | `/pn/parte2/ink/opacity` |  |
| `parte2.ink.attack` | Ataque de tinta (s) | float | 0.05 .. 60 | `/p/parte2/ink/attack` | `/pn/parte2/ink/attack` |  |
| `parte2.ink.decay` | Caída de tinta (s) | float | 0 .. 60 | `/p/parte2/ink/decay` | `/pn/parte2/ink/decay` |  |
| `parte2.ink.hold` | Duración del disparo (s) | float | 0.05 .. 30 | `/p/parte2/ink/hold` | `/pn/parte2/ink/hold` |  |
| `parte2.ink.resetHold` | Reset de Growth (s) | float | 0 .. 1 | `/p/parte2/ink/resetHold` | `/pn/parte2/ink/resetHold` |  |
| `parte2.ink.hideBrush` | Growth · ocultar pincel | bool | false \| true | `/p/parte2/ink/hideBrush` | `/pn/parte2/ink/hideBrush` |  |
| `parte2.ink.verticalScale` | Flujo vertical | float | -0.2 .. 0.2 | `/p/parte2/ink/verticalScale` | `/pn/parte2/ink/verticalScale` |  |
| `parte2.ink.verticalFeedback` | Feedback vertical | float | 0 .. 1 | `/p/parte2/ink/verticalFeedback` | `/pn/parte2/ink/verticalFeedback` |  |
| `parte2.ink.inkDepth` | Normal tinta · profundidad | float | -4 .. 4 | `/p/parte2/ink/inkDepth` | `/pn/parte2/ink/inkDepth` |  |
| `parte2.ink.inkDisplace` | Desplazamiento tinta | float | -2 .. 2 | `/p/parte2/ink/inkDisplace` | `/pn/parte2/ink/inkDisplace` |  |
| `parte2.ink.hsvAmount` | UnsharpHSV · intensidad | float | 0 .. 5 | `/p/parte2/ink/hsvAmount` | `/pn/parte2/ink/hsvAmount` |  |
| `parte2.ink.hsvShape` | UnsharpHSV · escala | float | -3 .. 3 | `/p/parte2/ink/hsvShape` | `/pn/parte2/ink/hsvShape` |  |
| `parte2.ink.hsvHue` | UnsharpHSV · matiz | float | -3 .. 3 | `/p/parte2/ink/hsvHue` | `/pn/parte2/ink/hsvHue` |  |
| `parte2.ink.hsvSaturation` | UnsharpHSV · saturación | float | 0 .. 3 | `/p/parte2/ink/hsvSaturation` | `/pn/parte2/ink/hsvSaturation` |  |
| `parte2.ink.growthSpeed` | Growth · velocidad | float | 0 .. 300 | `/p/parte2/ink/growthSpeed` | `/pn/parte2/ink/growthSpeed` |  |
| `parte2.ink.growthFade` | Growth · caída | float | 0 .. 5 | `/p/parte2/ink/growthFade` | `/pn/parte2/ink/growthFade` |  |
| `parte2.ink.growthShape` | Growth · forma | float | -2 .. 2 | `/p/parte2/ink/growthShape` | `/pn/parte2/ink/growthShape` |  |
| `parte2.ink.growthEdge` | Growth · borde | float | 0.1 .. 8 | `/p/parte2/ink/growthEdge` | `/pn/parte2/ink/growthEdge` |  |
| `parte2.ink.growthTranslate` | Growth · traslación X | float | -0.02 .. 0.02 | `/p/parte2/ink/growthTranslate` | `/pn/parte2/ink/growthTranslate` |  |
| `parte2.ink.growthDisplace` | Growth · desplazamiento | float | -2 .. 2 | `/p/parte2/ink/growthDisplace` | `/pn/parte2/ink/growthDisplace` |  |
| `parte2.ink.inputBlack` | Levels · negro entrada | float | 0 .. 0.99 | `/p/parte2/ink/inputBlack` | `/pn/parte2/ink/inputBlack` |  |
| `parte2.ink.outputBlack` | Levels · negro salida | float | 0 .. 1 | `/p/parte2/ink/outputBlack` | `/pn/parte2/ink/outputBlack` |  |

### Parte 2 / Mezcla de bloques

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.mix.stripes.0.video` | DDS bloque 1 | float | 0 .. 1 | `/p/parte2/mix/stripes/0/video` | `/pn/parte2/mix/stripes/0/video` |  |
| `parte2.mix.stripes.0.milky` | Milky bloque 1 | float | 0 .. 1 | `/p/parte2/mix/stripes/0/milky` | `/pn/parte2/mix/stripes/0/milky` |  |
| `parte2.milky.stripes.0.preset` | Preset bloque 1 | int | 0 .. 3 | `/p/parte2/milky/stripes/0/preset` | `/pn/parte2/milky/stripes/0/preset` |  |
| `parte2.mix.stripes.1.video` | DDS bloque 2 | float | 0 .. 1 | `/p/parte2/mix/stripes/1/video` | `/pn/parte2/mix/stripes/1/video` |  |
| `parte2.mix.stripes.1.milky` | Milky bloque 2 | float | 0 .. 1 | `/p/parte2/mix/stripes/1/milky` | `/pn/parte2/mix/stripes/1/milky` |  |
| `parte2.milky.stripes.1.preset` | Preset bloque 2 | int | 0 .. 3 | `/p/parte2/milky/stripes/1/preset` | `/pn/parte2/milky/stripes/1/preset` |  |
| `parte2.mix.stripes.2.video` | DDS bloque 3 | float | 0 .. 1 | `/p/parte2/mix/stripes/2/video` | `/pn/parte2/mix/stripes/2/video` |  |
| `parte2.mix.stripes.2.milky` | Milky bloque 3 | float | 0 .. 1 | `/p/parte2/mix/stripes/2/milky` | `/pn/parte2/mix/stripes/2/milky` |  |
| `parte2.milky.stripes.2.preset` | Preset bloque 3 | int | 0 .. 3 | `/p/parte2/milky/stripes/2/preset` | `/pn/parte2/milky/stripes/2/preset` |  |
| `parte2.mix.stripes.3.video` | DDS bloque 4 | float | 0 .. 1 | `/p/parte2/mix/stripes/3/video` | `/pn/parte2/mix/stripes/3/video` |  |
| `parte2.mix.stripes.3.milky` | Milky bloque 4 | float | 0 .. 1 | `/p/parte2/mix/stripes/3/milky` | `/pn/parte2/mix/stripes/3/milky` |  |
| `parte2.milky.stripes.3.preset` | Preset bloque 4 | int | 0 .. 3 | `/p/parte2/milky/stripes/3/preset` | `/pn/parte2/milky/stripes/3/preset` |  |
| `parte2.mix.stripes.4.video` | DDS bloque 5 | float | 0 .. 1 | `/p/parte2/mix/stripes/4/video` | `/pn/parte2/mix/stripes/4/video` |  |
| `parte2.mix.stripes.4.milky` | Milky bloque 5 | float | 0 .. 1 | `/p/parte2/mix/stripes/4/milky` | `/pn/parte2/mix/stripes/4/milky` |  |
| `parte2.milky.stripes.4.preset` | Preset bloque 5 | int | 0 .. 3 | `/p/parte2/milky/stripes/4/preset` | `/pn/parte2/milky/stripes/4/preset` |  |
| `parte2.mix.stripes.5.video` | DDS bloque 6 | float | 0 .. 1 | `/p/parte2/mix/stripes/5/video` | `/pn/parte2/mix/stripes/5/video` |  |
| `parte2.mix.stripes.5.milky` | Milky bloque 6 | float | 0 .. 1 | `/p/parte2/mix/stripes/5/milky` | `/pn/parte2/mix/stripes/5/milky` |  |
| `parte2.milky.stripes.5.preset` | Preset bloque 6 | int | 0 .. 3 | `/p/parte2/milky/stripes/5/preset` | `/pn/parte2/milky/stripes/5/preset` |  |

### Parte 2 / Señales originales

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.graphics.blocks.0` | bOTON GRI 1 · señal publicada | bool | false \| true | `/p/parte2/graphics/blocks/0` | `/pn/parte2/graphics/blocks/0` |  |
| `parte2.graphics.blocks.1` | bOTON GRI 2 · señal publicada | bool | false \| true | `/p/parte2/graphics/blocks/1` | `/pn/parte2/graphics/blocks/1` |  |
| `parte2.graphics.blocks.2` | bOTON GRI 3 · señal publicada | bool | false \| true | `/p/parte2/graphics/blocks/2` | `/pn/parte2/graphics/blocks/2` |  |
| `parte2.graphics.blocks.3` | bOTON GRI 4 · señal publicada | bool | false \| true | `/p/parte2/graphics/blocks/3` | `/pn/parte2/graphics/blocks/3` |  |
| `parte2.graphics.blocks.4` | bOTON GRI 5 · señal publicada | bool | false \| true | `/p/parte2/graphics/blocks/4` | `/pn/parte2/graphics/blocks/4` |  |
| `parte2.graphics.blocks.5` | bOTON GRI 6 · señal publicada | bool | false \| true | `/p/parte2/graphics/blocks/5` | `/pn/parte2/graphics/blocks/5` |  |

### Parte 2 / Player full

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.player.full.clip` | Secuencia | int | 0 .. 67 | `/p/parte2/player/full/clip` | `/pn/parte2/player/full/clip` |  |
| `parte2.player.full.playing` | Reproducir | bool | false \| true | `/p/parte2/player/full/playing` | `/pn/parte2/player/full/playing` |  |
| `parte2.player.full.speed` | Velocidad | float | 0 .. 4 | `/p/parte2/player/full/speed` | `/pn/parte2/player/full/speed` |  |
| `parte2.player.full.slow` | Tiempo extra del ciclo (s) | float | 0 .. 60 | `/p/parte2/player/full/slow` | `/pn/parte2/player/full/slow` |  |
| `parte2.player.full.start` | Entrada | float | 0 .. 1 | `/p/parte2/player/full/start` | `/pn/parte2/player/full/start` |  |
| `parte2.player.full.end` | Salida | float | 0 .. 1 | `/p/parte2/player/full/end` | `/pn/parte2/player/full/end` |  |
| `parte2.player.full.seek` | Posición | float | 0 .. 1 | `/p/parte2/player/full/seek` | `/pn/parte2/player/full/seek` |  |
| `parte2.player.full.loop` | Loop | bool | false \| true | `/p/parte2/player/full/loop` | `/pn/parte2/player/full/loop` |  |
| `parte2.player.full.reverse` | Reversa | bool | false \| true | `/p/parte2/player/full/reverse` | `/pn/parte2/player/full/reverse` |  |
| `parte2.player.full.pingpong` | Ping-pong | bool | false \| true | `/p/parte2/player/full/pingpong` | `/pn/parte2/player/full/pingpong` |  |

### Parte 2 / Player bloque 1

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.players.0.clip` | Secuencia | int | 0 .. 67 | `/p/parte2/players/0/clip` | `/pn/parte2/players/0/clip` |  |
| `parte2.players.0.playing` | Reproducir | bool | false \| true | `/p/parte2/players/0/playing` | `/pn/parte2/players/0/playing` |  |
| `parte2.players.0.speed` | Velocidad | float | 0 .. 4 | `/p/parte2/players/0/speed` | `/pn/parte2/players/0/speed` |  |
| `parte2.players.0.slow` | Tiempo extra del ciclo (s) | float | 0 .. 60 | `/p/parte2/players/0/slow` | `/pn/parte2/players/0/slow` |  |
| `parte2.players.0.start` | Entrada | float | 0 .. 1 | `/p/parte2/players/0/start` | `/pn/parte2/players/0/start` |  |
| `parte2.players.0.end` | Salida | float | 0 .. 1 | `/p/parte2/players/0/end` | `/pn/parte2/players/0/end` |  |
| `parte2.players.0.seek` | Posición | float | 0 .. 1 | `/p/parte2/players/0/seek` | `/pn/parte2/players/0/seek` |  |
| `parte2.players.0.loop` | Loop | bool | false \| true | `/p/parte2/players/0/loop` | `/pn/parte2/players/0/loop` |  |
| `parte2.players.0.reverse` | Reversa | bool | false \| true | `/p/parte2/players/0/reverse` | `/pn/parte2/players/0/reverse` |  |
| `parte2.players.0.pingpong` | Ping-pong | bool | false \| true | `/p/parte2/players/0/pingpong` | `/pn/parte2/players/0/pingpong` |  |

### Parte 2 / Player bloque 2

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.players.1.clip` | Secuencia | int | 0 .. 67 | `/p/parte2/players/1/clip` | `/pn/parte2/players/1/clip` |  |
| `parte2.players.1.playing` | Reproducir | bool | false \| true | `/p/parte2/players/1/playing` | `/pn/parte2/players/1/playing` |  |
| `parte2.players.1.speed` | Velocidad | float | 0 .. 4 | `/p/parte2/players/1/speed` | `/pn/parte2/players/1/speed` |  |
| `parte2.players.1.slow` | Tiempo extra del ciclo (s) | float | 0 .. 60 | `/p/parte2/players/1/slow` | `/pn/parte2/players/1/slow` |  |
| `parte2.players.1.start` | Entrada | float | 0 .. 1 | `/p/parte2/players/1/start` | `/pn/parte2/players/1/start` |  |
| `parte2.players.1.end` | Salida | float | 0 .. 1 | `/p/parte2/players/1/end` | `/pn/parte2/players/1/end` |  |
| `parte2.players.1.seek` | Posición | float | 0 .. 1 | `/p/parte2/players/1/seek` | `/pn/parte2/players/1/seek` |  |
| `parte2.players.1.loop` | Loop | bool | false \| true | `/p/parte2/players/1/loop` | `/pn/parte2/players/1/loop` |  |
| `parte2.players.1.reverse` | Reversa | bool | false \| true | `/p/parte2/players/1/reverse` | `/pn/parte2/players/1/reverse` |  |
| `parte2.players.1.pingpong` | Ping-pong | bool | false \| true | `/p/parte2/players/1/pingpong` | `/pn/parte2/players/1/pingpong` |  |

### Parte 2 / Player bloque 3

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.players.2.clip` | Secuencia | int | 0 .. 67 | `/p/parte2/players/2/clip` | `/pn/parte2/players/2/clip` |  |
| `parte2.players.2.playing` | Reproducir | bool | false \| true | `/p/parte2/players/2/playing` | `/pn/parte2/players/2/playing` |  |
| `parte2.players.2.speed` | Velocidad | float | 0 .. 4 | `/p/parte2/players/2/speed` | `/pn/parte2/players/2/speed` |  |
| `parte2.players.2.slow` | Tiempo extra del ciclo (s) | float | 0 .. 60 | `/p/parte2/players/2/slow` | `/pn/parte2/players/2/slow` |  |
| `parte2.players.2.start` | Entrada | float | 0 .. 1 | `/p/parte2/players/2/start` | `/pn/parte2/players/2/start` |  |
| `parte2.players.2.end` | Salida | float | 0 .. 1 | `/p/parte2/players/2/end` | `/pn/parte2/players/2/end` |  |
| `parte2.players.2.seek` | Posición | float | 0 .. 1 | `/p/parte2/players/2/seek` | `/pn/parte2/players/2/seek` |  |
| `parte2.players.2.loop` | Loop | bool | false \| true | `/p/parte2/players/2/loop` | `/pn/parte2/players/2/loop` |  |
| `parte2.players.2.reverse` | Reversa | bool | false \| true | `/p/parte2/players/2/reverse` | `/pn/parte2/players/2/reverse` |  |
| `parte2.players.2.pingpong` | Ping-pong | bool | false \| true | `/p/parte2/players/2/pingpong` | `/pn/parte2/players/2/pingpong` |  |

### Parte 2 / Player bloque 4

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.players.3.clip` | Secuencia | int | 0 .. 67 | `/p/parte2/players/3/clip` | `/pn/parte2/players/3/clip` |  |
| `parte2.players.3.playing` | Reproducir | bool | false \| true | `/p/parte2/players/3/playing` | `/pn/parte2/players/3/playing` |  |
| `parte2.players.3.speed` | Velocidad | float | 0 .. 4 | `/p/parte2/players/3/speed` | `/pn/parte2/players/3/speed` |  |
| `parte2.players.3.slow` | Tiempo extra del ciclo (s) | float | 0 .. 60 | `/p/parte2/players/3/slow` | `/pn/parte2/players/3/slow` |  |
| `parte2.players.3.start` | Entrada | float | 0 .. 1 | `/p/parte2/players/3/start` | `/pn/parte2/players/3/start` |  |
| `parte2.players.3.end` | Salida | float | 0 .. 1 | `/p/parte2/players/3/end` | `/pn/parte2/players/3/end` |  |
| `parte2.players.3.seek` | Posición | float | 0 .. 1 | `/p/parte2/players/3/seek` | `/pn/parte2/players/3/seek` |  |
| `parte2.players.3.loop` | Loop | bool | false \| true | `/p/parte2/players/3/loop` | `/pn/parte2/players/3/loop` |  |
| `parte2.players.3.reverse` | Reversa | bool | false \| true | `/p/parte2/players/3/reverse` | `/pn/parte2/players/3/reverse` |  |
| `parte2.players.3.pingpong` | Ping-pong | bool | false \| true | `/p/parte2/players/3/pingpong` | `/pn/parte2/players/3/pingpong` |  |

### Parte 2 / Player bloque 5

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.players.4.clip` | Secuencia | int | 0 .. 67 | `/p/parte2/players/4/clip` | `/pn/parte2/players/4/clip` |  |
| `parte2.players.4.playing` | Reproducir | bool | false \| true | `/p/parte2/players/4/playing` | `/pn/parte2/players/4/playing` |  |
| `parte2.players.4.speed` | Velocidad | float | 0 .. 4 | `/p/parte2/players/4/speed` | `/pn/parte2/players/4/speed` |  |
| `parte2.players.4.slow` | Tiempo extra del ciclo (s) | float | 0 .. 60 | `/p/parte2/players/4/slow` | `/pn/parte2/players/4/slow` |  |
| `parte2.players.4.start` | Entrada | float | 0 .. 1 | `/p/parte2/players/4/start` | `/pn/parte2/players/4/start` |  |
| `parte2.players.4.end` | Salida | float | 0 .. 1 | `/p/parte2/players/4/end` | `/pn/parte2/players/4/end` |  |
| `parte2.players.4.seek` | Posición | float | 0 .. 1 | `/p/parte2/players/4/seek` | `/pn/parte2/players/4/seek` |  |
| `parte2.players.4.loop` | Loop | bool | false \| true | `/p/parte2/players/4/loop` | `/pn/parte2/players/4/loop` |  |
| `parte2.players.4.reverse` | Reversa | bool | false \| true | `/p/parte2/players/4/reverse` | `/pn/parte2/players/4/reverse` |  |
| `parte2.players.4.pingpong` | Ping-pong | bool | false \| true | `/p/parte2/players/4/pingpong` | `/pn/parte2/players/4/pingpong` |  |

### Parte 2 / Player bloque 6

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.players.5.clip` | Secuencia | int | 0 .. 67 | `/p/parte2/players/5/clip` | `/pn/parte2/players/5/clip` |  |
| `parte2.players.5.playing` | Reproducir | bool | false \| true | `/p/parte2/players/5/playing` | `/pn/parte2/players/5/playing` |  |
| `parte2.players.5.speed` | Velocidad | float | 0 .. 4 | `/p/parte2/players/5/speed` | `/pn/parte2/players/5/speed` |  |
| `parte2.players.5.slow` | Tiempo extra del ciclo (s) | float | 0 .. 60 | `/p/parte2/players/5/slow` | `/pn/parte2/players/5/slow` |  |
| `parte2.players.5.start` | Entrada | float | 0 .. 1 | `/p/parte2/players/5/start` | `/pn/parte2/players/5/start` |  |
| `parte2.players.5.end` | Salida | float | 0 .. 1 | `/p/parte2/players/5/end` | `/pn/parte2/players/5/end` |  |
| `parte2.players.5.seek` | Posición | float | 0 .. 1 | `/p/parte2/players/5/seek` | `/pn/parte2/players/5/seek` |  |
| `parte2.players.5.loop` | Loop | bool | false \| true | `/p/parte2/players/5/loop` | `/pn/parte2/players/5/loop` |  |
| `parte2.players.5.reverse` | Reversa | bool | false \| true | `/p/parte2/players/5/reverse` | `/pn/parte2/players/5/reverse` |  |
| `parte2.players.5.pingpong` | Ping-pong | bool | false \| true | `/p/parte2/players/5/pingpong` | `/pn/parte2/players/5/pingpong` |  |

### Parte 2 / Milky FINAL

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.final.fx1` | FX1 · deriva X / anillo | float | 0 .. 1 | `/p/parte2/final/fx1` | `/pn/parte2/final/fx1` |  |
| `parte2.final.fx2` | FX2 · deriva Y / profundidad | float | 0 .. 1 | `/p/parte2/final/fx2` | `/pn/parte2/final/fx2` |  |
| `parte2.final.fx4` | Ripple · líneas onduladas | float | 0 .. 1 | `/p/parte2/final/fx4` | `/pn/parte2/final/fx4` |  |
| `parte2.final.autoFx` | Movimiento automático | bool | false \| true | `/p/parte2/final/autoFx` | `/pn/parte2/final/autoFx` |  |
| `parte2.final.button` | BOTON · feedback activo | bool | false \| true | `/p/parte2/final/button` | `/pn/parte2/final/button` |  |
| `parte2.final.loop` | Repetir tinta | bool | false \| true | `/p/parte2/final/loop` | `/pn/parte2/final/loop` |  |
| `parte2.final.flash` | Contraste pulsante | bool | false \| true | `/p/parte2/final/flash` | `/pn/parte2/final/flash` |  |
| `parte2.final.inkAuto` | Reproducir tinta | bool | false \| true | `/p/parte2/final/inkAuto` | `/pn/parte2/final/inkAuto` |  |
| `parte2.final.inkProgress` | Posición de tinta | float | 0 .. 1 | `/p/parte2/final/inkProgress` | `/pn/parte2/final/inkProgress` |  |
| `parte2.final.attack` | Ataque tinta (s) | float | 0.05 .. 30 | `/p/parte2/final/attack` | `/pn/parte2/final/attack` |  |
| `parte2.final.loopDuration` | Ciclo tinta (s) | float | 0.1 .. 60 | `/p/parte2/final/loopDuration` | `/pn/parte2/final/loopDuration` |  |
| `parte2.final.verticalScale` | Flujo vertical | float | -0.2 .. 0.2 | `/p/parte2/final/verticalScale` | `/pn/parte2/final/verticalScale` |  |
| `parte2.final.verticalFeedback` | Feedback vertical | float | 0 .. 1 | `/p/parte2/final/verticalFeedback` | `/pn/parte2/final/verticalFeedback` |  |
| `parte2.final.inkDepth` | Normal tinta · profundidad | float | -4 .. 4 | `/p/parte2/final/inkDepth` | `/pn/parte2/final/inkDepth` |  |
| `parte2.final.inkDisplace` | Desplazamiento tinta | float | -2 .. 2 | `/p/parte2/final/inkDisplace` | `/pn/parte2/final/inkDisplace` |  |
| `parte2.final.hsvAmount` | UnsharpHSV · intensidad | float | 0 .. 5 | `/p/parte2/final/hsvAmount` | `/pn/parte2/final/hsvAmount` |  |
| `parte2.final.hsvShape` | UnsharpHSV · escala | float | -3 .. 3 | `/p/parte2/final/hsvShape` | `/pn/parte2/final/hsvShape` |  |
| `parte2.final.hsvHue` | UnsharpHSV · matiz | float | -3 .. 3 | `/p/parte2/final/hsvHue` | `/pn/parte2/final/hsvHue` |  |
| `parte2.final.hsvSaturation` | UnsharpHSV · saturación | float | 0 .. 3 | `/p/parte2/final/hsvSaturation` | `/pn/parte2/final/hsvSaturation` |  |
| `parte2.final.growthSpeed` | Growth · velocidad | float | 0 .. 300 | `/p/parte2/final/growthSpeed` | `/pn/parte2/final/growthSpeed` |  |
| `parte2.final.growthFade` | Growth · caída | float | 0 .. 5 | `/p/parte2/final/growthFade` | `/pn/parte2/final/growthFade` |  |
| `parte2.final.growthShape` | Growth · forma | float | -2 .. 2 | `/p/parte2/final/growthShape` | `/pn/parte2/final/growthShape` |  |
| `parte2.final.growthEdge` | Growth · borde | float | 0.1 .. 8 | `/p/parte2/final/growthEdge` | `/pn/parte2/final/growthEdge` |  |
| `parte2.final.growthTranslate` | Growth · traslación X | float | -0.02 .. 0.02 | `/p/parte2/final/growthTranslate` | `/pn/parte2/final/growthTranslate` |  |
| `parte2.final.growthDisplace` | Growth · desplazamiento | float | -2 .. 2 | `/p/parte2/final/growthDisplace` | `/pn/parte2/final/growthDisplace` |  |
| `parte2.final.inputBlack` | Levels · negro entrada | float | 0 .. 0.99 | `/p/parte2/final/inputBlack` | `/pn/parte2/final/inputBlack` |  |
| `parte2.final.outputBlack` | Levels · negro salida | float | 0 .. 1 | `/p/parte2/final/outputBlack` | `/pn/parte2/final/outputBlack` |  |
| `parte2.final.threshold` | Dither | float | 0.1 .. 10 | `/p/parte2/final/threshold` | `/pn/parte2/final/threshold` |  |
| `parte2.final.secondaryAmount` | Desplazamiento secundario | float | -1 .. 1 | `/p/parte2/final/secondaryAmount` | `/pn/parte2/final/secondaryAmount` |  |
| `parte2.final.normalRadius` | Radio normales | float | 0.1 .. 64 | `/p/parte2/final/normalRadius` | `/pn/parte2/final/normalRadius` |  |
| `parte2.final.displaceAmount` | Desplazamiento principal | float | -1 .. 1 | `/p/parte2/final/displaceAmount` | `/pn/parte2/final/displaceAmount` |  |
| `parte2.final.opacity` | Exclusion · opacidad | float | 0 .. 1 | `/p/parte2/final/opacity` | `/pn/parte2/final/opacity` |  |
| `parte2.final.unsharpAmount` | Unsharp · intensidad | float | 0 .. 5 | `/p/parte2/final/unsharpAmount` | `/pn/parte2/final/unsharpAmount` |  |
| `parte2.final.unsharpShape` | Unsharp · escala | float | -3 .. 3 | `/p/parte2/final/unsharpShape` | `/pn/parte2/final/unsharpShape` |  |
| `parte2.final.saturation` | Unsharp · saturación | float | 0 .. 3 | `/p/parte2/final/saturation` | `/pn/parte2/final/saturation` |  |
| `parte2.final.brightness` | Brillo de salida | float | -4 .. 4 | `/p/parte2/final/brightness` | `/pn/parte2/final/brightness` |  |
| `parte2.final.contrast` | Contraste pulsante · intensidad | float | 0 .. 6 | `/p/parte2/final/contrast` | `/pn/parte2/final/contrast` |  |
| `parte2.final.flashPeriod` | Contraste pulsante · período | float | 0.03 .. 5 | `/p/parte2/final/flashPeriod` | `/pn/parte2/final/flashPeriod` |  |
| `parte2.final.ringOpacity` | Anillo · feedback | float | 0 .. 1 | `/p/parte2/final/ringOpacity` | `/pn/parte2/final/ringOpacity` |  |
| `parte2.final.ringAmount` | Anillo · desplazamiento | float | -8 .. 8 | `/p/parte2/final/ringAmount` | `/pn/parte2/final/ringAmount` |  |
| `parte2.final.ringSharp` | Anillo · Unsharp | float | 0 .. 3 | `/p/parte2/final/ringSharp` | `/pn/parte2/final/ringSharp` |  |

### Parte 2 / MILKY 1A

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.milky.1a.opacity` | opacity | float | 0 .. 1 | `/p/parte2/milky/1a/opacity` | `/pn/parte2/milky/1a/opacity` |  |
| `parte2.milky.1a.normalRadius` | normalRadius | float | 0.1 .. 64 | `/p/parte2/milky/1a/normalRadius` | `/pn/parte2/milky/1a/normalRadius` |  |
| `parte2.milky.1a.normalDepth` | normalDepth | float | -4 .. 4 | `/p/parte2/milky/1a/normalDepth` | `/pn/parte2/milky/1a/normalDepth` |  |
| `parte2.milky.1a.displaceAmount` | displaceAmount | float | -2 .. 2 | `/p/parte2/milky/1a/displaceAmount` | `/pn/parte2/milky/1a/displaceAmount` |  |
| `parte2.milky.1a.unsharpAmount` | unsharpAmount | float | 0 .. 5 | `/p/parte2/milky/1a/unsharpAmount` | `/pn/parte2/milky/1a/unsharpAmount` |  |
| `parte2.milky.1a.unsharpShape` | unsharpShape | float | -3 .. 3 | `/p/parte2/milky/1a/unsharpShape` | `/pn/parte2/milky/1a/unsharpShape` |  |
| `parte2.milky.1a.saturation` | saturation | float | 0 .. 3 | `/p/parte2/milky/1a/saturation` | `/pn/parte2/milky/1a/saturation` |  |
| `parte2.milky.1a.ditherThreshold` | ditherThreshold | float | 0.1 .. 10 | `/p/parte2/milky/1a/ditherThreshold` | `/pn/parte2/milky/1a/ditherThreshold` |  |
| `parte2.milky.1a.secondaryAmount` | secondaryAmount | float | -2 .. 2 | `/p/parte2/milky/1a/secondaryAmount` | `/pn/parte2/milky/1a/secondaryAmount` |  |
| `parte2.milky.1a.postBlendOpacity` | postBlendOpacity | float | 0 .. 1 | `/p/parte2/milky/1a/postBlendOpacity` | `/pn/parte2/milky/1a/postBlendOpacity` |  |
| `parte2.milky.1a.flowBlur` | flowBlur | float | 0 .. 1 | `/p/parte2/milky/1a/flowBlur` | `/pn/parte2/milky/1a/flowBlur` |  |
| `parte2.milky.1a.flowIterations` | flowIterations | int | 0 .. 16 | `/p/parte2/milky/1a/flowIterations` | `/pn/parte2/milky/1a/flowIterations` |  |
| `parte2.milky.1a.directionX` | direction X | float | -2 .. 2 | `/p/parte2/milky/1a/directionX` | `/pn/parte2/milky/1a/directionX` |  |
| `parte2.milky.1a.directionY` | direction Y | float | -2 .. 2 | `/p/parte2/milky/1a/directionY` | `/pn/parte2/milky/1a/directionY` |  |
| `parte2.milky.1a.secondaryDirectionX` | secondaryDirection X | float | -2 .. 2 | `/p/parte2/milky/1a/secondaryDirectionX` | `/pn/parte2/milky/1a/secondaryDirectionX` |  |
| `parte2.milky.1a.secondaryDirectionY` | secondaryDirection Y | float | -2 .. 2 | `/p/parte2/milky/1a/secondaryDirectionY` | `/pn/parte2/milky/1a/secondaryDirectionY` |  |

### Parte 2 / MILKY 3A

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.milky.3a.opacity` | opacity | float | 0 .. 1 | `/p/parte2/milky/3a/opacity` | `/pn/parte2/milky/3a/opacity` |  |
| `parte2.milky.3a.normalRadius` | normalRadius | float | 0.1 .. 64 | `/p/parte2/milky/3a/normalRadius` | `/pn/parte2/milky/3a/normalRadius` |  |
| `parte2.milky.3a.normalDepth` | normalDepth | float | -4 .. 4 | `/p/parte2/milky/3a/normalDepth` | `/pn/parte2/milky/3a/normalDepth` |  |
| `parte2.milky.3a.displaceAmount` | displaceAmount | float | -2 .. 2 | `/p/parte2/milky/3a/displaceAmount` | `/pn/parte2/milky/3a/displaceAmount` |  |
| `parte2.milky.3a.unsharpAmount` | unsharpAmount | float | 0 .. 5 | `/p/parte2/milky/3a/unsharpAmount` | `/pn/parte2/milky/3a/unsharpAmount` |  |
| `parte2.milky.3a.unsharpShape` | unsharpShape | float | -3 .. 3 | `/p/parte2/milky/3a/unsharpShape` | `/pn/parte2/milky/3a/unsharpShape` |  |
| `parte2.milky.3a.saturation` | saturation | float | 0 .. 3 | `/p/parte2/milky/3a/saturation` | `/pn/parte2/milky/3a/saturation` |  |
| `parte2.milky.3a.ditherThreshold` | ditherThreshold | float | 0.1 .. 10 | `/p/parte2/milky/3a/ditherThreshold` | `/pn/parte2/milky/3a/ditherThreshold` |  |
| `parte2.milky.3a.secondaryAmount` | secondaryAmount | float | -2 .. 2 | `/p/parte2/milky/3a/secondaryAmount` | `/pn/parte2/milky/3a/secondaryAmount` |  |
| `parte2.milky.3a.postBlendOpacity` | postBlendOpacity | float | 0 .. 1 | `/p/parte2/milky/3a/postBlendOpacity` | `/pn/parte2/milky/3a/postBlendOpacity` |  |
| `parte2.milky.3a.flowBlur` | flowBlur | float | 0 .. 1 | `/p/parte2/milky/3a/flowBlur` | `/pn/parte2/milky/3a/flowBlur` |  |
| `parte2.milky.3a.flowIterations` | flowIterations | int | 0 .. 16 | `/p/parte2/milky/3a/flowIterations` | `/pn/parte2/milky/3a/flowIterations` |  |
| `parte2.milky.3a.directionX` | direction X | float | -2 .. 2 | `/p/parte2/milky/3a/directionX` | `/pn/parte2/milky/3a/directionX` |  |
| `parte2.milky.3a.directionY` | direction Y | float | -2 .. 2 | `/p/parte2/milky/3a/directionY` | `/pn/parte2/milky/3a/directionY` |  |
| `parte2.milky.3a.secondaryDirectionX` | secondaryDirection X | float | -2 .. 2 | `/p/parte2/milky/3a/secondaryDirectionX` | `/pn/parte2/milky/3a/secondaryDirectionX` |  |
| `parte2.milky.3a.secondaryDirectionY` | secondaryDirection Y | float | -2 .. 2 | `/p/parte2/milky/3a/secondaryDirectionY` | `/pn/parte2/milky/3a/secondaryDirectionY` |  |

### Parte 2 / MILKY 2A

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.milky.2a.opacity` | opacity | float | 0 .. 1 | `/p/parte2/milky/2a/opacity` | `/pn/parte2/milky/2a/opacity` |  |
| `parte2.milky.2a.normalRadius` | normalRadius | float | 0.1 .. 64 | `/p/parte2/milky/2a/normalRadius` | `/pn/parte2/milky/2a/normalRadius` |  |
| `parte2.milky.2a.normalDepth` | normalDepth | float | -4 .. 4 | `/p/parte2/milky/2a/normalDepth` | `/pn/parte2/milky/2a/normalDepth` |  |
| `parte2.milky.2a.displaceAmount` | displaceAmount | float | -2 .. 2 | `/p/parte2/milky/2a/displaceAmount` | `/pn/parte2/milky/2a/displaceAmount` |  |
| `parte2.milky.2a.unsharpAmount` | unsharpAmount | float | 0 .. 5 | `/p/parte2/milky/2a/unsharpAmount` | `/pn/parte2/milky/2a/unsharpAmount` |  |
| `parte2.milky.2a.unsharpShape` | unsharpShape | float | -3 .. 3 | `/p/parte2/milky/2a/unsharpShape` | `/pn/parte2/milky/2a/unsharpShape` |  |
| `parte2.milky.2a.saturation` | saturation | float | 0 .. 3 | `/p/parte2/milky/2a/saturation` | `/pn/parte2/milky/2a/saturation` |  |
| `parte2.milky.2a.ditherThreshold` | ditherThreshold | float | 0.1 .. 10 | `/p/parte2/milky/2a/ditherThreshold` | `/pn/parte2/milky/2a/ditherThreshold` |  |
| `parte2.milky.2a.secondaryAmount` | secondaryAmount | float | -2 .. 2 | `/p/parte2/milky/2a/secondaryAmount` | `/pn/parte2/milky/2a/secondaryAmount` |  |
| `parte2.milky.2a.postBlendOpacity` | postBlendOpacity | float | 0 .. 1 | `/p/parte2/milky/2a/postBlendOpacity` | `/pn/parte2/milky/2a/postBlendOpacity` |  |
| `parte2.milky.2a.flowBlur` | flowBlur | float | 0 .. 1 | `/p/parte2/milky/2a/flowBlur` | `/pn/parte2/milky/2a/flowBlur` |  |
| `parte2.milky.2a.flowIterations` | flowIterations | int | 0 .. 16 | `/p/parte2/milky/2a/flowIterations` | `/pn/parte2/milky/2a/flowIterations` |  |
| `parte2.milky.2a.directionX` | direction X | float | -2 .. 2 | `/p/parte2/milky/2a/directionX` | `/pn/parte2/milky/2a/directionX` |  |
| `parte2.milky.2a.directionY` | direction Y | float | -2 .. 2 | `/p/parte2/milky/2a/directionY` | `/pn/parte2/milky/2a/directionY` |  |
| `parte2.milky.2a.secondaryDirectionX` | secondaryDirection X | float | -2 .. 2 | `/p/parte2/milky/2a/secondaryDirectionX` | `/pn/parte2/milky/2a/secondaryDirectionX` |  |
| `parte2.milky.2a.secondaryDirectionY` | secondaryDirection Y | float | -2 .. 2 | `/p/parte2/milky/2a/secondaryDirectionY` | `/pn/parte2/milky/2a/secondaryDirectionY` |  |

### Parte 2 / MILKY SPLASHA

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.milky.splash.opacity` | opacity | float | 0 .. 1 | `/p/parte2/milky/splash/opacity` | `/pn/parte2/milky/splash/opacity` |  |
| `parte2.milky.splash.normalRadius` | normalRadius | float | 0.1 .. 64 | `/p/parte2/milky/splash/normalRadius` | `/pn/parte2/milky/splash/normalRadius` |  |
| `parte2.milky.splash.normalDepth` | normalDepth | float | -4 .. 4 | `/p/parte2/milky/splash/normalDepth` | `/pn/parte2/milky/splash/normalDepth` |  |
| `parte2.milky.splash.displaceAmount` | displaceAmount | float | -2 .. 2 | `/p/parte2/milky/splash/displaceAmount` | `/pn/parte2/milky/splash/displaceAmount` |  |
| `parte2.milky.splash.unsharpAmount` | unsharpAmount | float | 0 .. 5 | `/p/parte2/milky/splash/unsharpAmount` | `/pn/parte2/milky/splash/unsharpAmount` |  |
| `parte2.milky.splash.unsharpShape` | unsharpShape | float | -3 .. 3 | `/p/parte2/milky/splash/unsharpShape` | `/pn/parte2/milky/splash/unsharpShape` |  |
| `parte2.milky.splash.saturation` | saturation | float | 0 .. 3 | `/p/parte2/milky/splash/saturation` | `/pn/parte2/milky/splash/saturation` |  |
| `parte2.milky.splash.ditherThreshold` | ditherThreshold | float | 0.1 .. 10 | `/p/parte2/milky/splash/ditherThreshold` | `/pn/parte2/milky/splash/ditherThreshold` |  |
| `parte2.milky.splash.secondaryAmount` | secondaryAmount | float | -2 .. 2 | `/p/parte2/milky/splash/secondaryAmount` | `/pn/parte2/milky/splash/secondaryAmount` |  |
| `parte2.milky.splash.postBlendOpacity` | postBlendOpacity | float | 0 .. 1 | `/p/parte2/milky/splash/postBlendOpacity` | `/pn/parte2/milky/splash/postBlendOpacity` |  |
| `parte2.milky.splash.flowBlur` | flowBlur | float | 0 .. 1 | `/p/parte2/milky/splash/flowBlur` | `/pn/parte2/milky/splash/flowBlur` |  |
| `parte2.milky.splash.flowIterations` | flowIterations | int | 0 .. 16 | `/p/parte2/milky/splash/flowIterations` | `/pn/parte2/milky/splash/flowIterations` |  |
| `parte2.milky.splash.directionX` | direction X | float | -2 .. 2 | `/p/parte2/milky/splash/directionX` | `/pn/parte2/milky/splash/directionX` |  |
| `parte2.milky.splash.directionY` | direction Y | float | -2 .. 2 | `/p/parte2/milky/splash/directionY` | `/pn/parte2/milky/splash/directionY` |  |
| `parte2.milky.splash.secondaryDirectionX` | secondaryDirection X | float | -2 .. 2 | `/p/parte2/milky/splash/secondaryDirectionX` | `/pn/parte2/milky/splash/secondaryDirectionX` |  |
| `parte2.milky.splash.secondaryDirectionY` | secondaryDirection Y | float | -2 .. 2 | `/p/parte2/milky/splash/secondaryDirectionY` | `/pn/parte2/milky/splash/secondaryDirectionY` |  |

### Parte 2 / Eventos MIDI

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.events.kickWarp` | kickWarp | bool | false \| true | `/p/parte2/events/kickWarp` | `/pn/parte2/events/kickWarp` |  |
| `parte2.events.snareHeld` | snareHeld | bool | false \| true | `/p/parte2/events/snareHeld` | `/pn/parte2/events/snareHeld` |  |

### Parte 2 / Impulsos

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.fx.enabled` | IMPULSOS Y BANCOS · maestro | bool | false \| true | `/p/parte2/fx/enabled` | `/pn/parte2/fx/enabled` |  |
| `parte2.fx.intensity` | Intensidad general | float | 0 .. 1 | `/p/parte2/fx/intensity` | `/pn/parte2/fx/intensity` |  |
| `parte2.fx.mono` | Monocromo durante el impulso | float | 0 .. 1 | `/p/parte2/fx/mono` | `/pn/parte2/fx/mono` |  |
| `parte2.fx.pulse.mute` | Kick → bloque en negro | bool | false \| true | `/p/parte2/fx/pulse/mute` | `/pn/parte2/fx/pulse/mute` |  |
| `parte2.fx.pulse.every` | Kick → un bloque cada N kicks | int | 1 .. 16 | `/p/parte2/fx/pulse/every` | `/pn/parte2/fx/pulse/every` |  |
| `parte2.fx.bpm` | Tempo de referencia (BPM) | float | 40 .. 300 | `/p/parte2/fx/bpm` | `/pn/parte2/fx/bpm` |  |
| `parte2.fx.pulse.warp` | Kick → envolvente de deformación | bool | false \| true | `/p/parte2/fx/pulse/warp` | `/pn/parte2/fx/pulse/warp` |  |
| `parte2.fx.cut.enabled` | Corte a la mitad · activo | bool | false \| true | `/p/parte2/fx/cut/enabled` | `/pn/parte2/fx/cut/enabled` |  |
| `parte2.fx.cut.amount` | Corte a la mitad · cantidad | float | 0 .. 1 | `/p/parte2/fx/cut/amount` | `/pn/parte2/fx/cut/amount` |  |
| `parte2.fx.cut.hold` | Corte a la mitad · sostén (s) | float | 0 .. 2 | `/p/parte2/fx/cut/hold` | `/pn/parte2/fx/cut/hold` |  |
| `parte2.fx.cut.release` | Corte a la mitad · caída (s) | float | 0 .. 2 | `/p/parte2/fx/cut/release` | `/pn/parte2/fx/cut/release` |  |
| `parte2.fx.slices.enabled` | Franjas cuantizadas · activo | bool | false \| true | `/p/parte2/fx/slices/enabled` | `/pn/parte2/fx/slices/enabled` |  |
| `parte2.fx.slices.amount` | Franjas cuantizadas · cantidad | float | 0 .. 1 | `/p/parte2/fx/slices/amount` | `/pn/parte2/fx/slices/amount` |  |
| `parte2.fx.slices.hold` | Franjas cuantizadas · sostén (s) | float | 0 .. 2 | `/p/parte2/fx/slices/hold` | `/pn/parte2/fx/slices/hold` |  |
| `parte2.fx.slices.release` | Franjas cuantizadas · caída (s) | float | 0 .. 2 | `/p/parte2/fx/slices/release` | `/pn/parte2/fx/slices/release` |  |
| `parte2.fx.thirds.enabled` | Tercios · activo | bool | false \| true | `/p/parte2/fx/thirds/enabled` | `/pn/parte2/fx/thirds/enabled` |  |
| `parte2.fx.thirds.amount` | Tercios · cantidad | float | 0 .. 1 | `/p/parte2/fx/thirds/amount` | `/pn/parte2/fx/thirds/amount` |  |
| `parte2.fx.thirds.hold` | Tercios · sostén (s) | float | 0 .. 2 | `/p/parte2/fx/thirds/hold` | `/pn/parte2/fx/thirds/hold` |  |
| `parte2.fx.thirds.release` | Tercios · caída (s) | float | 0 .. 2 | `/p/parte2/fx/thirds/release` | `/pn/parte2/fx/thirds/release` |  |
| `parte2.fx.threshold.enabled` | Umbral 1 bit · activo | bool | false \| true | `/p/parte2/fx/threshold/enabled` | `/pn/parte2/fx/threshold/enabled` |  |
| `parte2.fx.threshold.amount` | Umbral 1 bit · cantidad | float | 0 .. 1 | `/p/parte2/fx/threshold/amount` | `/pn/parte2/fx/threshold/amount` |  |
| `parte2.fx.threshold.hold` | Umbral 1 bit · sostén (s) | float | 0 .. 2 | `/p/parte2/fx/threshold/hold` | `/pn/parte2/fx/threshold/hold` |  |
| `parte2.fx.threshold.release` | Umbral 1 bit · caída (s) | float | 0 .. 2 | `/p/parte2/fx/threshold/release` | `/pn/parte2/fx/threshold/release` |  |
| `parte2.fx.mosaic.enabled` | Mosaico · activo | bool | false \| true | `/p/parte2/fx/mosaic/enabled` | `/pn/parte2/fx/mosaic/enabled` |  |
| `parte2.fx.mosaic.amount` | Mosaico · cantidad | float | 0 .. 1 | `/p/parte2/fx/mosaic/amount` | `/pn/parte2/fx/mosaic/amount` |  |
| `parte2.fx.mosaic.hold` | Mosaico · sostén (s) | float | 0 .. 2 | `/p/parte2/fx/mosaic/hold` | `/pn/parte2/fx/mosaic/hold` |  |
| `parte2.fx.mosaic.release` | Mosaico · caída (s) | float | 0 .. 2 | `/p/parte2/fx/mosaic/release` | `/pn/parte2/fx/mosaic/release` |  |
| `parte2.fx.mute.enabled` | Bloque en negro · activo | bool | false \| true | `/p/parte2/fx/mute/enabled` | `/pn/parte2/fx/mute/enabled` |  |
| `parte2.fx.mute.amount` | Bloque en negro · cantidad | float | 0 .. 1 | `/p/parte2/fx/mute/amount` | `/pn/parte2/fx/mute/amount` |  |
| `parte2.fx.mute.hold` | Bloque en negro · sostén (s) | float | 0 .. 2 | `/p/parte2/fx/mute/hold` | `/pn/parte2/fx/mute/hold` |  |
| `parte2.fx.mute.release` | Bloque en negro · caída (s) | float | 0 .. 2 | `/p/parte2/fx/mute/release` | `/pn/parte2/fx/mute/release` |  |
| `parte2.fx.neg.enabled` | Negativo de bloque · activo | bool | false \| true | `/p/parte2/fx/neg/enabled` | `/pn/parte2/fx/neg/enabled` |  |
| `parte2.fx.neg.amount` | Negativo de bloque · cantidad | float | 0 .. 1 | `/p/parte2/fx/neg/amount` | `/pn/parte2/fx/neg/amount` |  |
| `parte2.fx.neg.hold` | Negativo de bloque · sostén (s) | float | 0 .. 2 | `/p/parte2/fx/neg/hold` | `/pn/parte2/fx/neg/hold` |  |
| `parte2.fx.neg.release` | Negativo de bloque · caída (s) | float | 0 .. 2 | `/p/parte2/fx/neg/release` | `/pn/parte2/fx/neg/release` |  |
| `parte2.fx.freeze.enabled` | Congelar cuadro · activo | bool | false \| true | `/p/parte2/fx/freeze/enabled` | `/pn/parte2/fx/freeze/enabled` |  |
| `parte2.fx.freeze.amount` | Congelar cuadro · cantidad | float | 0 .. 1 | `/p/parte2/fx/freeze/amount` | `/pn/parte2/fx/freeze/amount` |  |
| `parte2.fx.freeze.hold` | Congelar cuadro · sostén (s) | float | 0 .. 2 | `/p/parte2/fx/freeze/hold` | `/pn/parte2/fx/freeze/hold` |  |
| `parte2.fx.freeze.release` | Congelar cuadro · caída (s) | float | 0 .. 2 | `/p/parte2/fx/freeze/release` | `/pn/parte2/fx/freeze/release` |  |
| `parte2.fx.barcode.enabled` | Código de barras · activo | bool | false \| true | `/p/parte2/fx/barcode/enabled` | `/pn/parte2/fx/barcode/enabled` |  |
| `parte2.fx.barcode.amount` | Código de barras · cantidad | float | 0 .. 1 | `/p/parte2/fx/barcode/amount` | `/pn/parte2/fx/barcode/amount` |  |
| `parte2.fx.barcode.hold` | Código de barras · sostén (s) | float | 0 .. 2 | `/p/parte2/fx/barcode/hold` | `/pn/parte2/fx/barcode/hold` |  |
| `parte2.fx.barcode.release` | Código de barras · caída (s) | float | 0 .. 2 | `/p/parte2/fx/barcode/release` | `/pn/parte2/fx/barcode/release` |  |
| `parte2.fx.noise.enabled` | Ruido binario · activo | bool | false \| true | `/p/parte2/fx/noise/enabled` | `/pn/parte2/fx/noise/enabled` |  |
| `parte2.fx.noise.amount` | Ruido binario · cantidad | float | 0 .. 1 | `/p/parte2/fx/noise/amount` | `/pn/parte2/fx/noise/amount` |  |
| `parte2.fx.noise.hold` | Ruido binario · sostén (s) | float | 0 .. 2 | `/p/parte2/fx/noise/hold` | `/pn/parte2/fx/noise/hold` |  |
| `parte2.fx.noise.release` | Ruido binario · caída (s) | float | 0 .. 2 | `/p/parte2/fx/noise/release` | `/pn/parte2/fx/noise/release` |  |
| `parte2.fx.tear.enabled` | Desgarro · activo | bool | false \| true | `/p/parte2/fx/tear/enabled` | `/pn/parte2/fx/tear/enabled` |  |
| `parte2.fx.tear.amount` | Desgarro · cantidad | float | 0 .. 1 | `/p/parte2/fx/tear/amount` | `/pn/parte2/fx/tear/amount` |  |
| `parte2.fx.tear.hold` | Desgarro · sostén (s) | float | 0 .. 2 | `/p/parte2/fx/tear/hold` | `/pn/parte2/fx/tear/hold` |  |
| `parte2.fx.tear.release` | Desgarro · caída (s) | float | 0 .. 2 | `/p/parte2/fx/tear/release` | `/pn/parte2/fx/tear/release` |  |
| `parte2.fx.permute.enabled` | Permutación de bloques · activo | bool | false \| true | `/p/parte2/fx/permute/enabled` | `/pn/parte2/fx/permute/enabled` |  |
| `parte2.fx.permute.amount` | Permutación de bloques · cantidad | float | 0 .. 1 | `/p/parte2/fx/permute/amount` | `/pn/parte2/fx/permute/amount` |  |
| `parte2.fx.permute.hold` | Permutación de bloques · sostén (s) | float | 0 .. 2 | `/p/parte2/fx/permute/hold` | `/pn/parte2/fx/permute/hold` |  |
| `parte2.fx.permute.release` | Permutación de bloques · caída (s) | float | 0 .. 2 | `/p/parte2/fx/permute/release` | `/pn/parte2/fx/permute/release` |  |

### Parte 2 / Deformación Milky

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.fx.warp.enabled` | Deformación por kick · activa | bool | false \| true | `/p/parte2/fx/warp/enabled` | `/pn/parte2/fx/warp/enabled` |  |
| `parte2.fx.warp.amount` | Deformación por kick · cantidad | float | 0 .. 1 | `/p/parte2/fx/warp/amount` | `/pn/parte2/fx/warp/amount` |  |
| `parte2.fx.warp.hold` | Deformación por kick · sostén (s) | float | 0 .. 2 | `/p/parte2/fx/warp/hold` | `/pn/parte2/fx/warp/hold` |  |
| `parte2.fx.warp.release` | Deformación por kick · caída (s) | float | 0 .. 2 | `/p/parte2/fx/warp/release` | `/pn/parte2/fx/warp/release` |  |
| `parte2.fx.warp.technique` | Deformación por kick · técnica | enum | original \| uv \| bandas \| binario | `/p/parte2/fx/warp/technique` | `/pn/parte2/fx/warp/technique` |  |
| `parte2.warp.technique` | Técnica de deformación | enum | original \| uv \| bandas \| binario | `/p/parte2/warp/technique` | `/pn/parte2/warp/technique` |  |
| `parte2.warp.bands` | Bandas (técnica bandas) | int | 2 .. 252 | `/p/parte2/warp/bands` | `/pn/parte2/warp/bands` |  |
| `parte2.warp.control` | Mapa de control | enum | fullMilky \| bloques \| video | `/p/parte2/warp/control` | `/pn/parte2/warp/control` |  |

### Parte 2 / Milky · bancos

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.milky.bank` | Banco Milky de los bloques | enum | original \| ikeda | `/p/parte2/milky/bank` | `/pn/parte2/milky/bank` |  |
| `parte2.milky.fullBank` | Banco Milky completo | enum | original \| ikeda | `/p/parte2/milky/fullBank` | `/pn/parte2/milky/fullBank` |  |
| `parte2.milky.warm` | Precalentar los presets del banco | bool | false \| true | `/p/parte2/milky/warm` | `/pn/parte2/milky/warm` |  |
| `parte2.milky.bankRotate` | Alternar banco | enum | off \| cue | `/p/parte2/milky/bankRotate` | `/pn/parte2/milky/bankRotate` |  |

### Parte 2 / Video completo

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.composition.fullVideo.enabled` | Activo | bool | false \| true | `/p/parte2/composition/fullVideo/enabled` | `/pn/parte2/composition/fullVideo/enabled` |  |
| `parte2.composition.fullVideo.brightness` | Brillo | float | 0 .. 2 | `/p/parte2/composition/fullVideo/brightness` | `/pn/parte2/composition/fullVideo/brightness` |  |
| `parte2.composition.fullVideo.x` | Posición X | float | -2 .. 2 | `/p/parte2/composition/fullVideo/x` | `/pn/parte2/composition/fullVideo/x` |  |
| `parte2.composition.fullVideo.y` | Posición Y | float | -2 .. 2 | `/p/parte2/composition/fullVideo/y` | `/pn/parte2/composition/fullVideo/y` |  |
| `parte2.composition.fullVideo.width` | Ancho | float | 0.01 .. 4 | `/p/parte2/composition/fullVideo/width` | `/pn/parte2/composition/fullVideo/width` |  |
| `parte2.composition.fullVideo.height` | Alto | float | 0.01 .. 4 | `/p/parte2/composition/fullVideo/height` | `/pn/parte2/composition/fullVideo/height` |  |
| `parte2.composition.fullVideo.rotation` | Rotación | float | -0.5 .. 0.5 | `/p/parte2/composition/fullVideo/rotation` | `/pn/parte2/composition/fullVideo/rotation` |  |
| `parte2.composition.fullVideo.uvScaleX` | Escala de textura X | float | -3 .. 3 | `/p/parte2/composition/fullVideo/uvScaleX` | `/pn/parte2/composition/fullVideo/uvScaleX` |  |
| `parte2.composition.fullVideo.uvScaleY` | Escala de textura Y | float | -3 .. 3 | `/p/parte2/composition/fullVideo/uvScaleY` | `/pn/parte2/composition/fullVideo/uvScaleY` |  |
| `parte2.composition.fullVideo.uvX` | Recorte de textura X | float | -1 .. 1 | `/p/parte2/composition/fullVideo/uvX` | `/pn/parte2/composition/fullVideo/uvX` |  |
| `parte2.composition.fullVideo.uvY` | Recorte de textura Y | float | -1 .. 1 | `/p/parte2/composition/fullVideo/uvY` | `/pn/parte2/composition/fullVideo/uvY` |  |
| `parte2.composition.fullVideo.uvRotation` | Rotación de textura | float | -0.5 .. 0.5 | `/p/parte2/composition/fullVideo/uvRotation` | `/pn/parte2/composition/fullVideo/uvRotation` |  |
| `parte2.composition.fullVideo.blend` | Mezcla | enum | normal \| add \| multiply \| screen | `/p/parte2/composition/fullVideo/blend` | `/pn/parte2/composition/fullVideo/blend` |  |
| `parte2.composition.fullVideo.wrap` | Repetir textura | bool | false \| true | `/p/parte2/composition/fullVideo/wrap` | `/pn/parte2/composition/fullVideo/wrap` |  |

### Parte 2 / Milky completo

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.composition.fullMilky.enabled` | Activo | bool | false \| true | `/p/parte2/composition/fullMilky/enabled` | `/pn/parte2/composition/fullMilky/enabled` |  |
| `parte2.composition.fullMilky.brightness` | Brillo | float | 0 .. 2 | `/p/parte2/composition/fullMilky/brightness` | `/pn/parte2/composition/fullMilky/brightness` |  |
| `parte2.composition.fullMilky.x` | Posición X | float | -2 .. 2 | `/p/parte2/composition/fullMilky/x` | `/pn/parte2/composition/fullMilky/x` |  |
| `parte2.composition.fullMilky.y` | Posición Y | float | -2 .. 2 | `/p/parte2/composition/fullMilky/y` | `/pn/parte2/composition/fullMilky/y` |  |
| `parte2.composition.fullMilky.width` | Ancho | float | 0.01 .. 4 | `/p/parte2/composition/fullMilky/width` | `/pn/parte2/composition/fullMilky/width` |  |
| `parte2.composition.fullMilky.height` | Alto | float | 0.01 .. 4 | `/p/parte2/composition/fullMilky/height` | `/pn/parte2/composition/fullMilky/height` |  |
| `parte2.composition.fullMilky.rotation` | Rotación | float | -0.5 .. 0.5 | `/p/parte2/composition/fullMilky/rotation` | `/pn/parte2/composition/fullMilky/rotation` |  |
| `parte2.composition.fullMilky.uvScaleX` | Escala de textura X | float | -3 .. 3 | `/p/parte2/composition/fullMilky/uvScaleX` | `/pn/parte2/composition/fullMilky/uvScaleX` |  |
| `parte2.composition.fullMilky.uvScaleY` | Escala de textura Y | float | -3 .. 3 | `/p/parte2/composition/fullMilky/uvScaleY` | `/pn/parte2/composition/fullMilky/uvScaleY` |  |
| `parte2.composition.fullMilky.uvX` | Recorte de textura X | float | -1 .. 1 | `/p/parte2/composition/fullMilky/uvX` | `/pn/parte2/composition/fullMilky/uvX` |  |
| `parte2.composition.fullMilky.uvY` | Recorte de textura Y | float | -1 .. 1 | `/p/parte2/composition/fullMilky/uvY` | `/pn/parte2/composition/fullMilky/uvY` |  |
| `parte2.composition.fullMilky.uvRotation` | Rotación de textura | float | -0.5 .. 0.5 | `/p/parte2/composition/fullMilky/uvRotation` | `/pn/parte2/composition/fullMilky/uvRotation` |  |
| `parte2.composition.fullMilky.blend` | Mezcla | enum | normal \| add \| multiply \| screen | `/p/parte2/composition/fullMilky/blend` | `/pn/parte2/composition/fullMilky/blend` |  |
| `parte2.composition.fullMilky.wrap` | Repetir textura | bool | false \| true | `/p/parte2/composition/fullMilky/wrap` | `/pn/parte2/composition/fullMilky/wrap` |  |

### Parte 2 / Seis franjas

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.composition.stripes.enabled` | Franjas activas | bool | false \| true | `/p/parte2/composition/stripes/enabled` | `/pn/parte2/composition/stripes/enabled` |  |
| `parte2.composition.stripes.x` | Posición X | float | -2 .. 2 | `/p/parte2/composition/stripes/x` | `/pn/parte2/composition/stripes/x` |  |
| `parte2.composition.stripes.y` | Posición Y | float | -2 .. 2 | `/p/parte2/composition/stripes/y` | `/pn/parte2/composition/stripes/y` |  |
| `parte2.composition.stripes.width` | Distribución horizontal | float | 0.01 .. 4 | `/p/parte2/composition/stripes/width` | `/pn/parte2/composition/stripes/width` |  |
| `parte2.composition.stripes.stripWidth` | Ancho por franja | float | 0.01 .. 1 | `/p/parte2/composition/stripes/stripWidth` | `/pn/parte2/composition/stripes/stripWidth` |  |
| `parte2.composition.stripes.height` | Alto de las franjas | float | 0.01 .. 3 | `/p/parte2/composition/stripes/height` | `/pn/parte2/composition/stripes/height` |  |
| `parte2.composition.stripes.rotation` | Rotación de las franjas | float | -0.5 .. 0.5 | `/p/parte2/composition/stripes/rotation` | `/pn/parte2/composition/stripes/rotation` |  |
| `parte2.composition.stripes.videoBrightness` | Brillo de videos | float | 0 .. 2 | `/p/parte2/composition/stripes/videoBrightness` | `/pn/parte2/composition/stripes/videoBrightness` |  |
| `parte2.composition.stripes.milkyBrightness` | Brillo de Milky | float | 0 .. 2 | `/p/parte2/composition/stripes/milkyBrightness` | `/pn/parte2/composition/stripes/milkyBrightness` |  |
| `parte2.composition.stripes.blend` | Mezcla | enum | normal \| add \| multiply \| screen | `/p/parte2/composition/stripes/blend` | `/pn/parte2/composition/stripes/blend` |  |
| `parte2.composition.stripes.uvScaleX` | Escala de textura X | float | -3 .. 3 | `/p/parte2/composition/stripes/uvScaleX` | `/pn/parte2/composition/stripes/uvScaleX` |  |
| `parte2.composition.stripes.uvScaleY` | Escala de textura Y | float | -3 .. 3 | `/p/parte2/composition/stripes/uvScaleY` | `/pn/parte2/composition/stripes/uvScaleY` |  |
| `parte2.composition.stripes.uvX` | Recorte X | float | -1 .. 1 | `/p/parte2/composition/stripes/uvX` | `/pn/parte2/composition/stripes/uvX` |  |
| `parte2.composition.stripes.uvY` | Recorte Y | float | -1 .. 1 | `/p/parte2/composition/stripes/uvY` | `/pn/parte2/composition/stripes/uvY` |  |
| `parte2.composition.stripes.uvRotation` | Rotación de videos | float | -0.5 .. 0.5 | `/p/parte2/composition/stripes/uvRotation` | `/pn/parte2/composition/stripes/uvRotation` |  |
| `parte2.composition.stripes.rotations.0` | Rotación Milky 1 | float | -0.5 .. 0.5 | `/p/parte2/composition/stripes/rotations/0` | `/pn/parte2/composition/stripes/rotations/0` |  |
| `parte2.composition.stripes.flips.0` | Espejo Milky 1 | float | -1 .. 1 | `/p/parte2/composition/stripes/flips/0` | `/pn/parte2/composition/stripes/flips/0` |  |
| `parte2.composition.stripes.rotations.1` | Rotación Milky 2 | float | -0.5 .. 0.5 | `/p/parte2/composition/stripes/rotations/1` | `/pn/parte2/composition/stripes/rotations/1` |  |
| `parte2.composition.stripes.flips.1` | Espejo Milky 2 | float | -1 .. 1 | `/p/parte2/composition/stripes/flips/1` | `/pn/parte2/composition/stripes/flips/1` |  |
| `parte2.composition.stripes.rotations.2` | Rotación Milky 3 | float | -0.5 .. 0.5 | `/p/parte2/composition/stripes/rotations/2` | `/pn/parte2/composition/stripes/rotations/2` |  |
| `parte2.composition.stripes.flips.2` | Espejo Milky 3 | float | -1 .. 1 | `/p/parte2/composition/stripes/flips/2` | `/pn/parte2/composition/stripes/flips/2` |  |
| `parte2.composition.stripes.rotations.3` | Rotación Milky 4 | float | -0.5 .. 0.5 | `/p/parte2/composition/stripes/rotations/3` | `/pn/parte2/composition/stripes/rotations/3` |  |
| `parte2.composition.stripes.flips.3` | Espejo Milky 4 | float | -1 .. 1 | `/p/parte2/composition/stripes/flips/3` | `/pn/parte2/composition/stripes/flips/3` |  |
| `parte2.composition.stripes.rotations.4` | Rotación Milky 5 | float | -0.5 .. 0.5 | `/p/parte2/composition/stripes/rotations/4` | `/pn/parte2/composition/stripes/rotations/4` |  |
| `parte2.composition.stripes.flips.4` | Espejo Milky 5 | float | -1 .. 1 | `/p/parte2/composition/stripes/flips/4` | `/pn/parte2/composition/stripes/flips/4` |  |
| `parte2.composition.stripes.rotations.5` | Rotación Milky 6 | float | -0.5 .. 0.5 | `/p/parte2/composition/stripes/rotations/5` | `/pn/parte2/composition/stripes/rotations/5` |  |
| `parte2.composition.stripes.flips.5` | Espejo Milky 6 | float | -1 .. 1 | `/p/parte2/composition/stripes/flips/5` | `/pn/parte2/composition/stripes/flips/5` |  |

### Parte 2 / Deformación global

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.composition.warp.mask.0` | Máscara 1 | float | 0 .. 1 | `/p/parte2/composition/warp/mask/0` | `/pn/parte2/composition/warp/mask/0` |  |
| `parte2.composition.warp.mask.1` | Máscara 2 | float | 0 .. 1 | `/p/parte2/composition/warp/mask/1` | `/pn/parte2/composition/warp/mask/1` |  |
| `parte2.composition.warp.mask.2` | Máscara 3 | float | 0 .. 1 | `/p/parte2/composition/warp/mask/2` | `/pn/parte2/composition/warp/mask/2` |  |
| `parte2.composition.warp.mask.3` | Máscara 4 | float | 0 .. 1 | `/p/parte2/composition/warp/mask/3` | `/pn/parte2/composition/warp/mask/3` |  |
| `parte2.composition.warp.mask.4` | Máscara 5 | float | 0 .. 1 | `/p/parte2/composition/warp/mask/4` | `/pn/parte2/composition/warp/mask/4` |  |
| `parte2.composition.warp.mask.5` | Máscara 6 | float | 0 .. 1 | `/p/parte2/composition/warp/mask/5` | `/pn/parte2/composition/warp/mask/5` |  |
| `parte2.composition.warp.enabled` | Agua · control manual activo | bool | false \| true | `/p/parte2/composition/warp/enabled` | `/pn/parte2/composition/warp/enabled` |  |
| `parte2.composition.warp.amount` | Agua / expansión · intensidad | float | -1 .. 1 | `/p/parte2/composition/warp/amount` | `/pn/parte2/composition/warp/amount` |  |
| `parte2.composition.warp.directionX` | Dirección X | float | -2 .. 2 | `/p/parte2/composition/warp/directionX` | `/pn/parte2/composition/warp/directionX` |  |
| `parte2.composition.warp.directionY` | Dirección Y | float | -2 .. 2 | `/p/parte2/composition/warp/directionY` | `/pn/parte2/composition/warp/directionY` |  |
| `parte2.composition.warp.depth` | Profundidad | float | 0 .. 4 | `/p/parte2/composition/warp/depth` | `/pn/parte2/composition/warp/depth` |  |
| `parte2.composition.warp.shape` | Forma | float | -2 .. 2 | `/p/parte2/composition/warp/shape` | `/pn/parte2/composition/warp/shape` |  |
| `parte2.composition.warp.radius` | Radio | float | 0 .. 1 | `/p/parte2/composition/warp/radius` | `/pn/parte2/composition/warp/radius` |  |
| `parte2.composition.warp.full` | Control sobre toda la imagen | bool | false \| true | `/p/parte2/composition/warp/full` | `/pn/parte2/composition/warp/full` |  |
| `parte2.composition.warp.maskMode` | Distribución de máscara | enum | legacy-overlap \| stripes | `/p/parte2/composition/warp/maskMode` | `/pn/parte2/composition/warp/maskMode` |  |

### Parte 2 / Tinta adicional

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.composition.ink.brightness` | Brillo | float | 0 .. 2 | `/p/parte2/composition/ink/brightness` | `/pn/parte2/composition/ink/brightness` |  |
| `parte2.composition.ink.x` | Posición X | float | -2 .. 2 | `/p/parte2/composition/ink/x` | `/pn/parte2/composition/ink/x` |  |
| `parte2.composition.ink.y` | Posición Y | float | -2 .. 2 | `/p/parte2/composition/ink/y` | `/pn/parte2/composition/ink/y` |  |
| `parte2.composition.ink.width` | Ancho | float | 0.01 .. 4 | `/p/parte2/composition/ink/width` | `/pn/parte2/composition/ink/width` |  |
| `parte2.composition.ink.height` | Alto | float | 0.01 .. 4 | `/p/parte2/composition/ink/height` | `/pn/parte2/composition/ink/height` |  |
| `parte2.composition.ink.rotation` | Rotación | float | -0.5 .. 0.5 | `/p/parte2/composition/ink/rotation` | `/pn/parte2/composition/ink/rotation` |  |
| `parte2.composition.ink.uvScaleX` | Escala de textura X | float | -3 .. 3 | `/p/parte2/composition/ink/uvScaleX` | `/pn/parte2/composition/ink/uvScaleX` |  |
| `parte2.composition.ink.uvScaleY` | Escala de textura Y | float | -3 .. 3 | `/p/parte2/composition/ink/uvScaleY` | `/pn/parte2/composition/ink/uvScaleY` |  |
| `parte2.composition.ink.uvX` | Recorte de textura X | float | -1 .. 1 | `/p/parte2/composition/ink/uvX` | `/pn/parte2/composition/ink/uvX` |  |
| `parte2.composition.ink.uvY` | Recorte de textura Y | float | -1 .. 1 | `/p/parte2/composition/ink/uvY` | `/pn/parte2/composition/ink/uvY` |  |
| `parte2.composition.ink.uvRotation` | Rotación de textura | float | -0.5 .. 0.5 | `/p/parte2/composition/ink/uvRotation` | `/pn/parte2/composition/ink/uvRotation` |  |
| `parte2.composition.ink.blend` | Mezcla | enum | normal \| add \| multiply \| screen | `/p/parte2/composition/ink/blend` | `/pn/parte2/composition/ink/blend` |  |
| `parte2.composition.ink.wrap` | Repetir textura | bool | false \| true | `/p/parte2/composition/ink/wrap` | `/pn/parte2/composition/ink/wrap` |  |

### Parte 2 / Guía original

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.composition.overlay.enabled` | Activo | bool | false \| true | `/p/parte2/composition/overlay/enabled` | `/pn/parte2/composition/overlay/enabled` |  |
| `parte2.composition.overlay.opacity` | Opacidad | float | 0 .. 1 | `/p/parte2/composition/overlay/opacity` | `/pn/parte2/composition/overlay/opacity` |  |
| `parte2.composition.overlay.brightness` | Brillo | float | 0 .. 2 | `/p/parte2/composition/overlay/brightness` | `/pn/parte2/composition/overlay/brightness` |  |
| `parte2.composition.overlay.x` | Posición X | float | -2 .. 2 | `/p/parte2/composition/overlay/x` | `/pn/parte2/composition/overlay/x` |  |
| `parte2.composition.overlay.y` | Posición Y | float | -2 .. 2 | `/p/parte2/composition/overlay/y` | `/pn/parte2/composition/overlay/y` |  |
| `parte2.composition.overlay.width` | Ancho | float | 0.01 .. 4 | `/p/parte2/composition/overlay/width` | `/pn/parte2/composition/overlay/width` |  |
| `parte2.composition.overlay.height` | Alto | float | 0.01 .. 4 | `/p/parte2/composition/overlay/height` | `/pn/parte2/composition/overlay/height` |  |
| `parte2.composition.overlay.rotation` | Rotación | float | -0.5 .. 0.5 | `/p/parte2/composition/overlay/rotation` | `/pn/parte2/composition/overlay/rotation` |  |
| `parte2.composition.overlay.uvScaleX` | Escala de textura X | float | -3 .. 3 | `/p/parte2/composition/overlay/uvScaleX` | `/pn/parte2/composition/overlay/uvScaleX` |  |
| `parte2.composition.overlay.uvScaleY` | Escala de textura Y | float | -3 .. 3 | `/p/parte2/composition/overlay/uvScaleY` | `/pn/parte2/composition/overlay/uvScaleY` |  |
| `parte2.composition.overlay.uvX` | Recorte de textura X | float | -1 .. 1 | `/p/parte2/composition/overlay/uvX` | `/pn/parte2/composition/overlay/uvX` |  |
| `parte2.composition.overlay.uvY` | Recorte de textura Y | float | -1 .. 1 | `/p/parte2/composition/overlay/uvY` | `/pn/parte2/composition/overlay/uvY` |  |
| `parte2.composition.overlay.uvRotation` | Rotación de textura | float | -0.5 .. 0.5 | `/p/parte2/composition/overlay/uvRotation` | `/pn/parte2/composition/overlay/uvRotation` |  |
| `parte2.composition.overlay.blend` | Mezcla | enum | normal \| add \| multiply \| screen | `/p/parte2/composition/overlay/blend` | `/pn/parte2/composition/overlay/blend` |  |
| `parte2.composition.overlay.wrap` | Repetir textura | bool | false \| true | `/p/parte2/composition/overlay/wrap` | `/pn/parte2/composition/overlay/wrap` |  |

### Parte 2 / FULL · MILKY 1

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.milky.full1.opacity` | opacity | float | 0 .. 1 | `/p/parte2/milky/full1/opacity` | `/pn/parte2/milky/full1/opacity` |  |
| `parte2.milky.full1.normalRadius` | normalRadius | float | 0.1 .. 64 | `/p/parte2/milky/full1/normalRadius` | `/pn/parte2/milky/full1/normalRadius` |  |
| `parte2.milky.full1.normalDepth` | normalDepth | float | -4 .. 4 | `/p/parte2/milky/full1/normalDepth` | `/pn/parte2/milky/full1/normalDepth` |  |
| `parte2.milky.full1.displaceAmount` | displaceAmount | float | -2 .. 2 | `/p/parte2/milky/full1/displaceAmount` | `/pn/parte2/milky/full1/displaceAmount` |  |
| `parte2.milky.full1.unsharpAmount` | unsharpAmount | float | 0 .. 5 | `/p/parte2/milky/full1/unsharpAmount` | `/pn/parte2/milky/full1/unsharpAmount` |  |
| `parte2.milky.full1.unsharpShape` | unsharpShape | float | -3 .. 3 | `/p/parte2/milky/full1/unsharpShape` | `/pn/parte2/milky/full1/unsharpShape` |  |
| `parte2.milky.full1.saturation` | saturation | float | 0 .. 3 | `/p/parte2/milky/full1/saturation` | `/pn/parte2/milky/full1/saturation` |  |
| `parte2.milky.full1.ditherThreshold` | ditherThreshold | float | 0.1 .. 10 | `/p/parte2/milky/full1/ditherThreshold` | `/pn/parte2/milky/full1/ditherThreshold` |  |
| `parte2.milky.full1.secondaryAmount` | secondaryAmount | float | -2 .. 2 | `/p/parte2/milky/full1/secondaryAmount` | `/pn/parte2/milky/full1/secondaryAmount` |  |
| `parte2.milky.full1.postBlendOpacity` | postBlendOpacity | float | 0 .. 1 | `/p/parte2/milky/full1/postBlendOpacity` | `/pn/parte2/milky/full1/postBlendOpacity` |  |
| `parte2.milky.full1.flowBlur` | flowBlur | float | 0 .. 1 | `/p/parte2/milky/full1/flowBlur` | `/pn/parte2/milky/full1/flowBlur` |  |
| `parte2.milky.full1.flowIterations` | flowIterations | int | 0 .. 16 | `/p/parte2/milky/full1/flowIterations` | `/pn/parte2/milky/full1/flowIterations` |  |
| `parte2.milky.full1.seedScale` | seedScale | float | 0.01 .. 3 | `/p/parte2/milky/full1/seedScale` | `/pn/parte2/milky/full1/seedScale` |  |
| `parte2.milky.full1.seedRotation` | seedRotation | float | -0.5 .. 0.5 | `/p/parte2/milky/full1/seedRotation` | `/pn/parte2/milky/full1/seedRotation` |  |
| `parte2.milky.full1.seedPulsePeriod` | seedPulsePeriod | float | 0.02 .. 10 | `/p/parte2/milky/full1/seedPulsePeriod` | `/pn/parte2/milky/full1/seedPulsePeriod` |  |
| `parte2.milky.full1.directionX` | direction X | float | -2 .. 2 | `/p/parte2/milky/full1/directionX` | `/pn/parte2/milky/full1/directionX` |  |
| `parte2.milky.full1.directionY` | direction Y | float | -2 .. 2 | `/p/parte2/milky/full1/directionY` | `/pn/parte2/milky/full1/directionY` |  |
| `parte2.milky.full1.secondaryDirectionX` | secondaryDirection X | float | -2 .. 2 | `/p/parte2/milky/full1/secondaryDirectionX` | `/pn/parte2/milky/full1/secondaryDirectionX` |  |
| `parte2.milky.full1.secondaryDirectionY` | secondaryDirection Y | float | -2 .. 2 | `/p/parte2/milky/full1/secondaryDirectionY` | `/pn/parte2/milky/full1/secondaryDirectionY` |  |

### Parte 2 / FULL · MILKY 3

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.milky.full3.opacity` | opacity | float | 0 .. 1 | `/p/parte2/milky/full3/opacity` | `/pn/parte2/milky/full3/opacity` |  |
| `parte2.milky.full3.normalRadius` | normalRadius | float | 0.1 .. 64 | `/p/parte2/milky/full3/normalRadius` | `/pn/parte2/milky/full3/normalRadius` |  |
| `parte2.milky.full3.normalDepth` | normalDepth | float | -4 .. 4 | `/p/parte2/milky/full3/normalDepth` | `/pn/parte2/milky/full3/normalDepth` |  |
| `parte2.milky.full3.displaceAmount` | displaceAmount | float | -2 .. 2 | `/p/parte2/milky/full3/displaceAmount` | `/pn/parte2/milky/full3/displaceAmount` |  |
| `parte2.milky.full3.unsharpAmount` | unsharpAmount | float | 0 .. 5 | `/p/parte2/milky/full3/unsharpAmount` | `/pn/parte2/milky/full3/unsharpAmount` |  |
| `parte2.milky.full3.unsharpShape` | unsharpShape | float | -3 .. 3 | `/p/parte2/milky/full3/unsharpShape` | `/pn/parte2/milky/full3/unsharpShape` |  |
| `parte2.milky.full3.saturation` | saturation | float | 0 .. 3 | `/p/parte2/milky/full3/saturation` | `/pn/parte2/milky/full3/saturation` |  |
| `parte2.milky.full3.ditherThreshold` | ditherThreshold | float | 0.1 .. 10 | `/p/parte2/milky/full3/ditherThreshold` | `/pn/parte2/milky/full3/ditherThreshold` |  |
| `parte2.milky.full3.secondaryAmount` | secondaryAmount | float | -2 .. 2 | `/p/parte2/milky/full3/secondaryAmount` | `/pn/parte2/milky/full3/secondaryAmount` |  |
| `parte2.milky.full3.postBlendOpacity` | postBlendOpacity | float | 0 .. 1 | `/p/parte2/milky/full3/postBlendOpacity` | `/pn/parte2/milky/full3/postBlendOpacity` |  |
| `parte2.milky.full3.flowBlur` | flowBlur | float | 0 .. 1 | `/p/parte2/milky/full3/flowBlur` | `/pn/parte2/milky/full3/flowBlur` |  |
| `parte2.milky.full3.flowIterations` | flowIterations | int | 0 .. 16 | `/p/parte2/milky/full3/flowIterations` | `/pn/parte2/milky/full3/flowIterations` |  |
| `parte2.milky.full3.seedScale` | seedScale | float | 0.01 .. 3 | `/p/parte2/milky/full3/seedScale` | `/pn/parte2/milky/full3/seedScale` |  |
| `parte2.milky.full3.seedRotation` | seedRotation | float | -0.5 .. 0.5 | `/p/parte2/milky/full3/seedRotation` | `/pn/parte2/milky/full3/seedRotation` |  |
| `parte2.milky.full3.seedPulsePeriod` | seedPulsePeriod | float | 0.02 .. 10 | `/p/parte2/milky/full3/seedPulsePeriod` | `/pn/parte2/milky/full3/seedPulsePeriod` |  |
| `parte2.milky.full3.directionX` | direction X | float | -2 .. 2 | `/p/parte2/milky/full3/directionX` | `/pn/parte2/milky/full3/directionX` |  |
| `parte2.milky.full3.directionY` | direction Y | float | -2 .. 2 | `/p/parte2/milky/full3/directionY` | `/pn/parte2/milky/full3/directionY` |  |
| `parte2.milky.full3.secondaryDirectionX` | secondaryDirection X | float | -2 .. 2 | `/p/parte2/milky/full3/secondaryDirectionX` | `/pn/parte2/milky/full3/secondaryDirectionX` |  |
| `parte2.milky.full3.secondaryDirectionY` | secondaryDirection Y | float | -2 .. 2 | `/p/parte2/milky/full3/secondaryDirectionY` | `/pn/parte2/milky/full3/secondaryDirectionY` |  |

### Parte 2 / FULL · MILKY 2

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.milky.full2.opacity` | opacity | float | 0 .. 1 | `/p/parte2/milky/full2/opacity` | `/pn/parte2/milky/full2/opacity` |  |
| `parte2.milky.full2.normalRadius` | normalRadius | float | 0.1 .. 64 | `/p/parte2/milky/full2/normalRadius` | `/pn/parte2/milky/full2/normalRadius` |  |
| `parte2.milky.full2.normalDepth` | normalDepth | float | -4 .. 4 | `/p/parte2/milky/full2/normalDepth` | `/pn/parte2/milky/full2/normalDepth` |  |
| `parte2.milky.full2.displaceAmount` | displaceAmount | float | -2 .. 2 | `/p/parte2/milky/full2/displaceAmount` | `/pn/parte2/milky/full2/displaceAmount` |  |
| `parte2.milky.full2.unsharpAmount` | unsharpAmount | float | 0 .. 5 | `/p/parte2/milky/full2/unsharpAmount` | `/pn/parte2/milky/full2/unsharpAmount` |  |
| `parte2.milky.full2.unsharpShape` | unsharpShape | float | -3 .. 3 | `/p/parte2/milky/full2/unsharpShape` | `/pn/parte2/milky/full2/unsharpShape` |  |
| `parte2.milky.full2.saturation` | saturation | float | 0 .. 3 | `/p/parte2/milky/full2/saturation` | `/pn/parte2/milky/full2/saturation` |  |
| `parte2.milky.full2.ditherThreshold` | ditherThreshold | float | 0.1 .. 10 | `/p/parte2/milky/full2/ditherThreshold` | `/pn/parte2/milky/full2/ditherThreshold` |  |
| `parte2.milky.full2.secondaryAmount` | secondaryAmount | float | -2 .. 2 | `/p/parte2/milky/full2/secondaryAmount` | `/pn/parte2/milky/full2/secondaryAmount` |  |
| `parte2.milky.full2.postBlendOpacity` | postBlendOpacity | float | 0 .. 1 | `/p/parte2/milky/full2/postBlendOpacity` | `/pn/parte2/milky/full2/postBlendOpacity` |  |
| `parte2.milky.full2.flowBlur` | flowBlur | float | 0 .. 1 | `/p/parte2/milky/full2/flowBlur` | `/pn/parte2/milky/full2/flowBlur` |  |
| `parte2.milky.full2.flowIterations` | flowIterations | int | 0 .. 16 | `/p/parte2/milky/full2/flowIterations` | `/pn/parte2/milky/full2/flowIterations` |  |
| `parte2.milky.full2.seedScale` | seedScale | float | 0.01 .. 3 | `/p/parte2/milky/full2/seedScale` | `/pn/parte2/milky/full2/seedScale` |  |
| `parte2.milky.full2.seedRotation` | seedRotation | float | -0.5 .. 0.5 | `/p/parte2/milky/full2/seedRotation` | `/pn/parte2/milky/full2/seedRotation` |  |
| `parte2.milky.full2.seedPulsePeriod` | seedPulsePeriod | float | 0.02 .. 10 | `/p/parte2/milky/full2/seedPulsePeriod` | `/pn/parte2/milky/full2/seedPulsePeriod` |  |
| `parte2.milky.full2.directionX` | direction X | float | -2 .. 2 | `/p/parte2/milky/full2/directionX` | `/pn/parte2/milky/full2/directionX` |  |
| `parte2.milky.full2.directionY` | direction Y | float | -2 .. 2 | `/p/parte2/milky/full2/directionY` | `/pn/parte2/milky/full2/directionY` |  |
| `parte2.milky.full2.secondaryDirectionX` | secondaryDirection X | float | -2 .. 2 | `/p/parte2/milky/full2/secondaryDirectionX` | `/pn/parte2/milky/full2/secondaryDirectionX` |  |
| `parte2.milky.full2.secondaryDirectionY` | secondaryDirection Y | float | -2 .. 2 | `/p/parte2/milky/full2/secondaryDirectionY` | `/pn/parte2/milky/full2/secondaryDirectionY` |  |

### Parte 2 / FULL · MILKY SPLASH

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.milky.fullsplash.opacity` | opacity | float | 0 .. 1 | `/p/parte2/milky/fullsplash/opacity` | `/pn/parte2/milky/fullsplash/opacity` |  |
| `parte2.milky.fullsplash.normalRadius` | normalRadius | float | 0.1 .. 64 | `/p/parte2/milky/fullsplash/normalRadius` | `/pn/parte2/milky/fullsplash/normalRadius` |  |
| `parte2.milky.fullsplash.normalDepth` | normalDepth | float | -4 .. 4 | `/p/parte2/milky/fullsplash/normalDepth` | `/pn/parte2/milky/fullsplash/normalDepth` |  |
| `parte2.milky.fullsplash.displaceAmount` | displaceAmount | float | -2 .. 2 | `/p/parte2/milky/fullsplash/displaceAmount` | `/pn/parte2/milky/fullsplash/displaceAmount` |  |
| `parte2.milky.fullsplash.unsharpAmount` | unsharpAmount | float | 0 .. 5 | `/p/parte2/milky/fullsplash/unsharpAmount` | `/pn/parte2/milky/fullsplash/unsharpAmount` |  |
| `parte2.milky.fullsplash.unsharpShape` | unsharpShape | float | -3 .. 3 | `/p/parte2/milky/fullsplash/unsharpShape` | `/pn/parte2/milky/fullsplash/unsharpShape` |  |
| `parte2.milky.fullsplash.saturation` | saturation | float | 0 .. 3 | `/p/parte2/milky/fullsplash/saturation` | `/pn/parte2/milky/fullsplash/saturation` |  |
| `parte2.milky.fullsplash.ditherThreshold` | ditherThreshold | float | 0.1 .. 10 | `/p/parte2/milky/fullsplash/ditherThreshold` | `/pn/parte2/milky/fullsplash/ditherThreshold` |  |
| `parte2.milky.fullsplash.secondaryAmount` | secondaryAmount | float | -2 .. 2 | `/p/parte2/milky/fullsplash/secondaryAmount` | `/pn/parte2/milky/fullsplash/secondaryAmount` |  |
| `parte2.milky.fullsplash.postBlendOpacity` | postBlendOpacity | float | 0 .. 1 | `/p/parte2/milky/fullsplash/postBlendOpacity` | `/pn/parte2/milky/fullsplash/postBlendOpacity` |  |
| `parte2.milky.fullsplash.flowBlur` | flowBlur | float | 0 .. 1 | `/p/parte2/milky/fullsplash/flowBlur` | `/pn/parte2/milky/fullsplash/flowBlur` |  |
| `parte2.milky.fullsplash.flowIterations` | flowIterations | int | 0 .. 16 | `/p/parte2/milky/fullsplash/flowIterations` | `/pn/parte2/milky/fullsplash/flowIterations` |  |
| `parte2.milky.fullsplash.seedScale` | seedScale | float | 0.01 .. 3 | `/p/parte2/milky/fullsplash/seedScale` | `/pn/parte2/milky/fullsplash/seedScale` |  |
| `parte2.milky.fullsplash.seedRotation` | seedRotation | float | -0.5 .. 0.5 | `/p/parte2/milky/fullsplash/seedRotation` | `/pn/parte2/milky/fullsplash/seedRotation` |  |
| `parte2.milky.fullsplash.seedPulsePeriod` | seedPulsePeriod | float | 0.02 .. 10 | `/p/parte2/milky/fullsplash/seedPulsePeriod` | `/pn/parte2/milky/fullsplash/seedPulsePeriod` |  |
| `parte2.milky.fullsplash.directionX` | direction X | float | -2 .. 2 | `/p/parte2/milky/fullsplash/directionX` | `/pn/parte2/milky/fullsplash/directionX` |  |
| `parte2.milky.fullsplash.directionY` | direction Y | float | -2 .. 2 | `/p/parte2/milky/fullsplash/directionY` | `/pn/parte2/milky/fullsplash/directionY` |  |
| `parte2.milky.fullsplash.secondaryDirectionX` | secondaryDirection X | float | -2 .. 2 | `/p/parte2/milky/fullsplash/secondaryDirectionX` | `/pn/parte2/milky/fullsplash/secondaryDirectionX` |  |
| `parte2.milky.fullsplash.secondaryDirectionY` | secondaryDirection Y | float | -2 .. 2 | `/p/parte2/milky/fullsplash/secondaryDirectionY` | `/pn/parte2/milky/fullsplash/secondaryDirectionY` |  |

### Parte 2 / IKEDA · TRAMA

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.milky.trama.opacity` | opacity | float | 0 .. 1 | `/p/parte2/milky/trama/opacity` | `/pn/parte2/milky/trama/opacity` |  |
| `parte2.milky.trama.normalRadius` | normalRadius | float | 0.1 .. 64 | `/p/parte2/milky/trama/normalRadius` | `/pn/parte2/milky/trama/normalRadius` |  |
| `parte2.milky.trama.normalDepth` | normalDepth | float | -4 .. 4 | `/p/parte2/milky/trama/normalDepth` | `/pn/parte2/milky/trama/normalDepth` |  |
| `parte2.milky.trama.displaceAmount` | displaceAmount | float | -2 .. 2 | `/p/parte2/milky/trama/displaceAmount` | `/pn/parte2/milky/trama/displaceAmount` |  |
| `parte2.milky.trama.unsharpAmount` | unsharpAmount | float | 0 .. 5 | `/p/parte2/milky/trama/unsharpAmount` | `/pn/parte2/milky/trama/unsharpAmount` |  |
| `parte2.milky.trama.unsharpShape` | unsharpShape | float | -3 .. 3 | `/p/parte2/milky/trama/unsharpShape` | `/pn/parte2/milky/trama/unsharpShape` |  |
| `parte2.milky.trama.ditherThreshold` | ditherThreshold | float | 0.1 .. 10 | `/p/parte2/milky/trama/ditherThreshold` | `/pn/parte2/milky/trama/ditherThreshold` |  |
| `parte2.milky.trama.secondaryAmount` | secondaryAmount | float | -2 .. 2 | `/p/parte2/milky/trama/secondaryAmount` | `/pn/parte2/milky/trama/secondaryAmount` |  |
| `parte2.milky.trama.seedScale` | seedScale | float | 0.01 .. 3 | `/p/parte2/milky/trama/seedScale` | `/pn/parte2/milky/trama/seedScale` |  |
| `parte2.milky.trama.directionX` | direction X | float | -2 .. 2 | `/p/parte2/milky/trama/directionX` | `/pn/parte2/milky/trama/directionX` |  |
| `parte2.milky.trama.directionY` | direction Y | float | -2 .. 2 | `/p/parte2/milky/trama/directionY` | `/pn/parte2/milky/trama/directionY` |  |
| `parte2.milky.trama.secondaryDirectionX` | secondaryDirection X | float | -2 .. 2 | `/p/parte2/milky/trama/secondaryDirectionX` | `/pn/parte2/milky/trama/secondaryDirectionX` |  |
| `parte2.milky.trama.secondaryDirectionY` | secondaryDirection Y | float | -2 .. 2 | `/p/parte2/milky/trama/secondaryDirectionY` | `/pn/parte2/milky/trama/secondaryDirectionY` |  |

### Parte 2 / IKEDA · BARRAS

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.milky.barras.opacity` | opacity | float | 0 .. 1 | `/p/parte2/milky/barras/opacity` | `/pn/parte2/milky/barras/opacity` |  |
| `parte2.milky.barras.normalRadius` | normalRadius | float | 0.1 .. 64 | `/p/parte2/milky/barras/normalRadius` | `/pn/parte2/milky/barras/normalRadius` |  |
| `parte2.milky.barras.normalDepth` | normalDepth | float | -4 .. 4 | `/p/parte2/milky/barras/normalDepth` | `/pn/parte2/milky/barras/normalDepth` |  |
| `parte2.milky.barras.displaceAmount` | displaceAmount | float | -2 .. 2 | `/p/parte2/milky/barras/displaceAmount` | `/pn/parte2/milky/barras/displaceAmount` |  |
| `parte2.milky.barras.unsharpAmount` | unsharpAmount | float | 0 .. 5 | `/p/parte2/milky/barras/unsharpAmount` | `/pn/parte2/milky/barras/unsharpAmount` |  |
| `parte2.milky.barras.unsharpShape` | unsharpShape | float | -3 .. 3 | `/p/parte2/milky/barras/unsharpShape` | `/pn/parte2/milky/barras/unsharpShape` |  |
| `parte2.milky.barras.ditherThreshold` | ditherThreshold | float | 0.1 .. 10 | `/p/parte2/milky/barras/ditherThreshold` | `/pn/parte2/milky/barras/ditherThreshold` |  |
| `parte2.milky.barras.secondaryAmount` | secondaryAmount | float | -2 .. 2 | `/p/parte2/milky/barras/secondaryAmount` | `/pn/parte2/milky/barras/secondaryAmount` |  |
| `parte2.milky.barras.seedScale` | seedScale | float | 0.01 .. 3 | `/p/parte2/milky/barras/seedScale` | `/pn/parte2/milky/barras/seedScale` |  |
| `parte2.milky.barras.directionX` | direction X | float | -2 .. 2 | `/p/parte2/milky/barras/directionX` | `/pn/parte2/milky/barras/directionX` |  |
| `parte2.milky.barras.directionY` | direction Y | float | -2 .. 2 | `/p/parte2/milky/barras/directionY` | `/pn/parte2/milky/barras/directionY` |  |
| `parte2.milky.barras.secondaryDirectionX` | secondaryDirection X | float | -2 .. 2 | `/p/parte2/milky/barras/secondaryDirectionX` | `/pn/parte2/milky/barras/secondaryDirectionX` |  |
| `parte2.milky.barras.secondaryDirectionY` | secondaryDirection Y | float | -2 .. 2 | `/p/parte2/milky/barras/secondaryDirectionY` | `/pn/parte2/milky/barras/secondaryDirectionY` |  |

### Parte 2 / IKEDA · RETÍCULA

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.milky.reticula.opacity` | opacity | float | 0 .. 1 | `/p/parte2/milky/reticula/opacity` | `/pn/parte2/milky/reticula/opacity` |  |
| `parte2.milky.reticula.normalRadius` | normalRadius | float | 0.1 .. 64 | `/p/parte2/milky/reticula/normalRadius` | `/pn/parte2/milky/reticula/normalRadius` |  |
| `parte2.milky.reticula.normalDepth` | normalDepth | float | -4 .. 4 | `/p/parte2/milky/reticula/normalDepth` | `/pn/parte2/milky/reticula/normalDepth` |  |
| `parte2.milky.reticula.displaceAmount` | displaceAmount | float | -2 .. 2 | `/p/parte2/milky/reticula/displaceAmount` | `/pn/parte2/milky/reticula/displaceAmount` |  |
| `parte2.milky.reticula.unsharpAmount` | unsharpAmount | float | 0 .. 5 | `/p/parte2/milky/reticula/unsharpAmount` | `/pn/parte2/milky/reticula/unsharpAmount` |  |
| `parte2.milky.reticula.unsharpShape` | unsharpShape | float | -3 .. 3 | `/p/parte2/milky/reticula/unsharpShape` | `/pn/parte2/milky/reticula/unsharpShape` |  |
| `parte2.milky.reticula.ditherThreshold` | ditherThreshold | float | 0.1 .. 10 | `/p/parte2/milky/reticula/ditherThreshold` | `/pn/parte2/milky/reticula/ditherThreshold` |  |
| `parte2.milky.reticula.secondaryAmount` | secondaryAmount | float | -2 .. 2 | `/p/parte2/milky/reticula/secondaryAmount` | `/pn/parte2/milky/reticula/secondaryAmount` |  |
| `parte2.milky.reticula.seedScale` | seedScale | float | 0.01 .. 3 | `/p/parte2/milky/reticula/seedScale` | `/pn/parte2/milky/reticula/seedScale` |  |
| `parte2.milky.reticula.directionX` | direction X | float | -2 .. 2 | `/p/parte2/milky/reticula/directionX` | `/pn/parte2/milky/reticula/directionX` |  |
| `parte2.milky.reticula.directionY` | direction Y | float | -2 .. 2 | `/p/parte2/milky/reticula/directionY` | `/pn/parte2/milky/reticula/directionY` |  |
| `parte2.milky.reticula.secondaryDirectionX` | secondaryDirection X | float | -2 .. 2 | `/p/parte2/milky/reticula/secondaryDirectionX` | `/pn/parte2/milky/reticula/secondaryDirectionX` |  |
| `parte2.milky.reticula.secondaryDirectionY` | secondaryDirection Y | float | -2 .. 2 | `/p/parte2/milky/reticula/secondaryDirectionY` | `/pn/parte2/milky/reticula/secondaryDirectionY` |  |

### Parte 2 / Acciones

| id | etiqueta | tipo | rango | OSC | OSC 0..1 | fuente MIDI/OSC |
|---|---|---|---|---|---|---|
| `parte2.scene.goto` | Ir a escena | acción |  | `/a/parte2/scene/goto` |  |  |
| `parte2.kick` | Kick | acción |  | `/a/parte2/kick` |  |  |
| `parte2.kick1` | Kick 1 · señal publicada | acción |  | `/a/parte2/kick1` |  |  |
| `parte2.snare` | Snare | acción |  | `/a/parte2/snare` |  |  |
| `parte2.percussion` | Percusión · señal publicada | acción |  | `/a/parte2/percussion` |  |  |
| `parte2.ink.trigger` | Disparar INK | acción |  | `/a/parte2/ink/trigger` |  |  |
| `parte2.final.explode` | Disparar explosión | acción |  | `/a/parte2/final/explode` |  |  |
| `parte2.milky.seed` | Inyectar semilla | acción |  | `/a/parte2/milky/seed` |  |  |
| `parte2.transport.start` | Start | acción |  | `/a/parte2/transport/start` |  |  |
| `parte2.transport.continue` | Continue | acción |  | `/a/parte2/transport/continue` |  |  |
| `parte2.transport.stop` | Stop | acción |  | `/a/parte2/transport/stop` |  |  |
| `parte2.transport.reset` | Reiniciar todo | acción |  | `/a/parte2/transport/reset` |  |  |
| `parte2.transport.position` | Posición MIDI (pulsos) | acción |  | `/a/parte2/transport/position` |  |  |
| `parte2.output.blackoutToggle` | Alternar blackout | acción |  | `/a/parte2/output/blackoutToggle` |  |  |
| `parte2.quilombo.note` | QUILOMBO · nota de imagen y efecto | acción |  | `/a/parte2/quilombo/note` |  |  |
| `parte2.fx.pulse` | Impulso · pulso de kick | acción |  | `/a/parte2/fx/pulse` |  |  |
| `parte2.fx.perc` | Impulso · percusión (por nota) | acción |  | `/a/parte2/fx/perc` |  |  |
| `parte2.fx.release` | Impulso · soltar todo | acción |  | `/a/parte2/fx/release` |  |  |
| `parte2.fx.cut` | Impulso · Corte a la mitad | acción |  | `/a/parte2/fx/cut` |  |  |
| `parte2.fx.slices` | Impulso · Franjas cuantizadas | acción |  | `/a/parte2/fx/slices` |  |  |
| `parte2.fx.thirds` | Impulso · Tercios | acción |  | `/a/parte2/fx/thirds` |  |  |
| `parte2.fx.threshold` | Impulso · Umbral 1 bit | acción |  | `/a/parte2/fx/threshold` |  |  |
| `parte2.fx.mosaic` | Impulso · Mosaico | acción |  | `/a/parte2/fx/mosaic` |  |  |
| `parte2.fx.mute` | Impulso · Bloque en negro | acción |  | `/a/parte2/fx/mute` |  |  |
| `parte2.fx.neg` | Impulso · Negativo de bloque | acción |  | `/a/parte2/fx/neg` |  |  |
| `parte2.fx.freeze` | Impulso · Congelar cuadro | acción |  | `/a/parte2/fx/freeze` |  |  |
| `parte2.fx.barcode` | Impulso · Código de barras | acción |  | `/a/parte2/fx/barcode` |  |  |
| `parte2.fx.noise` | Impulso · Ruido binario | acción |  | `/a/parte2/fx/noise` |  |  |
| `parte2.fx.tear` | Impulso · Desgarro | acción |  | `/a/parte2/fx/tear` |  |  |
| `parte2.fx.permute` | Impulso · Permutación de bloques | acción |  | `/a/parte2/fx/permute` |  |  |

## Rutas OSC automáticas (sin mapear nada)

| Dirección | Efecto |
|---|---|
| `/p/<grupo>/<nombre>` f | valor en rango nativo |
| `/pn/<grupo>/<nombre>` f 0..1 | valor normalizado |
| `/a/<grupo>/<nombre>` [arg] | dispara la acción |
| `/scene` s\|i | cambia de escena |
