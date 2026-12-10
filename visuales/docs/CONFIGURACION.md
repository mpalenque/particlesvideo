# Configuración y datos persistidos

Contrato actual: **24 previa, 25 PLAY, 26 final reactivo de la 25 por MIDI, audio desde la página**. [Contexto](CONTEXTO-ACTUAL.md) · [Sistemas](ARQUITECTURA-Y-SISTEMAS.md) · [Operación Fluids](integracion-radiance/OPERACION.md).

## Arranque desde el proyecto activo

Directorio: `C:/Users/mpale/OneDrive/Desktop/PARTE 1/particlesvideo/visuales`.

```powershell
npm ci
npm start
```

`npm ci` instala Visuales y, mediante `postinstall`, `vendor/radiance` desde su lockfile. `npm start` levanta Vite y el bridge OSC/MIDI, y reintenta cada 2 s cualquier proceso que termine con error, sin apagar el otro. Vite exige el puerto 5173: no cambia silenciosamente la URL si está ocupado. Por separado, sin esa supervisión externa: `npm run dev` y `npm run osc`.

Para servir el build en el mismo puerto habitual:

```powershell
npm run build
npm run preview -- --port 5173
```

Si se usa OSC con preview, ejecutar también `npm run osc`. Mantener una sola instancia del servidor que corresponda en ese puerto.

| Ventana / conexión | Dirección |
|---|---|
| Salida | `http://localhost:5173/`, nombre `vis-salida` |
| Escenas, mapeos y Learn | `http://localhost:5173/editor.html` |
| Timeline Fluids | `http://localhost:5173/fluids.html` |
| Mezclador Parte 2 | Pestaña Parte 2 de `editor.html`, o `http://localhost:5173/parte2.html` |
| OSC principal editable | UDP 9000 por defecto |
| OSC histórico de Parte 2 | UDP 1002, en el mismo bridge |
| OSC de Ableton | UDP 2346, entrada adicional permanente del mismo bridge |
| Bridge al navegador | `ws://localhost:8081` por defecto |

El puerto UDP principal se puede cambiar desde el editor y se conserva en `vis.oscPort`. Ese cambio mantiene abiertas las entradas adicionales de Parte 2 y Ableton (1002 y 2346 por defecto). El proceso Node admite `OSC_PORT`, `PARTE2_OSC_PORT`, `ABLETON_OSC_PORT` y `WS_PORT`; `PARTE2_OSC_PORT=0` o `ABLETON_OSC_PORT=0` desactiva la entrada adicional correspondiente. Cambiar WebSocket requiere que `OscClient` apunte al mismo puerto. El bus entre las ventanas del mismo origen se llama `vis-bus`.

El estado OSC del editor principal y de Parte 2 enumera los **puertos realmente abiertos**. «Bridge conectado · sin puertos OSC confirmados» indica que el WebSocket está conectado pero todavía no hay un receptor UDP confirmado; la conexión por sí sola no demuestra recepción desde Ableton. Al desconectarse se borra la lista. Cambiar una variable de entorno requiere reiniciar el bridge.

## Arranque en macOS (MacBook Pro M4 Pro)

Escrito el 2026-12-09 **sin una Mac para probarlo**: el orden y las trampas están en [PLAN-MAC-M4PRO.md](../../../PLAN-MAC-M4PRO.md), sección «Primer arranque». Lo que sigue es el resumen operativo.

```bash
cd particlesvideo/visuales
npm ci                                   # nunca copiar node_modules desde Windows
cp config/parte2-media.mac.example.json config/parte2-media.local.json   # y ajustar las rutas
./tools/launch-show.command --preparar   # la primera vez: ventana común, para ver el permiso MIDI
./tools/launch-show.command              # después: salida en kiosk sobre el proyector + editor
```

`ABRIR VISUALES.command`, en la raíz de `PARTE 1`, es el doble clic equivalente al `.bat` de Windows. El lanzador levanta `caffeinate -dims npm start` si el servidor no está arriba, busca la segunda pantalla y abre la salida ahí en kiosk a 2688 × 1008; si no encuentra segunda pantalla abre una ventana común. Variables: `VIS_POS_X` / `VIS_POS_Y` (posición a mano si la detección falla), `VIS_KIOSK=0` (sin kiosk), `VIS_CHROME_PROFILE` (perfil de Chrome del show), `CHROME_PATH`.

Diferencias con Windows que cambian la operación:

- **MIDI:** no hay loopMIDI ni receptor nativo (`tools/windows-midi-bridge.py` es sólo de Windows y se desactiva solo). Ableton manda por el **IAC Driver** (Audio MIDI Setup → Estudio MIDI → IAC → «El dispositivo está activo») y la página lo recibe por Web MIDI. El permiso es por dirección **y por perfil de Chrome**: por eso el lanzador usa siempre el mismo perfil.
- **Medios de Parte 2:** en macOS `config/parte2-media.local.json` (o `PARTE2_DDS_ROOT` / `PARTE2_INK_ROOT`) es obligatorio; las rutas por defecto son las de `E:`.
- **Audio de Fluids:** lo reproduce la página, así que sale por la **salida por defecto de macOS**. Tiene que ser la misma interfaz que usa Ableton.
- **Pantalla:** la ventana de salida tiene que vivir en el proyector a **60 Hz**. En el panel ProMotion de la Mac el navegador corre a 120 y el show no está pensado para eso.

## Perfiles de máquina

`master.perfil` (editor → master → «Perfil de máquina») aplica de una vez un juego de ajustes de calidad: `completo` (la RTX 3090, no toca nada), `mac` y `macLiviano`. La tabla y sus reglas están en `src/config/perfiles.js`; cuánto devuelve cada palanca, en [perf/PALANCAS.md](perf/PALANCAS.md).

- Se aplica **sólo al cambiarlo**, nunca al arrancar. Lo que el perfil nuevo no lista vuelve al valor de fábrica.
- Queda guardado en `vis.settings` como cualquier ajuste del editor, y lo que se retoque a mano después también.
- Elegirlo **pisa** esos params aunque se hubieran tocado a mano antes.

Para medir una máquina: `node tools/bench-show.mjs --ventana --comparar docs/perf/base-rtx3090.json` (un solo Chrome a la vez, Ableton abierto si se quiere la cifra real del show). `--libre` saca el tope de 60 fps y sirve para **comparar palancas entre sí**, no para saber si el show llega a 60.

## Respaldo de los ajustes del navegador

Los mapeos, los ajustes del editor y la sesión de Parte 2 viven en el `localStorage` de Chrome, por perfil y por dirección. Para que viajen a otra computadora están **versionados en el repo**: `config/respaldo-show.json` (el del 2026-12-09 salió del perfil de Chrome «Manuel» de la PC, que es el que tiene el estado completo del show). El documento de Fluids no necesita respaldo aparte: si Chrome no tiene uno propio, se lee de `public/radiance/show/fluids.show.json`, que ya está en el repo.

**Carga automática.** El servidor del show (`npm start` / `npm run dev`, plugin `tools/respaldo-repo.mjs`) le agrega a cada página un chequeo que corre antes que el show. Un Chrome que no tiene **ninguna** clave `vis.*` ni `parte2.*` carga el respaldo del repo, sin las claves que dependen de la máquina, y lo avisa en la consola. Pasa una sola vez por perfil de Chrome: queda la marca `vis.respaldo.repo`. Un Chrome que ya tiene algo del show **no se pisa nunca solo**. Las herramientas headless de `tools/` y cualquier URL con `?sinrespaldo` no se cargan: prueban y miden el show de fábrica.

**A mano**, en `http://localhost:5173/respaldo.html`, abierta en el mismo Chrome donde corre el show:

- «Guardar en el repo» escribe `config/respaldo-show.json` con lo que tiene ese Chrome. Después hacen falta commit y push para que llegue a la otra máquina. El archivo va a un repo público: sólo entran claves `vis.*` y `parte2.*`.
- «Cargar el del repo» → «Restaurar lo marcado» trae el respaldo a un Chrome que ya tiene estado (después de un `git pull`, por ejemplo). Pisa lo marcado.
- «Descargar como archivo» y «Elegir archivo…» siguen estando para llevar un JSON a mano.

Al restaurar, las claves que dependen de la máquina (`vis.quality`, `vis.midiInputs`, `vis.midiInputs.all.v1`, `parte2.midiInputs`) vienen destildadas. El perfil de máquina viaja dentro de `vis.settings`: elegir el de la Mac **después** de restaurar. Guardar y cargar del repo sólo andan con el servidor de desarrollo, que es el que levantan los lanzadores; el build de producción no los lleva y la página lo avisa.

## Pantalla completa y conexión MIDI

En la **salida**, **F** entra en pantalla completa mostrando sólo el contenido de Parte 1, Fluids o Parte 2: se ocultan la botonera inferior, los FPS, el estado de Fluids y el cursor. **Escape** sale; F también permite salir. Al salir se recupera la visibilidad anterior de los controles. **I** muestra/oculta los FPS; S conserva su función de ocultar el menú. Los atajos no actúan mientras se escribe en un campo del editor.

MIDI se inicia automáticamente sin bloquear el render por un permiso pendiente. En Chrome hay que aceptar el permiso MIDI de `http://localhost:5173` si lo solicita. La salida distingue **MIDI abierto · sin mensajes** de **MIDI · N mensajes**; abrir el puerto no demuestra que estén llegando notas. El editor también muestra el contador real. **Reconectar MIDI**, en el editor o en el botón de la salida, cierra y vuelve a abrir las entradas seleccionadas incluso si el driver afirma que siguen abiertas. Espera el cierre antes de abrir y libera las notas sostenidas; conserva la selección y no duplica listeners.

En Windows, `npm start` arranca también `tools/windows-midi-bridge.py`: lee las entradas MIDI nativas y entrega mensajes ordenados por una tubería al proceso Node y de ahí por WebSocket al navegador. No usa UDP 1003 ni acepta inyección MIDI por ese puerto. `MIDI_BRIDGE_PORT` dejó de usarse; `MIDI_BRIDGE=0` permite desactivar el receptor nativo para diagnóstico y `PYTHON` permite indicar otro ejecutable Python.

El navegador prioriza la entrada nativa sólo para los puertos abiertos correctamente y habilitados por el usuario; los restantes siguen por Web MIDI. La selección manual se aplica a ambas vías. Cada mensaje aceptado se cuenta una sola vez. El relay publica su estado cada 1 s, sin depender de que suenen notas. Node invalida el estado inmediatamente al morir el proceso, o tras 5 s sin ese estado si queda bloqueado; después reintenta a los 2 s. El navegador supervisa además la conexión WebSocket con ping/pong y vuelve a conectarse. Al cambiar de proceso, desconectar o deshabilitar una entrada, se liberan sus notas sostenidas en ambos mappers.

**Reconectar MIDI** ahora pide además la reapertura del receptor nativo. No envía MIDI ni modifica Ableton. Estos mecanismos recuperan fallas detectables: no garantizan conservar notas emitidas durante una caída, ni detectar por sí solos un driver que sigue afirmando estar abierto pero deja de entregar mensajes. Una pausa musical no se considera una falla. [Auditoría y pruebas reproducibles del 9/9](AUDITORIA-MIDI-2026-09-09.md).

La salida selecciona y distribuye los mensajes a los tres motores; el editor no abre entradas. Web MIDI reintenta puertos fallidos/cerrados cada **3 s**, al recuperar el foco y ante avisos del sistema. El receptor Windows revisa sus entradas cada **1 s**, reintenta aperturas fallidas y conserva los handles sanos cuando aparecen o desaparecen otros puertos.

`vis.midiInputs` guarda ahora nombres además de IDs. Así una selección sobrevive si Windows cambia el ID al reconectar o reiniciar. La selección antigua de IDs se migra al encontrar sus puertos; si todos esos IDs vencieron, sólo se intenta recuperar el puerto conocido del show **RTX3090 (Port 2)** o **RTX3090**. En esta máquina Chrome publica la entrada como **RTX3090**, mientras la salida de Ableton se llama **RTX3090 (Port 2)**. Una selección manual vacía permanece desactivada; al no existir selección guardada, los puertos se habilitan automáticamente como antes. No se cambian las rutas MIDI del set de Ableton.

Verificación del 9/9: seis regresiones nuevas de MIDI y los 18 tests existentes de puertos/router aprobados; **13 comprobaciones Chrome en desarrollo y las mismas 13 en producción** de fullscreen, permisos, recuperación y editor, además de apertura real de **RTX3090** y **loopMIDI Port**, ambos con conexión abierta y escuchando. Build aprobado. Reportes locales en `performance-check/fullscreen-midi/`. Comandos: `npm.cmd run test:midi`, `node tools/check-fullscreen-midi.mjs`, `node tools/check-fullscreen-midi.mjs --production` y `node tools/check-fullscreen-midi.mjs --physical` (este último abre entradas MIDI reales, sin enviar mensajes).

Revisión posterior del 9/9 por falta de recepción durante el ensayo: el botón anterior sólo repetía `init()`, que dejaba intacto un puerto reportado como abierto. Se agregó la reapertura explícita y se publica el contador de mensajes con actualización limitada para el editor. Los 26 tests de MIDI aprueban, incluidos cierre asíncrono, selección preservada, ausencia de carreras con el supervisor y contador. La ruta completa relay local → WebSocket → escena 2 aprueba con `npm.cmd run check:native-midi`; el relay nativo observó las notas reales que llegan a `loopMIDI Port` durante el ensayo. No se cambiaron las rutas ni los clips del set.

## Parte 2 integrada y medios del disco rápido

**Milky FINAL:** en Parte 2 → Efectos → Milky FINAL están **Disparar explosión**, **FX1** (deriva X/anillo), **FX2** (deriva Y/profundidad), **FX4** (desplazamiento final), BOTON, ataque y feedback. `Restaurar encuadre completo` devuelve posición, tamaño y rotación de la capa FULL al encuadre LED. El estado muestra el preset real y el porcentaje de altura; debe ser 100 % para ocupar la pared. El shader y la rampa de tinta siguen siendo los del port original.

**Estado temporal pedido después por Manuel:** FINAL abierto al 100 %, BOTON/tinta automática/loop activos y las otras capas ocultas para verlo solo. Los gates originales `vvvv.button`, `vvvv.full.milky.gate` y el selector `vvvv.full.milky.preset` están deshabilitados intencionalmente hasta que Manuel decida mapearlos. No restaurarlos automáticamente.

**CC automáticos, corregido el 9/9:** las asignaciones de `parte2-public-v1` / «Ampliación web» quedan deshabilitadas hasta habilitar cada fila o usar **M / Learn**. Un CC del show había reducido la altura de FINAL a 14 px. Las filas aprendidas y las elecciones explícitas se conservan; notas/OSC de vvvv e impulsos musicales siguen habilitados. El CSV incluye la columna `habilitado`. [Diagnóstico y validación de FINAL](integracion-parte2/MILKY-FINAL-2026-09-09.md).

`npm start` sirve las tres partes del show. En `editor.html`, la pestaña **Parte 2** abre el mezclador completo: siete players DDS, Milky A/FULL, FINAL, INK, máscaras, warp, mapeos, Learn y sesiones. El botón de salida abre la misma ventana `vis-salida`. El panel remoto no genera otra imagen ni abre entradas MIDI.

Las secuencias reales se leen directamente de **`E:\PARTE2-MEDIA\dds`, `dds2`, `resize` e `ink`**. No copiarlas a `public`, `vendor` o `dist`. El overlay pequeño sí está incluido en `vendor/parte2`. Las raíces están en `config/parte2-media.example.json`; para otra máquina, copiar ese JSON como `config/parte2-media.local.json` y ajustar las rutas. Alternativamente usar `PARTE2_DDS_ROOT` (varias raíces separadas por `;`), `PARTE2_INK_ROOT` y `PARTE2_OVERLAY`. Son **50,19 GB en 48.104 archivos** y viven en un solo disco: el respaldo fuera de GitHub, con manifiesto de hashes, está en [RESPALDO-MEDIOS.md](integracion-parte2/RESPALDO-MEDIOS.md) (`tools/backup-parte2-media.mjs`).

El repositorio incluye `placeholder/parte2/`: un frame real de cada una de las 63 secuencias DDS disponibles al integrar y el primer frame DDS/JPG de INK. **Desde el 9/9 los placeholders están desactivados por defecto**, tanto para DDS como para FINAL/INK. Sólo para ensayar sin medios, iniciar con `PARTE2_PLACEHOLDERS=1` o `allowPlaceholders: true` en la configuración local. El panel los marca **Placeholder (1 frame)**; no equivalen a la reproducción ni al rendimiento del show. El 9/9 se incorporaron los MP4 nuevos de bosque e incendio como DDS completos, clips 64 y 63. Siguen faltando 65–67: LOMBRIZ0, capulloalien0 y mariposa.

Al entrar al show MIDI se activa `media.fallback`: si falta el clip solicitado por nota/velocity, o falla una lectura, se reproduce otra secuencia completa. El parámetro y la sesión conservan el clip pedido; el deck indica el sustituto. El último cuadro queda visible durante la carga. Un clip con error de lectura queda excluido del respaldo hasta volver a escanear el catálogo. **Después de agregar las secuencias faltantes a E:**, en Parte 2 → Medios elegir una raíz del show, dejar el selector de clip en catálogo completo y pulsar **Examinar y asignar carpeta**. Eso relee las raíces conocidas, limpia los fallos de lectura y vuelve a los clips originales recuperados.

El servicio `/parte2/api/catalog` informa los clips completos, faltantes y su carpeta de origen. Actualmente resuelve **65 de 68 clips**, con 42.978 frames disponibles; los tres faltantes conservan el sustituto señalado por el port. Remap permite seleccionar sólo raíces configuradas y sus descendientes, sin mover archivos. DDS e INK se sirven con `Cache-Control: no-store` y se solicitan sin caché de disco; la caché del reproductor sigue acotada en memoria/GPU.

**Bosque/incendio — corrección vigente del 9/9:** los clips de `scene` (pista 31) mantienen **BOSQUE → 81/ch10**, slot 62, e **incendio → 82/ch10**, slot 65 (filas 63 y 66 desde uno). **BOSQUE 81** abre el clip DDS 64 desde cero y lo mantiene fijo en loop; VIDS no lo selecciona ni lo apaga. **INCENDIO 82** sigue **VIDS ch13 nota 12**: Note On abre la capa de video completo y elige su secuencia por velocity; Note Off la cierra. Velocity **119 selecciona incendio**, **120/121 bosque** y las demás conservan `floor(velocity / 127 × 68) % 68`. La capa abierta tiene brillo 1; los videos son mudos y los efectos MIDI/OSC siguen activos. Los huecos de nota 12 apagan esa capa, sin imponer un apagón a las demás franjas o efectos. El loop existente de **VIDS, pista 30, slot 65**, tiene 16 beats y 89 notas; se conserva su alternancia, incluidas las pausas de nota 12 en beats 4–4,5, 5–6 y 13,5–14. La única nota 82 de `scene` selecciona el cue; el patrón de VIDS ya contiene la ejecución musical. **La regla anterior «81 y 82 ignoran VIDS» queda reemplazada: sólo se aplica a 81.** [Contrato vigente, medios e historial de pruebas](integracion-parte2/BOSQUE-INCENDIO-2026-09-09.md#corrección-vigente-incendio-82-sigue-las-notas-de-vids).

Los medios DDS 64/63 conservan sus ciclos de 12 s / 7,367 s. Los 583 DDS nuevos agregan 608.376.824 bytes al inventario anterior; las copias de respaldo previas no los incluyen. **Verificación vigente:** 102/102 tests de Parte 2, build y **30/30 comprobaciones Chrome/WebGPU en desarrollo y otras 30/30 en producción** con `node tools/check-parte2-named-videos.mjs` (añadir `--production` para producción). Se verificaron las selecciones por velocity, cierre con Note Off, huecos negros cuando no hay otras capas, franjas que llenan esos huecos, efectos, silencio y restauración de los controles al salir del cue. El lanzamiento real de `scene` y `VIDS` mediante Ableton MCP también confirmó alternancia y compuertas en la salida Manuel, sin cambiar notas. Los resultados anteriores de 16/16 son históricos. Evidencia vigente: `performance-check/parte2-bosque-incendio/rhythm.json`, `rhythm-production.json` y `live-rhythm-summary.json`.

**QUILOMBO:** fila visible 73 de Ableton, slot 72, con cue dedicado **83/ch10**. Usa las notas escritas de VIDS ch13/22 y BEAM ch11 para abrir imágenes, Milky y efectos sobre una base Milky visible. Los nuevos mapeos se limitan a QUILOMBO y sus ajustes se restauran al salir. [Contrato, notas y verificación](integracion-parte2/QUILOMBO-2026-09-09.md).

**Cues MIDI:** canal 10, notas **60–83**, incluidas 72, 81 BOSQUE, 82 INCENDIO y 83 QUILOMBO, seleccionan Parte 2; 1–29 regresan al principal. Se usan las entradas MIDI habilitadas en el editor principal; el set consultado usa RTX3090 (Port 2), ch10 para `scene` y ch13 para `VIDS`. No se impone un puerto loopMIDI. Los mapeos originales de Parte 2 mantienen sus fórmulas de velocidad, compuertas y colas, salvo el video completo fijo de BOSQUE 81; INCENDIO 82 recibe nuevamente las selecciones y compuertas de VIDS. Los mapeos pueden aprenderse desde su pestaña. Repetir un cue de Parte 2 mantiene el tiempo; reset es explícito. El cue 49 todavía no tiene contenido identificado.

El bridge recibe UDP1002 para los controles históricos `/fx1`, `/fx2` y `/fx4`, y **UDP2346 para los controles enviados por Ableton**, incluidos `/1` y `/3`, además del principal editable. Las direcciones OSC se conservan al pasar por cualquiera de las entradas; el router dirige los controles artísticos a la parte activa. Todos llegan por WebSocket8081. Si dos entradas coinciden en puerto se usa un solo socket y cada paquete se entrega una sola vez; convertir 1002 o 2346 en el principal, o cambiar luego a otro, conserva sus receptores adicionales.

Parte 2 guarda `parte2.session.v1` y `parte2.mappings` en el origen del principal. Sus ajustes no pisan `vis.settings`, `vis.mappings` ni el documento Fluids. Para traer una sesión editada en la web anterior, exportar allí e importar el JSON desde Parte 2: copiar el código no transporta el almacenamiento del navegador. El panel también ofrece snapshots y exportación de mapeos JSON/CSV.

Para producción: `npm run build` y `npm run preview` (más `npm run osc` si se usa OSC). El preview incluye el servicio de E:; publicar solamente `dist/` en un servidor estático no lo incluye. No ejecutar el servidor histórico de Parte 2 en el puerto 8787.

Pruebas: `npm run test:parte2`, `npm run check:parte2:osc` y `npm run check:parte2`. El ensayo sostenido es `node tools/check-parte2.mjs --resize --seconds=600`; ejecutar las pruebas GPU de a una. Usan MIDI simulado, un perfil temporal que se elimina al terminar y medios externos de sólo lectura. [Resultados y límites](integracion-parte2/VALIDACION.md).

## Impulsos y bancos Milky de Parte 2 (extensión web, 2026-09-09)

Grupos **Impulsos**, **Milky · bancos** y **Deformación Milky** de la pestaña Parte 2 (o `parte2.fx.*`, `parte2.milky.bank*`, `parte2.warp.*` desde el editor principal). Propuesta completa, tablas de notas y cómo probarlo: [PLAN-PARTE2-FX.md](../../../PLAN-PARTE2-FX.md).

| Control | Qué hace |
|---|---|
| `fx.enabled` | **Maestro.** En falso el render es el anterior a la extensión: sin pasadas nuevas, banco `original`, sin precalentado, warp como era. |
| `milky.bank` | **`original` por defecto**; en `ikeda` los bloques usan `trama`, `barras` y `reticula` (el índice 2 sigue siendo 2A). El índice que elige la velocity no cambia; cambia a qué preset apunta. |
| `milky.fullBank` | **`original` por defecto**, y el Milky completo **no tiene reemplazo en ningún índice**: los dos presets FULL nuevos se sacaron el 9/9 por quedar peores que los del patch en la pared (§ Plan 2.1.1). El selector queda para un FULL nuevo que gane la comparación. |
| `milky.warm` | Los presets del banco corren siempre en 60–80 para que al abrir el gate ya tengan textura. |
| `milky.bankRotate` | `cue` alterna original/ikeda con cada cue de escena. |
| `fx.bpm` | Tempo de referencia (180) para los pulsos y saltos "a la negra"; con `transport.sync = midi` manda el reloj MIDI. |
| `fx.<id>.enabled/amount/hold/release` | Un juego por impulso (`cut`, `slices`, `thirds`, `tear`, `threshold`, `mosaic`, `mute`, `neg`, `freeze`, `barcode`, `noise`, `permute`). `neg` y `permute` arrancan apagados. |
| `fx.pulse.*`, `fx.warp.*` | Qué hace el deep dark kick: envolvente de deformación (técnica propia, `bandas`) y, opcional, un bloque en negro cada N kicks. |
| `warp.technique`, `warp.bands`, `warp.control` | Técnica y mapa de control del warp del gate de 65–68 (`original` = como era). |

Notas por defecto: ch1 n0 → `fx.pulse`; ch1 n2 → `fx.tear`; ch1 n4 → `fx.mute`; ch2 36–53 → tabla `fx.perc`; ch7 1–6 → congelar el bloque mientras se sostiene. Las dos filas nuevas de ch1 (n2, n4) y las notas públicas del canal 16 para cada acción `fx.*` llegan a una tabla guardada por la migración **v4** de mapeos, sólo si la tabla conserva el perfil público; una tabla vaciada a mano se respeta. `/fx3` sigue sin consumidor: se aprende con Learn si se quiere.

Pruebas: `node --test vendor/parte2/system/*.test.mjs tools/parte2.test.mjs` (80, incluye `fx.test.mjs`) y `npm run check:parte2`. Capturas de verificación en `performance-check/parte2-fx/` (no versionadas).

Al tocar `stepFull`, `shaders.js` o `engine.trigger` conviene repetir el A/B a nivel píxel de los nueve presets del patch: por cada preset, `system.reset()` y `system.step(120)` con `fx.enabled` en falso y en verdadero, comparando el hash de `system.readback()`. El 9/9 los nueve dieron píxeles idénticos, FINAL incluido; ese es el control de que la extensión no altera el patch.

## Ableton y MIDI

1. En Ableton, habilitar **Track** para la salida MIDI que llega a Visuales. El set documentado usa **RTX3090 (Port 2), canal 10** para escenas; no renombrar ni reemplazar puertos existentes por una sugerencia genérica del README antiguo.
2. En `editor.html`, habilitar la entrada MIDI correspondiente y observar el monitor al disparar el clip.
3. Verificar **Note On, canal 10, número de nota 24** para previa y **número 25** para PLAY. El parser usa canales **1–16**, no 0–15.
4. El clip que inicia la música en Ableton debe enviar el cue 25 en el punto de arranque visual. La web no reproduce otra copia del track.

**Usar el número MIDI en el monitor como referencia.** El nombre de nota y de octava mostrado por Ableton, otros editores o plugins puede usar otra convención. No transformar «nota 24» en un nombre tipo C0/C1 por suposición, ni correrla una octava para que coincida con una etiqueta.

| Fuente | Destino | Argumento | Resultado |
|---|---|---|---|
| Note On ch10 nota24 | `scene.goto` | `24` | Previa negra/línea blanca, tiempo 0 detenido. |
| Note On ch10 nota25 | `scene.goto` | `25` | PLAY completo desde cero al entrar. |

Las filas `sc24` y `sc25` están en `public/mappings.default.json`. Mapper v11 puede añadirlas si faltan en una configuración anterior, conservando filas personalizadas existentes. Revisar cualquier mapeo aprendido que use esas notas con otro fin; el monitor muestra qué destinos disparó. No agregar un segundo `fluids.play` a la nota 25: seleccionar la escena ya inicia la secuencia.

Las notas repetidas de la escena activa no reinician. Para ensayo: `fluids.standby` selecciona 24; `fluids.play` selecciona 25 o continúa su pausa; `fluids.restart` reinicia explícitamente 25 desde 0. `fluids.pause` y `fluids.seek` operan sobre la secuencia de 25. `fluids.arm` sólo prepara recursos. El loop se reserva para ensayo visual: entrar en 24 o 25 lo desactiva, y nunca modifica el transporte de Ableton.

`fluids.audioMode` admite **`web`** (por defecto: el track sale de la salida) y **`external`** (Ableton). Un ajuste o mensaje antiguo `local` cae en el valor por defecto. `fluids.volume` gobierna el nivel del track; `fluids.gain` la luz de Fluids y `fluids.supersample` la escala del buffer de dibujo. Los tres son ajustes de máquina: no los resetea el cambio de escena y sobreviven la recarga.

Los controles de **la escena 26** son `fluids.seq.*` y **no** se resetean con la escena: al entrar toman el valor que las curvas del documento tienen en ese instante (`bodies` arranca en 0,15). Sus acciones vienen mapeadas en `mappings.default.json` v16 sólo para la 26: Ch1 n0 pulso (y paso de todas las losetas), n2 relámpago **y paso cruzado** (es el segundo kick del rack), n4 loseta; Ch2 n38 barrido + nuevo sorteo, n39/n49 fractura, n47 apagón, n45 stutter, n40 loseta de 1 m; **Ch11 cualquier nota → `fluids.seq.amb`** en modo gate (la pista AMB1 de Ableton reenvía las notas de amb 1); **Ch3 cualquier nota → `fluids.seq.attract`** en modo gate (la pista de envío atractor). El modo `gate` cuenta las notas sostenidas por fila: con una fuente "cualquier nota" soltar una del acorde no cierra la compuerta. `fluids.live.*` (motor libre) sigue registrado sin escena; `fluids.live.emission` va de 0 a 0,25 a propósito, para que el recorrido de un CC caiga entero dentro del tramo que se ve.

## OSC

| Mensaje | Uso |
|---|---|
| `/scene 24` | Seleccionar previa. |
| `/scene 25` | Seleccionar PLAY. |
| `/a/fluids/restart` | Reiniciar explícitamente el timeline. |
| `/a/fluids/pause` | Pausar el reloj visual en 25. |
| `/a/fluids/seek 30` | Buscar 30 s para ensayo, sin mover Ableton. |
| `/p/<grupo>/<nombre>` | Escribir un parámetro en su rango nativo. |
| `/pn/<grupo>/<nombre>` | Escribir un valor normalizado 0–1. |

Los IDs y rangos completos se generan desde el registro en [REFERENCIA-MIDI-OSC.md](../REFERENCIA-MIDI-OSC.md) y `.csv`, o desde el editor. El bridge sólo entrega los mensajes a Visuales; no sincroniza por sí mismo el transporte de Ableton.

## Show, assets y almacenamiento

| Dato | Archivo / clave | Quién lo usa |
|---|---|---|
| Documento incluido | `public/radiance/show/fluids.show.json` | Base de ShowSession si no existe un guardado integrado. |
| Documento editado y revisión | `localStorage['vis.radiance.show.v1']` | Output; prioridad sobre el JSON incluido. |
| Track del show | `public/radiance/audio/fluids.wav` | Lo reproduce la salida; de su buffer sale también la onda del editor. |
| Análisis de audio | `public/radiance/show/fluids.analysis.json` | Onsets y curvas de referencia del editor. |
| Worker/JS/WASM y avisos | `public/radiance/fluid/` | Motor Fluids. |
| Otros assets conservados | `public/radiance/blocks`, `depth`, `voronoi` | Contenidos futuros, sin escena nueva asignada. |
| Mapeos incluidos | `public/mappings.default.json` | Mapper y migración de filas. |
| Mapeos aprendidos | `localStorage['vis.mappings']` | Mapper; exportables en el editor. |
| Ajustes persistentes | `localStorage['vis.settings']` | Settings; no reemplazan los presets que pertenecen a una escena. |
| Entradas MIDI habilitadas | `localStorage['vis.midiInputs']` | MidiInput. |
| Puerto OSC | `localStorage['vis.oscPort']` | OscClient. |
| Calidad Parte 1 | `localStorage['vis.quality']` | Preset de calidad del equipo. |

`localhost`, `127.0.0.1` y puertos diferentes tienen almacenamientos distintos. Para transportar el show, **EXPORTAR JSON** desde el timeline; para los mapeos, exportar desde `editor.html`. No limpiar storage como primer paso de diagnóstico: puede contener ediciones más recientes que las incluidas en Git.

Las claves originales `radiance-fluids-show-doc-v1`, `radiance-tres-masas-page-v2` y `radiance-live-show-state-v2` pertenecen al proyecto original y no se usan como destino de guardado integrado. El export recuperado de Downloads no se ha cotejado con la última sesión original; un JSON posterior se puede importar explícitamente.

## Grillas finas y disparos del piso en escena 7

Las grillas finas de 4–8 entran completas y cambian sus bloques por corte: selección de escena, `grid.visibilityRandom`, `grid.toggleAll` y toggles individuales no interpolan su visibilidad. La nota **0/ch1** conserva el cambio aleatorio de bloques; Note Off no lo repite. `grid.fadeTime` regula sólo las grillas gruesas; los corrimientos disparados por `grid.nudge*` conservan su suavidad. La escena 6 ya no carga la grilla progresivamente de arriba abajo.

Cada **Note On 7/ch10** despliega el piso de la escena 7 **desde cero durante 16 s** hacia el punto de fuga. La acción bloquea un único frame de la malla anterior antes de empezar, de modo que la primera entrada tampoco puede aparecer completa. También funciona al repetir esa nota con la escena activa: reinicia sólo el alcance y scroll del piso, sin reponer el estado de las grillas ni ejecutar otra entrada de escena. Note Off no reinicia. **Espacio en 7**, el botón `floor.reveal` y OSC `/a/floor/reveal` hacen el mismo despliegue en perspectiva. Repetirlo durante la animación la vuelve a empezar; el alcance base final es 60 m.

Pruebas: `node --test tools/grid-switch.test.mjs tools/floor-retrigger.test.mjs` (11 tests) y `node tools/check-grid-floor.mjs` (Chrome/WebGPU con MIDI/OSC externo aislados). El navegador comprueba cortes desde el primer frame en 4–8, el recorrido completo y los redisparos de 7 mediante el parser MIDI real. Capturas y reporte local: `performance-check/grid-floor/`.

## Línea autónoma de la escena 2

La escena 2 muestra una línea blanca vertical de 3 px, completa, que comienza en el centro útil y se mueve continuamente a 70 px/s desde que entra. La nota MIDI **36, canal 2**, dispara `line.flip`: invierte su dirección sin cambiar la posición, reiniciarla ni crear otra línea. **Note Off** no vuelve a invertir. Espacio y L permiten ensayar la misma acción desde la salida.

Al alcanzar un borde, la línea continúa por el opuesto con el mismo sentido. `line.wrap` queda fijado en true por la escena para evitar rebotes autónomos. La nota 2/ch10 selecciona la escena; repetirla mientras está activa no reinicia la línea. El mapeo `full-line` (33/ch4) conserva truenos en 3–6/9 y deja de dispararlos en 2. Mapper v12 migra su alcance conservando fuentes aprendidas; el renderer también ignora `line.strike` en modo loop para soportar exports antiguos.

Verificación: `node --test tools/moving-line.test.mjs tools/moving-line-mapping.test.mjs` y `node tools/check-scene2.mjs`. La última usa Chrome/WebGPU aislado de MIDI/OSC externo y guarda captura/reporte en `performance-check/scene2/`.

## Rays y torbellino de Parte 1

En las escenas 16–23, `ray.spawn` conserva su disparo MIDI/OSC y la interacción física. El ancho base es **0,042 m** (3× el anterior). En el grupo `rays` del editor, `rays.lightIntensity` controla la luz (base 8, 0 la apaga) y `rays.lightRange` su alcance en metros (base 2,6). La luz sigue el centro del rayo y decae con la onda del impacto; color y opacidad afectan también la luz. Estos parámetros pertenecen al show y vuelven al valor base al cambiar de escena.

**21 — Torbellino** activa `particles.raysOnly`: emisión propia y bloom de los palitos en cero, sin luces de ambiente, principal, relleno ni orbe. Sin rays activos, los palitos quedan oscuros; el piso conserva sus trazos blancos. El contraste de AO recibe un factor 1,3 con las mismas muestras y resolución. Al salir se recuperan las luces ajustadas en el editor y el look de la escena siguiente. Las escenas 22/23 mantienen su emisión y titileo anteriores.

Las 32 luces reutilizan los slots de los rays; no generan shadow maps. La oclusión de contacto usa el GTAO existente, no sombras proyectadas por cada luz. El shader omite las luces apagadas y los fragmentos fuera de alcance; no se baja la cantidad de palitos para compensar el cambio.

## Verificación antes de dar por probado un cambio

```powershell
npm run check:radiance
npm run build
```

Los tests e informes deben indicar qué asignación de escenas se probó. [Validación de cues 24/25](integracion-radiance/VALIDACION-CUES-24-25.md) registra las pruebas nuevas y su variabilidad de rendimiento. [RENDIMIENTO.md](integracion-radiance/RENDIMIENTO.md) conserva mediciones de la asignación anterior. El hardware de referencia es i7-12700 + RTX 3090; no hay garantía de 50 FPS mínimos ni de 50 Hz de física continuos.
