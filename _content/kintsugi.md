---
id: kintsugi
repo: rcarmo/kintsugi
section: agents
status: experimental
created: 2026-10-09
logo: assets/logos-opt/kintsugi.png
tagline: Runs coding agents on your own server, with your choice of model providers and tools for checking their work.
---

## About
Kintsugi runs coding agents on your own server, with your choice of model providers and tools for checking their work. It is an opinionated fork of Lucas Meijer's [AgentsInTheCloud](https://github.com/lucasmeijer/AgentsInTheCloud), named after the Japanese art of repairing pottery with gold. Its web interface brings together agent conversations, workspace files, Git changes, terminals, embedded VS Code and draw.io editing, and previews.

The fork adds per-agent plans, code mode and subagents, workspace resource monitoring, a credential catalogue, private-network access controls, shared MCP connections and an opt-in token optimiser.

## How it works
A Bun server on a dedicated Linux Docker host provisions a container for each workspace and runs agent sessions in it. Browsers get live updates over WebSocket, with an SSE fallback that can be chosen per browser for clients that cannot hold a WebSocket open.

Credentials live in an instance catalogue and are granted per workspace template. Agents only see placeholders; an egress proxy substitutes the real value for the configured destination. Private-network access needs exact host and port grants, separately from Git-host credentials. HTTP and OAuth MCP connections can be shared with selected workspaces; stdio servers stay bound to one workspace.

Releases publish native AMD64 and ARM64 images. A host updater installs them, with version pins and rollback. Updates interrupt running workspaces.

## Features
### Coding-agent workspaces
Per-agent plans, code mode with slash templates, subagents, a Background view for delegated work and full-text search over agent history.

### External ACP agents
Configure external agents over the Agent Client Protocol (ACP). Kintsugi retains their conversation history and shows work in the Background view. File and terminal capabilities are negotiated and confined to the workspace, and operators can stop ACP terminals.

### VS Code and draw.io
Embedded code and diagram editing, previews, CSV/TSV tables and read-only DOCX, Excel/ODS and PPTX views.

### Workspace monitoring
RAM, swap, CPU and task limits, out-of-memory protection, and CPU, RAM and I/O charts collected even when no browser is open.

### Credentials and networking
Per-template credential grants with proxy-side substitution and exact private host and port permissions. Git connections for GitHub, GitLab.com, Bitbucket Cloud and Gitea.

### Optional token optimisation
A TypeScript port of Microsoft's TokenEconomizer for context pruning, learned facts and loop detection, off by default. Basic mode makes no extra model calls; the cost and quality effects of the model-assisted mode have not been measured.

### MCP connections
HTTP and OAuth servers shared across workspaces with per-workspace agent restrictions, workspace-bound stdio servers and bounded result recall.

### Deployment controls
Native AMD64 and ARM64 images, configurable release sources, version pins and rollback.

### Optional management API
A JSON API, disabled by default, with scoped bearer tokens and TLS required on non-loopback listeners. It does not expose agent prompting, terminals or commands.

## Gallery
- [Kintsugi presentation](assets/screenshots/kintsugi/kintsugi-presentation-web.mp4) -- Agent workspaces, proxy-managed credentials and how the browser connects to agent containers

## Posts
- [Notes for November 22–28](https://taoofmac.com/space/notes/2026/11/28/2348) — 2026-11-28
- [Apple Shoots Itself on Foot, Agentic Edition](https://taoofmac.com/space/blog/2026/11/28/1108) — 2026-11-28
- [Notes for November 14–21](https://taoofmac.com/space/notes/2026/11/21/1704) — 2026-11-21
- [Notes for October 12-17](https://taoofmac.com/space/notes/2026/10/17/1740) — 2026-10-17
- [We Need To Start Seeing Other Agents](https://taoofmac.com/space/blog/2026/10/10/1200) — 2026-10-10

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 114">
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
  <rect width="960" height="114" class="bg" rx="8"/>

  <rect data-id="browser" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="browser" x="120" y="56" text-anchor="middle" class="label">Browser workspace</text>
  <text data-id="browser" x="120" y="74" text-anchor="middle" class="sub">Agents, files, Git, editors</text>

  <rect data-id="server" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="server" x="360" y="56" text-anchor="middle" class="label">Bun server</text>
  <text data-id="server" x="360" y="74" text-anchor="middle" class="sub">Modules + live updates</text>

  <rect data-id="docker" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="docker" x="600" y="56" text-anchor="middle" class="label">Docker host</text>
  <text data-id="docker" x="600" y="74" text-anchor="middle" class="sub">Workspace provisioning</text>

  <rect data-id="workspace" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="workspace" x="840" y="56" text-anchor="middle" class="label">Agent container</text>
  <text data-id="workspace" x="840" y="74" text-anchor="middle" class="sub">Tools + workspace files</text>

  <path data-from="browser" data-to="server" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="server" data-to="docker" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="docker" data-to="workspace" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="480" y="110" text-anchor="middle" class="sub">Self-hosted coding-agent workspaces</text>
</svg>
