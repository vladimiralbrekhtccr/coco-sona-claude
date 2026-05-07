#!/usr/bin/env bash
# Usage: make_sprite.sh <emotion> <source.png> [--crop=head|none]
# Flood-fills the near-white background of a source render to alpha, trims,
# optionally crops to head-and-shoulders, pads to a square at NATIVE resolution.
# CSS in content.css scales the result to 128x128 in the browser; keeping the
# full-resolution source preserves sharpness on HiDPI displays.
# --crop=none (default) keeps the full figure; --crop=head trims to head-and-shoulders.

set -euo pipefail

CROP_MODE="none"
if [[ $# -lt 2 || $# -gt 3 ]]; then
  echo "usage: $0 <emotion> <source.png> [--crop=head|none]" >&2
  exit 1
fi
EMOTION="$1"
SRC="$2"
if [[ $# -eq 3 ]]; then
  case "$3" in
    --crop=head) CROP_MODE="head" ;;
    --crop=none) CROP_MODE="none" ;;
    *) echo "unknown flag: $3" >&2; exit 1 ;;
  esac
fi
REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ASSET_DIR="$REPO_ROOT/chrome-extension/assets"
ARCHIVE_DIR="$REPO_ROOT/source-1024"
OUT="$ASSET_DIR/claude_${EMOTION}.png"
ARCHIVE="$ARCHIVE_DIR/claude_${EMOTION}.png"

[[ -f "$SRC" ]] || { echo "source not found: $SRC" >&2; exit 1; }
mkdir -p "$ARCHIVE_DIR"
cp "$SRC" "$ARCHIVE"

W=$(magick identify -format "%w" "$ARCHIVE")
H=$(magick identify -format "%h" "$ARCHIVE")
WM1=$((W-1)); HM1=$((H-1))

TMP_ALPHA="$(mktemp -t sprite_alpha.XXXXXX).png"
trap 'rm -f "$TMP_ALPHA"' EXIT

magick "$ARCHIVE" -alpha set \
  -fuzz 12% \
  -fill none -draw "alpha 0,0 floodfill" \
  -fill none -draw "alpha ${WM1},0 floodfill" \
  -fill none -draw "alpha 0,${HM1} floodfill" \
  -fill none -draw "alpha ${WM1},${HM1} floodfill" \
  -trim +repage \
  "$TMP_ALPHA"

if [[ "$CROP_MODE" == "head" ]]; then
  TW=$(magick identify -format "%w" "$TMP_ALPHA")
  TH=$(magick identify -format "%h" "$TMP_ALPHA")
  CROP_H=$(( TH * 42 / 100 ))
  magick "$TMP_ALPHA" -crop "${TW}x${CROP_H}+0+0" +repage -trim +repage "$TMP_ALPHA"
fi

magick "$TMP_ALPHA" \
  -strip \
  "$OUT"

magick "$OUT" -format "wrote %i (%wx%h, alpha=%A)\n" info:
