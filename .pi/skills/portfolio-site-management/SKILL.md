---
name: portfolio-site-management
description: Maintain rcarmo.github.io thoroughly: content, icons, diagrams, favicon, build, rebuild/tag/push workflow, and client-side sorting/related behavior.
distribution: project
---

# Portfolio Site Management

Manage the `rcarmo.github.io` portfolio site (this repository, wherever it is checked out) thoroughly and safely.

`MAINTENANCE.md` in the repository root is the handover runbook. It has the authoritative page format, add/hide procedures, JSON-first diagram workflow, validation gates, phone-width check, publish commands and known issues. Where this skill disagrees with it, follow `MAINTENANCE.md`.

## Current build and path policy (supersedes legacy commands below)

Read `AGENTS.md`, run `make setup` once per machine (pinned Bun 1.4.5, rsvg-convert, fonts, Playwright, Chromium), and use `make build`, `make test`, `make audit` and `make audit-browser`. `make paths` prints the staged site and isolated run paths. The repo-local resolver accepts absolute `PROJECT_TMP_BASE` and compatible `PROJECT_TMP_ROOT` (both must agree). CI uses runner/original-inherited-TMPDIR/system-temp precedence even with a workspace; local runs prefer writable workspace then system temp. It snapshots `TMPDIR`, appends `rcarmo.github.io` and exports the resolved root once. Caches and scratch never go directly in home or bare temporary roots. Pre-release verification uses `make test-profile`; analyse and immediately dispose CPU/heap captures. Ordinary development tests use `make test` without mandatory profiling.

Generated HTML/social cards now live only in the staged site, not root `index.html`, `projects/` or tracked `assets/og`. Inspect the staged files. Never restore/clean OG source assets after builds or commit generated output. Publish only the staged site through CI. Push source and tags with `git push` from a clean tree, using the command-scoped `gh auth git-credential` helper shown in `MAINTENANCE.md`; never store credentials in Git configuration. See AGENTS.md for portable CI mapping and cleanup scope.

## Scope

This skill applies when working on:

- project metadata under `_content/*.md`
- generated pages in the staged site (`index.html`, `projects/<id>/`)
- site generator logic in `build.ts`
- client-side behavior in `assets/js/repo-island.mjs`
- styles in `assets/css/style.css`
- icons, logos, favicon, banners, and diagrams under `assets/`
- release/tag/publish workflow for the site

## Canonical files

Read these before making non-trivial changes:

- `build.ts`
- `assets/js/repo-island.mjs`
- `assets/css/style.css`
- `.github/workflows/build.yml`
- relevant `_content/<project>.md` files

## Site model

- `_content/*.md` is the source of truth for project metadata and page content.
- `build.ts` generates, in the staged site (`SITE_DIR` from `make paths`):
  - `index.html`
  - `projects/<id>/index.html`
- Live GitHub metadata is filled in client-side by `assets/js/repo-island.mjs`.
- Do not hand-edit generated HTML unless debugging temporarily; persist real fixes in source files.

## Working rules

1. Read before editing.
2. Prefer fixing generator/content logic over patching generated output.
3. Rebuild only when needed.
4. Do not say work is done without verifying generated output.
5. Keep dark/light mode behavior intact.

## Important user preferences

### Visual language

- Clean black/white design with blue accent.
- IBM Plex headings, Inter body, JetBrains Mono.
- Avoid heavy gradients and visual clutter.
- Icons should not have framed boxes/borders unless explicitly requested.
- Diagrams must render at natural size, not stretched full width.

### Home page

- The home hero stays centered.
- Motto + avatar are the focal point.
- Stats sit below the centered hero group.

### Icons and logos

- Never embed icons as base64 data URIs.
- Always reference logo/image files by normal paths/URLs.
- Preserve real project-specific icons whenever they exist.
- Use fallback/default icons only when a real `logo:` is absent or missing.
- If a user reports an icon exists, verify both:
  - `_content/<project>.md`
  - the asset under `assets/logos-opt/` (the only logo directory the build reads; `assets/logos/` holds legacy originals and gets no new files)
- Store new logos as 512×512 RGBA PNG: `convert icon.png -resize 512x512 -strip PNG32:assets/logos-opt/<id>.png`. A repository's own icon (often `docs/icon.png`) is the preferred source.
- Remove letter-generated/fake icons when the user wants placeholders/default behavior instead.

### Favicon

- Favicon should be derived from the avatar.
- Publish from site root when possible:
  - `favicon.ico`
  - `favicon.png`
- Generated pages should reference root favicon paths, not deep asset paths.

### Related items

- Hero-area related items must be chosen from the same section/category.
- They must be sorted client-side by descending live GitHub stars.
- Limit to top 5.
- Do not render the header or block until live data is available.

## Metadata policy

Use frontmatter consistently:

- `repo:` GitHub full name when not `rcarmo/<id>`
- `section:` one of `agents`, `ai-ml`, `apple`, `cloud-infra`, `libraries`, `networking`, `remote-access`, `retro-embedded`
- `status:` one of `active`, `stable`, `maintained`, `experimental`, `archived` (only these have badge styles)
- `created:` `YYYY-MM-DD` when known
- `logo:` only for real curated/project-specific icons
- `featured:` for homepage featured projects
- `related:` only if explicitly needed beyond same-section logic
- `hidden: true` to leave a page out of every generated file (check nothing else links to it)

### Creation dates

When assigning age-based fallback icons or maintaining historical metadata:

1. Query GitHub for repository creation date.
2. Store it as `created: YYYY-MM-DD` in frontmatter.
3. Prefer maintainable metadata over one-off logic.
4. Exception: for a fork that Rui has substantially rewritten, use the date of his first commit (for example `go-textile`, 2026-02-10, not its 2018 fork date).

## Diagram policy

When editing a project diagram:

- Prefer inline SVG.
- Make it light/dark aware using `prefers-color-scheme`.
- Reflect actual architecture from docs/repo behavior, not generic boxes.
- Keep sizes reasonable and allow natural scaling in page CSS.
- Mermaid is acceptable only if it clearly improves maintainability and rendering is reliable in this site.
- Read `.pi/skills/graph-design/SKILL.md` before non-trivial diagram audits or redraws.

## Build and verification

### Rebuild

From repo root:

```bash
make build
site=$(make -s paths | sed -n 's/^SITE_DIR=//p')
```

### Verify after rebuild

Check at least:

- `$site/index.html` was regenerated
- relevant `$site/projects/<id>/` pages were regenerated
- logo references are file paths, not data URIs
- no broken/missing hero logos
- related items behavior still makes sense
- diagrams render with natural sizing
- favicon references point to root paths

Useful checks:

```bash
rg "data:image|card-logo-placeholder|missing-random|default.png" "$site/index.html" "$site/projects"
rg "repo-island\.mjs\?v=" "$site/index.html" "$site/projects"
```

## Publishing workflow

The repo publishes via GitHub Actions.

### Important

- Ordinary pushes to `master` do not necessarily publish.
- Tag pushes matching `v*` trigger the release workflow.

Always read `.github/workflows/build.yml` before changing publish assumptions.

### Standard publish sequence

When the user explicitly asks to publish/rebuild/tag/push:

1. Commit source/content changes.
2. Rebuild with `make build`.
3. Verify the staged output; never commit generated output.
4. Push `master`.
5. Create and push a new `v*` tag.

Example pattern (full commands, identity and deployment checks are in `MAINTENANCE.md`):

```bash
make build audit
# Commit reviewed source only as Rui Carmo <392683+rcarmo@users.noreply.github.com>.
test -z "$(git status --porcelain)" && GIT_TERMINAL_PROMPT=0 git -c credential.helper= -c credential.helper='!gh auth git-credential' push origin master   # refuses a dirty tree
git tag -a vYYYY.MM.DD.N -m "<summary>"
test -z "$(git status --porcelain)" && GIT_TERMINAL_PROMPT=0 git -c credential.helper= -c credential.helper='!gh auth git-credential' push origin vYYYY.MM.DD.N
# Watch the tag build and "pages build and deployment" runs, then check the live page.
```

## Common tasks

### Add or fix a project icon

1. Check `_content/<project>.md` for `logo:`.
2. Check `assets/logos-opt/<project>.*`.
3. If a real icon exists, point `logo:` at it.
4. If no real icon exists, remove fake/generated icon assets and let fallback logic handle it.
5. Rebuild only if requested or needed for verification.

### Replace a diagram

1. Read the project content file.
2. Read the upstream docs/README if the project architecture matters.
3. For new diagrams, write `_diagrams/<id>.json` and render it with `renderDiagram` from `diagram-render.ts` (see `MAINTENANCE.md`); use only the renderer's tag names (`processing`, not `process`).
4. Keep `_diagrams/<id>.json`, `_diagrams/<id>.svg` and the inline copy under `## Diagram` identical.
5. Keep the SVG theme-aware.
6. Rebuild and verify with `make audit audit-browser`.

### Fix sorting/hero behavior

1. Inspect `assets/js/repo-island.mjs` first.
2. If behavior depends on live GitHub data, keep ranking client-side.
3. Cache-bust the JS import when necessary so browsers pick up changes.
4. Rebuild generated pages after changing script references.

### Fix favicon issues

1. Compare with known-good local web UI behavior if needed.
2. Prefer root-level `favicon.ico` and `favicon.png`.
3. Update `build.ts` head tags.
4. Rebuild and republish.

## Do not

- Do not reintroduce base64-embedded icons.
- Do not mass-replace real icons with defaults.
- Do not add decorative icon frames the user removed.
- Do not edit Posts or Gallery titles, captions, dates or order; Rui curates them.
- Do not judge layout from `file://` pages; absolute `/assets` paths need an HTTP server.
- Do not assume cache issues are fixed without cache-busting if JS changed.
- Do not rebuild unless the task needs it or the user asked.

## Deliverables

When finished, report briefly:

- what changed
- which source files changed
- whether you rebuilt
- whether you pushed/tagged
- any remaining uncertainty or follow-up needed
