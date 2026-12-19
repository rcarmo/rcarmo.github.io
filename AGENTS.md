<!-- RUI-PROFILE-LIFECYCLE-20261005 -->
## Current profiling and cleanup rule — supersedes older text below

Rui's explicit rule: **profile and tune during pre-release tests; remove profiling data immediately after analysis/use.** Ordinary development tests do not require profiling on every run. Targeted diagnostic profiling is optional when useful and follows the same disposal rule.

- During pre-release verification, capture CPU and heap/allocation behaviour, analyse hotspots and tune avoidable allocations/repeated work. Compare equivalent workloads without weakening correctness/security/numerical contracts. For Go, inspect CPU, alloc_space and alloc_objects; coverage alone is not profiling.
- **Act on measured outliers before declaring profiling complete.** Rank material CPU, allocation, memory, latency and repeated-work outliers; investigate their cause and implement safe fixes, then remeasure equivalent workloads and verify correctness. Recording a hotspot and deleting captures is not completion. Judge optimizations by their measured overall benefit, not a zero-regression rule for every metric. Minor, quantified regressions in secondary performance/resource metrics are acceptable when justified by a larger verified improvement or a concrete incremental path to it. Compare equivalent workloads, account for measurement noise, document absolute and relative changes, downstream impact and the next validation step; do not assume speculative future gains. Preserve correctness, cancellation, security, isolation and numerical contracts. Revert changes with no demonstrated benefit or unacceptable net regressions; do not automatically reject a useful increment merely because another metric moves slightly backwards. Prioritise completing the release unless measurements show a major performance issue; do not expand optimisation indefinitely. Minor residual issues and justified secondary regressions may be documented as non-blocking follow-ups under Rui’s release direction. If a major outlier cannot safely be fixed within scope, record its measurements, cause or uncertainty, attempted fixes, concrete blocker and an owned follow-up; explicitly disclose it as unresolved and obtain Rui’s acceptance before treating pre-release profiling as complete. Do not silently defer it because an API contract or harness is involved; investigate contract-preserving options first. Dispose of captures only after the current analysis/comparison is finished; retain concise before/after conclusions, not raw archives.
- Keep captures and matching artifacts only while the current analysis needs them. Once used, immediately delete raw profiles, traces, matching test binaries, temporary fixtures and disposable logs, including failed/probe artifacts after diagnosis. Retain only concise conclusions and important measurements/limitations. Do not keep indefinite raw archives or copy them into exports/reports/evidence to evade cleanup.
- Remove all completed disposable cache/build/test/run data promptly. Never delete files still in use: finish or safely pause the owning job and clean at a safe boundary. Preserve source, installed toolchains, durable datasets/checkpoints and intentional release assets. Minimise disk usage; no random exports or redundant snapshots.
- This rule overrides **every conflicting older paragraph in this file and linked local guidance**, including “profile every test”, “unprofiled tests prohibited”, “retain all raw evidence”, “never delete profiles” and cleanup exclusions based only on an evidence/profiles directory name. Update helper/CI cleanup behaviour accordingly; do not weaken pre-release analysis.
- Existing no-agent-contact and execution-pause rules remain unchanged. This policy grants no unsolicited coordination or automatic job restart.
<!-- /RUI-PROFILE-LIFECYCLE-20261005 -->



# Portfolio tooling

Start with `MAINTENANCE.md`: it is the handover runbook for page format, adding or hiding projects, diagrams, validation (including phone-width checks), publishing and known issues.

## Source and output

`_content/`, `_diagrams/` and curated assets are source. Never edit generated HTML or remove curated assets as cleanup. `build.ts` stages a complete publishable site outside the checkout, including the generated `assets/og` cards; none are kept in the repository.

## Typeahead UX

> [!IMPORTANT]
> Preserve the difference between the homepage and project pages. On the homepage, start typing outside editable controls to open the type-to-find popup. Do not add a visible search field to the homepage or make users focus a control first. Keep the labelled search field on individual project pages.
>
> Preserve arrow-key selection, Enter to open a result, Escape to dismiss, and normal Tab navigation. Homepage type-to-find must leave editable controls and browser shortcuts alone. Do not change this interaction without Rui's explicit approval. When touching search, run the browser regressions for both modes.

## Project-owned temporary paths

Canonical project name: `rcarmo.github.io`. Snapshot the inherited `TMPDIR` once as `PROJECT_ORIGINAL_TMPDIR`, before any child-temp redirection. An absolute `PROJECT_TMP_BASE` selects `<base>/rcarmo.github.io`; the compatibility override `PROJECT_TMP_ROOT` must be absolute and end in `rcarmo.github.io`. Both supplied overrides must select the same root. Empty, relative, conflicting, unusable or symlinked overrides fail without fallback; existing project roots must be owned and writable.

Without an override, CI selects usable `RUNNER_TEMP`, then the original inherited `TMPDIR`, then system temp, **even when a host workspace temp directory exists**. Local runs prefer a writable host workspace temp directory (`/workspace/tmp`, used only where `/workspace` is already mounted), then system temp; they do not select incidental `RUNNER_TEMP` or `TMPDIR` values. Always append `rcarmo.github.io` (POSIX fallback `/tmp/rcarmo.github.io`; macOS uses `/private/tmp` to avoid the `/tmp` symlink). Export the resolved `PROJECT_TMP_ROOT` to children to prevent recursive nesting. Never use a bare fallback directory or home cache. On this host local runs resolve to `/workspace/tmp/rcarmo.github.io/`:

* `cache/bun`, `cache/npm`, `cache/xdg`, `cache/playwright`: downloadable/rebuildable caches.
* `build/<encoded-checkout-path>/site`: generated HTML, copied static assets and generated social cards. Each checkout has its own build directory. Do not run two builds/cleanups concurrently in one checkout; use separate worktrees or a run-local site for concurrent jobs.
* `tests/` and `logs/`: reserved stable roots for disposable test/log scratch; current invocation logs and isolated fixtures are kept together beneath `runs/`.
* `runs/<purpose>/<run-id>`: isolated scratch, test fixtures and browser profiles. `TMPDIR`, `TMP` and `TEMP` point here.

`Makefile` exports `BUN_INSTALL_CACHE_DIR`, `npm_config_cache`, `XDG_CACHE_HOME`, `PLAYWRIGHT_BROWSERS_PATH`, `TMPDIR`, `TMP` and `TEMP`. `project-paths.ts` applies the same routing for direct Bun entrypoints and subprocesses. Use Make targets for routine work. Do not set raw `/tmp`, home caches or new top-level scratch directories.

Hosted CI uses the same repo-local resolver and exports `PROJECT_ORIGINAL_TMPDIR` and `PROJECT_TMP_ROOT` (normally `${RUNNER_TEMP}/rcarmo.github.io`), preserving the identical `{cache,build,tests,logs,runs}` hierarchy. It does not depend on any helper outside this repository. Installed toolchains and dependencies are not disposable project caches. The source checkout and maintained legacy demo bundles (`textile`, `wisp`) are source/publication assets, not temporary build output.

The path helper checks ownership and symlink components. Tests use isolated current-run fixtures; PORTFOLIO_SITE_DIR must stay under this project build/run tree, never overlap source. Clean generated sites and all other completed disposable caches/runs/profiles after use, after checking inactivity. Preserve source assets, durable data, concise conclusions, active work and other projects.

## Verification and profiles

* `make setup`: replace the `bun` on `PATH` with the pinned version if it differs (`packageManager` in `package.json`, currently 1.4.5; CI reads the same field), then install rsvg-convert, Inter/JetBrains Mono fonts, Playwright (`bun install`) and Chromium. Re-runnable.
* `make build`: stage the site; `make paths`: show exact paths. Derive any path you need from `make paths` rather than hard-coding a host location.
* `make test`: ordinary development tests.
* `make test-profile`: pre-release full-site build plus tests, with CPU and live-heap captures for the build, test process and nested children. Analyse the summaries, retain concise conclusions and dispose raw captures immediately after use.
* `make audit`: links, style and deterministic diagrams; reports go into the current run.
* `make browser-install` then `make audit-browser`: Playwright binaries use the project cache; browser scratch uses the run directory.

Pre-release captures live under the current run's `profiles/`. `make test-profile` writes concise conclusions and deletes successful raw captures/logs after analysis. Failed captures are retained only until diagnosis, then disposed. Never copy executables/source trees or archive profiles as evidence. CI publishes concise conclusions in its job summary and cleans its run after deployment. Native/browser/subprocess exclusions and missing/short samples must be reported. Live snapshots are not allocation histories. Ordinary development tests may run without capture.

## Publication

Use `make build` and publish only the staged site. Push `master` and tags with plain `git push` from a clean tree, using an authenticated `gh` through a command-scoped `gh auth git-credential` helper (see `MAINTENANCE.md`). Take the token from whatever the host provides; never write credentials to the repository or global Git configuration. Merge-only pulls; author and commit as Rui Carmo <392683+rcarmo@users.noreply.github.com>, never his Gmail address, and do not rewrite existing commits to change identity. A `v*` tag triggers deployment. Do not publish without authorisation.
