#!/usr/bin/env bash
# Install the tooling this repository needs. Run through `make setup` so caches
# land in the project-owned temp tree. Safe to re-run.
set -euo pipefail
cd "$(dirname "$0")/.."

# Bun: replace the bun on PATH in place with the version pinned in package.json
# (packageManager), using the official release archive.
want=$(sed -n 's/.*"packageManager": *"bun@\([^"]*\)".*/\1/p' package.json)
have=$(bun --version 2>/dev/null || true)
if test -z "$want"; then echo "package.json has no bun@ packageManager" >&2; exit 1; fi
if test "$have" != "$want"; then
  case "$(uname -s)-$(uname -m)" in
    Linux-x86_64) target=linux-x64; grep -q avx2 /proc/cpuinfo || target=linux-x64-baseline ;;
    Linux-aarch64|Linux-arm64) target=linux-aarch64 ;;
    Darwin-arm64) target=darwin-aarch64 ;;
    Darwin-x86_64) target=darwin-x64 ;;
    *) echo "Install Bun $want manually for $(uname -sm)" >&2; exit 1 ;;
  esac
  dest=$(dirname "$(command -v bun || echo /usr/local/bin/bun)")
  scratch=$(mktemp -d)
  echo "Installing Bun $want (found ${have:-none}) into $dest"
  curl -fsSL -o "$scratch/bun.zip" "https://github.com/oven-sh/bun/releases/download/bun-v$want/bun-$target.zip"
  unzip -q "$scratch/bun.zip" -d "$scratch"
  sudo_if() { if test -w "$dest"; then "$@"; else sudo "$@"; fi; }
  sudo_if install -m 755 "$scratch/bun-$target/bun" "$dest/bun"
  rm -rf "$scratch"
  hash -r
  have=$(bun --version)
  test "$have" = "$want" || { echo "bun on PATH is still $have; check PATH order" >&2; exit 1; }
fi
echo "bun $have"

# rsvg-convert renders PNG diagrams and social cards; the cards use Inter and
# JetBrains Mono.
have_fonts() { command -v fc-list >/dev/null && fc-list | grep -qi 'Inter' && fc-list | grep -qi 'JetBrains Mono'; }
if ! command -v rsvg-convert >/dev/null || ! have_fonts; then
  if command -v apt-get >/dev/null; then
    sudo DEBIAN_FRONTEND=noninteractive apt-get update -qq
    sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends \
      librsvg2-bin fonts-inter fonts-jetbrains-mono fontconfig
  elif command -v brew >/dev/null; then
    brew install librsvg
    brew install --cask font-inter font-jetbrains-mono
  else
    echo "Install rsvg-convert and the Inter and JetBrains Mono fonts manually." >&2
    exit 1
  fi
fi
rsvg-convert --version

bun install --frozen-lockfile
# Chromium goes into PLAYWRIGHT_BROWSERS_PATH (the project cache). Install its
# shared-library dependencies only when it cannot start.
bun x --no-install playwright install chromium
launch='import { chromium } from "playwright"; await (await chromium.launch()).close();'
if ! bun -e "$launch" 2>/dev/null; then
  if command -v apt-get >/dev/null; then
    bun x --no-install playwright install-deps chromium
    bun -e "$launch"
  else
    echo "Chromium cannot start; install its system libraries (see playwright install-deps)." >&2
    exit 1
  fi
fi
echo "playwright $(bun x --no-install playwright --version) with Chromium OK"
