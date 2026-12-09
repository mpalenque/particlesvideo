# Corrección de contraste, brillo y Milky FINAL — 9/9/2026

Manuel rechazó el ruido de píxeles, la pérdida de detalle y el fondo permanentemente iluminado de QUILOMBO. Pidió más presencia de los efectos originales con más negro, brillo completo después de INTRO DNB 1 y recuperar con urgencia el disparo de Milky FINAL.

## Contrato vigente

- QUILOMBO, cue 83: resolución LED 2688×1008 conservada, grafos originales y fuentes abiertas por las notas existentes. Ruido binario, mosaico, umbral de 1 bit y código de barras quedan deshabilitados durante este cue, también si los solicita PERC. VIDS 22 alterna un golpe FULL y tres golpes de bloques; BEAM reserva FULL para 43/47 y usa bloques en 44–46. Los cortes, franjas, tercios, desgarros y bloques negros siguen activos. Soltar las notas cierra sus capas.
- DNB INTRO1, fila visible 42 / slot 41, conserva cue 67 y su video de microscopio. El brillo sube de 0 a 1 con el ataque de 60 segundos. Notas repetidas del mismo cue no reinician el fade.
- DNB INTRO, fila 43 / slot 42, cambia exclusivamente el pitch de `scene` (pista 31/ch10), 67→68. Inicio 0, duración 2,3658968635531137 beats, velocity 127, mute false y resto del clip intactos, verificados por lectura posterior de Ableton MCP. Su video no cambia. Cue 68 y posteriores entran con brillo 1 desde el primer frame, incluso si se salta la intro o su fade quedó incompleto. Los brillos guardados bajos y el master heredado no atenúan estos contenidos en modo show; las opacidades por nota y los blackouts conservan su función.
- FINAL: recuperar las filas `vvvv.full.milky.preset`, `vvvv.full.milky.gate` y `vvvv.button` que quedaron deshabilitadas durante la prueba de FINAL abierto. La migración v7 sólo repara el triplete completo deshabilitado de fábrica, sin Learn ni cambios de fuente/modo/transformación. Una deshabilitación posterior guardada en v7 se conserva, igual que las tablas personalizadas. Importar una sesión anterior aplica la misma reparación.

## Causas y alcance

QUILOMBO imponía opacidad FULL 1 y disparaba efectos que reemplazaban detalle con celdas de ruido y mosaico. Se corrige la composición y la asignación de esos impulsos; no se retocan los shaders Milky originales.

El brillo DDS se inicializaba en 0 al armar el show y subía durante 60 segundos para cualquier escena ≥67. Eso atenuaba entradas directas a escenas posteriores. Además, DNB INTRO1 y DNB INTRO compartían cue 67. La separación 67/68 evita distinguir escenas por repeticiones ambiguas o por la velocity del video.

El cierre de Ableton sí tiene las notas necesarias. Se leyeron VIDS/pista 30, DRUM/pista 10 y scene/pista 31, slots 73 y 74, incluidas rutas y marcadores:

| Slot / cue | VIDS | DRUM / BOTON |
|---|---|---|
| 73 / 70 | Recorre el banco desde beat 0; nota 13 velocity 127 en beat 21, loop 21–24 | Nota 0 en beats 3, 9, 15 y 21, duración 1,6667 beats; loop 21–24 |
| 74 / 69 | Start marker 21, loop 21–24, nota 13 velocity 127 inmediata | Nota 0 en beat 0, duración 7,5 beats, loop 0–3 |

No se cambiaron esos clips ni sus loops. El preset lo sigue eligiendo VIDS; el cue 70 no fuerza FINAL antes del recorrido escrito. Fixture de las lecturas: `tools/fixtures/final-show-midi.json`.

## Verificación

Las pruebas y capturas de esta corrección quedan en `performance-check/show-repair/` y `performance-check/quilombo-correction/`. Los informes anteriores conservan sus resultados históricos y no describen esta versión.

**129/129 tests de Parte 2 y build final aprobados.** Chrome/WebGPU aprueba **32/32 comprobaciones de QUILOMBO y 16/16 de FINAL/brillo, tanto en desarrollo como sobre el build final de producción**. Se comprobaron negro exacto antes/después de notas, resolución, aislamiento de efectos, migración, selección del banco, explosión completa y evolutiva, liberación y redisparo de BOTON, protección de encuadre frente a CC, fade 67 y brillo inmediato 68/69 con valores heredados bajos. Cero errores de navegador/GPU/medios en estas pruebas.

En los patrones QUILOMBO de 20 beats a 180/140 BPM, FULL ocupa sólo 33–41 % de las muestras. En desarrollo, los píxeles iluminados medios bajaron de 78–80 % históricos a 43–48 % (umbral RGB sumado >10). Es una medida de esos recorridos cortos, no una garantía de rendimiento o contraste para toda combinación de controles.

La salida Chrome de Manuel fue recargada y consultada por su bus de editor: migración v7 aplicada, las tres filas FINAL habilitadas, altura FULL 0,7061, resolución 2688×1008 y recepción MIDI activa, sin error de sistema. Ableton estaba reproduciendo el ensayo a 140 BPM; la prueba completa del cierre se ejecutó en Chrome aislado con las notas reales guardadas, sin lanzar otra escena en el ensayo.

**Set guardado desde Live:** se envió Ctrl+S a la ventana verificada de `ciclo negro` y se confirmó el título sin asterisco. El cue 68 de DNB INTRO queda persistido. Se conservaron el transporte y el tempo del ensayo.
