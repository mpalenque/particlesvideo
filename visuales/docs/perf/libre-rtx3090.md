# Banco del show · libre-todo · 2026-12-09 20:05

- GPU: NVIDIA GeForce RTX 3090 (nvidia · ampere)
- Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36
- Headless · SIN tope de fps (modo de comparación) · rAF 873/s · buffer 2688×1008 · dpr 1 · ventana 2688×1008
- timestamp-query: sí · texturas BC: sí
- Tiempos en ms. real = intervalo entre frames con el motor intacto; serie = un frame completo esperando a la GPU; gpu = timestamp queries.

## parte1

| caso | variante | real p50 | p95 | máx | >20 ms | CPU frame | serie p50 | serie p95 | GPU cómputo | GPU render | GPU p95 |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 Placa de advertencia | base | 1.40 | 1.70 | 2.30 | 0 % | 0.26 | — | — | 1.53 | 0.10 | 1.65 |
| 2 Marco + línea móvil | base | 1.30 | 1.60 | 2.50 | 0 % | 0.23 | — | — | 1.41 | 0.03 | 1.50 |
| 3 Grilla gruesa por bloque | base | 1.40 | 1.60 | 2.40 | 0 % | 0.23 | — | — | 1.50 | 0.06 | 1.57 |
| 4 Grillas finas | base | 1.40 | 1.70 | 7.10 | 0 % | 0.22 | — | — | 1.39 | 0.03 | 1.48 |
| 5 Grillas finas (negativa de la 4) | base | 1.30 | 1.60 | 2.80 | 0 % | 0.21 | — | — | 1.44 | 0.03 | 1.52 |
| 6 Grillas + barridos | base | 1.40 | 1.60 | 14.00 | 0 % | 0.23 | — | — | 1.48 | 0.05 | 1.55 |
| 7 Piso con fuga (+ grilla) | base | 1.80 | 2.20 | 3.10 | 0 % | 1.25 | — | — | 1.21 | 0.18 | 1.42 |
| 8 Piso + barridos | base | 1.90 | 2.30 | 11.70 | 0 % | 1.33 | — | — | 1.30 | 0.20 | 1.51 |
| 9 Piso rápido + grilla gruesa | base | 1.90 | 2.20 | 3.00 | 0 % | 1.31 | — | — | 1.18 | 0.21 | 1.41 |
| 10 Caja + palitos blancos | base | 1.20 | 1.70 | 3.60 | 0 % | 0.78 | — | — | 0.13 | 0.43 | 0.57 |
| 11 Piso + palitos rojos | base | 3.90 | 4.30 | 5.30 | 0 % | 2.46 | — | — | 1.35 | 2.22 | 3.66 |
| 12 Flujo azul que sube | base | 4.00 | 4.40 | 5.70 | 0 % | 2.68 | — | — | 1.46 | 2.22 | 3.86 |
| 13 Caja + rojos (turbulencia) | base | 3.90 | 4.40 | 6.00 | 0 % | 2.81 | — | — | 1.37 | 2.23 | 3.67 |
| 14 Rueda azul (empuja a la izquierda) | base | 3.50 | 4.00 | 5.40 | 0 % | 2.21 | — | — | 0.86 | 2.35 | 3.33 |
| 15 Rueda azul (empuja a la derecha) | base | 3.60 | 4.00 | 5.30 | 0 % | 2.48 | — | — | 0.91 | 2.35 | 3.35 |
| 16 Caja + rayos | base | 3.80 | 4.50 | 7.90 | 0 % | 3.49 | — | — | 0.95 | 2.08 | 3.47 |
| 17 Caja a la izquierda + rayos | base | 3.60 | 4.20 | 4.80 | 0 % | 3.37 | — | — | 1.23 | 2.04 | 4.56 |
| 18 Caja a la derecha + rayos | base | 3.40 | 4.00 | 6.80 | 0 % | 3.18 | — | — | 1.03 | 2.07 | 5.06 |
| 19 Caja frontal ancha | base | 4.00 | 5.10 | 5.90 | 0 % | 3.91 | — | — | 1.25 | 2.15 | 3.77 |
| 20 Partículas libres + atractor | base | 3.60 | 4.50 | 5.90 | 0 % | 3.43 | — | — | 0.85 | 1.95 | 2.99 |
| 21 Torbellino | base | 3.00 | 3.70 | 4.90 | 0 % | 2.85 | — | — | 0.80 | 1.80 | 2.66 |
| 22 Torbellino en la caja | base | 3.60 | 4.20 | 5.00 | 0 % | 3.37 | — | — | 1.09 | 2.09 | 4.70 |
| 23 A punto de explotar | base | 3.00 | 3.60 | 4.90 | 0 % | 2.78 | — | — | 0.96 | 1.79 | 5.47 |
| 27 Libre 4 | base | 1.30 | 1.50 | 3.80 | 0 % | 0.16 | — | — | 1.63 | 0.03 | 1.70 |
| 28 Libre 5 | base | 1.50 | 1.70 | 3.60 | 0 % | 0.17 | — | — | 1.49 | 0.03 | 1.54 |
| 29 Libre 6 | base | 1.40 | 1.60 | 2.90 | 0 % | 0.16 | — | — | 1.46 | 0.03 | 1.50 |
| 1 Placa de advertencia | sinMsaa | 1.40 | 1.50 | 2.80 | 0 % | 1.11 | — | — | 1.39 | 0.11 | 1.53 |
| 2 Marco + línea móvil | sinMsaa | 1.20 | 1.40 | 2.30 | 0 % | 1.00 | — | — | 1.39 | 0.03 | 1.43 |
| 3 Grilla gruesa por bloque | sinMsaa | 1.30 | 1.50 | 2.30 | 0 % | 1.09 | — | — | 1.46 | 0.06 | 1.54 |
| 4 Grillas finas | sinMsaa | 1.20 | 1.40 | 2.20 | 0 % | 0.98 | — | — | 1.46 | 0.03 | 1.52 |
| 5 Grillas finas (negativa de la 4) | sinMsaa | 1.30 | 1.50 | 2.10 | 0 % | 1.12 | — | — | 1.54 | 0.03 | 1.60 |
| 6 Grillas + barridos | sinMsaa | 1.30 | 1.40 | 2.30 | 0 % | 1.05 | — | — | 1.45 | 0.05 | 1.53 |
| 7 Piso con fuga (+ grilla) | sinMsaa | 1.80 | 2.10 | 2.80 | 0 % | 1.26 | — | — | 1.25 | 0.20 | 1.50 |
| 8 Piso + barridos | sinMsaa | 1.80 | 2.10 | 2.90 | 0 % | 1.30 | — | — | 1.18 | 0.19 | 1.40 |
| 9 Piso rápido + grilla gruesa | sinMsaa | 1.70 | 2.00 | 3.10 | 0 % | 1.18 | — | — | 1.16 | 0.20 | 1.39 |
| 10 Caja + palitos blancos | sinMsaa | 1.10 | 1.60 | 2.80 | 0 % | 0.71 | — | — | 0.13 | 0.35 | 0.50 |
| 11 Piso + palitos rojos | sinMsaa | 3.30 | 3.70 | 5.20 | 0 % | 2.16 | — | — | 1.38 | 1.88 | 3.36 |
| 12 Flujo azul que sube | sinMsaa | 3.40 | 3.80 | 4.70 | 0 % | 2.36 | — | — | 1.40 | 1.89 | 3.33 |
| 13 Caja + rojos (turbulencia) | sinMsaa | 3.10 | 3.40 | 5.10 | 0 % | 2.20 | — | — | 1.34 | 1.86 | 3.22 |
| 14 Rueda azul (empuja a la izquierda) | sinMsaa | 3.00 | 3.40 | 4.70 | 0 % | 1.88 | — | — | 0.90 | 2.06 | 3.25 |
| 15 Rueda azul (empuja a la derecha) | sinMsaa | 3.00 | 3.50 | 4.80 | 0 % | 1.79 | — | — | 0.88 | 2.03 | 3.04 |
| 16 Caja + rayos | sinMsaa | 3.20 | 3.90 | 6.60 | 0 % | 2.94 | — | — | 1.23 | 1.85 | 4.45 |
| 17 Caja a la izquierda + rayos | sinMsaa | 3.20 | 3.90 | 6.60 | 0 % | 3.03 | — | — | 1.24 | 1.85 | 4.91 |
| 18 Caja a la derecha + rayos | sinMsaa | 3.00 | 3.60 | 6.80 | 0 % | 2.79 | — | — | 0.81 | 1.87 | 3.01 |
| 19 Caja frontal ancha | sinMsaa | 3.60 | 4.20 | 5.10 | 0 % | 3.41 | — | — | 1.44 | 1.95 | 3.55 |
| 20 Partículas libres + atractor | sinMsaa | 3.00 | 4.10 | 5.70 | 0 % | 2.92 | — | — | 1.04 | 1.74 | 3.33 |
| 21 Torbellino | sinMsaa | 3.50 | 4.20 | 5.20 | 0 % | 3.26 | — | — | 1.14 | 1.75 | 3.40 |
| 22 Torbellino en la caja | sinMsaa | 3.00 | 3.60 | 5.00 | 0 % | 2.77 | — | — | 0.84 | 1.81 | 2.91 |
| 23 A punto de explotar | sinMsaa | 2.70 | 3.30 | 6.00 | 0 % | 2.49 | — | — | 1.00 | 1.68 | 4.34 |
| 27 Libre 4 | sinMsaa | 1.30 | 1.60 | 3.40 | 0 % | 0.17 | — | — | 1.58 | 0.03 | 1.63 |
| 28 Libre 5 | sinMsaa | 1.40 | 1.60 | 2.40 | 0 % | 0.18 | — | — | 1.52 | 0.03 | 1.56 |
| 29 Libre 6 | sinMsaa | 1.40 | 1.60 | 3.20 | 0 % | 0.17 | — | — | 1.53 | 0.03 | 1.57 |
| 1 Placa de advertencia | p65k | 0.70 | 0.90 | 2.50 | 0 % | 0.47 | — | — | 0.56 | 0.11 | 0.69 |
| 2 Marco + línea móvil | p65k | 0.70 | 0.80 | 2.20 | 0 % | 0.45 | — | — | 0.61 | 0.03 | 0.67 |
| 3 Grilla gruesa por bloque | p65k | 0.70 | 0.90 | 2.20 | 0 % | 0.52 | — | — | 0.63 | 0.06 | 0.69 |
| 4 Grillas finas | p65k | 0.70 | 0.80 | 2.30 | 0 % | 0.47 | — | — | 0.59 | 0.03 | 0.66 |
| 5 Grillas finas (negativa de la 4) | p65k | 0.70 | 0.90 | 2.50 | 0 % | 0.51 | — | — | 0.63 | 0.03 | 0.70 |
| 6 Grillas + barridos | p65k | 0.70 | 0.80 | 2.10 | 0 % | 0.48 | — | — | 0.63 | 0.05 | 0.68 |
| 7 Piso con fuga (+ grilla) | p65k | 1.30 | 1.90 | 12.30 | 0 % | 0.81 | — | — | 0.66 | 0.18 | 1.85 |
| 8 Piso + barridos | p65k | 1.30 | 1.90 | 13.80 | 0 % | 0.81 | — | — | 0.63 | 0.20 | 0.84 |
| 9 Piso rápido + grilla gruesa | p65k | 1.30 | 2.10 | 11.80 | 0 % | 0.84 | — | — | 0.64 | 0.21 | 1.84 |
| 10 Caja + palitos blancos | p65k | 1.20 | 1.60 | 11.60 | 0 % | 0.77 | — | — | 0.08 | 0.34 | 0.44 |
| 11 Piso + palitos rojos | p65k | 2.60 | 3.00 | 3.90 | 0 % | 1.57 | — | — | 0.69 | 1.27 | 2.05 |
| 12 Flujo azul que sube | p65k | 2.60 | 2.90 | 4.30 | 0 % | 1.72 | — | — | 0.71 | 1.20 | 1.94 |
| 13 Caja + rojos (turbulencia) | p65k | 2.50 | 3.00 | 4.10 | 0 % | 1.57 | — | — | 0.70 | 1.23 | 1.95 |
| 14 Rueda azul (empuja a la izquierda) | p65k | 2.40 | 3.00 | 4.10 | 0 % | 1.48 | — | — | 0.48 | 1.42 | 1.94 |
| 15 Rueda azul (empuja a la derecha) | p65k | 2.50 | 3.00 | 3.80 | 0 % | 1.49 | — | — | 0.54 | 1.41 | 1.97 |
| 16 Caja + rayos | p65k | 2.30 | 2.90 | 5.20 | 0 % | 2.12 | — | — | 0.47 | 1.21 | 3.54 |
| 17 Caja a la izquierda + rayos | p65k | 2.40 | 2.90 | 4.80 | 0 % | 2.18 | — | — | 0.42 | 1.22 | 3.58 |
| 18 Caja a la derecha + rayos | p65k | 2.40 | 3.00 | 5.00 | 0 % | 2.22 | — | — | 0.61 | 1.26 | 1.99 |
| 19 Caja frontal ancha | p65k | 2.90 | 3.50 | 4.00 | 0 % | 2.73 | — | — | 0.80 | 1.42 | 2.83 |
| 20 Partículas libres + atractor | p65k | 2.40 | 3.10 | 4.20 | 0 % | 2.22 | — | — | 0.49 | 1.08 | 2.38 |
| 21 Torbellino | p65k | 2.10 | 2.70 | 3.70 | 0 % | 1.95 | — | — | 0.57 | 0.99 | 1.89 |
| 22 Torbellino en la caja | p65k | 2.30 | 2.80 | 3.70 | 0 % | 2.09 | — | — | 0.52 | 1.22 | 1.94 |
| 23 A punto de explotar | p65k | 2.00 | 2.50 | 11.50 | 0 % | 1.76 | — | — | 0.79 | 0.95 | 1.95 |
| 27 Libre 4 | p65k | 0.80 | 0.90 | 2.90 | 0 % | 0.16 | — | — | 0.68 | 0.03 | 0.74 |
| 28 Libre 5 | p65k | 0.80 | 1.00 | 9.80 | 0 % | 0.17 | — | — | 0.61 | 0.03 | 0.66 |
| 29 Libre 6 | p65k | 0.80 | 0.90 | 2.90 | 0 % | 0.16 | — | — | 0.67 | 0.03 | 0.70 |

## fluids

| caso | variante | real p50 | p95 | máx | >20 ms | CPU frame | serie p50 | serie p95 | GPU cómputo | GPU render | GPU p95 |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 24 previa | base | 0.30 | 0.50 | 172.70 | 1.9 % | 3.57 | — | — | 0.00 | 3.30 | 3.87 |
| 25 secuencia · desde 0 s | base | 4.00 | 9.10 | 19.00 | 0 % | 3.72 | — | — | 0.00 | 3.49 | 3.69 |
| 25 secuencia · desde 6 s | base | 4.10 | 9.40 | 23.40 | 2 % | 3.80 | — | — | 0.00 | 3.51 | 3.81 |
| 25 secuencia · desde 11 s | base | 4.00 | 9.20 | 23.30 | 0.9 % | 3.76 | — | — | 0.00 | 3.51 | 3.83 |
| 26 final reactivo | base | 4.60 | 5.60 | 25.30 | 0.1 % | 3.99 | — | — | 0.00 | 3.64 | 3.90 |
| 26 final reactivo · 20 s después | base | 4.70 | 5.50 | 20.10 | 0.1 % | 4.01 | — | — | 0.00 | 3.64 | 4.19 |
| 24 previa | campo512 | 0.30 | 0.50 | 66.10 | 1.8 % | 1.37 | — | — | 0.00 | 1.46 | 1.65 |
| 25 secuencia · desde 0 s | campo512 | 1.60 | 2.40 | 33.00 | 0.1 % | 1.41 | — | — | 0.00 | 1.53 | 1.79 |
| 25 secuencia · desde 6 s | campo512 | 1.50 | 2.60 | 8.70 | 0 % | 1.34 | — | — | 0.00 | 1.54 | 1.79 |
| 25 secuencia · desde 11 s | campo512 | 1.60 | 2.60 | 20.00 | 0 % | 1.46 | — | — | 0.00 | 1.54 | 2.95 |
| 26 final reactivo | campo512 | 1.70 | 2.50 | 7.20 | 0 % | 1.51 | — | — | 0.00 | 1.59 | 1.77 |
| 26 final reactivo · 20 s después | campo512 | 1.60 | 2.60 | 7.50 | 0 % | 1.42 | — | — | 0.00 | 1.59 | 1.80 |
| 24 previa | campo512ss15 | 0.30 | 0.50 | 53.90 | 1.8 % | 1.15 | — | — | 0.00 | 1.27 | 1.48 |
| 25 secuencia · desde 0 s | campo512ss15 | 1.30 | 2.10 | 33.10 | 0.1 % | 1.19 | — | — | 0.00 | 1.34 | 1.51 |
| 25 secuencia · desde 6 s | campo512ss15 | 1.20 | 2.10 | 14.20 | 0 % | 1.10 | — | — | 0.00 | 1.33 | 1.55 |
| 25 secuencia · desde 11 s | campo512ss15 | 1.20 | 2.20 | 17.80 | 0 % | 1.20 | — | — | 0.00 | 1.33 | 1.60 |
| 26 final reactivo | campo512ss15 | 1.20 | 2.20 | 5.90 | 0 % | 1.15 | — | — | 0.00 | 1.36 | 1.61 |
| 26 final reactivo · 20 s después | campo512ss15 | 1.20 | 2.20 | 6.00 | 0 % | 1.16 | — | — | 0.00 | 1.38 | 2.65 |
| 24 previa | campo256 | 0.20 | 0.30 | 61.30 | 0.9 % | 0.66 | — | — | 0.00 | 0.71 | 0.78 |
| 25 secuencia · desde 0 s | campo256 | 0.40 | 0.70 | 24.20 | 0 % | 0.71 | — | — | 0.00 | 0.77 | 2.03 |
| 25 secuencia · desde 6 s | campo256 | 0.60 | 1.10 | 8.60 | 0 % | 0.62 | — | — | 0.00 | 0.78 | 0.87 |
| 25 secuencia · desde 11 s | campo256 | 0.70 | 1.20 | 7.70 | 0 % | 0.62 | — | — | 0.00 | 0.78 | 0.84 |
| 26 final reactivo | campo256 | 0.50 | 0.90 | 27.90 | 0 % | 0.71 | — | — | 0.00 | 0.79 | 0.89 |
| 26 final reactivo · 20 s después | campo256 | 0.60 | 0.90 | 23.70 | 0 % | 0.67 | — | — | 0.00 | 0.79 | 0.88 |
| 24 previa | ss15 | 0.30 | 0.50 | 162.20 | 1.9 % | 3.28 | — | — | 0.00 | 3.10 | 3.56 |
| 25 secuencia · desde 0 s | ss15 | 4.00 | 4.90 | 18.20 | 0 % | 3.44 | — | — | 0.00 | 3.34 | 3.66 |
| 25 secuencia · desde 6 s | ss15 | 4.10 | 5.00 | 18.30 | 0 % | 3.49 | — | — | 0.00 | 3.29 | 3.55 |
| 25 secuencia · desde 11 s | ss15 | 4.10 | 5.10 | 18.60 | 0 % | 3.45 | — | — | 0.00 | 3.30 | 3.58 |
| 26 final reactivo | ss15 | 4.30 | 5.20 | 18.40 | 0 % | 3.67 | — | — | 0.00 | 3.41 | 3.66 |
| 26 final reactivo · 20 s después | ss15 | 4.30 | 5.40 | 18.60 | 0 % | 3.69 | — | — | 0.00 | 3.39 | 3.83 |
| 24 previa | ss1 | 0.30 | 0.60 | 153.50 | 1.9 % | 3.19 | — | — | 0.00 | 3.10 | 3.69 |
| 25 secuencia · desde 0 s | ss1 | 3.80 | 4.70 | 17.40 | 0 % | 3.28 | — | — | 0.00 | 3.12 | 3.38 |
| 25 secuencia · desde 6 s | ss1 | 3.90 | 4.80 | 16.50 | 0 % | 3.21 | — | — | 0.00 | 3.12 | 3.37 |
| 25 secuencia · desde 11 s | ss1 | 3.90 | 4.80 | 17.00 | 0 % | 3.26 | — | — | 0.00 | 3.15 | 3.32 |
| 26 final reactivo | ss1 | 4.10 | 5.00 | 20.70 | 0.1 % | 3.51 | — | — | 0.00 | 3.26 | 3.50 |
| 26 final reactivo · 20 s después | ss1 | 4.10 | 5.10 | 18.00 | 0 % | 3.56 | — | — | 0.00 | 3.26 | 3.57 |

## parte2

| caso | variante | real p50 | p95 | máx | >20 ms | CPU frame | serie p50 | serie p95 | GPU cómputo | GPU render | GPU p95 |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| vacía | base | 0.70 | 19.40 | 23.30 | 0.9 % | 0.55 | — | — | 0.00 | 4.17 | 4.85 |
| video completo | base | 0.60 | 19.40 | 25.30 | 0.9 % | 0.54 | — | — | 0.00 | 3.87 | 4.42 |
| 6 franjas de video | base | 0.60 | 19.50 | 21.60 | 1.6 % | 0.55 | — | — | 0.00 | 4.14 | 4.56 |
| 6 franjas Milky | base | 0.70 | 19.50 | 22.40 | 1.6 % | 0.55 | — | — | 0.00 | 2.25 | 4.72 |
| Milky completo · full1 | base | 0.70 | 19.60 | 24.90 | 0.9 % | 0.55 | — | — | 0.00 | 3.75 | 5.56 |
| Milky completo · full2 | base | 0.60 | 19.60 | 25.20 | 1.1 % | 0.53 | — | — | 0.00 | 3.16 | 4.85 |
| Milky completo · full3 | base | 0.70 | 19.70 | 21.50 | 1.1 % | 0.53 | — | — | 0.00 | 1.68 | 4.22 |
| Milky completo · fullsplash | base | 0.70 | 19.40 | 21.40 | 0.9 % | 0.53 | — | — | 0.00 | 3.98 | 5.86 |
| Milky completo · final + BOTÓN | base | 0.80 | 19.80 | 22.30 | 3.5 % | 0.66 | — | — | 0.00 | 2.19 | 5.35 |
| todo prendido | base | 0.80 | 19.80 | 23.40 | 3 % | 0.71 | — | — | 0.00 | 2.08 | 5.57 |
| 81 BOSQUE | base | 0.60 | 19.40 | 25.00 | 0.9 % | 0.49 | — | — | 0.00 | 2.54 | 3.42 |
| 82 INCENDIO | base | 0.70 | 19.60 | 22.90 | 0.9 % | 0.54 | — | — | 0.00 | 2.53 | 4.02 |
| 83 QUILOMBO (clip real a 180 bpm) | base | 0.90 | 20.30 | 22.40 | 7.8 % | 0.83 | — | — | 0.00 | 3.42 | 6.70 |

## Dónde se va la GPU (los casos más pesados)

**vacía** — 4.17 ms

- 1.201 ms · render 560×896 rgba8unorm (35.4 por frame)
- 1.193 ms · render 2688×896 rgba8unorm (8 por frame)
- 0.234 ms · render 896×504 rgba8unorm (11 por frame)
- 0.179 ms · render 2688×1008 rgba8unorm (3 por frame)
- 0.160 ms · render 280×448 rgba8unorm (11.5 por frame)
- 0.112 ms · render 896×504 rgba16float (1 por frame)
- 0.104 ms · render 1344×448 rgba8unorm (3 por frame)
- 0.082 ms · render 1920×1080 rgba8unorm (1 por frame)
- 0.071 ms · render 140×224 rgba8unorm (11.5 por frame)
- 0.067 ms · render 1×1 rgba8unorm (15.5 por frame)
- 0.057 ms · render 70×112 rgba8unorm (11.5 por frame)
- 0.054 ms · render 35×56 rgba8unorm (11.5 por frame)
- 0.053 ms · render 8×14 rgba8unorm (11.5 por frame)
- 0.052 ms · render 17×28 rgba8unorm (11.5 por frame)

**6 franjas de video** — 4.14 ms

- 0.884 ms · render 2688×896 rgba8unorm (8 por frame)
- 0.782 ms · render 560×896 rgba8unorm (34.4 por frame)
- 0.411 ms · render 2688×1008 rgba8unorm (8.1 por frame)
- 0.167 ms · render 896×504 rgba8unorm (11 por frame)
- 0.115 ms · render 280×448 rgba8unorm (11.1 por frame)
- 0.107 ms · render 2688×1008 bgra8unorm (0.8 por frame)
- 0.088 ms · render 1344×448 rgba8unorm (3 por frame)
- 0.072 ms · render 896×504 rgba16float (1 por frame)
- 0.065 ms · render 1920×1080 rgba8unorm (1 por frame)
- 0.048 ms · render 1×1 rgba8unorm (15.1 por frame)
- 0.047 ms · render 140×224 rgba8unorm (11.1 por frame)
- 0.045 ms · render 70×112 rgba8unorm (11.1 por frame)
- 0.037 ms · render 35×56 rgba8unorm (11.1 por frame)
- 0.036 ms · render 17×28 rgba8unorm (11.1 por frame)

**Milky completo · fullsplash** — 3.98 ms

- 1.460 ms · render 2688×896 rgba8unorm (9.4 por frame)
- 1.036 ms · render 560×896 rgba8unorm (33.5 por frame)
- 0.298 ms · render 2688×1008 rgba8unorm (4.1 por frame)
- 0.233 ms · render 896×504 rgba8unorm (11 por frame)
- 0.134 ms · render 1344×448 rgba8unorm (2.4 por frame)
- 0.129 ms · render 280×448 rgba8unorm (10.9 por frame)
- 0.100 ms · render 896×504 rgba16float (1 por frame)
- 0.075 ms · render 1920×1080 rgba8unorm (1 por frame)
- 0.071 ms · render 2688×1008 bgra8unorm (0.8 por frame)
- 0.064 ms · render 140×224 rgba8unorm (10.9 por frame)
- 0.060 ms · render 1×1 rgba8unorm (14.1 por frame)
- 0.051 ms · render 70×112 rgba8unorm (10.9 por frame)
- 0.047 ms · render 35×56 rgba8unorm (10.7 por frame)
- 0.046 ms · render 17×28 rgba8unorm (10.7 por frame)

**video completo** — 3.87 ms

- 1.205 ms · render 2688×896 rgba8unorm (8 por frame)
- 1.033 ms · render 560×896 rgba8unorm (34.6 por frame)
- 0.408 ms · render 2688×1008 rgba8unorm (4 por frame)
- 0.208 ms · render 896×504 rgba8unorm (11 por frame)
- 0.150 ms · render 2688×1008 bgra8unorm (0.8 por frame)
- 0.141 ms · render 280×448 rgba8unorm (11.2 por frame)
- 0.136 ms · render 1344×448 rgba8unorm (3 por frame)
- 0.095 ms · render 896×504 rgba16float (1 por frame)
- 0.080 ms · render 1920×1080 rgba8unorm (1 por frame)
- 0.063 ms · render 1×1 rgba8unorm (15.2 por frame)
- 0.058 ms · render 140×224 rgba8unorm (11.2 por frame)
- 0.048 ms · render 70×112 rgba8unorm (11.2 por frame)
- 0.044 ms · render 35×56 rgba8unorm (11.2 por frame)
- 0.044 ms · render 8×14 rgba8unorm (11.2 por frame)

**Milky completo · full1** — 3.75 ms

- 1.675 ms · render 2688×896 rgba8unorm (9.4 por frame)
- 0.917 ms · render 560×896 rgba8unorm (32.2 por frame)
- 0.295 ms · render 2688×1008 rgba8unorm (4.1 por frame)
- 0.221 ms · render 896×504 rgba8unorm (11 por frame)
- 0.162 ms · render 1344×448 rgba8unorm (3.5 por frame)
- 0.119 ms · render 280×448 rgba8unorm (10.5 por frame)
- 0.104 ms · render 2688×1008 bgra8unorm (0.8 por frame)
- 0.097 ms · render 896×504 rgba16float (1 por frame)
- 0.078 ms · render 1920×1080 rgba8unorm (1 por frame)
- 0.060 ms · render 1×1 rgba8unorm (14.9 por frame)
- 0.054 ms · render 140×224 rgba8unorm (10.5 por frame)
- 0.045 ms · render 70×112 rgba8unorm (10.5 por frame)
- 0.042 ms · render 35×56 rgba8unorm (10.5 por frame)
- 0.042 ms · render 17×28 rgba8unorm (10.5 por frame)

**12 Flujo azul que sube** — 3.69 ms

- 1.823 ms · render 2688×1008 rgba16float MSAA×4 MRT×3 (1 por frame)
- 1.482 ms · cómputo (1 por frame)
- 0.186 ms · render 2688×1008 bgra8unorm (1 por frame)
- 0.122 ms · render 1344×504 rgba8unorm (1 por frame)
- 0.057 ms · render 1344×504 rgba16float (4 por frame)
- 0.016 ms · render 672×252 rgba16float (2 por frame)
- 0.011 ms · render 336×126 rgba16float (2 por frame)
- 0.009 ms · render 168×63 rgba16float (2 por frame)
- 0.008 ms · render 84×32 rgba16float (2 por frame)

**13 Caja + rojos (turbulencia)** — 3.61 ms

- 1.903 ms · render 2688×1008 rgba16float MSAA×4 MRT×3 (1 por frame)
- 1.388 ms · cómputo (1 por frame)
- 0.151 ms · render 2688×1008 bgra8unorm (1 por frame)
- 0.097 ms · render 1344×504 rgba8unorm (1 por frame)
- 0.053 ms · render 1344×504 rgba16float (4 por frame)
- 0.016 ms · render 672×252 rgba16float (2 por frame)
- 0.011 ms · render 336×126 rgba16float (2 por frame)
- 0.009 ms · render 168×63 rgba16float (2 por frame)
- 0.008 ms · render 84×32 rgba16float (2 por frame)

**11 Piso + palitos rojos** — 3.57 ms

- 1.874 ms · render 2688×1008 rgba16float MSAA×4 MRT×3 (1 por frame)
- 1.374 ms · cómputo (1 por frame)
- 0.147 ms · render 2688×1008 bgra8unorm (1 por frame)
- 0.096 ms · render 1344×504 rgba8unorm (1 por frame)
- 0.053 ms · render 1344×504 rgba16float (4 por frame)
- 0.016 ms · render 672×252 rgba16float (2 por frame)
- 0.011 ms · render 336×126 rgba16float (2 por frame)
- 0.009 ms · render 168×63 rgba16float (2 por frame)
- 0.008 ms · render 84×32 rgba16float (2 por frame)

## Fluids: el solver (CPU, en un Worker)

| caso | variante | partículas | solver Hz | ms por paso | ida y vuelta | escala | campo |
|---|---|---:|---:|---:|---:|---:|---:|
| 24 previa | base | 0 | 0 | 0.00 | 0.00 | 2 | 1024 |
| 25 secuencia · desde 0 s | base | 5598 | 161.3 | 2.40 | 5.00 | 2 | 1024 |
| 25 secuencia · desde 6 s | base | 9594 | 138.7 | 4.60 | 23.90 | 2 | 1024 |
| 25 secuencia · desde 11 s | base | 14094 | 91 | 7.80 | 9.40 | 2 | 1024 |
| 26 final reactivo | base | 14094 | 93.3 | 6.80 | 16.20 | 2 | 1024 |
| 26 final reactivo · 20 s después | base | 14094 | 94.3 | 7.60 | 9.80 | 2 | 1024 |
| 24 previa | campo512 | 0 | 0 | 0.00 | 12.00 | 2 | 512 |
| 25 secuencia · desde 0 s | campo512 | 5832 | 273 | 2.70 | 4.20 | 2 | 512 |
| 25 secuencia · desde 6 s | campo512 | 11628 | 163.7 | 5.60 | 6.30 | 2 | 512 |
| 25 secuencia · desde 11 s | campo512 | 14076 | 116 | 8.90 | 9.70 | 2 | 512 |
| 26 final reactivo | campo512 | 14076 | 106.7 | 7.00 | 10.00 | 2 | 512 |
| 26 final reactivo · 20 s después | campo512 | 14076 | 105 | 12.70 | 14.60 | 2 | 512 |
| 24 previa | campo512ss15 | 0 | 0 | 0.00 | 10.00 | 1.5 | 512 |
| 25 secuencia · desde 0 s | campo512ss15 | 6084 | 297.7 | 2.80 | 3.10 | 1.5 | 512 |
| 25 secuencia · desde 6 s | campo512ss15 | 11934 | 156.3 | 5.90 | 9.20 | 1.5 | 512 |
| 25 secuencia · desde 11 s | campo512ss15 | 14058 | 112 | 8.90 | 10.00 | 1.5 | 512 |
| 26 final reactivo | campo512ss15 | 14058 | 111 | 6.70 | 8.60 | 1.5 | 512 |
| 26 final reactivo · 20 s después | campo512ss15 | 14058 | 113.3 | 10.90 | 14.00 | 1.5 | 512 |
| 24 previa | campo256 | 0 | 0 | 0.00 | 7.10 | 2 | 256 |
| 25 secuencia · desde 0 s | campo256 | 7956 | 162.7 | 3.40 | 3.70 | 2 | 256 |
| 25 secuencia · desde 6 s | campo256 | 14094 | 135 | 7.10 | 8.20 | 2 | 256 |
| 25 secuencia · desde 11 s | campo256 | 14094 | 119.3 | 9.10 | 12.50 | 2 | 256 |
| 26 final reactivo | campo256 | 14094 | 91.7 | 7.80 | 13.70 | 2 | 256 |
| 26 final reactivo · 20 s después | campo256 | 14094 | 109.3 | 7.10 | 15.20 | 2 | 256 |
| 24 previa | ss15 | 0 | 0 | 0.00 | 26.10 | 1.5 | 1024 |
| 25 secuencia · desde 0 s | ss15 | 5256 | 212.3 | 2.20 | 14.10 | 1.5 | 1024 |
| 25 secuencia · desde 6 s | ss15 | 10224 | 141.7 | 4.80 | 8.70 | 1.5 | 1024 |
| 25 secuencia · desde 11 s | ss15 | 14112 | 103.3 | 7.50 | 8.70 | 1.5 | 1024 |
| 26 final reactivo | ss15 | 14112 | 97 | 7.20 | 9.00 | 1.5 | 1024 |
| 26 final reactivo · 20 s después | ss15 | 14112 | 98.7 | 7.30 | 8.20 | 1.5 | 1024 |
| 24 previa | ss1 | 0 | 0 | 0.00 | 7.60 | 1 | 1024 |
| 25 secuencia · desde 0 s | ss1 | 5292 | 221 | 2.80 | 16.90 | 1 | 1024 |
| 25 secuencia · desde 6 s | ss1 | 10476 | 145.7 | 4.90 | 8.70 | 1 | 1024 |
| 25 secuencia · desde 11 s | ss1 | 14202 | 106.7 | 8.00 | 10.10 | 1 | 1024 |
| 26 final reactivo | ss1 | 14202 | 99 | 7.00 | 17.20 | 1 | 1024 |
| 26 final reactivo · 20 s después | ss1 | 14202 | 101 | 7.30 | 8.50 | 1 | 1024 |
