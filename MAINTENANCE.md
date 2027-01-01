# Maintaining the portfolio

This is the handover runbook for `rcarmo.github.io`. Read it with `AGENTS.md`, which sets the path, profiling and publication rules. The skills under `.pi/skills/` cover site management, diagram design and diagram colours in more depth.

## Repository map

| Path | Contents |
|---|---|
| `_content/<id>.md` | One project page: frontmatter, prose sections and an inline copy of its diagram. |
| `_diagrams/<id>.json`, `<id>.svg` | Diagram source and rendered SVG. The SVG is also pasted into the page. |
| `assets/logos-opt/<id>.*` | Project logos used by the build. `default.png` is the fallback. |
| `assets/logos/` | 13 legacy originals from April 2026. The build does not read them; do not add new files here. |
| `assets/screenshots/<id>/` | Gallery images and video. |
| `build.ts` | Builds the site into the project temp tree (`make paths` shows where). |
| `diagram-render.ts` | `renderDiagram(graph)` turns diagram JSON into the site's SVG style. |
| `audit-*.ts`, `typography.ts`, `prose-rules.ts` | Link, style and diagram audits. `prose-rules.ts` holds the copy lint rules used by `audit-style.ts`. |
| `project-paths.ts`, `scripts/` | Temp-path resolution, run cleanup, profiling helpers and `setup.sh`. |
| `package.json`, `bun.lock` | Pins Bun (`packageManager`) and Playwright. No runtime dependencies. |
| `textile/`, `wisp/` | Legacy browser demos, published as they are. |
| `.kintsugi/` | Kintsugi workspace setup (`setup.sh` runs `make setup`) and presentation rules (`AGENTS.md`). |
| `.pi/skills/` | Agent skills. Pi reads them natively and Kintsugi discovers them there too; keep skills here, not in `.kintsugi/skills`. |
| `AUDIT.md`, `POST-REFERENCE-REVIEW.md`, `REPOSITORY-REVIEW.md`, `CORRECTNESS-AUDIT.md` | Records of past reviews. Not published; update only when a new review supersedes them. |

The default branch is `master`. Root Markdown files are not copied into the site.

## Setup

Bun must already be available on `PATH` for `make setup`; the Makefile uses it to resolve project-owned paths. Run `make setup` once per machine. If `bun --version` differs from `packageManager` in `package.json` (1.4.5), it replaces the `bun` on `PATH` with that release from GitHub (using `sudo` when the directory is not writable). It then installs rsvg-convert and the Inter and JetBrains Mono fonts used by social cards (apt or Homebrew), runs `bun install` for Playwright and downloads Chromium into the project cache. CI reads the Bun version from the same field. In Kintsugi, `.kintsugi/setup.sh` runs it automatically for fresh workspaces.

`make build` then `make serve` (default `PORT=8080`) previews the staged site over HTTP.

Every temp, cache and output path comes from `make paths`. The commands below read it rather than assuming a host layout:

```sh
T=$(make -s paths | sed -n 's/^TMP_ROOT=//p')     # project temp root
site=$(make -s paths | sed -n 's/^SITE_DIR=//p')  # staged site
```

## Page format

### Frontmatter

| Field | Use |
|---|---|
| `id`, `repo` | Optional for `rcarmo/<id>` repositories. Newer pages set both. |
| `public_url` | Optional absolute HTTP(S) URL without credentials. Adds a **View Site** link before **View on GitHub** on the project page. |
| `section` | One of `agents`, `ai-ml`, `apple`, `cloud-infra`, `libraries`, `networking`, `remote-access`, `retro-embedded`. |
| `status` | One of `active`, `stable`, `maintained`, `experimental`, `archived`, `legacy`. |
| `created` | Real `YYYY-MM-DD` date used for project age and the fallback icon. |
| `logo` | A real project icon in `assets/logos-opt/`. Omit it to use the fallback. |
| `favicon` | Optional browser tab icon for the project page, also in `assets/logos-opt/`. Other pages keep the site favicon. |
| `tagline` | One sentence shown on cards and in the page header. |
| `featured` | `true` pins the card near the top of the homepage. |
| `hidden` | `true` leaves the page out of every generated file. Used for `rs-ai` and `swift-ai`. |

`created` is normally the GitHub repository creation date. The exception is a fork that has been substantially rewritten: use the date of the first own commit, because it represents the age of Rui's work and selects the appropriate fallback icon. `go-textile` uses 2026-02-10 rather than its 2018 fork date. Cards are ordered by stars, then project name, after client-side repository data loads.

### Sections

Pages use `## About`, optional `## Motivation`, `## How it works`, `## Features` (with `###` cards), optional `## Gallery` and `## Posts`, and `## Diagram` last. Inside one page, either every feature card has an emoji or none does.

**Posts and Gallery are curated by Rui.** Do not edit their titles, captions, dates or order unless asked. Before committing, compare them with the last commit:

```sh
id=piclaw
for s in Gallery Posts; do
  diff <(git show HEAD:_content/$id.md | awk -v s="## $s" '$0==s{p=1;next} /^## /{p=0} p') \
       <(awk -v s="## $s" '$0==s{p=1;next} /^## /{p=0} p' _content/$id.md) && echo "$s unchanged"
done
```

## Writing

- Check every claim against the project's current README and docs. If the repository does not support a claim, leave it out. For example, `go-textile`'s README claims parity with the Python Textile library but has no test for it, so the page does not repeat it.
- Write in Rui's voice: British spelling, direct sentences, no hype. Use first person only for his own motivation, and reuse his phrasing from repository descriptions where it fits.
- State each limitation once. Keep real security and compatibility limits; drop repeated "not guaranteed" caveats.
- Avoid manufactured contrasts ("not X but Y"), filler and audit statistics in project prose.
- Write a dash as `--` in source; it renders as an em dash. The style audit flags a literal `—`.
- Diagram labels must match the prose and the code. Geometry checks do not catch wrong meaning.

## Adding a project

1. **Check it belongs.** Own repositories qualify. For a fork, compare it with its parent and include it only if most of the work is Rui's:

   ```sh
   # Use the GitHub CLI login on this machine.
   gh api repos/rcarmo/<repo> --jq '{fork,parent:.parent.full_name,created_at,pushed_at}'
   gh api "repos/<parent>/compare/<parent-branch>...rcarmo:<branch>" --jq '{ahead_by,behind_by,files:(.files|length)}'
   ```

2. **Read the sources.** Fetch the README, the documents it links and the file tree. Record dependencies, platforms and stated limits.
3. **Write the page** in `_content/<id>.md` following the format above.
4. **Add a logo** if the repository has an icon (often `docs/icon.png`). Store a 512×512 RGBA PNG:

   ```sh
   convert icon.png -resize 512x512 -strip PNG32:assets/logos-opt/<id>.png
   ```

   Without an icon, omit `logo:`; the style audit then reports a fallback-logo warning, which is expected.
5. **Add a diagram** (next section).
6. **Validate and publish** as described below.

To hide a page, add `hidden: true` and make sure no other page links to it (`grep -rn '](<id>)' _content`).

## Diagrams

New diagrams start as JSON. Typical shape: four nodes in a line, accent edges at each end.

```json
{
  "title": "One-line description shown under the diagram",
  "nodes": [
    { "id": "a", "label": "Input", "sub": "Short detail", "tag": "input" },
    { "id": "b", "label": "Engine", "sub": "Short detail", "tag": "processing" }
  ],
  "edges": [{ "from": "a", "to": "b", "accent": true }]
}
```

Node fields: `id`, `label`, `sub`, `tag` or `style`, optional `column`/`row`, and `children` for small inner boxes. Valid tags are `web`, `backend`, `state`, `artifacts`, `processing`, `scripting`, `infra`, `external`, `input`, `output` and `monitor`. An unknown tag silently falls back to a plain box. Edge fields: `from`, `to`, `label`, `color`, `accent`.

Render the SVG and append it to the page under `## Diagram`:

```sh
bun -e 'import {renderDiagram} from "./diagram-render.ts";
const g = await Bun.file("_diagrams/<id>.json").json();
await Bun.write("_diagrams/<id>.svg", renderDiagram(g));'
cat _diagrams/<id>.svg >> _content/<id>.md && printf '\n' >> _content/<id>.md
```

The JSON is the source. The SVG file and the inline copy must be exactly what `renderDiagram` produces from it: to change anything, edit the JSON, re-render and replace both copies. `make audit` reports `svg-render-drift` for a hand-edited SVG and `inline-svg-drift` for a stale inline copy. Do not hand-edit SVGs; if a route or placement looks wrong, adjust `column`/`row` in the JSON or fix the renderer.

The renderer draws each edge as a Z-shaped route through the gap between columns. When that route would cross another box, or the edge points to an earlier column, it tries each column gap in turn, then a channel below the spanned columns that enters the target from underneath. Backward edges enter low on the target's side so they do not merge with forward edges leaving its centre. Child boxes are 82 px wide, so keep their subtitles short; `make audit-browser` reports any text overflow.

## Validation

Run everything into one disposable run directory:

```sh
T=$(make -s paths | sed -n 's/^TMP_ROOT=//p')
R=$T/runs/<purpose>/<YYYYMMDD>
make PORTFOLIO_RUN_DIR=$R test build audit audit-browser
```

Pass criteria:

- 106 tests pass.
- `style.json` has 0 errors and 0 fixes (`fix` findings are confident slop from `prose-rules.ts`). Its warnings are advisories; after the December 2026 copy review the only ones left are fallback logos (29). A new page should add at most a fallback-logo warning; review any other warning with the `copy-review` skill.
- `diagrams.json` and `diagrams-browser.json` have 0 errors, warnings and review items.
- The link audit reports all internal links OK.

### Phone-width check

Generated pages load `/assets/...` with absolute paths, so opening files with `file://` loads no CSS and gives meaningless results. Serve the staged site over HTTP:

```ts
// Save as $R/check.ts; pass the staged site directory as the only argument.
import { chromium } from "playwright";
const site = process.argv[2];
const server = Bun.serve({ port: 0, hostname: "127.0.0.1", async fetch(req) {
  let p = decodeURIComponent(new URL(req.url).pathname);
  if (p.endsWith("/")) p += "index.html";
  const f = Bun.file(site + p);
  return (await f.exists()) ? new Response(f) : new Response("not found", { status: 404 });
}});
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
for (const theme of ["light", "dark"] as const) {
  await page.emulateMedia({ colorScheme: theme });
  await page.goto(`http://127.0.0.1:${server.port}/projects/<id>/`);
  console.log(theme, await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth));
}
await browser.close(); server.stop(true);
```

Run it from the repository root after `make build`. `NODE_PATH` lets the script, which lives in the run directory, find the repository's Playwright:

```sh
site=$(make -s paths | sed -n 's/^SITE_DIR=//p')
NODE_PATH="$PWD/node_modules" PLAYWRIGHT_BROWSERS_PATH=$T/cache/playwright TMPDIR=$R bun $R/check.ts "$site"
```

Expect 0 overflow in both themes. On narrow screens:

- Diagrams render at 960 px inside a horizontally scrollable `.diagram-wrap`.
- The table of contents (`.toc-sidebar`) scrolls sideways by design.
- Card logos use `loading="lazy"`; scroll to them before measuring.
- GitHub API rate limits may leave stars and languages incomplete. The homepage shows the last verified public repository count from `PUBLIC_REPO_COUNT_FALLBACK` in `build.ts` until the live count is available. To refresh the fallback, check `gh api users/rcarmo --jq .public_repos` and update the value and verification date.

Without `rsvg-convert`, PNG diagram and social-card generation is skipped with a warning. `make setup` installs it locally; CI installs it in the workflow.

## Pre-release profiling

Before each release run `make PORTFOLIO_RUN_DIR=$R test-profile` and read `$R/profile-conclusions.md`. Raw captures are deleted automatically after analysis. Reference figures from November 2026: about 250–310 ms of sampled CPU for the full site build without `rsvg-convert`. With it installed (`make setup`, CI), the build is dominated by 182 `rsvg-convert` child processes, about 100 ms each; `build.ts` runs them in parallel, which cut the profiled build from about 19 s to 6 s on a 16-core workspace in December 2026; test CPU is dominated by `spawnSync` in `project-paths.test.ts`, which builds isolated fixtures. Look for new outliers; do not claim speed changes without an equivalent baseline.

## Publishing

Publish only when Rui asks. Use the GitHub CLI login saved on the machine running Git. If it is not signed in, run `gh auth login --hostname github.com` after configuring a secure system credential store. Without one, `gh` can fall back to storing the token in plaintext. The commands below use a helper scoped to each Git command; they do not write credentials to Git configuration.

The `v*` tag triggers `.github/workflows/build.yml`, which builds, profiles and pushes the site to `gh-pages`; GitHub Pages then deploys it.

```sh
gh auth status --hostname github.com
git config user.name "Rui Carmo"
git config user.email "392683+rcarmo@users.noreply.github.com"
GIT_TERMINAL_PROMPT=0 git -c credential.helper= -c credential.helper='!gh auth git-credential' fetch origin master
git rev-list --left-right --count HEAD...origin/master   # merge (never rebase) if the right count is non-zero
git add <reviewed source files> && git commit -m "<summary>"
test -z "$(git status --porcelain)" && GIT_TERMINAL_PROMPT=0 git -c credential.helper= -c credential.helper='!gh auth git-credential' push origin master   # refuses a dirty tree
git tag -a vYYYY.MM.DD.N -m "<summary>"                 # N starts at 1 and increments within a day
test -z "$(git status --porcelain)" && GIT_TERMINAL_PROMPT=0 git -c credential.helper= -c credential.helper='!gh auth git-credential' push origin vYYYY.MM.DD.N
```

Both pushes refuse a dirty working tree. Then confirm the deployment:

```sh
gh run list -R rcarmo/rcarmo.github.io -L 5                  # tag build, then "pages build and deployment"
gh run watch <id> -R rcarmo/rcarmo.github.io --exit-status
curl -s -o /dev/null -w '%{http_code}\n' "https://rcarmo.github.io/projects/<id>/?nc=$(date +%s)"
```

## Cleanup

After a task, remove its staged site and run data, then any disposable logs:

```sh
make PORTFOLIO_RUN_DIR=$R clean
PORTFOLIO_RUN_DIR=$R bun scripts/clean-run.ts
rm -rf "$R"
```

Leave other directories under `runs/` alone unless you know they belong to finished work.

## Recent releases

| Tag | Change |
|---|---|
| `v2026.11.17.1` | Six new projects; 14 descriptions revised against upstream; diagram corrections. |
| `v2026.11.17.2` | Hid `rs-ai` and `swift-ai`. |
| `v2026.11.17.3` | Added `swift-app-template`. |
| `v2026.11.21.1` | Added `swift-mailmcp`. |
| `v2026.11.26.1` | Added `go-textile`. |
| `v2026.11.27.1` | MailMCP icon and desktop-app details. |
| `v2026.12.01.1` | Maintenance runbook; `processing` tag fixed in 12 diagrams (they had used the unknown `process` tag and rendered plain); `sushy` status badge fixed. |
| `v2026.12.01.2` | Copy review of every page against upstream sources; about 35 diagrams corrected; renderer routes around boxes and backward edges; post listings updated; `make setup`/`make serve`; Kintsugi setup; skills in `.pi/skills`. |
| `v2026.12.01.3` | December 2026 code-audit fixes (`mdToHtml` inline-code escaping, confined paths/logos, GitHub rate-limit handling, accessibility and contrast); converging shared-trunk and minimal-bend diagram routing across all 92 diagrams; refreshed `Posts` from Tao of Mac (`atom.xml` and `sitemap.xml`) while preserving project origins; removed 80 stale `assets/og` snapshots. |
| `v2026.12.02.1` | Added presentation videos and title-frame posters to the Kintsugi, pve-microvm, Rexweb and go-joker galleries. |
| `v2026.12.03.1` | Restored homepage type-to-find, kept search fields on project pages, reduced the four poster sizes, and kept the project and public repository totals visible when GitHub is rate-limited. |
| `v2026.12.03.2` | Added the Memento presentation video and progressive JPEG poster to its gallery. |
| `v2026.12.03.3` | Replaced the Rexweb presentation and added the MS Durable project page, video and poster. |
| `v2026.12.19.1` | Refreshed six project pages, added a Rexweb walkthrough, and used the upstream Rexweb logo and project favicon. |
| `v2026.12.20.1` | Updated Guerite for its sole native Go implementation, including event wakeups, recovery state, expected-container monitoring and the optional HTTP API. |
| `v2026.12.20.2` | Added the Dip project page, upstream logo and durable session architecture diagram. |
| `v2026.12.21.1` | Added the `keepass-mcp` project page, SVG/PNG icon, favicon, screenshot and vault architecture diagram; refreshed the fallback public repository count to 442. |
| `v2026.12.22.1` | Parked the archived `gi` and `go-ai` pages in favour of Dip; added the `qwen4-zhouyi-engine` project page, SVG/PNG icon, favicon and hybrid NPU/SVE2 architecture diagram; refreshed the `rexweb` icon and favicon; updated the fallback public repository count to 443. |
| `v2026.12.31.1` | Added `pi-roam-plugins` as the top Featured highlight and `pi-roam-sandbox` under Agents; moved `piclaw` back to Agents; marked `piclaw` and `vibes` as maintained during the transition to Pi Roam, and unhid `gi` and `go-ai` as maintained during the transition to Dip; updated the fallback public repository count to 446. |
| `v2026.12.31.2` | Expanded `pi-roam-plugins` tagline, copy and diagram across its five-tier catalogue, Hydra Iroh machine links, 36-module shared UX component library and *Pi Mosaic & Wire* design system and authoring kit; promoted `ios-linuxkit` and `rexweb` to Featured (returning `PhotosExport` to Apple and `piku` to Cloud & Infra); added status badges (`active`, `stable`, `maintained`, `experimental`, `archived`, `legacy`) to homepage project cards. |
| `v2026.12.31.3` | Refreshed project status metadata across 13 pages (`pve-microvm`, `agentbox`, `python-office-mcp-server`, `piclaw-addons`, `tau-prime`, `ml-sharp`, `go-ds4`, `swift-webapp-viewer`, `bouncer`, `kata`, `sushy`, `node-red-dashboard`, `webterm`) and noted `rexweb` superseding `webterm`. |
| `v2027.01.01.1` | Added optional **View Site** links and a GitHub icon on project pages. Enabled the site link on `pi-roam-plugins`. |
| `v2027.01.01.2` | Added Glenda Roam and Tsuri. Linked the Pi Roam architecture book and noted where `go-textile` and Tsuri are used on The Tao of Mac. |

## Known issues

- **Commit identity.** Earlier history uses Rui's personal addresses, including the seven commits from `dc1f7404` to `7ec81d1b` (17–27 November 2026). Do not rewrite history; use `392683+rcarmo@users.noreply.github.com` for all new commits.
- **Pages without a logo.** 27 visible pages use the fallback logo, including older infrastructure and library projects and several recent additions (`nixos-azure-arm64`, `rexweb`, `minicore`, `fedora-silverblue-macbook`, `swift-app-template`). `python-umcp-calibre` and `wrdp` point `logo:` explicitly at `default.png`.
- **Candidates not added.** A November 2026 review of Swift and Mac repositories found two of Rui's own repositories without pages: `EditorBridge` (2 commits) and `wasi-sqlite` (2022). Neither was added. The other unlisted Swift and Mac repositories are forks with little or no Rui-authored work.
- **Copy review, December 2026.** Every visible page was checked against its upstream README and source with the `copy-review` skill. Several pages described features that did not exist (for example `daisy`, `mdnsbridge`, `codebits-tv`, `proxmox-zpool-monitoring`, `gnome-thumbnailers`, `pngcanvas`, `ground-init`, `onepage-by-spec`) and were rewritten, along with about 35 diagrams. `proxmox-zpool-monitoring` moved from `networking` to `cloud-infra`. The `soup-strainer` bug found in passing (`remove_breaks` discarded its result) was fixed in that project's Python 3 port.
