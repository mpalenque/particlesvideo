# Milky FINAL: recuperar la explosión completa

**Pedido posterior del 9/9:** FINAL vuelve a disparar desde el show. Se revierte exclusivamente la deshabilitación temporal del triplete original FULL/BOTON, mediante migración v7. La protección de CC descrita aquí sigue vigente. Los clips y loops del cierre de Ableton fueron leídos y están correctamente programados. [Corrección y pruebas actuales](CORRECCION-CONTRASTE-BRILLO-FINAL-2026-09-09.md).

La sesión abierta tenía `milky.full.preset = final`, `final.button = true` y `composition.fullMilky.height = 0.01`. La altura LED correcta es `0.7061`. Esa relación comprime los 1008 px a 14,28 px y explica la línea horizontal. El shader FINAL y su gate no eran la causa.

El perfil web automático aceptaba CC de cualquier puerto, sin habilitación previa:

| Fuente | Destino | Valor observado |
|---|---|---|
| CC3, canal 11, valor 0 | Alto de FULL | 0,01 |
| CC1, canal 11, valor 110 | Brillo de FULL | 1,7322834645669292 |
| CC1, canal 12, valor 0 | Growth · caída | 0 |

Los valores coinciden exactamente con las fórmulas de esas filas. El snapshot no conserva el mensaje histórico para atribuirlo a un emisor concreto. No había filas aprendidas ni elecciones explícitas de habilitación en la sesión inspeccionada.

Se restauraron en la salida abierta altura `0.7061`, brillo `1` y Growth/caída `0.12`, se disparó de nuevo la tinta y se confirmó por captura que FINAL ocupa la pared. El resto de los parámetros y los clips se conservaron. La sesión guardada mantiene estos valores.

## Prevención y operación

Mapeos **v5** conserva las asignaciones automáticas como propuestas deshabilitadas. Para usarlas, habilitar cada fila en MIDI o usar **M / Learn**. La normalización también cubre cargas e importaciones antiguas sin flag `enabled`; preserva las elecciones explícitas y `learned`. Learn habilita la fila. Las notas y OSC de vvvv, los impulsos y los mapeos personalizados siguen disponibles. El CSV ahora publica el estado `habilitado`.

En **Parte 2 → Efectos → Milky FINAL**:

- **Disparar explosión** reinicia la rampa de tinta de 3,04 s.
- **FX1** controla deriva horizontal/anillo; **FX2**, deriva vertical/profundidad; **FX4**, desplazamiento final. Conservan `/fx1`, `/fx2`, `/fx4` y sus rangos originales.
- El estado muestra preset efectivo, opacidad, alto, BOTON y transporte de tinta.
- **Restaurar encuadre completo** devuelve posición, tamaño y rotación de la capa FULL a los valores LED.
- El botón de composición FINAL refleja el preset y las capas actuales, también después de selección por MIDI.

No se cambiaron los shaders, BOTON, los tiempos ni las fórmulas de la explosión. Se revisó el port preservado en el commit `84d9932`, su documentación y capturas; la antigua unidad H: no estaba montada. No se afirma equivalencia píxel a píxel contra una nueva ejecución de vvvv.

## Verificación

`npm.cmd run test:parte2`: **90/90 tests**, incluyendo el CC exacto que aplastaba la imagen, migración/importación, activación explícita, Learn y persistencia. `npm.cmd run build`: aprobado.

`node tools/check-milky-final.mjs` y `node tools/check-milky-final.mjs --production`: **12/12 comprobaciones en cada ejecución** con Chrome/WebGPU y medios originales de E:. Se verificaron controles remotos, selección real, OSC, efecto de FX1/2/4 sobre imágenes con igual historia y ausencia de errores JS/GPU.

En ambos builds, a 90 pasos: antes, **14 filas y 18.921 píxeles iluminados**; después, **1008 filas y 1.396.064 píxeles iluminados**. Tras 60 pasos adicionales la imagen cambia y sigue cubriendo las 1008 filas. No se reemplazó la animación con una imagen ni un efecto alternativo.

Evidencia local bajo `performance-check/milky-final/`: `line-before*.png`, `explosion-restored*.png`, `controls*.png`, `validation*.json`, snapshot inicial y captura de la salida abierta `live-capture.png`. Las pruebas son funcionales; no constituyen un nuevo ensayo largo de rendimiento.
