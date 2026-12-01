---
section: remote-access
status: active
created: 2026-01-28
tagline: Ghostty for the web, with xterm.js API compatibility.
---

## About
A fork of [coder/ghostty-web](https://github.com/coder/ghostty-web) that runs Ghostty's VT parser in the browser through WebAssembly, behind a TypeScript API modelled on xterm.js. The fork carries renderer fixes and integration work for [webterm](webterm) and [ios-linuxkit](ios-linuxkit), and ships pre-built `dist/` files so it can be installed from GitHub without Zig.

## How it works
Ghostty handles terminal parsing and state in WebAssembly through its upstream C ABI; the TypeScript side keeps the screen buffer, input handling, selection and rendering. The library runs entirely in the browser, and the host application supplies the transport to a shell, usually a WebSocket to a PTY. The bundled demo server does this for local testing.

In [webterm](webterm), a Go backend manages PTY sessions and [go-te](go-te) produces server-side dashboard previews. Those services sit outside the browser terminal library.

## Features
### ⚡ Ghostty in the browser
Ghostty's parser compiled to WebAssembly, with 16, 256 and true colour, wide CJK and emoji cells, Kitty graphics and OSC 8 hyperlinks.

### 🔌 Familiar API
An xterm.js-compatible `Terminal` class with `FitAddon`, link providers and TypeScript declarations.

### 🖼 Renderers
Canvas2D is the default and redraws only dirty rows. WebGL and WebGPU renderers are experimental opt-ins that fall back to Canvas.

### 🔗 Application integration
Used by [webterm](webterm) and [ios-linuxkit](ios-linuxkit). Fixes from those projects cover scrollback viewports, Kitty image movement and canvas restoration after a page returns to the foreground.

## Posts
- [Notes for May 17-24](https://taoofmac.com/space/notes/2026/05/24/1445) — 2026-05-24
- [Announcing ios-linuxkit: Linux on iPad, the Hard Way](https://taoofmac.com/space/blog/2026/05/16/1130) — 2026-05-16
- [Notes for May 3-10](https://taoofmac.com/space/notes/2026/05/10/1433) — 2026-05-10
- [Seizing The Means Of Production (Again)](https://taoofmac.com/space/notes/2026/02/01/1940) — 2026-02-01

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
  <rect width="960" height="114" class="bg" rx="8"/>

  <rect data-id="host" x="30" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="host" x="120" y="56" text-anchor="middle" class="label">Host app</text>
  <text data-id="host" x="120" y="74" text-anchor="middle" class="sub">PTY · WebSocket</text>

  <rect data-id="wasm" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="wasm" x="360" y="56" text-anchor="middle" class="label">Ghostty WASM</text>
  <text data-id="wasm" x="360" y="74" text-anchor="middle" class="sub">VT parser · state</text>

  <rect data-id="api" x="510" y="30" width="180" height="60" rx="8" class="box-teal"/>
  <text data-id="api" x="600" y="56" text-anchor="middle" class="label">Terminal API</text>
  <text data-id="api" x="600" y="74" text-anchor="middle" class="sub">xterm.js-compatible</text>

  <rect data-id="renderer" x="750" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="renderer" x="840" y="56" text-anchor="middle" class="label">Renderer</text>
  <text data-id="renderer" x="840" y="74" text-anchor="middle" class="sub">Canvas2D default</text>

  <path data-from="host" data-to="wasm" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="host" data-to="wasm" x="240" y="52" text-anchor="middle" class="sub edge-label">output</text>
  <path data-from="wasm" data-to="api" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="api" data-to="renderer" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="480" y="110" text-anchor="middle" class="sub">Ghostty's VT parser in the browser; the host application supplies the PTY transport</text>
</svg>
