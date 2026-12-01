---
section: networking
status: experimental
created: 2026-01-06
tagline: Digital signage for hackathons, the ghetto way -- JPEG slideshows multicast over UDP and shown in a browser.
logo: assets/logos-opt/codebits-tv.png
---

## About
codebits-tv is an experiment in streaming generated video frames over multicast UDP, based on three or four generations of digital signage hacks for the Codebits and Pixels Camp events. A Go server renders a slideshow from a directory of images into JPEG frames and multicasts them on the LAN; a proxy on each viewing machine joins the group and serves the frames as MJPEG to a browser.

## How it works
The `server` loads the images, scales them to the output geometry (1920x1080 by default) and encodes about five JPEG frames per second, with optional crossfades between slides and an optional timestamp overlay. Each frame is split into MTU-sized UDP fragments with a small header and sent to the multicast group, by default `224.0.0.250:5000` with a TTL of 1, so it stays on the local network. A frame is only sent when it differs from the previous one.

The `proxy` joins the group, reassembles fragments into frames and serves them at `/stream` as MJPEG, with a small HTML viewer at `/` that scales the image to the window. The `cli` tool opens the stream URL in the system browser.

## Features
### 📺 IP multicast delivery
One sender feeds any number of proxies on the LAN, and each fragment can be sent more than once for redundancy.

### 🖼️ Slideshows
A directory of PNG, JPEG, GIF or BMP images, with configurable interval, crossfade, JPEG quality and output size.

### 🌐 Browser viewer
The proxy turns the multicast stream into MJPEG over HTTP, so any browser can display it.

### ⚡ Go binaries
Three small commands built with `go build ./cmd/...`, using the Go standard library and `golang.org/x` packages.

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 114">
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
  <rect width="1200" height="114" class="bg" rx="8"/>

  <rect data-id="slides" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="slides" x="120" y="56" text-anchor="middle" class="label">Slide folder</text>
  <text data-id="slides" x="120" y="74" text-anchor="middle" class="sub">PNG · JPEG · GIF · BMP</text>

  <rect data-id="server" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="server" x="360" y="56" text-anchor="middle" class="label">server</text>
  <text data-id="server" x="360" y="74" text-anchor="middle" class="sub">~5 FPS JPEG frames</text>

  <rect data-id="mcast" x="510" y="30" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="mcast" x="600" y="56" text-anchor="middle" class="label">UDP multicast</text>
  <text data-id="mcast" x="600" y="74" text-anchor="middle" class="sub">224.0.0.250:5000 · TTL 1</text>

  <rect data-id="proxy" x="750" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="proxy" x="840" y="56" text-anchor="middle" class="label">proxy</text>
  <text data-id="proxy" x="840" y="74" text-anchor="middle" class="sub">reassembles frames</text>

  <rect data-id="browser" x="990" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="browser" x="1080" y="56" text-anchor="middle" class="label">Browser</text>
  <text data-id="browser" x="1080" y="74" text-anchor="middle" class="sub">MJPEG at /stream</text>

  <path data-from="slides" data-to="server" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="server" data-to="mcast" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="mcast" data-to="proxy" d="M690,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="proxy" data-to="browser" d="M930,60 L990,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="600" y="110" text-anchor="middle" class="sub">Slideshow frames multicast on the LAN and viewed as MJPEG in a browser</text>
</svg>
