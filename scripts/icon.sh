#!/usr/bin/env bash
# Makes assets/tensei.icns from assets/icon.svg.
set -euo pipefail
cd "$(dirname "$0")/.."
work="$(mktemp -d)"; trap 'rm -rf "$work"' EXIT
mkdir "$work/tensei.iconset"
sips -s format png -z 1024 1024 assets/icon.svg --out "$work/big.png" >/dev/null
for n in 16 32 128 256 512; do
  sips -z $n $n "$work/big.png" --out "$work/tensei.iconset/icon_${n}x${n}.png" >/dev/null
  sips -z $((n * 2)) $((n * 2)) "$work/big.png" --out "$work/tensei.iconset/icon_${n}x${n}@2x.png" >/dev/null
done
iconutil -c icns "$work/tensei.iconset" -o assets/tensei.icns
