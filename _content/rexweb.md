---
id: rexweb
repo: rcarmo/rexweb
section: remote-access
featured: true
status: experimental
created: 2026-11-11
logo: assets/logos-opt/rexweb.png
favicon: assets/logos-opt/rexweb-favicon.svg
tagline: Shared browser and Rex terminal sessions from one Linux binary.
---

## About
`rexweb` is a single-binary Linux terminal service with an embedded browser client and a Rex-compatible native endpoint. Browser, local Rex and remote Rex clients work on the same sessions, tabs and tiled panes. It builds on [webterm](webterm) components and a pinned Ghostty WebAssembly renderer, and does not bundle or depend on the proprietary Rex executable.

Browser disconnects leave shells running, and reconnects replay up to 512 KiB of output per pane. Restarting the service ends the shells and discards the in-memory layout and output; workspace files stay on disk.

## How it works
A Go service running as one unprivileged account owns the PTYs and keeps parsed VT state for every pane, even with no client attached. The embedded web client connects over HTTP and WebSocket, while a private Unix socket and an optional TCP listener speak Rex protocol revision 12. Each pane has one live viewer at a time. A browser can explicitly take over from another browser without restarting the shell or resending input. Automatic retries do not take over, and a browser cannot displace a native Rex viewer.

The runtime needs Linux, a shell and unprivileged user namespaces. Bun is used to build the browser assets but is not needed on the target machine. Rex itself is installed separately.

## Features
### Shared sessions
Browser and Rex clients see the same sessions, tabs and panes, and the Rex CLI can capture a pane's screen and history.

### Pane layout
Swap neighbouring panes, move them between tabs or zoom one to fill its tab. Browser drag-and-drop and the command palette keep the shells and their output intact. Compatible Rex clients can also use `rex move`, `rex swap` and `rex zoom`.

### Search and export
Search the focused pane's retained output with literal, whole-word or regex matching, and export it as text, HTML or VT. Scrollback and export sizes are bounded.

### Mobile input
A shared on-screen keyboard follows the active pane's cursor, with selection, native copy and bracketed paste.

### Optional uploads
Authenticated, same-origin uploads place files in the workspace and insert their quoted paths into the pane without pressing Enter.

### Private access
SSH forwarding is the recommended way in. Remote web access needs a password and TLS; the native Rex endpoint has no password login and must not be exposed publicly.

### Compatibility limits
Covers Rex session management, tabs, tiled splits, input and output. Multi-user login, native resume, floating panes and Lua are unsupported.

## Gallery
- [Pane layout walkthrough](assets/screenshots/rexweb/pane-layout-demo.mp4) — Zoom, swap and move panes between tabs while a shell keeps running.
- [Rexweb presentation](assets/screenshots/rexweb/rexweb-presentation-web.mp4) -- Shared terminal panes, search and export, and a browser reload that leaves shells running
- [Rexweb workspace](assets/screenshots/rexweb/screenshot.jpg) -- Browser sessions with tiled terminal panes

## Posts
- [Notes for November 22–28](https://taoofmac.com/space/notes/2026/11/28/2348) — 2026-11-28
- [Notes for November 9–13](https://taoofmac.com/space/notes/2026/11/13/2034) — 2026-11-13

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

  <rect data-id="clients" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="clients" x="120" y="56" text-anchor="middle" class="label">Browser / Rex</text>
  <text data-id="clients" x="120" y="74" text-anchor="middle" class="sub">One viewer per pane</text>

  <rect data-id="service" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="service" x="360" y="56" text-anchor="middle" class="label">Go service</text>
  <text data-id="service" x="360" y="74" text-anchor="middle" class="sub">Sessions + VT state</text>

  <rect data-id="pty" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="pty" x="600" y="56" text-anchor="middle" class="label">PTYs and shells</text>
  <text data-id="pty" x="600" y="74" text-anchor="middle" class="sub">One service account</text>

  <rect data-id="files" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="files" x="840" y="56" text-anchor="middle" class="label">Workspace files</text>
  <text data-id="files" x="840" y="74" text-anchor="middle" class="sub">Persist on disk</text>

  <path data-from="clients" data-to="service" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="service" data-to="pty" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="pty" data-to="files" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="480" y="110" text-anchor="middle" class="sub">Shared shell sessions for browser and Rex clients</text>
</svg>
