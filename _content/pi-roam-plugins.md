---
id: pi-roam-plugins
repo: rcarmo/pi-roam-plugins
section: agents
featured: true
status: active
created: 2026-12-23
logo: assets/logos-opt/pi-roam-plugins.png
favicon: assets/logos-opt/pi-roam-plugins-favicon.svg
tagline: Opt-in session panes, workspace tools and homelab dashboards for [Pi Roam](https://rcarmo.github.io/pi-roam-plugins/).
---

## About
Community and operator plugins for **Pi Roam** (`@earendil-works/pi-roam`), browsable at **[rcarmo.github.io/pi-roam-plugins](https://rcarmo.github.io/pi-roam-plugins/)**. Installing `git:github.com/rcarmo/pi-roam-plugins` adds 34 plugins under **Settings -- This Pi -- Plugins -- Yours** with every entry switched off (`"default": "off"`). Individual plugins can be turned on or off live without restarting the server.

The catalogue covers file editors and diagram viewers, session checklists and bounded agent goals, provider quota and token trackers, Proxmox and Portainer dashboards, Restic backups and an Iroh peer-to-peer machine link.

## Motivation
After months of building [`piclaw`](piclaw) and [`piclaw-addons`](piclaw-addons), Pi Roam arrived with session backups, an encrypted secrets vault, persistent SSH hosts and terminals, agent-to-agent messaging and an extensible UI contract built on Elanor. Maintaining a separate general-purpose agentic frontend alongside [`vibes`](vibes) and `piclaw` made little sense once those primitives existed upstream, so I moved to Pi Roam and ported my workspace comforts, viewers and homelab integrations as plugins -- starting with a dual-scheme *Pi Mosaic & Wire* icon set and shared UI controls.

## How it works
The repository is a multi-plugin workspace (`plugins/*`) that ships raw TypeScript source instead of pre-bundled archives. Pi Roam compiles each enabled plugin's `server.ts`, `worker.ts` and `web.tsx` facets on the server through Chord and `esbuild`, using host-provided React, Base UI and Elanor packages. Every plugin ships an on-demand `docs/agent-guide.md` topic that agents read through Pi Roam's built-in `Docs` tools without expanding the base system prompt.

Twenty-five plugins mount session side panes and others register persistent workspace Things (including System Map canvases, CRM mail archives, Restic repositories, folder Themes and Webhooks). Opening a pane is side-effect-free, and close requests skip tabs with unsaved drafts or pending saves. Twenty surfaces include **Send to Agent**, which previews the reviewed excerpt or metadata snapshot before queueing a follow-up so credentials, private drafts and raw buffers stay out of chat.

## Features
### 🗂 Editors, notes and boards
Code and Markdown editing in Editor, Obsidian-style vault notes in Flint, `.kanban.md` boards, `.myaml` Mindmaps, Draw.io diagrams, Office spreadsheets and CAD or SVG previews in Viewer, all with revision checks on save.

### 🎯 Plans, goals and decisions
Shared session checklists in Plan, supervised multi-turn objectives in Goals (capped by time, turns or tokens), structured human prompts in Decision requests and searchable Markdown excerpts in Dream.

### 🖥 Ghostty terminals and Hydra hosts
Persistent [webterm](webterm) panes with inline graphics and scrollback search, paired with Hydra to link trusted Linux machines over direct Iroh P2P transport for Files, terminals and agent work without SSH or Tailscale.

### 🖧 Homelab and backups
Proxmox VE and Portainer dashboards with credential-checked overviews, [daisy](daisy) storage sunbursts across connected machines, Syncthing folder pairing and Restic snapshot browsing, integrity checks and restores.

### 📊 Quotas, usage and timing
Subscriptions plots provider allowance burn against elapsed window pace, Steward whitelists and routes subagent models, Usage and Telemetry track 30-day token spend and cache rates, and PowerToys adds host meters and turn-timing inspection.

### 🔔 Automation, trackers and auth
Scheduled prompts and scripts in Scheduler, token-protected incoming Webhooks, Pushover and Web Push alerts in Notify, GitHub and self-hosted Gitea activity trackers, CRM email archives and passkey or TOTP sign-in via Turnstile.

## Gallery
- [Shared System Map](assets/screenshots/pi-roam-plugins/systemmap-billing.png) — Live architecture map tracing webhook retries with reviewed Send to Agent handoff
- [Ghostty Webterm pane](assets/screenshots/pi-roam-plugins/webterm-pane-dark.png) — Persistent Ghostty terminal pane with inline latency graphics and window switcher
- [Hydra Iroh dashboard](assets/screenshots/pi-roam-plugins/hydra-dashboard.png) — Direct Iroh P2P machine link metrics with RTT, throughput and congestion sparklines
- [Daisy storage sunburst](assets/screenshots/pi-roam-plugins/daisy-pane.png) — Interactive disk-usage sunburst scanner across connected machines
- [Mindmap editor](assets/screenshots/pi-roam-plugins/mindmap-pane.png) — Revision-checked `.myaml` node-tree editor with overview minimap
- [Kanban board pane](assets/screenshots/pi-roam-plugins/kanban-pane.png) — Session side pane editing `.kanban.md` lanes and cards directly in Markdown

## Posts
- [Notes for December 19–27](https://taoofmac.com/space/notes/2026/12/27/1200) — 2026-12-27
- [Piclaw is dead, long live Pi Roam](https://taoofmac.com/space/blog/2026/12/26/1905) — 2026-12-26

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1058 178">
  <style>
    /* Default: light mode (for rsvg-convert and non-media-query agents) */
    .bg { fill: transparent; }
    .box { fill: #ffffff; stroke: #707070; stroke-width: 1.5; }
    .box-accent { fill: #dbeafe; stroke: #3b82f6; stroke-width: 1.5; }
    .box-green { fill: #74a7ff; stroke: #012f7b; stroke-width: 1.5; }
    .box-warm { fill: #fef3c7; stroke: #d97706; stroke-width: 1.5; }
    .box-purple { fill: #adadad; stroke: #000000; stroke-width: 1.5; }
    .box-teal { fill: #ebebeb; stroke: #474747; stroke-width: 1.5; }
    .box-slate { fill: #a7c6ff; stroke: #0042a9; stroke-width: 1.5; }
    .box-indigo { fill: #dfeed4; stroke: #4e7a27; stroke-width: 1.5; }
    .box-rose { fill: #dfeed4; stroke: #76bb40; stroke-width: 1.5; }
    .box-orange { fill: #ffedd5; stroke: #ea580c; stroke-width: 1.5; }
    .box-cyan { fill: #d9c9fe; stroke: #5e30eb; stroke-width: 1.5; }
    .label { fill: #1a2a40; }
    .sub { fill: #243b53; }
    text { font-family: -apple-system, "Segoe UI", Helvetica, sans-serif; }
    .label { font-size: 13px; font-weight: 600; }
    .sub { font-size: 11px; }
    @media (prefers-color-scheme: dark) {
      .bg { fill: transparent; }
      .box { fill: #1a1e2a; stroke: #505050; }
      .box-accent { fill: #0d1e38; stroke: #2b5cb0; }
      .box-green { fill: #0a1a3a; stroke: #4a80d0; }
      .box-warm { fill: #221a10; stroke: #a06020; }
      .box-purple { fill: #222222; stroke: #666666; }
      .box-teal { fill: #1e1e1e; stroke: #666666; }
      .box-slate { fill: #0d1a38; stroke: #4a7ad0; }
      .box-indigo { fill: #1a2810; stroke: #5a8a30; }
      .box-rose { fill: #1a2810; stroke: #5aaa30; }
      .box-orange { fill: #2a1a08; stroke: #f97316; }
      .box-cyan { fill: #1a1030; stroke: #7040d0; }
      .label { fill: #d0daf0; }
      .sub { fill: #90a8c0; }
    }
  </style>
  <defs>
    <marker id="ah" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8z" fill="#5070a0" stroke="none"/>
    </marker>
    <marker id="ahs" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8z" fill="#3b82f6" stroke="none"/>
    </marker>
  </defs>
  <rect width="1058" height="178" class="bg" rx="8"/>

  <rect data-id="repo" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="repo" x="120" y="56" text-anchor="middle" class="label">Plugin source</text>
  <text data-id="repo" x="120" y="74" text-anchor="middle" class="sub">34 TypeScript plugins</text>

  <rect data-id="roam" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="roam" x="360" y="56" text-anchor="middle" class="label">Pi Roam + Chord</text>
  <text data-id="roam" x="360" y="74" text-anchor="middle" class="sub">esbuild · vault · Things</text>

  <rect x="502" y="22" width="294" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="surfaces" x="559" y="30" width="180" height="60" rx="8" class="box-teal"/>
  <text data-id="surfaces" x="649" y="64" text-anchor="middle" class="label">Enabled plugins</text>
  <rect data-id="panes" x="518" y="98" width="82" height="48" rx="6" class="box-accent"/>
  <text data-id="panes" x="559" y="119" text-anchor="middle" class="label" style="font-size:11px">Panes</text>
  <text data-id="panes" x="559" y="133" text-anchor="middle" class="sub" style="font-size:9px">25 views</text>
  <rect data-id="things" x="608" y="98" width="82" height="48" rx="6" class="box"/>
  <text data-id="things" x="649" y="119" text-anchor="middle" class="label" style="font-size:11px">Things</text>
  <text data-id="things" x="649" y="133" text-anchor="middle" class="sub" style="font-size:9px">maps · mail</text>
  <rect data-id="hydra" x="698" y="98" width="82" height="48" rx="6" class="box-slate"/>
  <text data-id="hydra" x="739" y="119" text-anchor="middle" class="label" style="font-size:11px">Hydra</text>
  <text data-id="hydra" x="739" y="133" text-anchor="middle" class="sub" style="font-size:9px">Iroh hosts</text>

  <rect data-id="session" x="848" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="session" x="938" y="56" text-anchor="middle" class="label">Session &amp; agent</text>
  <text data-id="session" x="938" y="74" text-anchor="middle" class="sub">Code Mode · Send to Agent</text>

  <path data-from="repo" data-to="roam" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="roam" data-to="surfaces" d="M450,60 L559,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="surfaces" data-to="session" d="M739,60 L848,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="529" y="174" text-anchor="middle" class="sub">Dormant TypeScript plugins compiled by Pi Roam into session panes, Things and machine links</text>
</svg>
