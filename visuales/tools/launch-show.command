#!/bin/bash
# Arranque del show en macOS. Es el equivalente de `ABRIR VISUALES.bat` + `launch-show.bat`:
# instala dependencias si faltan, levanta el servidor (Vite + puente OSC), abre la salida en el
# proyector y el editor en la pantalla de la Mac.
#
#   ./tools/launch-show.command              arranque normal (salida en kiosk sobre el proyector)
#   ./tools/launch-show.command --preparar   primera vez: abre la salida en una ventana común
#
# La primera vez va con --preparar porque Chrome pregunta por el permiso de MIDI y en kiosk ese
# cartel puede no verse: se acepta una vez y queda guardado en el perfil del show.
#
# Lo que se puede cambiar sin tocar el archivo:
#   VIS_POS_X / VIS_POS_Y   esquina de la ventana de salida, si la detección del proyector falla
#   VIS_KIOSK=0             abre la salida como ventana común (después F = pantalla completa)
#   VIS_CHROME_PROFILE      carpeta del perfil de Chrome del show
#   CHROME_PATH             otro ejecutable de Chrome (Canary, una versión fija)
#
# ESCRITO SIN UNA MAC PARA PROBARLO (2026-12-09). Lo que hay que mirar la primera vez está en
# PLAN-MAC-M4PRO.md, fase «Primer arranque».

set -u
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
URL="http://localhost:5173"
CHROME="${CHROME_PATH:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
# Perfil propio y no el de todos los días: así las opciones de abajo se aplican SIEMPRE (si
# Chrome ya está abierto con el perfil común, una segunda llamada ignora las opciones y sólo le
# pasa la URL), y los mapeos, los ajustes y el permiso de MIDI viven en un lugar que nadie más toca.
PERFIL="${VIS_CHROME_PROFILE:-$HOME/Library/Application Support/VisualesLED-Chrome}"
PREPARAR=0
[ "${1:-}" = "--preparar" ] && PREPARAR=1

# Con doble clic Terminal no siempre carga el PATH de la sesión: se suman los lugares donde
# suele quedar Node (Homebrew en Apple Silicon, Homebrew viejo, nvm).
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
[ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh" >/dev/null 2>&1

fallar() { echo "[ERROR] $1"; echo; read -r -p "Enter para cerrar..." _; exit 1; }

[ -f "$APP_DIR/package.json" ] || fallar "No encuentro package.json en $APP_DIR"
command -v node >/dev/null 2>&1 || fallar "Node.js no está instalado (https://nodejs.org, versión 22 o más nueva)."
command -v npm >/dev/null 2>&1 || fallar "npm no está instalado."
[ -x "$CHROME" ] || fallar "No encuentro Google Chrome en: $CHROME"
cd "$APP_DIR" || fallar "No pude entrar a $APP_DIR"

if [ ! -x node_modules/.bin/vite ]; then
  echo "Instalando dependencias por primera vez (tarda unos minutos)..."
  # Nunca copiar node_modules desde Windows: trae binarios de otra plataforma.
  npm ci || fallar "No se pudieron instalar las dependencias."
fi

if [ ! -f config/parte2-media.local.json ] && [ -z "${PARTE2_DDS_ROOT:-}" ]; then
  echo "[AVISO] Falta config/parte2-media.local.json: la Parte 2 (cues 60 a 83) no va a encontrar"
  echo "        sus videos. Copiá config/parte2-media.mac.example.json con ese nombre y poné"
  echo "        adentro la ruta real de la carpeta PARTE2-MEDIA."
fi

servidor_arriba() { curl -s -f -o /dev/null --max-time 1 "$URL/"; }

SERVIDOR=""
if ! servidor_arriba; then
  echo "Iniciando Visuales y OSC..."
  # caffeinate evita que la Mac se duerma o apague la pantalla mientras el servidor viva.
  caffeinate -dims npm start &
  SERVIDOR=$!
  for _ in $(seq 1 60); do servidor_arriba && break; sleep 1; done
  servidor_arriba || fallar "El servidor no respondió en $URL después de 60 segundos."
fi
echo "[OK] Servidor disponible en $URL"

# Dónde está el proyector: la segunda pantalla del escritorio extendido. Cocoa mide la Y desde
# ABAJO de la pantalla principal y Chrome desde arriba, por eso la cuenta.
detectar_proyector() {
  /usr/bin/osascript -l JavaScript 2>/dev/null <<'JXA'
ObjC.import('AppKit');
const pantallas = $.NSScreen.screens;
let salida = '';
if (pantallas.count > 1) {
  const principal = pantallas.objectAtIndex(0).frame;
  const f = pantallas.objectAtIndex(1).frame;
  salida = Math.round(f.origin.x) + ' ' + Math.round(principal.size.height - (f.origin.y + f.size.height));
}
salida;
JXA
}

POS_X="${VIS_POS_X:-}"; POS_Y="${VIS_POS_Y:-0}"
if [ -z "$POS_X" ]; then
  read -r POS_X POS_Y <<<"$(detectar_proyector)"
  POS_Y="${POS_Y:-0}"
fi

# Las tres opciones de "backgrounding" son las que importan en macOS: sin ellas Chrome le baja
# el ritmo a una ventana que cree tapada o sin foco, y el foco va a estar en Ableton.
OPCIONES=(
  "--user-data-dir=$PERFIL" --no-first-run --no-default-browser-check
  --autoplay-policy=no-user-gesture-required
  --disable-backgrounding-occluded-windows --disable-renderer-backgrounding
  --disable-background-timer-throttling
)

if [ "$PREPARAR" = 1 ]; then
  echo "Modo preparación: aceptá el permiso de MIDI en la ventana que se abre."
  "$CHROME" "${OPCIONES[@]}" --new-window "$URL/" >/dev/null 2>&1 &
elif [[ "$POS_X" =~ ^-?[0-9]+$ ]]; then
  echo "Salida en el proyector (esquina $POS_X,$POS_Y)."
  MODO=(--kiosk); [ "${VIS_KIOSK:-1}" = 0 ] && MODO=(--new-window)
  "$CHROME" "${OPCIONES[@]}" "${MODO[@]}" "--window-position=$POS_X,$POS_Y" --window-size=2688,1008 "$URL/?clean" >/dev/null 2>&1 &
  sleep 3
  "$CHROME" "${OPCIONES[@]}" --new-window --window-position=0,0 --window-size=1600,950 "$URL/editor.html" >/dev/null 2>&1 &
else
  echo "[AVISO] No detecté una segunda pantalla. Abro la salida en una ventana común:"
  echo "        arrastrala al proyector y apretá F para pantalla completa."
  "$CHROME" "${OPCIONES[@]}" --new-window "$URL/?clean" >/dev/null 2>&1 &
  sleep 3
  "$CHROME" "${OPCIONES[@]}" --new-window "$URL/editor.html" >/dev/null 2>&1 &
fi

if [ -n "$SERVIDOR" ]; then
  echo
  echo "ESTA VENTANA ES EL SERVIDOR: NO CERRARLA durante el show. Ctrl+C para apagarlo."
  wait "$SERVIDOR"
fi
