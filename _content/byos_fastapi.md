---
repo: usetrmnl/byos_fastapi
section: retro-embedded
status: active
created: 2025-12-13
tagline: Self-hosted FastAPI server that emulates the TRMNL cloud for e-paper devices on your local network.
logo: assets/logos-opt/byos_fastapi.png
---

## About
byos_fastapi is a self-hosted FastAPI backend that emulates the TRMNL cloud, so TRMNL e-paper devices can fetch images and metadata from a server on your local network. It started from @ohAnd's Flask implementation and was rewritten (nearly) from scratch around async I/O and plugins. It is a lightweight server for personal use and does not aim for full parity with the official backend.

## How it works
The device polls `/api/display`, which returns a single `image_url` plus a `filename` token that changes when there is a new image, so the firmware knows when to refresh. Devices also post logs and battery readings, which the server keeps in SQLite along with devices, playlists and rotation state.

Plugins are Python classes in `trmnl_server/plugins/`, discovered automatically and run by background workers. Each renders an image with Pillow and other Python libraries; the server then applies dithering and optional tone grading for e-ink and stores the result as PNG or BMP. Output is greyscale by default, and individual playlist entries can be forced to 1-bit BMP for older firmware. All rendering is server-side, with no browser involved.

## Features
### 🖥️ Firmware-compatible API
`/api/display` plus the legacy endpoints the TRMNL firmware expects, with optional self-signed TLS.

### 🔌 Plugins
Weather, charts, Hacker News, xkcd, Bing images, random photos and calibration patterns are included as examples for writing your own.

### 🎨 Grading and dithering
Several dithering algorithms and photographic tone grading to make photos and complex graphics look better on e-ink panels.

### 📋 Playlists and telemetry
Per-device playlist rotation, device logs and battery history, with a minimal web UI for previews and playlist management.

### ⚙️ Environment configuration
Settings come from environment variables; changes made through `/settings` are persisted in SQLite and survive restarts.

## Posts
- [The TRMNL (DIY Everything Edition)](https://taoofmac.com/space/reviews/2025/12/13/2200) — 2025-12-13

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

  <rect data-id="plugins" x="30" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="plugins" x="120" y="56" text-anchor="middle" class="label">Plugins</text>
  <text data-id="plugins" x="120" y="74" text-anchor="middle" class="sub">weather · charts · xkcd</text>

  <rect data-id="dither" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="dither" x="360" y="56" text-anchor="middle" class="label">Dither + grade</text>
  <text data-id="dither" x="360" y="74" text-anchor="middle" class="sub">greyscale or 1-bit</text>

  <rect data-id="generated" x="510" y="30" width="180" height="60" rx="8" class="box-warm"/>
  <text data-id="generated" x="600" y="56" text-anchor="middle" class="label">Generated images</text>
  <text data-id="generated" x="600" y="74" text-anchor="middle" class="sub">PNG · BMP</text>

  <rect data-id="fastapi-backend" x="750" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="fastapi-backend" x="840" y="56" text-anchor="middle" class="label">FastAPI server</text>
  <text data-id="fastapi-backend" x="840" y="74" text-anchor="middle" class="sub">/api/display · logs</text>

  <rect data-id="sqlite" x="750" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="sqlite" x="840" y="144" text-anchor="middle" class="label">SQLite</text>
  <text data-id="sqlite" x="840" y="162" text-anchor="middle" class="sub">devices · playlists</text>

  <rect data-id="trmnl-device" x="990" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="trmnl-device" x="1080" y="56" text-anchor="middle" class="label">TRMNL device</text>
  <text data-id="trmnl-device" x="1080" y="74" text-anchor="middle" class="sub">polls for image_url</text>

  <path data-from="plugins" data-to="dither" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="dither" data-to="generated" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="generated" data-to="fastapi-backend" d="M690,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="fastapi-backend" data-to="sqlite" d="M840,90 L840,118" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="fastapi-backend" data-to="trmnl-device" d="M930,60 L990,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="600" y="198" text-anchor="middle" class="sub">Self-hosted TRMNL server: plugins render images that devices fetch through /api/display</text>
</svg>
