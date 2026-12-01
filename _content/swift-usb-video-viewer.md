---
section: apple
status: stable
created: 2026-04-26
logo: assets/logos-opt/swift-usb-video-viewer.png
tagline: Native macOS floating window that previews live video from a USB capture dongle.
---

## About
A small native macOS utility window that previews live video from a USB capture device. It is meant for the all too regular use of single-board computers: plug the board into a $10 USB capture dongle instead of fiddling about with monitor inputs.

## How it works
AVFoundation captures from the first video source whose name contains `USB Video`, and the preview is drawn in a floating, resizable utility panel with [Daisy](https://github.com/rcarmo/daisy)-style chrome: a hidden transparent titlebar, all-spaces behaviour, a shadow and a movable window background. Window controls only appear when the mouse is over the video. When audio passthrough is on, the app picks the audio device linked to the capture device, or one with a matching name, and plays it through the Mac.

## Features
### 📺 Floating utility window
Stays above other windows on every Space, with standard macOS menus and shortcuts for fullscreen, minimise and zoom.

### 🎛 Source selection
Defaults to the first `USB Video` device; right-click the preview to restart it or pick another detected source.

### 🔊 Optional audio passthrough
Toggled from the Video menu or the context menu, with in-window volume and mute controls.

### 🃏 Test card fallback
Shows a test card when no capture device is available.

### 🛠 Reproducible build
`make` builds `.build/USBVideoViewer.app`, with the icon generated from `Scripts/GenerateAppIcon.swift`. Release builds are ad-hoc signed, not notarised.

## Posts
- [App Notes: Web App Viewer](https://taoofmac.com/space/notes/2026/04/29/1730) — 2026-04-29
- [Notes for April 20-26](https://taoofmac.com/space/notes/2026/04/26/2144) — 2026-04-26

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 114">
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
  <rect width="720" height="114" class="bg" rx="8"/>

  <rect data-id="hdmi-source" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="hdmi-source" x="120" y="56" text-anchor="middle" class="label">HDMI Source</text>
  <text data-id="hdmi-source" x="120" y="74" text-anchor="middle" class="sub">SBC / console</text>

  <rect data-id="usb-dongle" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="usb-dongle" x="360" y="56" text-anchor="middle" class="label">USB Dongle</text>
  <text data-id="usb-dongle" x="360" y="74" text-anchor="middle" class="sub">$10 capture card</text>

  <rect data-id="viewer" x="510" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="viewer" x="600" y="56" text-anchor="middle" class="label">macOS viewer</text>
  <text data-id="viewer" x="600" y="74" text-anchor="middle" class="sub">AVFoundation · audio</text>

  <path data-from="usb-dongle" data-to="viewer" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="hdmi-source" data-to="usb-dongle" d="M210,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="360" y="110" text-anchor="middle" class="sub">USB capture preview with optional audio on macOS</text>
</svg>
