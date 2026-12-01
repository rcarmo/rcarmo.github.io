#!/bin/sh
# Kintsugi runs this once per fresh workspace, from /work, before the agent
# starts. `make setup` installs the pinned Bun, rsvg-convert, card fonts,
# Playwright and Chromium; it is safe to re-run.
set -eu
cd "$(dirname "$0")/.."
make setup
