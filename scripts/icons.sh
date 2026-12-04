#!/bin/sh
# Render the app icons in public/icons/ from their SVGs with headless Chrome.
#   sh scripts/icons.sh    (set CHROME to the browser's binary if it isn't the macOS default)
set -eu
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
cd "$(dirname "$0")/../public/icons"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

render() { # svg size png
  printf '<html><body style="margin:0;overflow:hidden"><img src="file://%s/%s" width="%s" height="%s" style="display:block"></body></html>' \
    "$PWD" "$1" "$2" "$2" > "$tmp/page.html"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --window-size="$2,$2" --screenshot="$PWD/$3" "file://$tmp/page.html" >/dev/null 2>&1
  echo "public/icons/$3"
}

render icon.svg 192 icon-192.png
render icon.svg 512 icon-512.png
render icon.svg 180 apple-touch-icon.png
render icon-maskable.svg 512 icon-maskable-512.png
