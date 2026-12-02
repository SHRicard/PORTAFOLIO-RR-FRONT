#!/usr/bin/env bash
# Atajos para correr PORTAFOLIO-RR.
# Uso: ./run.sh          (menú)
#      ./run.sh 1|2|3    (directo)
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"

GREEN=$'\033[0;32m'
YELLOW=$'\033[0;33m'
RED=$'\033[0;31m'
BOLD=$'\033[1m'
RESET=$'\033[0m'

ok() { printf '%s✔ %s%s\n' "$GREEN" "$1" "$RESET"; }
warn() { printf '%s! %s%s\n' "$YELLOW" "$1" "$RESET"; }
err() { printf '%s✖ %s%s\n' "$RED" "$1" "$RESET" >&2; }

NODE_MIN_MAJOR=22
NODE_MIN_MINOR=13

check_node() {
  if ! command -v node >/dev/null 2>&1; then
    err "Node no está instalado (se necesita ${NODE_MIN_MAJOR}.${NODE_MIN_MINOR}+)."
    exit 1
  fi

  local version major minor
  version="$(node -v)"
  version="${version#v}"
  IFS=. read -r major minor _ <<<"$version"

  if ((major < NODE_MIN_MAJOR || (major == NODE_MIN_MAJOR && minor < NODE_MIN_MINOR))); then
    err "Node ${version} es viejo. Se necesita ${NODE_MIN_MAJOR}.${NODE_MIN_MINOR}+."
    exit 1
  fi
  ok "Node ${version}"
}

run_android() {
  export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"
  if [[ ! -d "$ANDROID_HOME" ]]; then
    err "No encuentro el Android SDK en $ANDROID_HOME."
    warn "Instalalo con Android Studio o exportá ANDROID_HOME."
    exit 1
  fi
  export PATH="$ANDROID_HOME/platform-tools:$PATH"
  ok "Android SDK: $ANDROID_HOME"

  # Gradle necesita un JDK (con javac); un JRE no alcanza. Se prefiere 17.
  if [[ -z "${JAVA_HOME:-}" || ! -x "$JAVA_HOME/bin/javac" ]]; then
    local jdk
    JAVA_HOME=""
    for jdk in /usr/lib/jvm/java-17-openjdk-amd64 /snap/android-studio/current/jbr /usr/lib/jvm/*; do
      if [[ -x "$jdk/bin/javac" ]]; then
        JAVA_HOME="$jdk"
        break
      fi
    done
    if [[ -z "$JAVA_HOME" ]]; then
      err "No encuentro un JDK con javac."
      warn "Instalalo con: sudo apt install openjdk-17-jdk"
      exit 1
    fi
  fi
  export JAVA_HOME
  export PATH="$JAVA_HOME/bin:$PATH"
  ok "Java: $JAVA_HOME"

  if ! command -v adb >/dev/null 2>&1; then
    err "adb no está instalado."
    warn "Instalalo con: sudo apt install adb"
    exit 1
  fi

  local -a serials=() models=()
  local unauthorized=0 serial state rest model

  # Solo dispositivos reales: se ignoran los emuladores (emulator-XXXX).
  while read -r serial state rest; do
    if [[ -z "$serial" || "$serial" == "List" || "$serial" == emulator-* ]]; then
      continue
    fi
    case "$state" in
      device)
        model="$(grep -o 'model:[^ ]*' <<<"$rest" | cut -d: -f2 || true)"
        serials+=("$serial")
        models+=("${model//_/ }")
        ;;
      unauthorized)
        unauthorized=1
        ;;
    esac
  done < <(adb devices -l)

  if ((${#serials[@]} == 0)); then
    if ((unauthorized)); then
      warn "Dispositivo sin autorizar: aceptá el permiso de depuración USB en el celular."
    else
      warn "No hay dispositivos. Activá \"Depuración USB\" en Opciones de desarrollador."
    fi
    exit 1
  fi

  if ((unauthorized)); then
    warn "Hay un dispositivo sin autorizar; se omite."
  fi

  local device="${serials[0]}"
  if ((${#serials[@]} > 1)); then
    echo "Dispositivos conectados:"
    local i
    for i in "${!serials[@]}"; do
      printf '  %d) %s (%s)\n' "$((i + 1))" "${models[$i]:-sin nombre}" "${serials[$i]}"
    done

    local choice
    while true; do
      read -rp "Elegí un dispositivo [1-${#serials[@]}]: " choice
      if [[ "$choice" =~ ^[0-9]+$ ]] && ((10#$choice >= 1 && 10#$choice <= ${#serials[@]})); then
        device="${serials[$((10#$choice - 1))]}"
        break
      fi
      err "Número inválido."
    done
  fi

  ok "Dispositivo: ${device}"
  npx expo run:android --device "$device"
}

run_web_dev() {
  npx expo start --web
}

build_web() {
  if [[ -d dist ]]; then
    rm -rf dist
    ok "dist/ borrado"
  fi

  npx expo export --platform web

  ok "Build en $(pwd)/dist ($(du -sh dist | cut -f1))"
}

show_menu() {
  printf '\n%sPORTAFOLIO-RR%s\n' "$BOLD" "$RESET"
  echo "  1) Android USB (dispositivo real)"
  echo "  2) Web desarrollo"
  echo "  3) Web build producción"
}

is_valid() {
  [[ "$1" =~ ^[123]$ ]]
}

main() {
  check_node

  local option="${1:-}"
  if [[ -n "$option" ]] && ! is_valid "$option"; then
    err "Opción inválida: ${option}"
  fi

  while ! is_valid "$option"; do
    show_menu
    read -rp "Elegí una opción [1-3]: " option
    if ! is_valid "$option"; then
      err "Opción inválida: ${option:-vacía}"
    fi
  done

  case "$option" in
    1) run_android ;;
    2) run_web_dev ;;
    3) build_web ;;
  esac
}

main "$@"
