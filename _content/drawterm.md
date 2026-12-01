---
section: retro-embedded
status: stable
created: 2025-12-18
tagline: Plan 9/9front drawterm with HiDPI scaling settings on macOS.
logo: assets/logos-opt/drawterm.png
---

## About
A fork of [drawterm](http://drawterm.9front.org/) that keeps it working on current macOS. It patches the Cocoa backend for HiDPI scaling and adds incremental Metal redraws, a Preferences dialog, a Connect dialog and a pasteboard bridge. The Unix, Solaris, Windows, X11 and Android backends are kept, along with other patches sent in on the `9fans` mailing list.

## How it works
The Cocoa backend separates logical and device scaling. The UI scale is set with a fractional slider in Preferences or the `DRAWTERM_SCALE` environment variable and saved in user defaults; scale 0 is a raw-pixel mode with a pixel-accurate framebuffer. Mouse and resize handling follow the logical scale.

The Metal path only invalidates the whole surface on scale or resize events and uses region updates for incremental flushes. The Connect dialog (Cmd+O) sets the CPU and auth hosts and ports, the user and, optionally, a saved password. Saved passwords are stored in plaintext in user defaults.

## Features
### 🔍 HiDPI scaling
Fractional UI scale from Preferences or `DRAWTERM_SCALE`, plus a raw-pixel mode.

### ⚡ Metal redraws
Region updates for incremental flushes; full redraws only on scale or resize.

### ⌨ macOS keyboard and clipboard
Command emits mod4 for `rio` bindings, Cmd+Q asks for confirmation, and snarf goes through the macOS pasteboard.

### 💾 Connect dialog
CPU and auth endpoints, user and an optional password persist between launches.

## Posts
- [A Plan9 AI agent](https://taoofmac.com/space/links/2026/01/17/1906) — 2026-01-17
- [Notes for December 25-31](https://taoofmac.com/space/notes/2025/12/31/1830) — 2025-12-31
- [Notes for December 9-24](https://taoofmac.com/space/notes/2025/12/24/1400) — 2025-12-24

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 188">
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
  <rect width="720" height="188" class="bg" rx="8"/>

  <rect data-id="plan-9" x="30" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="plan-9" x="120" y="56" text-anchor="middle" class="label">Plan 9</text>
  <text data-id="plan-9" x="120" y="74" text-anchor="middle" class="sub">cpu server</text>

  <rect data-id="drawterm" x="270" y="30" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="drawterm" x="360" y="56" text-anchor="middle" class="label">drawterm</text>
  <text data-id="drawterm" x="360" y="74" text-anchor="middle" class="sub">macOS arm64</text>

  <rect data-id="metal-gpu" x="510" y="30" width="180" height="60" rx="8" class="box-warm"/>
  <text data-id="metal-gpu" x="600" y="56" text-anchor="middle" class="label">Metal GPU</text>
  <text data-id="metal-gpu" x="600" y="74" text-anchor="middle" class="sub">HiDPI render</text>

  <rect data-id="cocoa-ui" x="510" y="118" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="cocoa-ui" x="600" y="144" text-anchor="middle" class="label">Cocoa UI</text>
  <text data-id="cocoa-ui" x="600" y="162" text-anchor="middle" class="sub">keyboard/mouse</text>

  <path data-from="plan-9" data-to="drawterm" d="M210,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="drawterm" data-to="metal-gpu" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="drawterm" data-to="cocoa-ui" d="M450,52 L466,52 Q480,52 480,66 L480,134 Q480,148 494,148 L510,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>


</svg>
