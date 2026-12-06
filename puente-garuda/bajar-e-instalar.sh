#!/usr/bin/env bash
# ⚡ Puente Garuda — baja el zip desde GitHub, lo descomprime, lo copia a tu clon
# de urukais-web-automation, sube la rama/PR y abre la web. Todo automático.
# Uso: bash bajar-e-instalar.sh [ruta-de-tu-clon]   (defecto: ~/proyectos/urukais-klick)
#      SKIP_INSTALL=1 bash bajar-e-instalar.sh     (no arranca el servidor al final)
set -euo pipefail

DESTINO="${1:-$HOME/proyectos/urukais-klick}"
AQUI="$(cd "$(dirname "$0")" && pwd)"
ZIP="$AQUI/urukais-web-automation-garuda.zip"
DESCARGAS="$HOME/Descargas"
PROYECTO="$DESCARGAS/urukais-web-automation"

echo "⚡ Urukais KLick — puente Garuda"
echo "   Zip:    $ZIP"
echo "   Destino: $DESTINO"
echo "──────────────────────────────────────────────"

[ -f "$ZIP" ] || { echo "❌ No encuentro el zip junto a este script: $ZIP"; exit 1; }

command -v unzip >/dev/null 2>&1 || sudo pacman -Sy --needed --noconfirm unzip

mkdir -p "$DESCARGAS"
echo "📦 Descomprimiendo en $DESCARGAS …"
unzip -o "$ZIP" -d "$DESCARGAS" >/dev/null
chmod +x "$PROYECTO/subir-a-github.sh" "$PROYECTO/instalar-garuda.sh"

echo "🚀 Subiendo los archivos buenos a tu repo urukais-web-automation…"
"$PROYECTO/subir-a-github.sh" "$DESTINO"

if [ "${SKIP_INSTALL:-0}" = "1" ]; then
  echo "ℹ️  SKIP_INSTALL=1: no arranco el servidor. Cuando quieras:"
  echo "   cd $DESTINO && ./instalar-garuda.sh"
  exit 0
fi

echo "🌐 Instalando y abriendo la web desde tu clon…"
cd "$DESTINO"
exec ./instalar-garuda.sh
