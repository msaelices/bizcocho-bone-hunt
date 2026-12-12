#!/bin/sh
# Regenera vendor/three.min.js (Three.js + los dos addons que usa el juego).
set -e
cd "$(dirname "$0")/.."
TMP=$(mktemp -d)
cat > "$TMP/entry.js" <<'JS'
export * from 'three';
export { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
JS
(cd "$TMP" && npm init -y >/dev/null && npm install --silent three@0.187.0 esbuild@0.25.0)
"$TMP/node_modules/.bin/esbuild" "$TMP/entry.js" --bundle --minify --format=esm --legal-comments=none --outfile=vendor/three.min.js
cp "$TMP/node_modules/three/LICENSE" vendor/three-LICENSE.txt
rm -rf "$TMP"
echo "vendor/three.min.js listo"
