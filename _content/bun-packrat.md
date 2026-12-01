---
section: networking
status: active
created: 2026-08-12
tagline: Self-hosted web archive that stores Chromium MHTML and source PDFs in SQLite and derives offline reading and export views from them.
---

## About

`bun-packrat` captures rendered web pages and source PDFs into a single SQLite database. Web pages are kept as canonical Chromium MHTML and direct PDFs byte-for-byte; reading views and exports are derived from those on demand instead of being stored as extra files. It replaces an ArchiveBox deployment of about 35GB and 130,000 files, and can import that collection with a resumable, read-only migration.

## Gallery

- [Archive index](assets/screenshots/bun-packrat/archive-index.png) — Searchable capture history with filtering, pagination and direct reading and export actions

## How it works

Capture requests arrive through the server-rendered web interface, HTTP API, bookmarklet or Bun CLI. The server normalises each URL and records a job in SQLite. An in-process worker opens an isolated Chromium context through Playwright, rejects loopback, link-local, private and reserved targets, applies a bounded readiness wait, scrolls lazy content into view and stores the resulting MHTML with its SHA-256 hash and Readability metadata. Oversized snapshots have their images recompressed to WebP. Direct PDF responses skip the browser path: they are stored as deduplicated BLOBs and their text is extracted with bounded PDF.js workers.

Reader routes decode the stored snapshot into standalone HTML with captured resources inlined as `data:` URLs and active content removed. Full-page and Article views are served with a Content Security Policy that blocks scripts, frames and network connections. FTS5 supplies search and filtering.

## Features

### 🗄️ Single-database archive

Captures, metadata, tags, queue state and the search index live in one SQLite database, with consistent online backup and streaming integrity verification.

### 🌐 Browser-based capture

Playwright drives Chromium to render pages, dismiss known overlays, reveal lazy content and serialise the final DOM and loaded resources as MHTML.

### 🔎 Search and history

The server-rendered interface and HTTP API provide FTS5 search, filters, capture history and pagination. The interface targets desktop browsers and Safari on iPhone and iPad.

### 📖 Offline reading modes

Full-page HTML keeps the captured styling and media. The Article view uses Readability to produce a simplified document with embedded images, and a Markdown reader renders the same article as text.

### 📦 Derived exports

Each successful capture can be downloaded as standalone HTML, a Markdown ZIP with local assets, EPUB 3 or a PDF rendered from the full-page HTML. Export files are not kept.

### 🔧 API, CLI and operations

Authenticated HTTP routes and a Bun CLI cover capture, search, export, deletion, status, backup and content-hash verification. HTTP Basic authentication is on by default; ArchiveBox import is CLI-only.

## Posts
- [Notes for August 9–16](https://taoofmac.com/space/notes/2026/08/16/1900) — 2026-08-16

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
  <rect width="960" height="202" class="bg" rx="8"/>

  <rect data-id="clients" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="clients" x="120" y="56" text-anchor="middle" class="label">Capture clients</text>
  <text data-id="clients" x="120" y="74" text-anchor="middle" class="sub">Web UI · API · CLI</text>

  <rect data-id="service" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="service" x="360" y="56" text-anchor="middle" class="label">Packrat service</text>
  <text data-id="service" x="360" y="74" text-anchor="middle" class="sub">Bun HTTP server</text>

  <rect data-id="worker" x="510" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="worker" x="600" y="56" text-anchor="middle" class="label">Capture worker</text>
  <text data-id="worker" x="600" y="74" text-anchor="middle" class="sub">Playwright · Chromium</text>

  <rect data-id="database" x="510" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="database" x="600" y="144" text-anchor="middle" class="label">SQLite + FTS5</text>
  <text data-id="database" x="600" y="162" text-anchor="middle" class="sub">Canonical MHTML</text>

  <rect data-id="source" x="750" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="source" x="840" y="56" text-anchor="middle" class="label">Public web page</text>
  <text data-id="source" x="840" y="74" text-anchor="middle" class="sub">Rendered source</text>

  <rect data-id="views" x="750" y="118" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="views" x="840" y="144" text-anchor="middle" class="label">Derived views</text>
  <text data-id="views" x="840" y="162" text-anchor="middle" class="sub">HTML · Article · exports</text>

  <path data-from="clients" data-to="service" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="service" data-to="worker" d="M450,60 L510,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="worker" data-to="source" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="service" data-to="database" d="M450,52 L466,52 Q480,52 480,66 L480,134 Q480,148 494,148 L510,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="worker" data-to="database" d="M600,90 L600,118" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="database" data-to="views" d="M690,148 L750,148" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="480" y="198" text-anchor="middle" class="sub">Capture once; derive safe views and exports from canonical MHTML</text>
</svg>
