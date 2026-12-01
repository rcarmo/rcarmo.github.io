---
section: networking
status: active
created: 2026-04-03
tagline: Read-only multi-library OPDS server for Calibre, designed for the XteInk X4 with CrossPoint Reader.
---

## About
bun-opds-server is a small read-only OPDS server for several Calibre libraries under one filesystem tree. It merges them into a single catalogue so an e-reader can point at one endpoint and download recent books in whatever format is available. It is aimed at [CrossPoint Reader](https://github.com/crosspoint-reader/crosspoint-reader) on the XteInk X4 and similar e-ink devices, and also implements KOReader's progress sync API.

## How it works
The server looks for `metadata.db` files under `CALIBRE_ROOT`, opens each one read-only and merges books that have EPUB, PDF, CBZ or CBR files, de-duplicating by normalised title and keeping the newest copy. It rescans on a timer (every ten minutes by default). OPDS 1.x-style Atom feeds cover recent additions, recent updates, each library and search results, capped by `FEED_LIMIT` for e-reader compatibility; matching HTML pages paginate through the full set. KOReader sync state lives in a SQLite file, `koreader.db` at the top of the tree by default.

## Features
### 📚 Multiple libraries
Every Calibre library under the root appears in one merged catalogue, with a separate view per library.

### 📖 KOReader progress sync
Implements the kosync endpoints. Users are created on first successful sync, and only per-document progress is stored.

### 🔍 Weighted search
Results are ranked by title matches first, then author, series, tag and library matches, with recency as the tiebreaker.

### 📄 Direct downloads
EPUB, PDF, CBZ and CBR files are served straight from the library folders, with optional cover images and optional HTTP basic auth.

### ⚡ Bun only
Uses Bun's HTTP server and SQLite driver, with no runtime npm dependencies.

### 🐳 Container image
Tagged releases publish an `amd64` and `arm64` image to `ghcr.io/rcarmo/bun-opds-server`, with a sample Compose file that maps `PUID`/`PGID` so the container can read the library mounted read-only.

## Posts
- [My E-ink Summer Report](https://taoofmac.com/space/blog/2026/08/30/1800) — 2026-08-30
- [Notes for August 3–8](https://taoofmac.com/space/notes/2026/08/08/1200) — 2026-08-08
- [Notes for April 6-12](https://taoofmac.com/space/notes/2026/04/12/1700) — 2026-04-12
- [The Xteink X4](https://taoofmac.com/space/reviews/2026/04/04/1800) — 2026-04-04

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

  <rect data-id="calibre" x="30" y="30" width="180" height="60" rx="8" class="box"/>
  <text data-id="calibre" x="120" y="56" text-anchor="middle" class="label">Calibre</text>
  <text data-id="calibre" x="120" y="74" text-anchor="middle" class="sub">metadata.db</text>

  <rect data-id="opds-server" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="opds-server" x="360" y="56" text-anchor="middle" class="label">OPDS server</text>
  <text data-id="opds-server" x="360" y="74" text-anchor="middle" class="sub">Atom/XML feeds</text>

  <rect data-id="kosync" x="270" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="kosync" x="360" y="144" text-anchor="middle" class="label">kosync</text>
  <text data-id="kosync" x="360" y="162" text-anchor="middle" class="sub">progress sync</text>

  <rect data-id="e-reader" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="e-reader" x="600" y="56" text-anchor="middle" class="label">e-reader</text>
  <text data-id="e-reader" x="600" y="74" text-anchor="middle" class="sub">XteInk · CrossPoint</text>

  <rect data-id="koreader" x="510" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="koreader" x="600" y="144" text-anchor="middle" class="label">KOReader</text>
  <text data-id="koreader" x="600" y="162" text-anchor="middle" class="sub">reading position</text>

  <path data-from="calibre" data-to="opds-server" d="M210,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="calibre" data-to="kosync" d="M210,60 L226,60 Q240,60 240,74 L240,134 Q240,148 254,148 L270,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="opds-server" data-to="e-reader" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="kosync" data-to="koreader" d="M450,148 L510,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>


</svg>
