# Kintsugi presentation

Project rules live in `AGENTS.md` and `MAINTENANCE.md`; this file covers only how to present work in Kintsugi.

- Read `/opt/kintsugi/docs/kintsugi.md` for app-specific behaviour.
- `.kintsugi/setup.sh` runs `make setup` in fresh workspaces. If a tool is missing, run `make setup` again rather than installing ad hoc.
- After changes, make verification easy: show test and audit results, link changed files, or present a preview.
- To preview the site, run `make build`, then start `make serve` (default `PORT=8080`) in a tmux session and open it with `present(kind="browser", url="http://localhost:8080")`. Never use ports 2999 or 24800. Stop an obsolete server before starting another. Do not judge layout from `file://` pages.
- For diagram changes, render before and after PNGs with `rsvg-convert` and embed them, so the routing can be compared without opening the site.
- Use the managed Desktop and its existing Chromium context for visible browser automation; never close or replace the shared browser. Headless Playwright (`make audit-browser`, the phone-width check) is independent.
- Link editable files with `[label](kintsugi://file/work/path)`.
- Embed screenshots, SVG, video or standalone HTML with `![](artifact-preview:/work/path)`. Keep such scratch files out of commits.
- For inline interactive explanations, first read `/opt/kintsugi/docs/inline-content.md`, then use `inline-content:`.
- Use fenced Mermaid for static node-and-edge diagrams in replies; site diagrams always come from `_diagrams/<id>.json`.
- PiClaw Adaptive Cards, `send_dashboard_widget`, `attach_file`, IPC messages, scheduled_tasks and exit_process are unavailable. Do not emit their payloads or invent equivalent tools.
