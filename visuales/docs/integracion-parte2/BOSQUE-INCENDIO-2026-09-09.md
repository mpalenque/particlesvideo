# Bosque e incendio — incorporación del 9/9/2026

Pedido de Manuel: usar `BOSQUE.mp4` e `INCENDIO.mp4`, cargados en la raíz de `PARTE 1`, en los momentos que antes solicitaban las secuencias ausentes de bosque e incendio.

## Corrección vigente: INCENDIO 82 sigue las notas de VIDS

**Pedido más reciente de Manuel, 9/9:** INCENDIO debe seguir las notas, silencios y cambios de video escritos en VIDS. **Esta corrección reemplaza el comportamiento anterior de INCENDIO 82 como video fijo que ignoraba VIDS. Sólo BOSQUE 81 conserva ese comportamiento fijo.** Se mantienen los medios importados, el brillo completo cuando la capa está abierta, el silencio de los videos y los efectos MIDI/OSC.

| Cue en `scene`, canal 10 | Slot desde cero / fila visible | Comportamiento vigente |
|---|---|---|
| **81 · BOSQUE** | 62 / 63 | Abre el clip DDS 64 desde cero y lo mantiene en loop; las notas de VIDS no cambian ni cierran su video completo. |
| **82 · incendio** | 65 / 66 | Habilita el pasaje musical de VIDS. Canal 13, nota 12: Note On abre el video completo y selecciona el clip por velocity; Note Off cierra esa capa. Los silencios y las alternancias del patrón se respetan. |

En 82, **velocity 119 → `INCENDIO00`, clip 63; velocities 120/121 → `bosqu`, clip 64**. La fórmula original sigue activa para todas las velocities: `floor(velocity / 127 × 68) % 68` (118 también selecciona incendio y 127 vuelve al clip 0). El nivel de brillo permanece en **1**, sin la rampa de ataque de 60 s; la apertura/cierre de VIDS gobierna la visibilidad. La reproducción DDS continúa sin audio. Las notas 0–5 de VIDS conservan sus franjas, y los golpes, la deformación y los demás efectos siguen funcionando. Un hueco de nota 12 cierra el video completo; no ordena un apagón global de otras capas. El apagón general sigue teniendo prioridad.

**Lectura actual del set por Ableton MCP:** `VIDS` es la pista de índice **30** y su slot **65** contiene un loop de **16 beats, 89 notas**, con alternancias de nota 12 de 0,25 beats, otras notas de video 0–5 y huecos de nota 12 en **4–4,5**, **5–6** y **13,5–14 beats**. La pista `scene`, índice **31**, conserva en su slot 65 la única nota **82** que selecciona el cue. El patrón musical ya existe: esta corrección corresponde a la recepción del programa y **no requiere reprogramar las notas de Ableton**.

**Verificación vigente de esta corrección:** **102/102 tests unitarios de Parte 2, 30/30 comprobaciones Chrome/WebGPU en desarrollo, 30/30 en producción y build aprobados**. Comandos: `npm run test:parte2`, `node tools/check-parte2-named-videos.mjs`, `node tools/check-parte2-named-videos.mjs --production` y `npm run build`. Se inspeccionaron visualmente las capturas de incendio, bosque y bloque.

Las pruebas GPU comprueban que 82 espera la nota de VIDS; las velocities **119, 121 y 20** seleccionan fuego, bosque y otro video; cada Note Off cierra la capa y deja píxeles negros cuando no hay otras capas activas. Comprueban además que el **clip 57 en otra franja** puede verse en ese hueco, que siguen los efectos de kick y desgarro, que una nota sostenida permite completar el loop y que salir del cue restaura los controles previos. BOSQUE 81 conserva su video fijo. La instrumentación de audio/video registró **cero arranques** de `HTMLMediaElement.play` y `AudioBufferSourceNode.start`; no hubo errores del navegador ni de la GPU.

**Prueba real con Ableton y la salida Manuel:** se lanzaron mediante MCP los clips **`scene`, pista 31/slot 65**, y **`VIDS`, pista 30/slot 65**, sin cambiar sus notas. En **114 muestras durante 27,486 s** de la escena 82 se observaron los clips **63/64**, compuertas **0/1**, **15 muestras con el video completo cerrado** y **12 con otras franjas activas durante esos huecos**. El brillo de la capa y el master permanecieron en **1**, `fx.enabled` en **true**, hubo **cero fallas de medios** y se recibieron **2.325 mensajes MIDI** durante la observación. Es una observación breve del ensayo, no una garantía de rendimiento sostenido. Manuel seguía ensayando y el tempo ya había cambiado a 140 BPM durante la observación; se dejó continuar el ensayo, sin restaurar un estado anterior del transporte ni atribuir a esta prueba un guardado del set.

Evidencia vigente local en `performance-check/parte2-bosque-incendio/`: **`rhythm.json`**, **`rhythm-production.json`**, **`live-rhythm.json`**, **`live-rhythm-summary.json`**, **`ableton-before-rhythm.json`** y capturas **`incendio-rhythm-*.png`**. Las comprobaciones 16/16 y el lanzamiento real documentados en el historial de ambos videos fijos conservan su alcance anterior; los resultados de este apartado validan la corrección de 82.

## Asignación y medios

| Video fuente | Clip original | DDS en `E:/PARTE2-MEDIA/dds` | Frames / ciclo |
|---|---|---|---|
| `BOSQUE.mp4` | 64 · `bosqu` | `065 bosqu0000.dds`…`065 bosqu0360.dds` | 361 @30 fps / 12 s |
| `INCENDIO.mp4` | 63 · `INCENDIO00` | `064 INCENDIO000000.dds`…`064 INCENDIO000221.dds` | 222 @30 fps / 7,367 s |

Las fuentes son 2218×940 a 24 fps: bosque 626 frames (~26,08 s), incendio 241 (~10,04 s). Se importó **el segmento inicial con la cantidad original del catálogo**, manteniendo duración y fase del transporte existente. La imagen se ajustó sólo dos píxeles de ancho, a **2220×940**, para BC1/DXT1 con bloques de 4×4; se conserva el encuadre completo, sin recortar a 16:9. La conversión 24→30 fps repite algunos cuadros. El audio del MP4 de incendio no se incorpora al motor de imágenes del show. Los MP4 fuente quedan intactos.

El pasaje identificado en la documentación del set es **escena 68, slots 61/62/63 de VIDS**, nota 12 del canal 13 (video completo): bosque con velocities 120–121, incendio con 118–119. Son 30,5 beats, ~10,17 s a 180 BPM, con golpes breves de fuego entre tramos de bosque. Se conserva la programación existente, incluidas las otras apariciones de estos índices en franjas o video completo. La identificación de slots proviene de la lectura del set documentada el 7/9 en `vendor/parte2/ENTREGA_PARTE2_WEBGPU.md`; esta importación no editó Ableton.

El catálogo mantiene sus 68 entradas y 48.030 frames esperados. Ahora hay **65 clips completos / 42.978 frames disponibles**, sin parciales. Restan 5.052 frames de los clips 65–67 (LOMBRIZ0, capulloalien0 y mariposa). Los documentos anteriores con cinco clips faltantes conservan su alcance histórico.

## Importación reproducible

Desde `particlesvideo/visuales`, con ffmpeg disponible mediante PATH o `MILKY_FFMPEG`:

```powershell
node vendor/parte2/tools/import-sequence.mjs --clip 63 --input '../../INCENDIO.mp4' --size 2220x940 --fit stretch --out '../../media-imports/parte2-bosque-incendio/dds'
node vendor/parte2/tools/import-sequence.mjs --clip 64 --input '../../BOSQUE.mp4' --size 2220x940 --fit stretch --out '../../media-imports/parte2-bosque-incendio/dds'
```

Se comprobaron las cabeceras, dimensiones, formato y tamaño de **los 583 DDS** antes de copiarlos a E:. La copia comprobó SHA-256 archivo por archivo y no sobrescribió archivos previos. Total agregado: **608.376.824 bytes**. El importador reportó el cierre de la tubería ffmpeg al alcanzar el límite del catálogo; ambas secuencias quedaron completas y sus últimos cuadros se verificaron.

| Fuente | SHA-256 |
|---|---|
| `BOSQUE.mp4` | `84ccf597efd0e4be50d5a4d4d1e35ce85ecd4ae230ddde44f8367cd589ff09e0` |
| `INCENDIO.mp4` | `412e0fe82343fe6cafa3fd58c9ccf790cedbd4861e5922f7d463e8f6aba05a3f` |

Manifiesto local con los hashes DDS y copia de preparación: `PARTE 1/media-imports/parte2-bosque-incendio/manifest.json`. Los medios nuevos viven fuera de Git, en E:, igual que el resto del show. Los respaldos anteriores no los incluyen.

## Verificación histórica de la importación

El servicio activo `http://localhost:5173/parte2/api/catalog` reconoce ambos clips completos desde `show-1`, tras volver a escanear E:. **La salida abierta del perfil Manuel también quedó actualizada**, mediante el comando existente `remapMedia` del bus local. Se exportó su sesión antes y después: parámetros, mapeos y escenas idénticos. Evidencia local: `performance-check/parte2-bosque-incendio/activation.json`. Para futuras importaciones, usar Parte 2 → Medios → **Examinar y asignar carpeta** sobre `show-1` (catálogo completo).

**20/20 comprobaciones aprobadas** con `node tools/check-parte2-bosque-incendio.mjs`. Usa Chrome/WebGPU en un perfil aislado, sin MIDI ni OSC externo; comprueba los índices originales, los DDS iniciales/intermedios/finales, los disparos de escena 68/ch13 nota12, movimiento real, alternancia y el bloque de índice 4 (quinta franja, nota 4). Capturas e informe quedan en `performance-check/parte2-bosque-incendio/`. La prueba acorta sólo en su sesión aislada el ataque de brillo de video completo para obtener capturas legibles. Se inspeccionaron visualmente ambas capturas.

Los dos acentos de incendio de 62 y 42 ms llegaron a la textura `clip-63` durante la observación (65,3 y 43,8 ms transcurridos). Es una comprobación breve de selección y continuidad; no garantiza un plazo de carga exacto en todo el ensayo. La reproducción usa los cuadros reales, sin sustitutos ni placeholders.

La prueba de recuperación `node tools/check-parte2-recovery.mjs` también aprobó sus **17 comprobaciones** con el nuevo catálogo, incluidas las siete salidas, la vuelta del sustituto al clip recuperado y FINAL con INK. Se actualizó el inventario esperado de los scripts de comprobación y el cálculo del sustituto según los clips completos disponibles. No fue necesario cambiar el motor, el catálogo base ni los mapeos MIDI.

## Clips nombrados de Ableton — pedido posterior

**Alcance histórico: versión anterior a la corrección de INCENDIO 82.** Se conserva esta sección para documentar la programación de los cues 81/82 y sus pruebas originales. Las afirmaciones de que ambos videos son fijos o ignoran VIDS fueron reemplazadas por el contrato vigente al comienzo de este documento.

Manuel pidió después de la importación que los clips **BOSQUE** e **incendio** dispararan cada video por separado, en loop, sin sonido y con brillo completo, conservando los efectos. Esa versión reemplazó la alternancia anterior para esos dos clips específicos; la corrección más reciente la restituye en INCENDIO 82 según las notas de VIDS.

Se inspeccionó el set abierto **ciclo negro** mediante Ableton MCP. Ambos clips estaban en la pista `scene` (índice 31), mandando nota 68 por canal 10. Se revisaron las notas de sus **86 clips de escena**: 81 y 82 estaban libres.

| Clip en Ableton | Slot desde cero / fila visible | Nota nueva ch10 | Video |
|---|---|---|---|
| `BOSQUE` | 62 / 63 | **81** | clip DDS 64, bosque, loop de 12 s |
| `incendio` | 65 / 66 | **82** | clip DDS 63, incendio, loop de 7,367 s |

Sólo se cambió el pitch de la única nota de cada clip: inicio 0, duración 2,3658968635531137 beats, velocity 127. Se conservaron el nombre, la longitud de 4 beats y el lanzamiento sin loop del clip MIDI: **la nota inicia el video y el video continúa en loop**, sin necesitar una nota sostenida. Los clips de VIDS, la música y los mapeos de efectos de Ableton no se editaron. Ambos cambios se hicieron en un mismo paso de deshacer y se verificaron leyendo las notas nuevamente.

En esa versión el programa incorporó **81 BOSQUE y 82 INCENDIO** en la salida y el editor. Al entrar abría el video completo, desde cero, a velocidad normal y rango completo, con opacidad/brillo/master al 100 %, sin el ataque de brillo de 60 s. Restauraba el encuadre LED y retiraba el estado de prueba previo de FINAL. Los efectos MIDI/OSC, los golpes, la deformación Milky y la percusión seguían pasando por el compositor. Se ignoraban las notas originales de VIDS que seleccionaban o cerraban el video completo durante ambos cues; el resto de VIDS conservaba sus efectos. Se respetaba el apagón general. **La excepción de VIDS sólo sigue vigente para BOSQUE 81.**

Los ajustes temporales de video, mezcla, encuadre y salida se restauran al salir hacia otro cue, otra parte o un look manual. Repetir la nota no reinicia el video; pasar de bosque a incendio sí lo inicia desde cero. La sesión exportada/guardada conserva los ajustes anteriores al cue, para no convertir el estado temporal en un preset global.

**Los videos son mudos:** se reproducen DDS, no los MP4 ni su pista de audio. La prueba instrumentó `HTMLMediaElement.play` y `AudioBufferSourceNode.start`: **cero arranques de audio/video** al seleccionar y reproducir los dos cues. El audio musical del set se mantiene independiente.

**Verificación histórica de ambos videos fijos:** `tools/check-parte2-named-videos.mjs` aprobó **16/16 comprobaciones** en desarrollo y **16/16 en producción**: entrada desde FINAL con brillo bajo y video detenido/recortado, brillo inmediato, movimiento, Note Off, repetición sin reinicio, rechazo de selección VIDS vieja, vuelta del loop, efectos por kick y restauración al salir. Se inspeccionaron las capturas de video y efectos. El ajuste posterior de salida al elegir un look manual tiene una prueba unitaria adicional; **98/98 tests de Parte 2 y build final aprobados en esa versión**. Estos resultados no prueban la recepción de VIDS en INCENDIO 82, que se registra por separado.

En aquella prueba también se lanzaron los clips reales con Ableton MCP y se observó la salida del perfil Manuel: **BOSQUE → `parte2:81`, `clip-64`, brillo 1, loop activo; incendio → `parte2:82`, `clip-63`, brillo 1, loop y efectos activos**, con frames avanzando y sin sustitutos. El MIDI llegó por el relay nativo de `loopMIDI Port`. Después se detuvo Ableton y se devolvió su cursor al beat 80,96, como antes de la prueba. Es evidencia histórica de ambos videos fijos.

El set quedó guardado desde la ventana de Live con Ctrl+S y se verificó el título **`ciclo negro - Ableton Live 12 Suite` sin asterisco**. El guardado MCP devolvió que `song.save_project` no está disponible en Live 12.3.8, por eso se usó el guardado de la interfaz.

Evidencia local en `performance-check/parte2-bosque-incendio/`: `ableton-before-programming.json`, `ableton-after-programming.json`, `named.json`, `named-production.json`, `live-named.json`, `live-save.png` y las capturas `*-named*.png` / `*-effects*.png`. Implementación: `vendor/parte2/system/named-video-cues.js`; pruebas unitarias: `tools/parte2-named-videos.test.mjs`, incluidas en `npm run test:parte2`.
