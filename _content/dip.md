---
id: dip
repo: rcarmo/dip
section: agents
status: experimental
created: 2026-12-19
logo: assets/logos-opt/dip.png
tagline: Pi's coding-agent terminal UI with durable SQLite sessions, packaged as a standalone Linux executable.
---

## About
Dip packages the [Pi coding agent](https://github.com/earendil-works/pi) and its durable SQLite session backend in a single Linux executable. It is based on [fan56's durable TUI fork](https://github.com/fan56/pi-durable-tui). Dip adapts the entry point, build and release process; the terminal interface, model providers, extensions and MCP support come from Pi.

## How it works
Bun 1.5 compiles the application ahead of time and embeds the runtime, QuickJS and Photon WASM, workers, native helpers and themes. The build checks for unbundled imports and runs a QuickJS expression through code mode in the standalone executable before packaging it.

Dip stores each session in a SQLite database and JSON sidecar under `~/.pi/agent/experimental/dip-sessions/`, grouped by working directory. It still reads authentication and other Pi settings from `~/.pi/agent/`.

## Features
### Standalone Linux builds
[Release archives](https://github.com/rcarmo/dip/releases) for x64 and ARM64 contain one executable. No separate Bun or Node.js installation is needed to run it.

### Durable session picker
Use `dip -r` to search sessions for the current directory, `dip -c` to continue the newest one, or `dip --session <id>` to open a specific session. An interrupted session rebuilds its transcript from durable entries on restart.

### Terminal, print and RPC modes
Use the interactive terminal, print a response with `dip -p`, or connect a client over JSON-RPC on standard input and output. All three modes use the durable backend.

### Pi extensions and MCP
Dip uses Pi's extension runtime and MCP integration. Code mode runs in the bundled QuickJS worker. [The durable TUI notes](https://github.com/rcarmo/dip/blob/main/packages/coding-agent/src/experimental/durable-tui/README.md) document differences from standard Pi, including session branching and import limits.

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 290">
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
  <rect width="720" height="290" class="bg" rx="8"/>

  <rect data-id="cli" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="cli" x="120" y="56" text-anchor="middle" class="label">Dip CLI</text>
  <text data-id="cli" x="120" y="74" text-anchor="middle" class="sub">Terminal · print · RPC</text>

  <rect data-id="agent" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="agent" x="360" y="56" text-anchor="middle" class="label">Durable Pi agent</text>
  <text data-id="agent" x="360" y="74" text-anchor="middle" class="sub">Turns · tools · extensions</text>

  <rect data-id="providers" x="510" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="providers" x="600" y="56" text-anchor="middle" class="label">Model providers</text>
  <text data-id="providers" x="600" y="74" text-anchor="middle" class="sub">Pi provider adapters</text>

  <rect data-id="session" x="510" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="session" x="600" y="144" text-anchor="middle" class="label">Session files</text>
  <text data-id="session" x="600" y="162" text-anchor="middle" class="sub">SQLite · JSON sidecar</text>

  <rect data-id="codemode" x="510" y="206" width="180" height="60" rx="8" class="box-teal"/>
  <text data-id="codemode" x="600" y="232" text-anchor="middle" class="label">QuickJS worker</text>
  <text data-id="codemode" x="600" y="250" text-anchor="middle" class="sub">Embedded code mode</text>

  <path data-from="cli" data-to="agent" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="agent" data-to="providers" d="M450,60 L510,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="agent" data-to="session" d="M450,60 L466,60 Q480,60 480,74 L480,134 Q480,148 494,148 L510,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="agent" data-to="codemode" d="M450,60 L466,60 Q480,60 480,74 L480,222 Q480,236 494,236 L510,236" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="360" y="286" text-anchor="middle" class="sub">Pi's terminal agent and durable session backend in one Linux executable</text>
</svg>
