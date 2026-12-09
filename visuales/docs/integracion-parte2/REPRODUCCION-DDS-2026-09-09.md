# Reproducción DDS y FINAL — 9 de septiembre de 2026

La salida vuelve a exigir secuencias completas para el show. Los placeholders de DDS e INK sólo se habilitan para un ensayo explícito (`PARTE2_PLACEHOLDERS=1` o `allowPlaceholders: true`). Se verificaron **63 clips completos**, 42.395 frames de catálogo, servidos desde `E:/PARTE2-MEDIA`. Siguen faltando los clips 63–67: INCENDIO00, bosqu, LOMBRIZ0, capulloalien0 y mariposa.

## Selección por notas y continuidad

La fórmula original `floor(velocity / 127 × 68) % 68` se conserva para las seis franjas y el reproductor completo. Al entrar al show MIDI se activa el respaldo, incluso si una sesión guardada lo había desactivado. Si falta el clip, está incompleto, su cabecera es inválida o falla una lectura, se elige de forma determinista otra secuencia reproducible; las animaciones tienen prioridad sobre las imágenes de ensayo. Los parámetros y las sesiones siguen indicando el clip solicitado.

El cuadro que estaba visible queda retenido y protegido en la caché GPU durante los cambios, hasta que el nuevo clip entrega un frame. Una falla de lectura excluye ese clip del conjunto de sustitutos hasta volver a escanear. Para agregar/restaurar los medios: en Parte 2 → Medios seleccionar una raíz del show, elegir el catálogo completo y pulsar **Examinar y asignar carpeta**. El catálogo se relee y los decks recuperan el clip originalmente pedido.

Esto conserva las compuertas MIDI, Note Off, blackout y las imágenes negras que pertenezcan al contenido. No mantiene capas encendidas cuando el show ordena apagarlas.

## FINAL y consulta de Ableton

Se consultó el set abierto mediante su bridge AbletonMCP en localhost:9877, sólo con lecturas. `VIDS` es la pista de índice 30 y `scene` la de índice 31. La nota 13/ch13 alterna el banco FULL; velocity 127 elige FINAL, cuyo input es la secuencia INK. En los slots 72 y 73 de VIDS se encontraron valores 1, 26, 51, 101, 127, 81, 36 y 127. La pista DRUM envía la nota 0/ch1 que controla BOTON; se consultaron también sus clips correspondientes. No se dispararon clips ni se modificaron el transporte, los puertos, los mapeos o el contenido del set.

El reloj de INK quedaba congelado al seleccionar otro Milky, porque sólo se actualizaba dentro de las pasadas de render de FINAL. Ahora BOTON sigue avanzando su reloj con el transporte mientras FINAL está oculto; no se ejecutan sus pasadas GPU en ese estado. Soltar BOTON reinicia el tiempo inmediatamente, incluso si FINAL está oculto. Así una vuelta al preset no recupera el progreso viejo de una pulsación anterior. Se conservan ataque, loop explícito y señales MIDI del efecto.

## Verificación

- **80 tests Node de Parte 2 aprobados**, incluyendo seis regresiones nuevas: modo de medios real, preferencia de animaciones, las 889 combinaciones de siete notas × 127 velocities, retención de texturas, fallas de lectura y reloj de FINAL.
- **25 tests del host Fluids aprobados** (sesión, preview y mapeos), junto con los anteriores: 105 en esa ejecución.
- **17 comprobaciones Chrome/WebGPU en desarrollo y las mismas 17 en producción**, con las DDS/INK reales de E:. Los siete transportes avanzan; los clips faltantes y un HTTP 404 simulado producen respaldo; un nuevo escaneo recupera el clip solicitado; FINAL tiene píxeles visibles y cambiantes, y su reloj avanza estando oculto. Sin errores de navegador/GPU en ambas pasadas.
- **32 comprobaciones de integración general aprobadas**, incluyendo editor, MIDI, cambios de parte, blackout, decoder 2046×1080 y persistencia al recargar. La prueba necesitó tolerar la destrucción temporal del contexto CDP durante Page.reload; se corrigió esa espera del helper de pruebas.
- Build Vite aprobado. El servicio operativo de localhost:5173 devuelve 63 clips completos y cero placeholders; bridge OSC en UDP9000 y UDP1002 sobre WS8081.

La comprobación adicional `npm.cmd run check:radiance` encuentra un fallo previo en `vendor/radiance/src/integration/FluidRuntime.test.ts:176`: la expectativa de las interacciones no incluye `hw: 0` y `hh: 0` que ya entrega el runtime. Sus otros 202 tests pasan. No hay cambios de esta tarea en el paquete Radiance. No se presenta ese chequeo global como aprobado.

No hubo ensayo físico de la pared LED ni una nueva prueba sostenida de diez minutos. Los reportes y capturas de esta corrección están en `performance-check/parte2-repair/`; el chequeo general guarda su reporte en `performance-check/parte2/validation.json`.

```powershell
npm.cmd run test:parte2
npm.cmd run build -- --configLoader native
node tools/check-parte2-recovery.mjs
node tools/check-parte2-recovery.mjs --production
node tools/check-parte2.mjs --seconds=5
```
