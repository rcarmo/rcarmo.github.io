---
section: remote-access
status: maintained
created: 2026-01-18
tagline: Go web terminal with a dashboard of live session tiles, made for running several AI coding agents.
logo: assets/logos-opt/webterm.png
---

## About
webterm serves terminal sessions over HTTP and WebSocket, with a dashboard of live-updating tiles for multiple sessions. It was built for running several AI coding agents in [`agentbox`](agentbox) containers. This is the Go port; the original Python version is kept in the `python` branch.

**Maintenance mode:** `webterm` is superseded by [`rexweb`](rexweb), which builds on its browser terminal components with persistent server-side VT state, tiled pane layouts and Rex protocol compatibility in one Linux binary.

## How it works
A Go HTTP server starts a PTY for each session and connects it to the browser over WebSocket, with reconnect support. Sessions come from the command line, a landing manifest, a Docker Compose file, or containers labelled `webterm-command` when `--docker-watch` is on. For the dashboard, [`go-te`](go-te) keeps each session's screen state on the server and renders it as PNG (or SVG) thumbnails, and server-sent events tell the page when to refresh. The browser terminal is [`ghostty-web`](ghostty-web), which runs Ghostty's terminal engine in WebAssembly. Web assets and Nerd Font files are embedded in the binary.

## Features
### 🖥 Session dashboard
Live screenshots of every session, typeahead search to find and open one, and CPU sparklines for Compose services.

### 🐳 Docker integration
Watches the Docker socket and turns labelled containers into tiles, with `docker exec` sessions and per-container themes.

### ⚡ Ghostty terminal
Ghostty's WebAssembly engine with Kitty graphics support, 16 colour themes and font controls.

### 📱 Mobile keybar
A draggable on-screen keybar with Ctrl, Alt, Shift and Fn modifiers for phones and tablets.

## Posts
- [Notes for November 9–13](https://taoofmac.com/space/notes/2026/11/13/2034) — 2026-11-13
- [We Need To Start Seeing Other Agents](https://taoofmac.com/space/blog/2026/10/10/1200) — 2026-10-10
- [Building Piclaw on Top of an Opinionated Coding Agent](https://taoofmac.com/space/blog/2026/08/21/2218) — 2026-08-21
- [Notes for February 8-15](https://taoofmac.com/space/notes/2026/02/15/1530) — 2026-02-15
- [Notes for January 19-25](https://taoofmac.com/space/notes/2026/01/25/2030) — 2026-01-25

## Gallery
- [Webterm demo](assets/screenshots/webterm/webterm-demo.mp4) -- Browser terminal demo

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 202">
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
  <rect width="960" height="202" class="bg" rx="8"/>

  <rect data-id="browser" x="30" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="browser" x="120" y="56" text-anchor="middle" class="label">Browser</text>
  <text data-id="browser" x="120" y="74" text-anchor="middle" class="sub">ghostty-web · keybar</text>

  <rect data-id="sources" x="30" y="118" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="sources" x="120" y="144" text-anchor="middle" class="label">Session sources</text>
  <text data-id="sources" x="120" y="162" text-anchor="middle" class="sub">manifests · Docker labels</text>

  <rect data-id="server" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="server" x="360" y="56" text-anchor="middle" class="label">Go HTTP server</text>
  <text data-id="server" x="360" y="74" text-anchor="middle" class="sub">WebSocket · SSE</text>

  <rect data-id="pty" x="510" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="pty" x="600" y="56" text-anchor="middle" class="label">PTY sessions</text>
  <text data-id="pty" x="600" y="74" text-anchor="middle" class="sub">shells · docker exec</text>

  <rect data-id="gote" x="750" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="gote" x="840" y="56" text-anchor="middle" class="label">go-te</text>
  <text data-id="gote" x="840" y="74" text-anchor="middle" class="sub">screen state → PNG/SVG</text>

  <path data-from="browser" data-to="server" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="browser" data-to="server" x="240" y="54" text-anchor="middle" class="sub edge-label">WS</text>
  <path data-from="sources" data-to="server" d="M210,148 L226,148 Q240,148 240,134 L240,74 Q240,60 254,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="server" data-to="pty" d="M450,60 L510,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="pty" data-to="gote" d="M690,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="gote" data-to="server" d="M840,90 L840,100 Q840,110 830,110 L370,110 Q360,110 360,100 L360,90" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="480" y="198" text-anchor="middle" class="sub">Go web terminal -- PTY sessions over WebSocket, dashboard thumbnails from go-te</text>
</svg>
