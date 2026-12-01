---
id: pi-noctalia-shell-plugin
repo: rcarmo/pi-noctalia-shell-plugin
section: agents
status: experimental
created: 2026-06-05
logo: assets/logos-opt/pi-noctalia-shell-plugin.png
tagline: Noctalia Shell assistant panel backed by Pi's RPC mode through a local Python bridge.
---

## About
`pi-noctalia-shell-plugin` puts the Pi coding assistant in a Noctalia Shell panel. The QML interface is a compact desktop chat panel; models, authentication and agent behaviour stay with Pi, using whatever has been configured through Pi's `/login` and `/model`. The panel design follows the one in [`piclaw`](piclaw), packaged as a local Noctalia plugin.

## How it works
The plugin starts a small Python bridge daemon in the background. The bridge launches `pi --mode rpc` and exposes a local Unix socket to the QML interface, passing panel messages to Pi and streaming its events back.

Pi starts in `~/Build` when that directory exists and in the home directory otherwise. Sessions start with `--no-tools`; the plugin settings can switch to read-only tools (`read`, `grep`, `find`, `ls`) or full tools.

## Gallery
- [Noctalia assistant panel](assets/screenshots/pi-noctalia-shell-plugin/assistant-panel.jpg) — Pi chat embedded beside the desktop with model and session controls

## Features
### Native shell panel
QML components for the bar widget, panel, floating window, message bubbles, settings and chat view.

### Pi RPC backend
Talks to Pi's RPC mode, so providers, credentials and the agent loop are Pi's own.

### Local Unix socket
The Python bridge keeps the Pi subprocess alive and its transport on the local machine.

### Tool levels
No tools, read-only or full access, chosen in the plugin settings.

## Posts
- [The Chuwi MiniBook X N150, One Year Later](https://taoofmac.com/space/reviews/2026/07/25/1700) — 2026-07-25
- [Notes for June 1–7](https://taoofmac.com/space/notes/2026/06/07/1930) — 2026-06-07

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 202">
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
  <rect width="1200" height="202" class="bg" rx="8"/>

  <rect data-id="user" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="user" x="120" y="56" text-anchor="middle" class="label">Desktop user</text>
  <text data-id="user" x="120" y="74" text-anchor="middle" class="sub">Noctalia Shell</text>

  <rect data-id="qml" x="270" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="qml" x="360" y="56" text-anchor="middle" class="label">QML assistant panel</text>
  <text data-id="qml" x="360" y="74" text-anchor="middle" class="sub">chat · settings · sessions</text>

  <rect data-id="bridge" x="510" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="bridge" x="600" y="56" text-anchor="middle" class="label">Python bridge</text>
  <text data-id="bridge" x="600" y="74" text-anchor="middle" class="sub">local Unix socket</text>

  <rect data-id="pi" x="750" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="pi" x="840" y="56" text-anchor="middle" class="label">Pi RPC process</text>
  <text data-id="pi" x="840" y="74" text-anchor="middle" class="sub">models · auth · agent loop</text>

  <rect data-id="tools" x="750" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="tools" x="840" y="144" text-anchor="middle" class="label">Tool policy</text>
  <text data-id="tools" x="840" y="162" text-anchor="middle" class="sub">off · read-only · full</text>

  <rect data-id="workspace" x="990" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="workspace" x="1080" y="56" text-anchor="middle" class="label">Workspace</text>
  <text data-id="workspace" x="1080" y="74" text-anchor="middle" class="sub">~/Build or home</text>

  <path data-from="user" data-to="qml" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="qml" data-to="bridge" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="bridge" data-to="pi" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="pi" data-to="workspace" d="M930,60 L990,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="pi" data-to="tools" d="M840,90 L840,118" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="600" y="198" text-anchor="middle" class="sub">Noctalia panel backed by a local Pi RPC process</text>
</svg>
