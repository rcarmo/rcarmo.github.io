---
section: libraries
status: active
created: 2026-02-13
tagline: VT100/VT220/VT520 terminal screen library for Go, ported from pyte, with SVG export.
logo: assets/logos-opt/go-te.png
---

## About
`go-te` is a Go library that models a VT100/VT220/VT520-style terminal screen in memory, for screen scraping, TUI rendering and playback. It is a port of the Python [`pyte`](https://github.com/selectel/pyte) library and its test suite, with extra coverage from the [ESCTest2](https://github.com/ThomasDickey/esctest2) conformance tests. [`webterm`](webterm) uses it for live terminal previews.

## Motivation
I wanted to show live terminal screenshots in [`webterm`](webterm) when I ported it to Go, and could not find anything for Go that came close to `pyte`.

## How it works
A `Stream` (or `ByteStream`, for raw bytes) parses escape sequences and dispatches them to a screen, which holds a grid of cells with character data and attributes, plus cursor state, modes, margins and window titles. The Go code follows `pyte`'s semantics and test behaviour, and `docs/TEST_AUDIT_CHECKLIST.md` maps each upstream test to its Go counterpart.

Screen variants add behaviour on top: `HistoryScreen` keeps scrollback, `DiffScreen` tracks which rows changed since the last update, and `DebugScreen` writes events as JSON. Screens render as plain text, ANSI-coloured rows or a self-contained SVG.

## Features
### 🔣 pyte and ESCTest2 tests
Ported `pyte` tests plus ESCTest2 coverage of CSI, OSC and DSR behaviour.

### 🖥 Alternate buffer
Primary and alternate screen buffers, with cursor save and restore.

### 🖼 SVG export
`RenderScreenSVG` turns a screen into an SVG image, with configurable colours and fonts.

### 📦 Go and WebAssembly
`go get github.com/rcarmo/go-te`. Builds for WebAssembly with the Go toolchain or TinyGo, for terminal playback in a browser.

## Posts
- [Notes for February 8-15](https://taoofmac.com/space/notes/2026/02/15/1530) — 2026-02-15

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 968 178">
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
  <rect width="968" height="178" class="bg" rx="8"/>

  <rect data-id="input" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="input" x="120" y="56" text-anchor="middle" class="label">Byte stream</text>
  <text data-id="input" x="120" y="74" text-anchor="middle" class="sub">PTY / SSH / pipe</text>

  <rect data-id="parser" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="parser" x="360" y="56" text-anchor="middle" class="label">Escape parser</text>
  <text data-id="parser" x="360" y="74" text-anchor="middle" class="sub">CSI · OSC · DCS</text>

  <rect x="502" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="screen" x="514" y="30" width="180" height="60" rx="8" class="box"/>
  <text data-id="screen" x="604" y="56" text-anchor="middle" class="label">Screen model</text>
  <text data-id="screen" x="604" y="74" text-anchor="middle" class="sub">cells · cursor · attrs</text>
  <rect data-id="scroll" x="518" y="98" width="82" height="48" rx="6" class="box"/>
  <text data-id="scroll" x="559" y="119" text-anchor="middle" class="label" style="font-size:11px">History</text>
  <text data-id="scroll" x="559" y="133" text-anchor="middle" class="sub" style="font-size:9px">scroll buffer</text>
  <rect data-id="modes" x="608" y="98" width="82" height="48" rx="6" class="box"/>
  <text data-id="modes" x="649" y="119" text-anchor="middle" class="label" style="font-size:11px">Modes</text>
  <text data-id="modes" x="649" y="133" text-anchor="middle" class="sub" style="font-size:9px">DEC private</text>

  <rect data-id="consumer" x="758" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="consumer" x="848" y="56" text-anchor="middle" class="label">Consumer</text>
  <text data-id="consumer" x="848" y="74" text-anchor="middle" class="sub">renderer / diff / snapshot</text>

  <path data-from="input" data-to="parser" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="parser" data-to="screen" d="M450,60 L514,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="screen" data-to="consumer" d="M694,60 L758,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="484" y="174" text-anchor="middle" class="sub">Go terminal emulator library — VT100/VT220/VT520 screen model</text>
</svg>
