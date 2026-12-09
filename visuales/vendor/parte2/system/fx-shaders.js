/**
 * Pasadas de impulsos sobre la imagen ya compuesta (extensión web, no vvvv).
 * Se concatenan después de shaderSource: comparten Params (a,b,c,d), texA/texB
 * y los samplers. No usan texC.
 *
 * Dos pasadas, porque 16 floats de uniforms no alcanzan para todo y porque el
 * orden importa: primero se recorta/desplaza la GEOMETRÍA (cortes, franjas,
 * bloques, mosaico, espejo, congelado) y después se opera el COLOR (negativo,
 * umbral, posterizado, líneas, ruido, blanco/negro total). Así un negativo cae
 * sobre la imagen ya cortada y el borde del corte queda duro.
 *
 * Todo es blanco/negro y geométrico a propósito (referencia Ikeda): no hay
 * desenfoque, ni RGB shift, ni suavizados. Los offsets se cuantizan a píxeles
 * enteros para que los bordes se lean como cortes de dato, no como deriva.
 *
 * fx_geomFrag  texA = imagen compuesta, texB = frame congelado (hold)
 *   a = [cutAmount, cutAxis, cutPosition, cutMode]
 *       cutAxis 0: la línea de corte es vertical (x = cutPosition) y las dos
 *       mitades se desplazan en Y en sentidos opuestos; 1: línea horizontal y
 *       las mitades se desplazan en X. cutMode 0 = desplazar, 1 = intercambiar
 *       mitades, 2 = espejar la segunda mitad sobre la primera.
 *   b = [sliceAmount, sliceCount, sliceSeed, sliceAxis]
 *       bandas paralelas (sliceCount) con un offset propio en múltiplos de 56 px (la
 *       grilla de bloques cierra al terminar); sliceAmount está en unidades de 56 px.
 *       axis 0 = bandas horizontales que se corren en X, 1 = verticales que se corren en Y;
 *       2/3 = DESGARRO horizontal/vertical: sólo ≈3 bandas, corridas exactamente sliceAmount.
 *       sliceSeed < 0 = TERCIOS: sólo la banda del medio se corre, exactamente sliceAmount unidades.
 *   c = [pixelSize, mirrorMode, permuteAmount, permuteSeed]
 *       pixelSize en px (0 = off); mirrorMode 0 off, 1 izquierda→derecha,
 *       2 derecha→izquierda, 3 arriba→abajo; permuteAmount = fracción de los seis
 *       bloques de 448 px que muestran el contenido del bloque vecino (salto seco,
 *       nada se escala), elegidos por permuteSeed.
 *   d = [freezeMix, shiftX, shiftY, freezeStripeMask]
 *       freezeStripeMask: bits 0..5 = qué bloques toman el frame congelado; 0 = todos.
 *
 * fx_colorFrag texA = salida de fx_geomFrag
 *   a = [invertAmount, invertStripeMask, thresholdAmount, thresholdLevel]
 *       invertStripeMask: bits 0..5 = qué bloques de 448 px se invierten; 0 = todos.
 *   b = [posterizeLevels, monoAmount, scanAmount, scanPeriodPx]
 *   c = [whiteFlash, blackAmount, noiseAmount, noiseSeed]
 *   d = [noiseScalePx, noiseStripeMask, blackStripeMask, barcodeColumnPx]
 *       barcodeColumnPx > 0: cada columna de ese ancho toma la luminancia media de
 *       toda su altura y se umbraliza a .5 (la imagen como código de barras de sí misma).
 */
export const fxShaderSource = /* wgsl */ `
fn fx_hash21(p: vec2f) -> f32 {
  var q = fract(p * vec2f(123.34, 456.21));
  q += dot(q, q + vec2f(45.32));
  return fract(q.x * q.y);
}

fn fx_stripeSelected(mask: f32, uvx: f32) -> bool {
  let bits = u32(max(mask, 0.0));
  if (bits == 0u) { return true; }
  let stripe = u32(clamp(floor(uvx * 6.0), 0.0, 5.0));
  return ((bits >> stripe) & 1u) == 1u;
}

@fragment fn fx_geomFrag(input: VertexOutput) -> @location(0) vec4f {
  let dims = vec2f(textureDimensions(texA));
  let px = 1.0 / dims;
  var uv = input.uv;

  // Corte a la mitad: dos mitades rígidas, borde duro, offset entero en píxeles. a.x es la
  // fracción de la dimensión que se corre (con signo: qué mitad va hacia dónde).
  if (abs(params.a.x) > 0.0) {
    let axis = params.a.y;
    let position = clamp(params.a.z, 0.02, 0.98);
    let coordinate = select(uv.x, uv.y, axis > 0.5);
    let second = coordinate >= position;
    let offset = sign(params.a.x) * floor(abs(params.a.x) * select(dims.y, dims.x, axis > 0.5)) * select(px.y, px.x, axis > 0.5);
    if (params.a.w < 0.5) {
      let sign = select(-1.0, 1.0, second);
      if (axis > 0.5) { uv.x += sign * offset; } else { uv.y += sign * offset; }
    } else if (params.a.w < 1.5) {
      // Intercambio: la primera mitad muestra la segunda y viceversa (misma extensión).
      if (axis > 0.5) { uv.y = select(uv.y + (1.0 - position), uv.y - position, second); }
      else { uv.x = select(uv.x + (1.0 - position), uv.x - position, second); }
    } else if (second) {
      if (axis > 0.5) { uv.y = 2.0 * position - uv.y; } else { uv.x = 2.0 * position - uv.x; }
    }
  }

  // Franjas: bandas paralelas con offset propio; la mitad de las bandas se queda quieta.
  if (abs(params.b.x) > 0.0 && params.b.y >= 1.0) {
    let count = floor(params.b.y);
    let tear = params.b.w >= 2.0;
    let vertical = select(params.b.w > 0.5, params.b.w >= 3.0, tear);
    let along = select(uv.y, uv.x, vertical);
    let band = floor(along * count);
    if (tear) {
      // Desgarro: pocas bandas (≈3 de 42) corridas exactamente sliceAmount unidades, con el
      // sentido alternado por banda. La semilla la cambia el controlador por semicorchea.
      let r = fx_hash21(vec2f(band, params.b.z));
      if (r < 3.0 / count) {
        let direction = select(-1.0, 1.0, fract(r * 31.0) > 0.5);
        let magnitude = floor(abs(params.b.x) + 0.5) * 56.0;
        if (vertical) { uv.y += direction * magnitude * px.y; } else { uv.x += direction * magnitude * px.x; }
      }
    } else if (params.b.z < 0.0) {
      // Tercios: sólo la banda central, corrida exactamente sliceAmount unidades de 56 px
      // (8 = un bloque), con el signo de sliceAmount.
      if (band == floor(count * 0.5)) {
        let exact = sign(params.b.x) * floor(abs(params.b.x) + 0.5) * 56.0 * select(px.x, px.y, params.b.w > 0.5);
        if (params.b.w > 0.5) { uv.y += exact; } else { uv.x += exact; }
      }
    } else {
    let r = fx_hash21(vec2f(band, params.b.z));
    let moving = fx_hash21(vec2f(band + 17.0, params.b.z)) > 0.5;
    if (moving) {
      let direction = select(-1.0, 1.0, r > 0.5);
      // Offsets en múltiplos de 56 px (448 / 8): después del impulso la grilla de bloques cierra.
      let units = floor(params.b.x * (0.25 + 0.75 * fract(r * 7.0)) + 0.5);
      let magnitude = units * 56.0;
      if (params.b.w > 0.5) { uv.y += direction * magnitude * px.y; } else { uv.x += direction * magnitude * px.x; }
    }
    }
  }

  // Permutación: un bloque de 448 px muestra el contenido del vecino (izquierda o
  // derecha, con vuelta en los extremos). La grilla no se mueve; se mueve lo de adentro.
  if (params.c.z > 0.0) {
    let block = floor(uv.x * 6.0);
    let r = fx_hash21(vec2f(block, params.c.w));
    if (r < params.c.z) {
      let delta = select(-1.0, 1.0, fract(r * 13.0) > 0.5);
      var neighbor = block + delta;
      if (neighbor < 0.0) { neighbor = 5.0; } else if (neighbor > 5.0) { neighbor = 0.0; }
      uv.x += (neighbor - block) / 6.0;
    }
  }

  // Espejo de una mitad sobre la otra.
  if (params.c.y > 0.5 && params.c.y < 1.5 && uv.x > 0.5) { uv.x = 1.0 - uv.x; }
  else if (params.c.y >= 1.5 && params.c.y < 2.5 && uv.x < 0.5) { uv.x = 1.0 - uv.x; }
  else if (params.c.y >= 2.5 && uv.y > 0.5) { uv.y = 1.0 - uv.y; }

  // Mosaico: cuantiza a bloques enteros de píxeles.
  if (params.c.x >= 2.0) {
    let block = vec2f(params.c.x) * px;
    uv = (floor(uv / block) + vec2f(0.5)) * block;
  }

  // Salto de cuadro entero, cuantizado a píxeles.
  uv += floor(params.d.yz * dims) * px;

  // Fuera de la imagen queda NEGRO (no se estira ni se repite): el corte tiene que verse.
  if (any(uv < vec2f(0.0)) || any(uv > vec2f(1.0))) { return vec4f(0.0, 0.0, 0.0, 1.0); }
  let live = textureSampleLevel(texA, clampSampler, uv, 0.0);
  if (params.d.x > 0.0 && fx_stripeSelected(params.d.w, input.uv.x)) {
    let held = textureSampleLevel(texB, clampSampler, uv, 0.0);
    return vec4f(mix(live.rgb, held.rgb, clamp(params.d.x, 0.0, 1.0)), 1.0);
  }
  return vec4f(live.rgb, 1.0);
}

@fragment fn fx_colorFrag(input: VertexOutput) -> @location(0) vec4f {
  let dims = vec2f(textureDimensions(texA));
  var color = textureSampleLevel(texA, clampSampler, input.uv, 0.0).rgb;
  let luma = dot(color, vec3f(0.2126, 0.7152, 0.0722));

  // Código de barras: la columna entera vale la luminancia media de su altura (16 tomas).
  // Umbralizar esa media a .5 daba bloques enteros blancos o negros (dentro de un video las
  // columnas son casi iguales); leer el DECIMAL de la media × 12 alterna barras finas que
  // siguen el perfil de la imagen columna a columna. Blanco o negro de arriba a abajo; el
  // ancho de columna divide 448.
  if (params.d.w >= 1.0) {
    let column = (floor(input.uv.x * dims.x / params.d.w) + 0.5) * params.d.w / dims.x;
    var sum = 0.0;
    for (var i = 0; i < 16; i += 1) {
      let sample = textureSampleLevel(texA, clampSampler, vec2f(column, (f32(i) + 0.5) / 16.0), 0.0).rgb;
      sum += dot(sample, vec3f(0.2126, 0.7152, 0.0722));
    }
    color = vec3f(select(0.0, 1.0, fract(sum / 16.0 * 12.0) >= 0.5));
  }

  // Monocromo (para que los impulsos lean en blanco y negro sobre video en color).
  if (params.b.y > 0.0) { color = mix(color, vec3f(luma), clamp(params.b.y, 0.0, 1.0)); }

  // Umbral: binario duro, sin dither. Nivel en params.a.w.
  if (params.a.z > 0.0) {
    let l = dot(color, vec3f(0.2126, 0.7152, 0.0722));
    let binary = vec3f(select(0.0, 1.0, l >= clamp(params.a.w, 0.01, 0.99)));
    color = mix(color, binary, clamp(params.a.z, 0.0, 1.0));
  }

  // Posterizado: N niveles.
  if (params.b.x >= 2.0) {
    let levels = floor(params.b.x);
    color = floor(color * levels + vec3f(0.5)) / levels;
  }

  // Líneas: una de cada 'scanPeriodPx' filas queda negra (trama de dato).
  if (params.b.z > 0.0 && params.b.w >= 2.0) {
    let row = floor(input.uv.y * dims.y);
    let period = floor(params.b.w);
    let dark = (row - period * floor(row / period)) < 1.0;
    color = mix(color, select(color, vec3f(0.0), dark), clamp(params.b.z, 0.0, 1.0));
  }

  // Ruido binario: celdas de noiseScalePx que se prenden o apagan con un hash.
  if (params.c.z > 0.0 && fx_stripeSelected(params.d.y, input.uv.x)) {
    let scale = max(params.d.x, 1.0);
    let cell = floor(input.uv * dims / scale);
    let n = fx_hash21(cell + vec2f(params.c.w * 0.618, params.c.w));
    let salt = select(vec3f(0.0), vec3f(1.0), n > 0.5);
    let gate = fx_hash21(cell * 1.7 + vec2f(params.c.w)) < params.c.z;
    color = select(color, salt, gate);
  }

  // Negativo, entero o por bloques de 448 px.
  if (params.a.x > 0.0 && fx_stripeSelected(params.a.y, input.uv.x)) {
    color = mix(color, vec3f(1.0) - color, clamp(params.a.x, 0.0, 1.0));
  }

  // Negro por bloques (silencio) y blanco total: el negro multiplica, el flash suma.
  if (params.c.y > 0.0 && fx_stripeSelected(params.d.z, input.uv.x)) { color = color * (1.0 - clamp(params.c.y, 0.0, 1.0)); }
  color = color + vec3f(clamp(params.c.x, 0.0, 1.0));
  return vec4f(clamp(color, vec3f(0.0), vec3f(1.0)), 1.0);
}
`;
