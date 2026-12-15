#!/bin/zsh
cd "$(dirname "$0")"

if ! command -v npm >/dev/null 2>&1; then
  echo "No encuentro Node.js y npm. Instálalos y vuelve a abrir este archivo."
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "Preparando SaveArt por primera vez..."
  npm install || exit 1
fi

echo "Abriendo SaveArt en el navegador. Deja esta ventana abierta mientras uses la web."
npm run dev -- --open
