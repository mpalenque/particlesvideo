# Auditoría de estabilidad MIDI — 9 de septiembre de 2026

Alcance: recepción del servidor y de la web, sin cambiar el set, las rutas ni los clips de Ableton. El usuario había confirmado recepción; esta revisión busca las condiciones que podían volver a cortarla.

## Fallas encontradas y corregidas

- El receptor nativo acumulaba eventos hasta su siguiente espera de 250 ms. Ahora la cola despierta con el mensaje; los callbacks no hacen transporte ni llamadas al driver. Los mensajes viajan por una tubería ordenada, sin el UDP interno 1003.
- Un proceso nativo muerto/bloqueado podía dejar `active: true` en el navegador y bloquear todo el respaldo Web MIDI. Hay estado inicial en cada conexión, latidos, invalidación inmediata al morir, recuperación del proceso y respaldo por puerto.
- La ruta nativa omitía la selección manual. Ambas rutas la respetan, incluida la selección vacía y la recuperación por nombres cuando vencen los IDs.
- La supresión de duplicados estaba en `main.js`, después de contar los mensajes Web MIDI. La entrada ahora arbitra antes de contar y despacha una sola vía por nombre de puerto; valida sesión y secuencia del relay.
- Los cambios de fuente podían dejar gates sostenidos con el ID del receptor anterior. Se liberan por dispositivo al perder la fuente, deshabilitarla, reiniciar el proceso o recibir un aviso de desbordamiento.
- El botón sólo reabría Web MIDI. También envía una orden al proceso nativo. Las reconexiones del navegador ya no cierran/reabren innecesariamente el puerto OSC compartido.
- El bridge no recuperaba un ejecutable Python que fallaba al arrancar ni limitaba las colas de clientes lentos. Ahora reintenta errores de arranque/salida, detecta bloqueos y desconecta clientes atrasados para que se recuperen con estado nuevo.
- La configuración de arranque mataba el servidor web si fallaba el bridge. Ahora supervisa cada proceso por separado, con reintentos tras salidas con error. Vite conserva estrictamente el puerto 5173.

## Verificación reproducible

Resultado final: **53 tests Node/adaptador/router, 22 tests Python, 1 test del supervisor, 16 comprobaciones Chrome en desarrollo y 16 en producción aprobados**. Build aprobado; Chrome sin errores no capturados. La prueba completa de Chrome entregó **2.000 mensajes** con conteo exacto y verificó velocity, gates, caída/bloqueo del helper, pérdida del socket y reconexión de ambas vías desde el botón.

Tras sustituir una sola vez el servidor anterior, `http://localhost:5173/` respondió HTTP 200. Observación pasiva iniciada a las **11:51:13 de Argentina**: en 20 s llegaron **782 mensajes reales por `loopMIDI Port`**, de ellos 366 Note On y 368 Note Off (la ventana de medición empieza/termina durante el flujo). Hubo 21 estados, un único proceso/sesión, intervalo máximo de estado de 1009 ms, cero desconexiones, cero saltos de secuencia y cero duplicados. El receptor reportó `dropped=0`, `invalid=0`, `driverBacklog=0`, con `RTX3090` y `loopMIDI Port` abiertos sin errores. Esa observación confirma driver → Python → Node → WebSocket; el recorrido hasta el mapper se verificó por separado en Chrome aislado. No se inyectaron notas en la salida real.

Desde `visuales`:

```powershell
npm.cmd run test:midi
npm.cmd run test:midi:windows
node --test tools/show-supervisor.test.mjs
npm.cmd run check:native-midi
node tools/check-native-midi-bridge.mjs --production
npm.cmd run build
```

Los tests Windows usan un driver simulado: ejercitan las funciones reales del receptor sin abrir puertos del show. Incluyen 20.000 mensajes con orden y Note Off conservados, firmas WinMM de 64 bits, fallas de apertura/inicio/cierre, hotplug incremental, callbacks viejos, desbordamiento, latidos durante silencios y cierre al desaparecer Node.

Los tests Node lanzan procesos de prueba separados y ejercitan caída, bloqueo, ejecutable ausente, protocolo inválido, ráfaga de 1.500 eventos, caché inicial, reconexión, ping/pong y clientes lentos. Los tests del adaptador verifican selección, respaldo por puerto, cambio de sesión, contadores, liberación de gates y relojes.

La prueba Chrome utiliza la aplicación real, un subprocess de prueba, WebSocket real en un puerto temporal y Web MIDI simulado. No inyecta notas en la salida del usuario ni abre los puertos MIDI/OSC del show. El comando anterior con UDP 1003 fue reemplazado por esta prueba aislada. Los reportes se guardan en `performance-check/native-midi-stability/`.

Para observar el bridge real sin enviar notas ni cambiar puertos: `node tools/observe-midi.mjs 20`. Guarda estado, latidos, contadores por entrada y discontinuidades de secuencia en `performance-check/midi-stability/live-observation.json`. Un puerto abierto sin notas recibidas sólo confirma conexión, no recepción musical.

## Límites precisos

Los tiempos de recuperación son objetivos, sujetos a la planificación de Windows/Chrome: Python revisa entradas cada 1 s; Node detecta ausencia de estado en unos 5 s y reintenta 2 s después. Web MIDI reintenta aperturas cada 3 s. El navegador expira el estado nativo a los 4,5 s en el siguiente control (hasta unos 7,5 s por su timer) o al recibir un evento Web MIDI; supervisa WebSocket cada 1 s con vencimiento a los 4,5 s.

Un latido confirma que el proceso responde; no demuestra que un driver que afirma estar abierto entregue notas. No se reinician puertos sanos por silencio musical. El botón de reconexión permite reabrirlos ante ese caso. No hay reproducción de notas históricas después de una caída: podrían disparar cues fuera de tiempo. Puede perderse una nota emitida durante la interrupción o cambiar una compuerta sostenida durante el cambio de fuente.

WinMM identifica por fabricante/producto/nombre/ocurrencia. Dos dispositivos idénticos con el mismo nombre no se pueden distinguir inequívocamente entre WinMM y Web MIDI. Las pruebas cortas y las ráfagas no sustituyen un ensayo completo del show ni garantizan que Windows, el driver, Chrome o la alimentación no fallen.
