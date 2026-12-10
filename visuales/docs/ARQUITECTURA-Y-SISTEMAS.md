# Arquitectura y entradas de los sistemas

La operación vigente está en [CONTEXTO-ACTUAL.md](CONTEXTO-ACTUAL.md): **24 previa, 25 PLAY, 26 final reactivo de la 25 por MIDI, audio desde la página**. Este mapa identifica dónde trabajar sin duplicar motores, relojes o almacenamiento.

## Una salida con tres motores visuales

```text
Ableton → driver Windows → windows-midi-bridge.py → pipe → osc-bridge.mjs → WebSocket → OscClient → MidiInput
Ableton → Web MIDI → MidiInput (respaldo por puerto)
MidiInput → ShowInputRouter → Mapper activo → Params / SceneManager
OSC UDP9000 + UDP1002 + Ableton UDP2346 → bridge Node → WebSocket8081 → OscClient ─┘
editor.html / fluids.html / parte2.html → BroadcastChannel vis-bus → Output

Output: Engine → Parte 1 (capas 2D/3D + MLS-MPM + compositor)
             ├→ RadianceController → FluidRuntime → Worker WASM + HRC
             │                    └→ ShowSession → documento + reloj visual
             └→ Parte2Controller → DDS + Milky A/FULL + FINAL + INK
```

`Engine` es el único bucle visual y renderiza sólo el motor activo. Cuando Fluids o Parte 2 posee el frame, las capas, MLS-MPM y compositor de Parte 1 no trabajan. Los otros motores conservan recursos preparados. Parte 2 no crea otro RAF ni otra entrada MIDI y limita sus envíos GPU pendientes a dos. El audio de Fluids corre en su propio reloj (`AudioContext`) y manda sobre el tiempo de su secuencia; se pausa al entrar en Parte 2.

La integración de Parte 2 está en `src/parte2/Parte2Controller.js` y `src/io/ShowInputRouter.js`; las identidades globales son `parte2:60`…`parte2:83` (**81 BOSQUE, 82 INCENDIO y 83 QUILOMBO**, agregadas el 9/9 para los pasajes de Ableton). `vendor/parte2/system/registry.js` define los controles/acciones antes de crear Settings o Bridge. Su adaptador sincroniza Params con el sistema original sin fusionar tablas MIDI ni sesiones. `src/parte2/editor.js` controla ese mismo sistema por mensajes `parte2:*` de `vis-bus`; el editor no instancia un motor visual. `tools/parte2-media-service.mjs` monta el servicio de medios externos en Vite dev/preview. [Contrato completo, archivos y procedencia](integracion-parte2/PLAN-INTEGRACION-PARTE2.md).

| Sistema | Entrada en el repo activo | Responsabilidad |
|---|---|---|
| Arranque | `src/main.js` | Crea y conecta registro, motores, coordinador, IO y editores. Identifica la salida como `vis-salida`. |
| Render/encuadre | `src/render/Renderer.js`, `src/config/stage.js` | Buffer 2688×1008, ajuste CSS/DPR y dimensiones físicas de Parte 1. |
| Registro | `src/core/Params.js` | Parámetros, acciones, tipos y rangos. Alimenta editor y referencia MIDI/OSC. |
| Escenas | `src/core/SceneManager.js`, `src/scenes/index.js`, `src/scenes/base.js` | Presets y acciones; protección frente a notas repetidas. Intercepta 24/25/26 mediante el coordinador. |
| Bucle | `src/core/Engine.js` | Orden de frame, exclusión de trabajo simultáneo y barrera `whenIdle()`. |
| Parte 1 | `src/layers2d`, `src/layers3d`, `src/layers3d/particles` | Elementos del show previo, fuerzas y simulación MLS-MPM. |
| Coordinación Fluids | `src/radiance/RadianceController.js` | Preparación, solicitudes cancelables, 24 previa, 25 timeline, 26 sequel (final reactivo), ganancia y supersampling, comandos y publicación de estado/documento. |
| Documento y tiempo | `src/radiance/ShowSession.js` | Valida y guarda ShowDoc, rechaza revisiones viejas, controla el reloj de la secuencia y la onda del editor. Cuando el track suena, el reloj se ancla a él en cada frame. |
| Audio del show | `src/radiance/AudioTransport.js` | Reproduce `fluids.wav` en la salida y expone su posición como reloj maestro. Portado del transporte de la página original. |
| Motor Fluids | `vendor/radiance/src/integration/FluidRuntime.ts` | Solver, render HRC y geometría; entrada previa/timeline/live, supersampling, ganancia de luz, limpieza y suspensión. |
| Guion escrito | `vendor/radiance/src/scenes/fluid/FluidsShowDirector.ts` | Evalúa curvas, eventos, materiales y gestos por tiempo absoluto. |
| Modelo del documento | `vendor/radiance/src/fluids-show/show-doc.ts` | ShowDoc, serialización y muestreo; compartido con el editor. |
| Física Fluids | `vendor/radiance/src/scenes/fluid/KotFluidWorkerClient.js`, `public/radiance/fluid` | Cola/intercambio de buffers y solver WASM. Tres subpasos conservados. |
| Render Fluids | `vendor/radiance/src/scenes/fluid/FluidRadianceRenderer.ts` | Transporte de luz HRC, materiales, sombras y composición propia. |
| Editor general | `editor.html`, `src/editor/main.js` | Escenas, valores, Learn, mapeos y monitor de mensajes. |
| Editor Fluids | `fluids.html`, `vendor/radiance/src/integration/editor/entry.tsx` | Punto de entrada React del editor remoto y sus lanes. |
| Edición remota | `vendor/radiance/src/integration/editor/FluidsRemoteEditor.tsx`, `RemoteTransport.ts` | Playhead, curvas, eventos, gestos, undo/redo e import/export; órdenes a Output. |
| Preview remoto | `src/radiance/PreviewCapture.js`, `src/radiance/preview.worker.js` | ImageBitmap y JPEG 672×252 a 2 Hz en Worker; no monta otro FluidRuntime. |
| Impulsos y bancos Parte 2 | `vendor/parte2/system/fx.js`, `fx-shaders.js`, `presets-ikeda.js` | Extensión web (2026-09-09): envolventes de impulsos y tabla de percusión (`FxState`), dos pasadas post sobre la imagen compuesta (geometría y color), banco Milky `ikeda`, técnicas nuevas del warp. Se cablea en `controller.js` (acciones `fx.*`, `kick1`, `percussion`, gates ch7, `aIds()`/`fullId()`, precalentado) y `compositor.js` (`post()`, `blocksControl()`). Maestro `fx.enabled`. |
| Bus de ventanas | `src/io/Bridge.js` | `BroadcastChannel('vis-bus')`; mensajes generales, `fluids:*` y `parte2:*`. |
| MIDI | `tools/windows-midi-bridge.py`, `tools/native-midi-relay.mjs`, `src/io/OscClient.js`, `src/io/MidiInput.js`, `src/io/ShowInputRouter.js`, `src/io/Mapper.js` | Receptor Windows supervisado, mensajes ordenados, respaldo Web MIDI por puerto, canales 1–16, reloj, selección global y mapper de la parte activa. |
| OSC | `tools/osc-bridge.mjs`, `src/io/OscClient.js` | UDP 9000, 1002 y Ableton 2346 → WebSocket 8081 → ShowInputRouter; principal editable y entradas adicionales configurables. |
| Persistencia general | `src/core/Settings.js` y `Mapper.save()` | Ajustes del editor y mapeos; separados del documento Fluids. |
| Estado del navegador en el repo | `tools/respaldo-repo.mjs` (plugin de Vite, sólo servidor de desarrollo), `config/respaldo-show.json`, `public/respaldo.html` | Versiona el `localStorage` del show y lo carga en un Chrome que no tiene nada, con un script clásico inyectado en el `<head>` que corre antes que los módulos. No toca el arranque. Rutas `/__respaldo/guardar`, `sembrar.js` y `estado.json`; la escritura sólo se acepta desde la propia página, en esta computadora. |

El bridge OSC posee un socket por puerto distinto. `OSC_PORT` configura el principal (9000); `PARTE2_OSC_PORT` y `ABLETON_OSC_PORT` configuran las entradas adicionales (1002 y 2346), y `0` desactiva la adicional correspondiente. El `rebind` del editor cambia sólo el principal: los sockets adicionales permanecen abiertos y se reutilizan cuando el principal coincide con alguno, sin duplicar mensajes.

Cada paquete enviado al navegador conserva `udpPort` como puerto receptor. El mensaje `status` separa `udpPort` (principal configurado) de `udpPorts` (lista de sockets cuya apertura fue confirmada por `ready` y que siguen vigentes); se actualiza al abrir, cerrar, recibir un error, cambiar el principal y conectar un cliente. Un error de formato en un paquete no declara cerrado un socket que sigue escuchando. `OscClient` conserva esa lista, la vacía al perder el WebSocket y la publica mediante `Bridge.hello`/`oscStatus` y `Parte2Controller.state`; ambos editores muestran así las entradas confirmadas.

## Cambio de escena y contrato de control

`SceneManager` conserva la protección contra entradas repetidas. Una escena puede declarar `onRetrigger` para responder sin reaplicar presets ni acciones de entrada: sólo la **7** lo usa, para volver a desplegar el piso al repetir su cue MIDI/OSC. `Floor` publica alcance y scroll cero y omite el primer frame de la malla antes de su tween de 16 s, por lo que no puede enseñar la extensión anterior al entrar. La visibilidad fina de `GridBlocks` usa el estado destino y cambia por corte; los tweens de offsets siguen siendo independientes.

`RadianceController` prepara el runtime, espera que termine el frame anterior y el trabajo ya despachado al Worker, y sólo confirma la solicitud vigente. Una solicitud cancelada no debe mostrar tarde el canvas ni reactivar audio o física.

En 24, `enterStandby` deja población vacía, tiempo 0 y una línea blanca de referencia: no evalúa emisiones, fracturas ni eventos del show. Desde esa previa, la entrada 25 usa `startTimeline()` síncrono y el estado ya preparado, sin nuevo reset ni viaje de ida y vuelta al Worker en el cue. Una entrada directa en 25 usa `enterTimeline` para prepararse y comenzar desde cero. La 26 usa `enterSequel`: el director sigue con un clon mutable del documento, `sequelTime` continúa desde donde quedó la 25, las notas inyectan eventos del show (`flash`, `burst`, `strobe-lines`, `shadow-bar`, `fracture`, `blackout`, `set-lamp`) con id único y los faders escriben keys `hold`; las losetas van encima de `out.geometry` y `out.interactions` como colisionadores rectangulares (`collide-rect`, modo nuevo del worker `public/radiance/fluid/kot-fluid.worker.js` sobre `_pvfs_collide_particles_rect`, que toma dos esquinas; el cliente acepta hasta 128 interacciones por frame). Las losetas se deslizan por la grilla con `stepTiles` y viven en `tileClock`, que se detiene con el stutter. El glow de amb 1 (`updateGlow`) escribe el `mix` del `set-lamp` de entrada y el color del material secundario. `enterLive` (motor libre sin documento) sigue existiendo sin escena. Las notas repetidas de la misma escena no vuelven a entrar. `fluids.restart` fuerza la repetición explícita de la 25.

La pausa detiene el reloj de la secuencia y el track; la historia física sigue la semántica del motor original. Un seek cambia el tiempo de evaluación y mueve el track, pero no reconstruye toda la historia del fluido. **El final natural ya no congela**: el reloj se detiene en la duración del documento y el solver sigue avanzando. Master y blackout afectan imagen; el nivel del track es `fluids.volume`.

**La escena 26 son `fluids.seq.*`**: seis faders que son curvas del documento (gravedad, cohesión, viscosidad, luz, exposición, cuerpos), tres de la geometría (grilla, monocromo, vida de losetas) y diez acciones. Son estado vivo (`sceneReset: false`): al entrar se cargan con lo que las curvas valen en ese instante, no con un preset, y la escena en `scenes/index.js` sólo declara el `mainAction`. `fluids.live.*` es una capacidad sin escena. Las escenas 27–29 siguen libres.

## Autoridad y persistencia

Output posee la única versión activa del documento y su revisión. El editor envía una edición basada en una revisión conocida; si quedó vieja, la salida la rechaza. El identificador de propietario ayuda a reconocer otra sesión de Output. Las ventanas del editor no deben sembrar ni guardar su copia como si fueran la autoridad.

`ShowSession` ancla su reloj al `AudioContext` mientras el track suena y cae en `performance.now()` cuando no hay audio (modo `external`, WAV que falla o todavía decodificando). El `OfflineAudioContext` sólo se usa para la onda cuando el track no está disponible: con audio web, los picos salen del mismo buffer que se reproduce.

Parte 1 usa Three **0.176.0**. Radiance mantiene su paquete y dependencias por separado en `vendor/radiance`; `npm ci` instala ambos lockfiles mediante `postinstall`. Los recursos se resuelven bajo el base de la aplicación más `radiance/`, por lo que el build no depende del servidor original ni de la carpeta `heidi`.

## Perfiles de máquina y medición

`master.perfil` (definido en `src/render/Compositor.js`, tabla en `src/config/perfiles.js`) es un conjunto de valores sobre params que ya existen: no agrega un camino de render. `main.js` lo aplica **sólo cuando cambia**, pisando los params que el perfil lista y devolviendo a fábrica los del perfil anterior; el resultado se guarda con `Settings` como cualquier ajuste del editor. Por eso un perfil sólo puede listar params con `sceneReset: false` que ninguna escena use, y nunca `particles.count` ni `master.bloomEnabled`, que `master.quality` pisa en cada arranque.

Las palancas que usa cruzan los dos motores de imagen: `particles.sleepHidden` (el simulador MLS-MPM no corre con los palitos ocultos), `render.msaa` (al cambiarlo el `Compositor` rearma el grafo de post, porque en Three 0.176 el tipo de la textura de profundidad depende de la cantidad de muestras), `master.quality`, `fluids.supersample` y `fluids.quality` (`RadianceController` → `FluidRuntime.setQuality`, resolución del campo de luz en vivo). Parte 2 no tiene palancas propias.

`tools/bench-show.mjs` mide los tres motores desde afuera, por CDP, sin código de medición dentro del show. Con el tope de 60 fps responde si la máquina llega; para comparar variantes se usa `--libre`. Lectura y base de la RTX 3090: [perf/PALANCAS.md](perf/PALANCAS.md).

## Documentación histórica que acompaña al código

El [índice original](origen-radiance/INDICE.md) conserva el plan del show y sus explicaciones sin modificar sus bytes. Describen el proyecto original, que reproducía el audio en su propia página; su `AudioTransport` es la base del que hoy usa la salida. Los planes históricos de integración conservan la antigua asignación de escenas y la regla de audio siempre externo, ambas reemplazadas por [el contexto vigente](CONTEXTO-ACTUAL.md).
