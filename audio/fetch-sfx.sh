#!/usr/bin/env bash
set -euo pipefail
mkdir -p assets/sfx

fetch_if_missing() {
  local out="$1"
  local url="$2"
  local trim="${3:-}"
  if [ -f "$out" ]; then
    echo "Cached SFX: $out"
    return
  fi
  if [ -n "$trim" ]; then
    node tools/sfx.mjs get --url "$url" --trim "$trim" --out "$out"
  else
    node tools/sfx.mjs get --url "$url" --out "$out"
  fi
}

# Verified CC0 Freesound recordings from sfx.mjs search
fetch_if_missing "assets/sfx/wind_gust.wav"     "https://cdn.freesound.org/previews/146/146932_1274078-hq.mp3"
fetch_if_missing "assets/sfx/rock_impact.wav"   "https://cdn.freesound.org/previews/385/385938_7097737-hq.mp3"
fetch_if_missing "assets/sfx/rock_pebble.wav"   "https://cdn.freesound.org/previews/319/319229_3443504-hq.mp3"
fetch_if_missing "assets/sfx/sword_clang.wav"   "https://cdn.freesound.org/previews/439/439508_3928631-hq.mp3"
fetch_if_missing "assets/sfx/sword_clash.wav"   "https://cdn.freesound.org/previews/275/275159_4745081-hq.mp3"
fetch_if_missing "assets/sfx/sword_draw.wav"    "https://cdn.freesound.org/previews/211/211072_3959290-hq.mp3" "0:1.6"
fetch_if_missing "assets/sfx/metal_hit.wav"     "https://cdn.freesound.org/previews/321/321482_5485024-hq.mp3"
