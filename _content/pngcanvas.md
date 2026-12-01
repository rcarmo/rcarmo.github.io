---
section: libraries
status: archived
created: 2013-12-27
tagline: A minimalist library to render PNG images using pure Python.
---

## About
pngcanvas is a minimalist library for drawing PNG images in pure Python, inspired by Thomas Fuchs' [spark_pr](https://github.com/madrobby/spark_pr/blob/master/spark_pr.rb) and first published in 2005. It needs only the standard library, was popular with the Google App Engine crowd, and was later released under the MIT licence.

Related background: [Python](https://taoofmac.com/space/dev/python).

## How it works
A `PNGCanvas` holds the image as an in-memory RGBA byte array. Drawing methods write to that array, and `dump()` returns PNG bytes: an IHDR chunk, one IDAT chunk compressed with `zlib`, and IEND. `load()` reads truecolour PNGs, with or without alpha, back into a canvas.

## Features
### 🐍 Standard library only
Uses `zlib` and `struct`; the classifiers list Python 2.6, 2.7 and 3.x.

### 🎨 Drawing primitives
Single pixels, antialiased lines and polylines (Xiaolin Wu's algorithm), outlined and filled rectangles, and vertical gradients.

### 🖼 Copy and blend
Copy or alpha-blend a rectangle of one canvas onto another location.

### 📦 Single-file library
The whole library is one Python file of under 400 lines.

## Posts
- [python-grimoire.github.io](https://taoofmac.com/space/links/2014/01/09/2348) — 2014-01-09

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
  <rect width="1200" height="202" class="bg" rx="8"/>

  <rect data-id="code" x="30" y="30" width="180" height="60" rx="8" class="box-teal"/>
  <text data-id="code" x="120" y="56" text-anchor="middle" class="label">Python code</text>
  <text data-id="code" x="120" y="74" text-anchor="middle" class="sub">PNGCanvas(w, h)</text>

  <rect data-id="draw" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="draw" x="360" y="56" text-anchor="middle" class="label">Drawing methods</text>
  <text data-id="draw" x="360" y="74" text-anchor="middle" class="sub">lines · rects · gradients</text>

  <rect data-id="load" x="270" y="118" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="load" x="360" y="144" text-anchor="middle" class="label">load()</text>
  <text data-id="load" x="360" y="162" text-anchor="middle" class="sub">truecolour PNG</text>

  <rect data-id="canvas" x="510" y="30" width="180" height="60" rx="8" class="box"/>
  <text data-id="canvas" x="600" y="56" text-anchor="middle" class="label">RGBA bytearray</text>
  <text data-id="canvas" x="600" y="74" text-anchor="middle" class="sub">in-memory canvas</text>

  <rect data-id="dump" x="750" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="dump" x="840" y="56" text-anchor="middle" class="label">dump()</text>
  <text data-id="dump" x="840" y="74" text-anchor="middle" class="sub">IHDR · IDAT · IEND</text>

  <rect data-id="png" x="990" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="png" x="1080" y="56" text-anchor="middle" class="label">PNG bytes</text>
  <text data-id="png" x="1080" y="74" text-anchor="middle" class="sub">zlib-compressed</text>

  <path data-from="code" data-to="draw" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="draw" data-to="canvas" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="load" data-to="canvas" d="M450,148 L466,148 Q480,148 480,134 L480,66 Q480,52 494,52 L510,52" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="canvas" data-to="dump" d="M690,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="dump" data-to="png" d="M930,60 L990,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="600" y="198" text-anchor="middle" class="sub">Pure-Python PNG drawing with the standard library</text>
</svg>
