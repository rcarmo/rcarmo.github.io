---
section: libraries
status: experimental
created: 2026-02-07
tagline: BusyBox utilities in Go, compilable to WebAssembly with TinyGo for sandboxed execution in AI agents.
logo: assets/logos-opt/go-busybox.png
---

## About
go-busybox reimplements 57 BusyBox utilities in Go and builds them into a native multi-call binary or, through TinyGo, a WebAssembly module that AI agents can run in a sandbox. It targets BusyBox v1.35.0 and passes all 387 tests in BusyBox's reference suite.

## How it works
Each applet is a Go package under `pkg/applets/` with a `Run` function. The `busybox` binary dispatches on the command name, so it can be called as `busybox sed ...` or through a symlink such as `grep`; standalone entry points for each applet live under `cmd/`.

The WASM build is 4.7MB, or 2.0MB size-optimised, and runs under a WASI runtime such as wasmtime. There it can only reach directories the host pre-opens, and has no network by default. Sixteen applets that need OS APIs WASI does not provide, including `ash`, `top` and `timeout`, are stubs under WASM that print an error and exit.

## Features
### 📦 57 applets
Shell, text processing (`awk`, `sed`, `grep`, `diff`), file tools, archives (`tar`, `gzip`), process tools and network clients (`dig`, `nc`, `wget`).

### 🐚 ash shell
A near-complete POSIX shell with pipelines, redirections, functions, here-documents, background jobs and traps. It passes all 349 ash tests; it is native-only.

### 🧪 Fuzz and reference tests
Unit tests per applet, 100 fuzz functions that cover every applet, and a comparison matrix against the reference BusyBox binary.

## Posts
- [Notes for February 8-15](https://taoofmac.com/space/notes/2026/02/15/1530) — 2026-02-15
- [Notes for February 2-7](https://taoofmac.com/space/notes/2026/02/07/2000) — 2026-02-07
- [Vibing with the Agent Control Protocol](https://taoofmac.com/space/notes/2026/02/01/2100) — 2026-02-01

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
  <rect width="960" height="202" class="bg" rx="8"/>

  <rect data-id="source" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="source" x="120" y="56" text-anchor="middle" class="label">57 Go applets</text>
  <text data-id="source" x="120" y="74" text-anchor="middle" class="sub">pkg/applets · ash · sed · awk</text>

  <rect data-id="gobuild" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="gobuild" x="360" y="56" text-anchor="middle" class="label">go build</text>
  <text data-id="gobuild" x="360" y="74" text-anchor="middle" class="sub">multi-call dispatcher</text>

  <rect data-id="tinygo" x="270" y="118" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="tinygo" x="360" y="144" text-anchor="middle" class="label">TinyGo</text>
  <text data-id="tinygo" x="360" y="162" text-anchor="middle" class="sub">wasip1 target</text>

  <rect data-id="native" x="510" y="30" width="180" height="60" rx="8" class="box-warm"/>
  <text data-id="native" x="600" y="56" text-anchor="middle" class="label">Native busybox</text>
  <text data-id="native" x="600" y="74" text-anchor="middle" class="sub">all applets</text>

  <rect data-id="wasm" x="510" y="118" width="180" height="60" rx="8" class="box-warm"/>
  <text data-id="wasm" x="600" y="144" text-anchor="middle" class="label">busybox.wasm</text>
  <text data-id="wasm" x="600" y="162" text-anchor="middle" class="sub">4.7 MB · 2.0 MB optimised</text>

  <rect data-id="runtime" x="750" y="118" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="runtime" x="840" y="144" text-anchor="middle" class="label">WASI runtime</text>
  <text data-id="runtime" x="840" y="162" text-anchor="middle" class="sub">wasmtime · pre-opened dirs</text>

  <path data-from="source" data-to="gobuild" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="source" data-to="tinygo" d="M210,52 L226,52 Q240,52 240,66 L240,134 Q240,148 254,148 L270,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="gobuild" data-to="native" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="tinygo" data-to="wasm" d="M450,148 L510,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="wasm" data-to="runtime" d="M690,148 L750,148" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="480" y="198" text-anchor="middle" class="sub">BusyBox utilities in Go, built natively or to WASM for sandboxed agent execution</text>
</svg>
