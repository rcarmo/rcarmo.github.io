rcarmo.github.io
================

My little corner.

Bun must already be on `PATH`; the Makefile needs it to resolve project paths. Run `make setup` once to install Bun 1.4.5 (if a different version is on `PATH`), rsvg-convert, the card fonts, Playwright and Chromium. Build with `make build`; `make paths` prints the staged site location. Output lives in the project temp tree (`SITE_DIR` in `make paths`), not in this checkout. Run `make test` for development tests or `make test-profile` for profiled pre-release verification and `make audit` for link, style and diagram checks. `make browser-install` and `make audit-browser` use the project-owned Playwright cache.

See [AGENTS.md](AGENTS.md) for cache/temp paths, profile analysis and immediate disposal, CI mapping and cleanup boundaries. `make clean` removes only this checkout's staged site. Curated assets and the maintained `textile`/`wisp` demos stay in source; deployment publishes the staged site via a `v*` tag.

[MAINTENANCE.md](MAINTENANCE.md) is the maintainer runbook: page format, adding or hiding projects, diagrams, validation, publishing and known issues.
