#!/usr/bin/env bash
# Uses the finished app without a window: opens, marks, exports, and looks at what came out. The tests run on a build
# of their own, so a fault in how the app was packed only shows here.
#   scripts/smoke.sh some.pdf [Tensei.app]
set -uo pipefail
cd "$(dirname "$0")/.."
[ -f "${1:-}" ] || { echo "say which PDF to try it on: scripts/smoke.sh some.pdf"; exit 1; }
app="${2:-dist/Tensei.app}/Contents/MacOS/tensei"
work="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$work"' EXIT
export XDG_STATE_HOME="$work/state" XDG_CONFIG_HOME="$work/config"
cp "$1" "$work/a.pdf"
bad=0
run() { rm -f "$work/shot.png"; perl -e 'alarm 60; exec @ARGV' "$app" "$@" --shot "$work/shot.png" >"$work/said" 2>&1 && [ -s "$work/shot.png" ]; }
says() { if eval "$2"; then echo "ok    $1"; else echo "FAIL  $1  $(head -c 300 "$work/said")"; bad=1; fi; }
"$app" --version || exit 1
says "letters are packed" '[ "$(ls "$(dirname "$app")/../Resources/fonts" | grep -c ttf)" -ge 5 ]'
says "open" 'run "$work/a.pdf"'
says "home" 'run --keys ""'
for t in tensei "hidden leaf" laputa geofront; do says "theme $t" 'run "$work/a.pdf" --theme "$t" --keys t'; done
says "pages" 'run "$work/a.pdf" --keys T'
before="$(shasum <"$work/a.pdf")"
says "reading leaves the file alone" 'run "$work/a.pdf" --keys "jjG<c-o>vwy" && [ "$before" = "$(shasum <"$work/a.pdf")" ]'
says "a mark is saved" 'run "$work/a.pdf" --keys "eA<enter><esc><esc><esc>:w<enter>" && [ "$before" != "$(shasum <"$work/a.pdf")" ]'
before="$(shasum <"$work/a.pdf")"
says "a picture is put on a page" 'run "$work/a.pdf" --keys ":image $PWD/web/icon-180.png<enter><esc><esc>:w<enter>" && [ "$before" != "$(shasum <"$work/a.pdf")" ]'
says "a copy that is small" 'run "$work/a.pdf" --keys ":w $work/b.pdf<enter>:w <1m<enter>" && [ -s "$work/b.pdf" ] && [ "$(stat -f %z "$work/a.pdf")" -le 1000000 ]'
exit $bad
