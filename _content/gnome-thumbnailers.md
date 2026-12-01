---
section: libraries
status: maintained
created: 2022-12-13
tagline: File manager thumbnails for 3D printing formats in GNOME 42+.
logo: assets/logos-opt/gnome-thumbnailers.png
---

## About
A small set of thumbnailer scripts, mostly for 3D printing formats, that work in GNOME 42+. They add previews for `.3mf`, `.gcode`, `.scad`, `.stl` and `.blend` files in the file manager. They were tested with Nautilus.

## How it works
Each format has a `.thumbnailer` entry in `/usr/share/thumbnailers` that maps MIME types to a script in `/usr/local/bin`. GNOME runs the script with the source file, the output PNG path and, for OpenSCAD and STL, the requested size.

The 3MF and G-code scripts are plain Python 3 and copy out the thumbnail the slicer embedded in the file, so a file without one gets no preview. OpenSCAD and STL files are rendered by `openscad` under `xvfb-run` with software rendering, because GNOME runs thumbnailers in a `bwrap` sandbox without access to X; ImageMagick then makes the background transparent. STL files are wrapped in a temporary `.scad` file that imports them. `.blend` files use the `blender-thumbnailer` that ships with Blender.

## Features
### 🖨️ Slicer files
`.3mf` from Cura, PrusaSlicer or SuperSlicer and `.gcode` with embedded thumbnails; the largest embedded G-code thumbnail is used.

### 🧊 OpenSCAD and STL
Renders the default object with `openscad`; needs `Xvfb`, `openscad` and ImageMagick.

### 🎨 Blender
Registers Blender's own thumbnailer for `.blend` files.

### 🔧 make install
Copies the scripts and entries into place, clears `~/.cache/thumbnails` and restarts Nautilus with `nautilus -q`.

## Posts
- [Homelab Update](https://taoofmac.com/space/blog/2022/10/28/1900) — 2022-10-29
- [You Can Leave Your Hat On](https://taoofmac.com/space/blog/2022/04/02/2130) — 2022-04-02

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 290">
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
  <rect width="960" height="290" class="bg" rx="8"/>

  <rect data-id="nautilus" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="nautilus" x="120" y="56" text-anchor="middle" class="label">Nautilus</text>
  <text data-id="nautilus" x="120" y="74" text-anchor="middle" class="sub">GNOME 42+ · bwrap</text>

  <rect data-id="entries" x="270" y="30" width="180" height="60" rx="8" class="box-teal"/>
  <text data-id="entries" x="360" y="56" text-anchor="middle" class="label">.thumbnailer</text>
  <text data-id="entries" x="360" y="74" text-anchor="middle" class="sub">MIME type to script</text>

  <rect data-id="slicer" x="510" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="slicer" x="600" y="56" text-anchor="middle" class="label">3MF / G-code</text>
  <text data-id="slicer" x="600" y="74" text-anchor="middle" class="sub">embedded slicer PNG</text>

  <rect data-id="scad" x="510" y="118" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="scad" x="600" y="144" text-anchor="middle" class="label">SCAD / STL</text>
  <text data-id="scad" x="600" y="162" text-anchor="middle" class="sub">openscad · xvfb-run</text>

  <rect data-id="blend" x="510" y="206" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="blend" x="600" y="232" text-anchor="middle" class="label">Blend</text>
  <text data-id="blend" x="600" y="250" text-anchor="middle" class="sub">blender-thumbnailer</text>

  <rect data-id="thumb" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="thumb" x="840" y="56" text-anchor="middle" class="label">PNG thumbnail</text>
  <text data-id="thumb" x="840" y="74" text-anchor="middle" class="sub">~/.cache/thumbnails</text>

  <path data-from="nautilus" data-to="entries" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="entries" data-to="slicer" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="entries" data-to="scad" d="M450,52 L466,52 Q480,52 480,66 L480,134 Q480,148 494,148 L510,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="entries" data-to="blend" d="M450,68 L459,68 Q468,68 468,77 L468,222 Q468,236 482,236 L510,236" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="slicer" data-to="thumb" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="scad" data-to="thumb" d="M690,148 L706,148 Q720,148 720,134 L720,66 Q720,52 734,52 L750,52" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="blend" data-to="thumb" d="M690,236 L699,236 Q708,236 708,227 L708,82 Q708,68 722,68 L750,68" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="480" y="286" text-anchor="middle" class="sub">GNOME thumbnailers for 3D printing formats</text>
</svg>
