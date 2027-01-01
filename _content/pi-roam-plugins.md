---
id: pi-roam-plugins
repo: rcarmo/pi-roam-plugins
public_url: https://rcarmo.github.io/pi-roam-plugins
section: agents
featured: true
status: active
created: 2026-12-23
logo: assets/logos-opt/pi-roam-plugins.png
favicon: assets/logos-opt/pi-roam-plugins-favicon.svg
tagline: 34 plugins, 36 shared UX components, a design and authoring kit, and an architecture book for [Pi Roam](https://rcarmo.github.io/pi-roam-plugins/).
---

## About
A multi-plugin workspace, shared UX component library and plugin authoring guide for **Pi Roam** (`@earendil-works/pi-roam`), published at **[rcarmo.github.io/pi-roam-plugins](https://rcarmo.github.io/pi-roam-plugins/)**. Installing `git:github.com/rcarmo/pi-roam-plugins` registers 34 plugins under **Settings -- This Pi -- Plugins -- Yours** with every entry switched off (`"default": "off"`), so capabilities can be enabled or disabled live without restarting the server.

Across five tiers (`Core`, `Studio`, `Obs`, `Infra` and `Bridge & Lab`), the catalogue spans code, Markdown vault, mind-map, Kanban, Office, Draw.io and 3D CAD viewers; collaborative service topology maps; autonomous goal loops, decision sheets and 4-phase memory consolidation; FinOps quota, token-cache and model-routing controls; CRM mail archives, Gitea and GitHub trackers, webhooks, alerts and passkey sign-in; and homelab management across Proxmox, Portainer, Restic, Syncthing, Ghostty terminals and **Hydra** -- a one-way Iroh peer-to-peer machine link for Linux and rooted Android hosts.

## Motivation
After months of building [`piclaw`](piclaw) and [`piclaw-addons`](piclaw-addons), Pi Roam arrived with session backups, an encrypted secrets vault, persistent SSH hosts and terminals, agent-to-agent messaging and a disciplined UI contract built on Elanor. Maintaining a separate general-purpose agentic frontend alongside [`vibes`](vibes) and `piclaw` made little sense once those primitives existed upstream, so I moved to Pi Roam -- starting with a dual-scheme visual design system, reusable UX controls and clear rules so both people and coding agents can build new plugins that feel native to the host.

## How it works
Plugins live under `plugins/*` as raw TypeScript source; Pi Roam compiles each enabled plugin's `server.ts`, `worker.ts` and `web.tsx` facets on demand via Chord and `esbuild` against host-supplied React, Base UI and Elanor packages. Common UI, state and transport primitives live in `shared/` (alongside four cross-plugin contracts) and are bundled directly into consuming facets without cross-plugin runtime dependencies. Every plugin also carries an on-demand `docs/agent-guide.md` topic exposed through Pi Roam's built-in `Docs` tools, keeping the default prompt prefix small and stable.

Twenty-five plugins mount session side panes and others define persistent workspace Things. Opening a pane is side-effect-free, close requests skip tabs with unsaved drafts or pending saves, and twenty surfaces implement **Send to Agent** so people review the exact snapshot or selection before queueing a follow-up -- keeping sealed `pi.secrets` credentials, private drafts and raw buffers out of chat.

## Features
### 📖 Pi Roam architecture book
[Pi Roam architecture](https://rcarmo.github.io/pi-roam-plugins/book/) is a four-part reference, also available as a [PDF](https://rcarmo.github.io/pi-roam-plugins/book/pi-roam-architecture.pdf). It starts with workspaces, typed Things and role grants, then follows shared state changes through Chord's server-side transactions and task checkpoints through Durable's worker store. The runtime chapters explain how plugin facets reload and where remote machines, terminals and secrets fit.

The book then follows a session as it assembles prompts and tools, runs Code Mode, coordinates subagents and presents shared state in the browser. The last part uses catalogue plugins to show how those contracts work in practice, from Hydra's machine backend to collaborative panes that preserve unsaved drafts.

### 🧩 Shared UX component library
36 reusable modules with standalone [interactive previews](https://rcarmo.github.io/pi-roam-plugins/components/) and a JSON index: fuzzy `WorkspacePathFinder`, `ModelAllowlist` and `ModelOrder` tier ranking, `ResourceDashboard`, `MetricGrid`, gap-aware `Sparkline` and `Sunburst` charts, zoomable `Viewport` and `CanvasGestures` with `PresenceCursor`, `MarkdownSource`, `SendToAgent`, `DecisionForm`, `FileRevision` SHA-256 guards and draft-safe `PaneClose` matching, plus four typed cross-plugin contracts.

### 🎨 Design system and authoring kit
Published [design guidelines](https://rcarmo.github.io/pi-roam-plugins/design/), capability matrix (`PANE-CAPABILITIES.md`), `AGENTS.md` checklists and a `plugin-docs` skill covering host-first Elanor controls, *Pi Mosaic & Wire* dual-scheme `64x64` icons, self-hosted Niphra typography with APCA contrast gates, prompt-prefix stability tests and isolated `stagePlugin` fixtures for creating new plugins.

### 🐉 Hydra remote machines
Enrol Linux and rooted Android hosts into Pi Roam's machine picker over strictly one-way Iroh links (relayed or direct QUIC) using a 10-minute single-use setup command or Inbox-approved agent provisioning -- avoiding IPs, NAT, SSH and flat Tailscale mesh access while retaining 7 days of RTT, throughput and congestion sparklines.

### 🛠 Studio, CAD, vaults and maps
CodeMirror 6 + Shiki editing with Vim mode in Editor, Obsidian-style Markdown vaults in Flint, `.kanban.md` boards, `.myaml` Mindmaps, shared System Map topologies with live cursors, Draw.io diagrams, client-side Office viewers, 3D STEP/IGES/STL CAD and Three.js scenes in Viewer, offline Wasm image tools and 56 UI, syntax and folder-scoped colour palettes in Themes.

### 🎯 Autonomy, memory and collaboration
Session checklists in Plan, bounded multi-turn continuation loops with 3-strike circuit breakers in Goals, chat and Inbox prompts in Decision requests, and nightly 4-phase memory consolidation with SQLite FTS5 citation recall in Dream.

### 📊 FinOps, model routing and trackers
Provider allowance burn-rate and credit pacing in Subscriptions, folder-scoped subagent model whitelists and Auto routing in Steward, 30-day token and prompt-cache diagnostics in Usage, Carbon and VictoriaMetrics export in Telemetry, turn-timing waterfalls in PowerToys, and GitHub and self-hosted Gitea activity trackers.

### 🖧 Homelab, terminals, CRM and auth
Persistent Ghostty WASM terminals with Kitty graphics in [webterm](webterm), Proxmox VE and Portainer Things, [daisy](daisy) storage sunbursts, encrypted Restic backups, managed Syncthing folders, workspace CRM mail archives, cron Scheduler, sandboxed Webhooks, Pushover/Web Push Notify and WebAuthn/TOTP Turnstile sign-in.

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
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1058 202">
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
  <rect width="1058" height="202" class="bg" rx="8"/>

  <rect data-id="shared" x="30" y="30" width="180" height="60" rx="8" class="box-teal"/>
  <text data-id="shared" x="120" y="56" text-anchor="middle" class="label">Shared UX &amp; contracts</text>
  <text data-id="shared" x="120" y="74" text-anchor="middle" class="sub">36 components · 4 contracts</text>

  <rect data-id="design" x="30" y="118" width="180" height="60" rx="8" class="box-warm"/>
  <text data-id="design" x="120" y="144" text-anchor="middle" class="label">Design &amp; authoring</text>
  <text data-id="design" x="120" y="162" text-anchor="middle" class="sub">Pi Mosaic · checks · guides</text>

  <rect data-id="repo" x="270" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="repo" x="360" y="56" text-anchor="middle" class="label">Plugin workspace</text>
  <text data-id="repo" x="360" y="74" text-anchor="middle" class="sub">34 dormant TS plugins</text>

  <rect data-id="roam" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="roam" x="600" y="56" text-anchor="middle" class="label">Pi Roam + Chord</text>
  <text data-id="roam" x="600" y="74" text-anchor="middle" class="sub">esbuild · vault · Docs</text>

  <rect x="742" y="22" width="294" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="surfaces" x="799" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="surfaces" x="889" y="64" text-anchor="middle" class="label">Live surfaces</text>
  <rect data-id="panes" x="758" y="98" width="82" height="48" rx="6" class="box-accent"/>
  <text data-id="panes" x="799" y="119" text-anchor="middle" class="label" style="font-size:11px">Panes</text>
  <text data-id="panes" x="799" y="133" text-anchor="middle" class="sub" style="font-size:9px">25 views</text>
  <rect data-id="things" x="848" y="98" width="82" height="48" rx="6" class="box"/>
  <text data-id="things" x="889" y="119" text-anchor="middle" class="label" style="font-size:11px">Things</text>
  <text data-id="things" x="889" y="133" text-anchor="middle" class="sub" style="font-size:9px">maps · mail</text>
  <rect data-id="hydra" x="938" y="98" width="82" height="48" rx="6" class="box-slate"/>
  <text data-id="hydra" x="979" y="119" text-anchor="middle" class="label" style="font-size:11px">Hydra</text>
  <text data-id="hydra" x="979" y="133" text-anchor="middle" class="sub" style="font-size:9px">Iroh hosts</text>

  <path data-from="shared" data-to="repo" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="design" data-to="repo" d="M210,148 L226,148 Q240,148 240,134 L240,74 Q240,60 254,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="repo" data-to="roam" d="M450,60 L510,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="roam" data-to="surfaces" d="M690,60 L799,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="529" y="198" text-anchor="middle" class="sub">Shared UX components, design rules and 34 TypeScript plugins compiled on demand by Pi Roam</text>
</svg>
