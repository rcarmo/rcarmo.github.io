---
section: apple
status: stable
created: 2026-02-02
tagline: A live disk usage sunburst visualiser, built from a SPEC.md with GitHub Copilot as a speed-coding demo.
logo: assets/logos-opt/daisy.png
---

## About
Daisy shows disk usage for a directory as an interactive sunburst chart and updates it as files change. It was built to demonstrate AI-assisted, spec-driven development: the Bun web version went from [SPEC.md](https://github.com/rcarmo/daisy/blob/main/SPEC.md) to a working MVP in about ten minutes with GitHub Copilot, and a native SwiftUI version for macOS took another three. Fixing details by hand took about twice as long as the AI-assisted coding.

## How it works
The Bun version scans the directory tree recursively, caching sizes, and watches for changes with Bun's `fs.watch`. A small HTTP server serves the web page and streams updates over server-sent events, and the browser draws the sunburst as SVG. The SwiftUI version in the `swift` folder does the same natively, using FSEvents for file watching and SwiftUI Canvas for drawing. Both take a maximum scan depth and a set of default ignore patterns that can be turned off.

## Features
### 📊 Sunburst chart
Click a segment to zoom into that directory; hover for sizes.

### 🔄 Live updates
File changes stream to the browser over SSE. The SwiftUI version highlights changed segments.

### 🤖 Spec-first workflow
The repository keeps `SPEC.md` and the Copilot instructions and skills used to generate the code.

### 🍎 Native macOS version
A SwiftUI app in an always-on-top floating panel, for macOS 13 or later.

### 📦 No runtime dependencies
The web version uses only Bun built-ins and can be compiled to a single binary with `bun build --compile`.

## Posts
- [App Notes: Web App Viewer](https://taoofmac.com/space/notes/2026/04/29/1730) — 2026-04-29
- [Notes for February 2-7](https://taoofmac.com/space/notes/2026/02/07/2000) — 2026-02-07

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

  <rect data-id="spec" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="spec" x="120" y="56" text-anchor="middle" class="label">SPEC.md</text>
  <text data-id="spec" x="120" y="74" text-anchor="middle" class="sub">written spec</text>

  <rect data-id="copilot" x="270" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="copilot" x="360" y="56" text-anchor="middle" class="label">Copilot</text>
  <text data-id="copilot" x="360" y="74" text-anchor="middle" class="sub">code generation</text>

  <rect data-id="bun" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="bun" x="600" y="56" text-anchor="middle" class="label">Bun app</text>
  <text data-id="bun" x="600" y="74" text-anchor="middle" class="sub">scan · watch · SSE</text>

  <rect data-id="swiftui" x="510" y="118" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="swiftui" x="600" y="144" text-anchor="middle" class="label">SwiftUI app</text>
  <text data-id="swiftui" x="600" y="162" text-anchor="middle" class="sub">FSEvents · Canvas</text>

  <rect data-id="browser" x="750" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="browser" x="840" y="56" text-anchor="middle" class="label">Browser</text>
  <text data-id="browser" x="840" y="74" text-anchor="middle" class="sub">SVG sunburst</text>

  <path data-from="spec" data-to="copilot" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="copilot" data-to="bun" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="copilot" data-to="swiftui" d="M450,60 L466,60 Q480,60 480,74 L480,134 Q480,148 494,148 L510,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="bun" data-to="browser" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="bun" data-to="browser" x="720" y="54" text-anchor="middle" class="sub edge-label">SSE</text>

  <text x="480" y="198" text-anchor="middle" class="sub">Spec-driven build of a live disk usage sunburst, in Bun and SwiftUI</text>
</svg>
