---
section: agents
status: experimental
created: 2026-04-22
tagline: Go-native Pi clone with a terminal UI and a bundled web UI in one binary.
logo: assets/logos-opt/gi.png
---

## About
Gi is a Go-native clone of the [Pi coding agent](https://pi.dev), built on `go-ai`, with a terminal UI by default and a bundled web UI started with `gi -web`. It was written to run Pi and Piclaw on RISC-V, where Bun does not run. One pure-Go binary includes the browser assets and SQLite-backed sessions; Bun is needed to build those assets, not to run Gi. Two embedded scripting engines provide extensions: [go-joker](go-joker) for Clojure and [goja](https://github.com/dop251/goja) for JavaScript, so tools and workflows can be added without recompiling Gi.

## How it works
A Go turn engine stores sessions, messages, turns and events in SQLite. The terminal UI uses it directly; the web UI talks to it through REST and SSE. Model requests go through `go-ai`, credentials come from Pi's configuration files, and `AGENTS.md` files supply workspace guidance.

The terminal targets Pi 1.5.0's commands and keybindings. The browser uses pinned Piclaw components with Gi's own backend and adapters, so the two applications are not interchangeable. Extensions can also run as configured subprocesses. Gaps against Pi and Piclaw are documented in the repository's parity matrix.

## Features
### 🧠 go-ai inference
OpenAI, Anthropic and GitHub Copilot providers with streaming, and automatic Copilot enterprise or individual endpoint detection.

### 🗃 SQLite-backed turn engine
Append-only turns, messages and events with follow-up queues, steering and cancellation.

### 🖥 Terminal and web UI
Pi's terminal selectors and commands, and pinned Piclaw web components with Gi-specific adapters, both on the same turn engine.

### 🧪 Clojure scripting via go-joker
Run Clojure scripts as tools and workflows through [go-joker](go-joker), with access to Go host functions.

### 📜 JavaScript scripting via goja
An embedded ECMAScript engine written in Go for tool extensions, with no Node dependency.

### 📁 Workspace tools and MCP
Reads `AGENTS.md`, manages workspace files and supports stdio and HTTP MCP servers, deferred tools and a QuickJS code mode.

## Posts
- [We Need To Start Seeing Other Agents](https://taoofmac.com/space/blog/2026/10/10/1200) — 2026-10-10
- [The Lenovo Chromebook Plus](https://taoofmac.com/space/reviews/2026/10/04/1800) — 2026-10-04
- [Notes For September 27-October 3](https://taoofmac.com/space/notes/2026/10/03/1840) — 2026-10-03
- [Not a Joke](https://taoofmac.com/space/blog/2026/09/01/2130) — 2026-09-01
- [Notes for April 20-26](https://taoofmac.com/space/notes/2026/04/26/2144) — 2026-04-26

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1058 266">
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
    .edge-label { font-size: 10px; }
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
  <rect width="1058" height="266" class="bg" rx="8"/>

  <rect data-id="ui" x="30" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="ui" x="120" y="56" text-anchor="middle" class="label">Bundled web UI</text>
  <text data-id="ui" x="120" y="74" text-anchor="middle" class="sub">Pinned Piclaw components</text>

  <rect data-id="config" x="30" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="config" x="120" y="144" text-anchor="middle" class="label">Pi-compatible config</text>
  <text data-id="config" x="120" y="162" text-anchor="middle" class="sub">auth.json · AGENTS.md</text>

  <rect data-id="api" x="319" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="api" x="409" y="56" text-anchor="middle" class="label">Gi API layer</text>
  <text data-id="api" x="409" y="74" text-anchor="middle" class="sub">REST + SSE + files</text>

  <rect x="262" y="110" width="294" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="engine" x="319" y="118" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="engine" x="409" y="144" text-anchor="middle" class="label">Turn engine</text>
  <text data-id="engine" x="409" y="162" text-anchor="middle" class="sub">append-only · cancel · replay</text>
  <rect data-id="joker" x="278" y="186" width="82" height="48" rx="6" class="box-teal"/>
  <text data-id="joker" x="319" y="207" text-anchor="middle" class="label" style="font-size:11px">go-joker</text>
  <text data-id="joker" x="319" y="221" text-anchor="middle" class="sub" style="font-size:9px">Clojure</text>
  <rect data-id="goja" x="368" y="186" width="82" height="48" rx="6" class="box-teal"/>
  <text data-id="goja" x="409" y="207" text-anchor="middle" class="label" style="font-size:11px">goja</text>
  <text data-id="goja" x="409" y="221" text-anchor="middle" class="sub" style="font-size:9px">JavaScript</text>
  <rect data-id="sqlite" x="458" y="186" width="82" height="48" rx="6" class="box"/>
  <text data-id="sqlite" x="499" y="207" text-anchor="middle" class="label" style="font-size:11px">SQLite</text>
  <text data-id="sqlite" x="499" y="221" text-anchor="middle" class="sub" style="font-size:9px">state store</text>

  <rect data-id="goai" x="608" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="goai" x="698" y="56" text-anchor="middle" class="label">go-ai</text>
  <text data-id="goai" x="698" y="74" text-anchor="middle" class="sub">multi-provider inference</text>

  <rect data-id="tui" x="608" y="118" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="tui" x="698" y="144" text-anchor="middle" class="label">Terminal UI</text>
  <text data-id="tui" x="698" y="162" text-anchor="middle" class="sub">Pi-like commands</text>

  <rect data-id="models" x="848" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="models" x="938" y="56" text-anchor="middle" class="label">Models</text>
  <text data-id="models" x="938" y="74" text-anchor="middle" class="sub">Copilot · OpenAI · Anthropic</text>

  <path data-from="ui" data-to="api" d="M210,60 L319,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="ui" data-to="api" x="265" y="52" text-anchor="middle" class="sub edge-label">REST / SSE</text>
  <path data-from="config" data-to="engine" d="M210,148 L319,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="api" data-to="engine" d="M409,90 L409,118" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="engine" data-to="goai" d="M499,148 L540,148 Q554,148 554,134 L554,74 Q554,60 568,60 L608,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="goai" data-to="models" d="M788,60 L848,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="tui" data-to="engine" d="M608,148 L589,148 Q578,148 578,159 L578,159 Q578,170 567,170 L499,170" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="529" y="262" text-anchor="middle" class="sub">Go coding agent — native TUI, bundled web UI and scripting</text>
</svg>
