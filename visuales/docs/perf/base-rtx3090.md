# Banco del show · rtx3090 · 2026-12-09 19:27

- GPU: NVIDIA GeForce RTX 3090 (nvidia · ampere)
- Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36
- Headless · rAF 57/s · buffer 2688×1008 · dpr 1 · ventana 2688×1008
- timestamp-query: sí · texturas BC: sí
- Tiempos en ms. real = intervalo entre frames con el motor intacto; serie = un frame completo esperando a la GPU; gpu = timestamp queries.

## parte1

| caso | variante | real p50 | p95 | máx | >20 ms | CPU frame | serie p50 | serie p95 | GPU cómputo | GPU render | GPU p95 |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 Placa de advertencia | base | 17.90 | 18.30 | 18.50 | 0 % | 0.43 | 4.90 | 6.90 | 4.72 | 0.40 | 7.22 |
| 2 Marco + línea móvil | base | 17.90 | 18.40 | 19.00 | 0 % | 0.42 | 7.90 | 10.00 | 4.94 | 0.26 | 7.29 |
| 3 Grilla gruesa por bloque | base | 17.90 | 18.30 | 18.70 | 0 % | 0.41 | 7.60 | 9.80 | 4.93 | 0.20 | 7.18 |
| 4 Grillas finas | base | 17.90 | 18.30 | 18.70 | 0 % | 0.41 | 7.90 | 9.90 | 4.96 | 0.12 | 7.19 |
| 5 Grillas finas (negativa de la 4) | base | 17.90 | 18.40 | 18.80 | 0 % | 0.40 | 7.90 | 9.80 | 4.83 | 0.12 | 7.06 |
| 6 Grillas + barridos | base | 17.90 | 18.30 | 18.80 | 0 % | 0.41 | 7.80 | 10.00 | 4.98 | 0.18 | 7.26 |
| 7 Piso con fuga (+ grilla) | base | 17.90 | 18.60 | 19.10 | 0 % | 0.85 | 5.90 | 10.80 | 3.33 | 0.92 | 5.03 |
| 8 Piso + barridos | base | 17.90 | 18.40 | 19.10 | 0 % | 0.87 | 6.80 | 10.80 | 2.75 | 0.34 | 5.87 |
| 9 Piso rápido + grilla gruesa | base | 17.90 | 18.50 | 20.00 | 0 % | 0.89 | 5.90 | 10.70 | 2.60 | 0.36 | 5.55 |
| 10 Caja + palitos blancos | base | 17.90 | 18.40 | 18.90 | 0 % | 0.84 | 7.90 | 9.90 | 0.37 | 1.28 | 4.32 |
| 11 Piso + palitos rojos | base | 17.90 | 18.40 | 18.90 | 0 % | 0.81 | 8.00 | 9.90 | 1.40 | 2.46 | 5.69 |
| 12 Flujo azul que sube | base | 18.00 | 18.60 | 20.30 | 0.4 % | 0.84 | 7.90 | 9.80 | 2.56 | 2.97 | 6.16 |
| 13 Caja + rojos (turbulencia) | base | 17.90 | 18.40 | 19.40 | 0 % | 0.81 | 8.00 | 9.80 | 2.58 | 3.10 | 6.31 |
| 14 Rueda azul (empuja a la izquierda) | base | 17.90 | 18.60 | 19.60 | 0 % | 0.84 | 8.00 | 9.90 | 1.61 | 4.00 | 6.19 |
| 15 Rueda azul (empuja a la derecha) | base | 17.90 | 18.50 | 19.30 | 0 % | 0.83 | 8.00 | 9.90 | 1.75 | 3.88 | 6.33 |
| 16 Caja + rayos | base | 18.00 | 18.50 | 19.40 | 0 % | 1.25 | 5.10 | 7.00 | 1.95 | 3.25 | 5.88 |
| 17 Caja a la izquierda + rayos | base | 17.90 | 18.50 | 19.20 | 0 % | 1.13 | 5.00 | 6.80 | 1.74 | 3.52 | 6.16 |
| 18 Caja a la derecha + rayos | base | 17.90 | 18.60 | 19.20 | 0 % | 1.16 | 5.00 | 6.90 | 1.93 | 3.39 | 5.99 |
| 19 Caja frontal ancha | base | 17.90 | 18.50 | 19.30 | 0 % | 1.11 | 5.00 | 6.90 | 2.40 | 3.14 | 6.32 |
| 20 Partículas libres + atractor | base | 17.90 | 18.50 | 20.60 | 0.4 % | 1.12 | 5.30 | 7.00 | 2.28 | 2.98 | 5.96 |
| 21 Torbellino | base | 18.00 | 18.50 | 18.70 | 0 % | 1.08 | 4.20 | 6.90 | 2.38 | 2.92 | 6.07 |
| 22 Torbellino en la caja | base | 17.90 | 18.50 | 18.80 | 0 % | 1.06 | 5.10 | 7.00 | 2.01 | 3.33 | 6.04 |
| 23 A punto de explotar | base | 17.90 | 18.50 | 19.10 | 0 % | 1.08 | 8.00 | 10.00 | 1.52 | 2.19 | 5.72 |
| 27 Libre 4 | base | 18.00 | 18.30 | 18.80 | 0 % | 0.30 | 7.90 | 9.80 | 5.10 | 0.10 | 7.03 |
| 28 Libre 5 | base | 17.90 | 18.30 | 18.70 | 0 % | 0.29 | 7.80 | 10.00 | 5.39 | 0.10 | 7.47 |
| 29 Libre 6 | base | 17.90 | 18.20 | 18.50 | 0 % | 0.30 | 7.80 | 9.10 | 5.19 | 0.10 | 7.22 |

## fluids

| caso | variante | real p50 | p95 | máx | >20 ms | CPU frame | serie p50 | serie p95 | GPU cómputo | GPU render | GPU p95 |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 24 previa | base | 18.00 | 18.20 | 20.00 | 0 % | 0.39 | 7.00 | 7.60 | 0.00 | 6.35 | 7.19 |
| 25 secuencia · desde 0 s | base | 17.90 | 18.30 | 18.80 | 0 % | 0.61 | 7.00 | 8.40 | 0.00 | 6.34 | 7.18 |
| 25 secuencia · desde 13 s | base | 18.00 | 18.30 | 18.60 | 0 % | 0.72 | 7.30 | 8.30 | 0.00 | 6.45 | 7.26 |
| 25 secuencia · desde 25 s | base | 18.00 | 18.30 | 18.80 | 0 % | 0.71 | 7.10 | 8.50 | 0.00 | 6.44 | 7.27 |
| 25 secuencia · desde 38 s | base | 18.00 | 18.30 | 18.70 | 0 % | 0.71 | 7.10 | 8.50 | 0.00 | 6.49 | 7.29 |
| 25 secuencia · desde 50 s | base | 17.90 | 18.20 | 18.40 | 0 % | 0.71 | 7.20 | 8.60 | 0.00 | 6.51 | 7.34 |
| 25 secuencia · desde 62 s | base | 18.00 | 18.30 | 19.40 | 0 % | 0.77 | 7.20 | 8.60 | 0.00 | 6.40 | 7.11 |
| 25 secuencia · desde 75 s | base | 17.90 | 18.30 | 18.60 | 0 % | 0.68 | 7.10 | 8.50 | 0.00 | 6.41 | 7.25 |
| 25 secuencia · desde 87 s | base | 18.00 | 18.20 | 18.50 | 0 % | 0.79 | 7.20 | 8.70 | 0.00 | 6.39 | 7.26 |
| 25 secuencia · desde 100 s | base | 18.00 | 18.30 | 18.50 | 0 % | 0.76 | 7.10 | 8.40 | 0.00 | 6.40 | 7.22 |
| 25 secuencia · desde 112 s | base | 18.00 | 18.30 | 18.70 | 0 % | 0.67 | 7.00 | 8.30 | 0.00 | 6.40 | 7.22 |
| 25 secuencia · desde 124 s | base | 18.00 | 18.30 | 18.80 | 0 % | 0.73 | 7.00 | 8.40 | 0.00 | 6.35 | 7.19 |
| 25 secuencia · desde 137 s | base | 18.00 | 18.30 | 18.90 | 0 % | 0.67 | 7.10 | 8.30 | 0.00 | 6.41 | 7.10 |
| 26 final reactivo | base | 18.00 | 18.30 | 18.70 | 0 % | 0.83 | 8.00 | 8.60 | 0.00 | 6.38 | 7.20 |
| 26 final reactivo · 20 s después | base | 17.90 | 18.30 | 36.00 | 0.4 % | 0.87 | 7.00 | 8.20 | 0.00 | 6.43 | 7.25 |

## parte2

| caso | variante | real p50 | p95 | máx | >20 ms | CPU frame | serie p50 | serie p95 | GPU cómputo | GPU render | GPU p95 |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| vacía | base | 18.00 | 19.30 | 24.00 | 2.6 % | 1.27 | 14.90 | 18.30 | 0.00 | 3.74 | 4.40 |
| video completo | base | 17.90 | 18.80 | 21.60 | 1.5 % | 1.23 | 10.80 | 19.70 | 0.00 | 4.13 | 4.73 |
| 6 franjas de video | base | 18.00 | 18.80 | 22.00 | 1.1 % | 1.24 | 10.90 | 18.30 | 0.00 | 4.15 | 4.77 |
| 6 franjas Milky | base | 18.00 | 18.80 | 21.70 | 1.5 % | 1.25 | 15.00 | 18.30 | 0.00 | 3.88 | 4.42 |
| Milky completo · full1 | base | 17.90 | 18.90 | 20.90 | 0.7 % | 1.23 | 15.10 | 18.90 | 0.00 | 4.41 | 5.75 |
| Milky completo · full2 | base | 18.00 | 18.60 | 22.00 | 0.7 % | 1.20 | 14.80 | 18.40 | 0.00 | 3.47 | 5.45 |
| Milky completo · full3 | base | 18.00 | 18.70 | 22.80 | 0.7 % | 1.20 | 15.10 | 18.90 | 0.00 | 4.41 | 5.78 |
| Milky completo · fullsplash | base | 17.90 | 18.70 | 21.10 | 1.8 % | 1.21 | 14.40 | 17.80 | 0.00 | 3.66 | 5.43 |
| Milky completo · final + BOTÓN | base | 17.90 | 19.90 | 22.00 | 4.4 % | 1.61 | 20.30 | 27.70 | 0.00 | 5.40 | 5.83 |
| todo prendido | base | 17.90 | 19.60 | 24.70 | 2.2 % | 1.60 | 20.70 | 29.70 | 0.00 | 5.17 | 6.09 |
| 81 BOSQUE | base | 17.90 | 18.70 | 20.70 | 1.8 % | 1.27 | 13.40 | 17.00 | 0.00 | 3.12 | 3.99 |
| 82 INCENDIO | base | 17.90 | 18.60 | 23.80 | 1.1 % | 1.26 | 13.40 | 19.20 | 0.00 | 2.97 | 4.30 |
| 83 QUILOMBO (clip real a 180 bpm) | base | 17.90 | 19.60 | 22.80 | 3.3 % | 1.84 | 17.10 | 27.30 | 0.00 | 2.95 | 3.59 |

## Dónde se va la GPU (los casos más pesados)

**13 Caja + rojos (turbulencia)** — 5.68 ms

- 2.627 ms · render 2688×1008 rgba16float MSAA×4 MRT×3 (1 por frame)
- 2.528 ms · cómputo (1 por frame)
- 0.212 ms · render 2688×1008 bgra8unorm (1 por frame)
- 0.154 ms · render 1344×504 rgba8unorm (1 por frame)
- 0.088 ms · render 1344×504 rgba16float (4 por frame)
- 0.024 ms · render 672×252 rgba16float (2 por frame)
- 0.017 ms · render 336×126 rgba16float (2 por frame)
- 0.014 ms · render 168×63 rgba16float (2 por frame)
- 0.013 ms · render 84×32 rgba16float (2 por frame)

**15 Rueda azul (empuja a la derecha)** — 5.64 ms

- 3.119 ms · render 2688×1008 rgba16float MSAA×4 MRT×3 (1 por frame)
- 1.805 ms · cómputo (1 por frame)
- 0.333 ms · render 2688×1008 bgra8unorm (1 por frame)
- 0.280 ms · render 1344×504 rgba8unorm (1 por frame)
- 0.085 ms · render 1344×504 rgba16float (4 por frame)
- 0.025 ms · render 672×252 rgba16float (2 por frame)
- 0.017 ms · render 336×126 rgba16float (2 por frame)
- 0.014 ms · render 168×63 rgba16float (2 por frame)
- 0.014 ms · render 84×32 rgba16float (2 por frame)

**14 Rueda azul (empuja a la izquierda)** — 5.60 ms

- 3.200 ms · render 2688×1008 rgba16float MSAA×4 MRT×3 (1 por frame)
- 1.667 ms · cómputo (1 por frame)
- 0.343 ms · render 2688×1008 bgra8unorm (1 por frame)
- 0.289 ms · render 1344×504 rgba8unorm (1 por frame)
- 0.087 ms · render 1344×504 rgba16float (4 por frame)
- 0.025 ms · render 672×252 rgba16float (2 por frame)
- 0.018 ms · render 336×126 rgba16float (2 por frame)
- 0.015 ms · render 168×63 rgba16float (2 por frame)
- 0.014 ms · render 84×32 rgba16float (2 por frame)

**19 Caja frontal ancha** — 5.56 ms

- 2.648 ms · render 2688×1008 rgba16float MSAA×4 MRT×3 (1 por frame)
- 2.354 ms · cómputo (1 por frame)
- 0.265 ms · render 2688×1008 bgra8unorm (1 por frame)
- 0.182 ms · render 1344×504 rgba8unorm (1 por frame)
- 0.094 ms · render 1344×504 rgba16float (4 por frame)
- 0.025 ms · render 672×252 rgba16float (2 por frame)
- 0.017 ms · render 336×126 rgba16float (2 por frame)
- 0.014 ms · render 168×63 rgba16float (2 por frame)
- 0.013 ms · render 84×32 rgba16float (2 por frame)

**12 Flujo azul que sube** — 5.53 ms

- 2.579 ms · cómputo (1 por frame)
- 2.431 ms · render 2688×1008 rgba16float MSAA×4 MRT×3 (1 por frame)
- 0.236 ms · render 2688×1008 bgra8unorm (1 por frame)
- 0.170 ms · render 1344×504 rgba8unorm (1 por frame)
- 0.093 ms · render 1344×504 rgba16float (4 por frame)
- 0.024 ms · render 672×252 rgba16float (2 por frame)
- 0.017 ms · render 336×126 rgba16float (2 por frame)
- 0.014 ms · render 168×63 rgba16float (2 por frame)
- 0.013 ms · render 84×32 rgba16float (2 por frame)

**28 Libre 5** — 5.49 ms

- 5.529 ms · cómputo (1 por frame)
- 0.101 ms · render 2688×1008 bgra8unorm (1 por frame)

**Milky completo · final + BOTÓN** — 5.40 ms

- 2.317 ms · render 2688×840 rgba8unorm (14.8 por frame)
- 0.914 ms · render 560×896 rgba8unorm (31 por frame)
- 0.701 ms · render 896×504 rgba8unorm (33 por frame)
- 0.307 ms · render 896×504 rgba16float (3 por frame)
- 0.198 ms · render 1344×420 rgba8unorm (3 por frame)
- 0.111 ms · render 280×448 rgba8unorm (10 por frame)
- 0.081 ms · render 1920×1080 rgba8unorm (1 por frame)
- 0.076 ms · render 1×1 rgba8unorm (18 por frame)
- 0.067 ms · render 672×224 rgba8unorm (5.2 por frame)
- 0.060 ms · render 140×224 rgba8unorm (10 por frame)
- 0.048 ms · render 70×112 rgba8unorm (10 por frame)
- 0.044 ms · render 35×56 rgba8unorm (10 por frame)
- 0.044 ms · render 17×28 rgba8unorm (10 por frame)
- 0.043 ms · render 8×14 rgba8unorm (10 por frame)

**21 Torbellino** — 5.32 ms

- 2.376 ms · cómputo (1 por frame)
- 2.294 ms · render 2688×1008 rgba16float MSAA×4 MRT×3 (1 por frame)
- 0.269 ms · render 2688×1008 bgra8unorm (1 por frame)
- 0.182 ms · render 1344×504 rgba8unorm (1 por frame)
- 0.085 ms · render 1344×504 rgba16float (4 por frame)
- 0.025 ms · render 672×252 rgba16float (2 por frame)
- 0.018 ms · render 336×126 rgba16float (2 por frame)
- 0.015 ms · render 168×63 rgba16float (2 por frame)
- 0.014 ms · render 84×32 rgba16float (2 por frame)

## Fluids: el solver (CPU, en un Worker)

| caso | variante | partículas | solver Hz | ms por paso | ida y vuelta | escala | campo |
|---|---|---:|---:|---:|---:|---:|---:|
| 24 previa | base | 0 | 0 | 0.00 | 0.00 | 2 | 1024 |
| 25 secuencia · desde 0 s | base | 8424 | 56 | 9.40 | 9.50 | 2 | 1024 |
| 25 secuencia · desde 13 s | base | 14778 | 51.2 | 19.30 | 19.40 | 2 | 1024 |
| 25 secuencia · desde 25 s | base | 14778 | 53.6 | 18.00 | 18.10 | 2 | 1024 |
| 25 secuencia · desde 38 s | base | 15102 | 49.4 | 19.80 | 19.80 | 2 | 1024 |
| 25 secuencia · desde 50 s | base | 17010 | 43 | 26.70 | 26.80 | 2 | 1024 |
| 25 secuencia · desde 62 s | base | 17766 | 43.4 | 21.60 | 21.80 | 2 | 1024 |
| 25 secuencia · desde 75 s | base | 17766 | 29.8 | 26.60 | 26.80 | 2 | 1024 |
| 25 secuencia · desde 87 s | base | 17766 | 40.2 | 28.80 | 29.10 | 2 | 1024 |
| 25 secuencia · desde 100 s | base | 17766 | 34 | 28.70 | 28.90 | 2 | 1024 |
| 25 secuencia · desde 112 s | base | 17766 | 25.8 | 49.40 | 49.50 | 2 | 1024 |
| 25 secuencia · desde 124 s | base | 19386 | 22.2 | 46.80 | 47.00 | 2 | 1024 |
| 25 secuencia · desde 137 s | base | 19386 | 21.8 | 44.40 | 44.60 | 2 | 1024 |
| 26 final reactivo | base | 20088 | 31.2 | 29.20 | 29.30 | 2 | 1024 |
| 26 final reactivo · 20 s después | base | 20088 | 32 | 31.20 | 31.30 | 2 | 1024 |
