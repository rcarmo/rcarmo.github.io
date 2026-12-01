---
id: esp32-rtype
repo: rcarmo/esp32-rtype
section: retro-embedded
status: experimental
created: 2026-06-17
tagline: Display-first Irem R-Type emulator experiment for ESP32-S3 and ESP32-P4 boards.
---

## About
`esp32-rtype` is a display-first emulator experiment for Irem's R-Type on M72 arcade hardware, running on an ESP32. The primary target is the ESP32-8048S043C, an ESP32-S3 board with an 800x480 RGB panel; the M5Stack Tab5 and its ESP32-P4 are kept as a secondary profile.

The live V30/M72 R-Type path runs on the ESP32-S3 board, and its output is checked against a host renderer. Audio, physical controls, menus, save states and general MAME compatibility are out of scope for now.

## How it works
The main CPU ROM is flash-mapped from a dedicated partition and the graphics ROMs are loaded from SPI flash. Work, video, sprite, palette and sound RAM are mapped into sparse PSRAM-backed regions.

Rendering follows MAME's M72 tile priority masks, sprite-list traversal and palette RAM semantics. On the ESP32-S3, frames are snapshotted only after the M72 update queue drains, then handed to the panel with direct framebuffer output and triple source framebuffers. The game image is scaled proportionally to 720x480 and placed at an offset of 40 pixels on the 800x480 display.

## Features
### Live V30/M72 path
The V30 CPU and M72 video emulation run on the ESP32-S3 itself.

### Flash and PSRAM layout
CPU and graphics ROMs stay in flash; the larger mutable M72 regions use PSRAM.

### M72 video semantics
Host and firmware renderers share MAME-style tile priority masks, sprite traversal and palette RAM handling.

### Complete frames
Snapshots wait for queued video updates to drain, which avoids mid-update frames with cleared background attributes.

### Host comparison
`make compare-s3-host` compares the firmware's displayed output with the host renderer.

## Posts
- [The M5Stack Tab5](https://taoofmac.com/space/reviews/2026/07/18/1920) — 2026-07-18
- [Shoehorning... R-Type into the ESP32](https://taoofmac.com/space/blog/2026/06/17/1200) — 2026-06-17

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

  <rect data-id="roms" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="roms" x="120" y="56" text-anchor="middle" class="label">ROMs in flash</text>
  <text data-id="roms" x="120" y="74" text-anchor="middle" class="sub">main CPU partition · graphics files</text>

  <rect data-id="m72" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="m72" x="360" y="56" text-anchor="middle" class="label">V30 / M72 path</text>
  <text data-id="m72" x="360" y="74" text-anchor="middle" class="sub">execution · sparse PSRAM map</text>

  <rect data-id="render" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="render" x="600" y="56" text-anchor="middle" class="label">M72 renderer</text>
  <text data-id="render" x="600" y="74" text-anchor="middle" class="sub">tiles · sprites · palette</text>

  <rect data-id="snapshot" x="750" y="30" width="180" height="60" rx="8" class="box"/>
  <text data-id="snapshot" x="840" y="56" text-anchor="middle" class="label">Frame snapshot</text>
  <text data-id="snapshot" x="840" y="74" text-anchor="middle" class="sub">queue drain · triple buffers</text>

  <rect data-id="panel" x="990" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="panel" x="1080" y="56" text-anchor="middle" class="label">RGB panel</text>
  <text data-id="panel" x="1080" y="74" text-anchor="middle" class="sub">720x480 image at 40,0</text>

  <path data-from="roms" data-to="m72" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="m72" data-to="render" d="M450,60 L510,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="render" data-to="snapshot" d="M690,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="snapshot" data-to="panel" d="M930,60 L990,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="600" y="110" text-anchor="middle" class="sub">R-Type ROM and display path on ESP32-S3</text>
</svg>
