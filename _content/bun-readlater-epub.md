---
id: bun-readlater-epub
repo: rcarmo/bun-readlater-epub
section: networking
status: active
created: 2026-04-07
tagline: Self-hosted read-later service that turns saved article URLs into EPUBs in a Calibre library for OPDS readers.
---

## About
`bun-readlater-epub` takes a URL from a Safari bookmarklet or its own web form, extracts the article and writes a self-contained EPUB into a dedicated Calibre library. Reading is left to OPDS clients such as KOReader.

It is designed for one user on a trusted network. Authentication is a shared token and the queue is intentionally serial.

## How it works
The Bun HTTP service records each submission in SQLite and passes it to a serial queue. The fetch stage normalises and deduplicates URLs, applies timeout and size limits, extracts readable HTML and can fall back to an archived copy.

Images are fetched, resized, converted to greyscale e-ink modes and embedded locally. The EPUB packager and the Calibre `metadata.db` writer are implemented directly with Bun and standard-library code. Runtime dependencies are `@mozilla/readability`, `linkedom` and `imagescript`.

## Features
### Safari capture
The bookmarklet uses a plain form submit for browser compatibility and returns an acknowledgement page after saving. URLs can also be submitted from the home and queue pages.

### Defensive fetching
Safari-like requests, timeouts, retries, content-type checks, HTML size limits, canonical URL deduplication and tracking-parameter removal. Refetching unchanged content is skipped.

### Offline EPUBs
Readable article HTML and locally embedded images are packaged directly into self-contained EPUB files.

### E-ink image modes
`gray8` for photos and gradients, `gray4-dither` for diagrams and screenshots, with images capped at 800×600 by default.

### Calibre library writer
Creates the Calibre-compatible library hierarchy and updates `metadata.db` without invoking Calibre.

### Queue visibility
The web UI shows queue status, item detail, attempt history, and retry or refetch controls.

## Posts
- [Notes for August 3–8](https://taoofmac.com/space/notes/2026/08/08/1200) — 2026-08-08
- [Notes for April 6-12](https://taoofmac.com/space/notes/2026/04/12/1700) — 2026-04-12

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

  <rect data-id="safari" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="safari" x="120" y="56" text-anchor="middle" class="label">Safari bookmarklet</text>
  <text data-id="safari" x="120" y="74" text-anchor="middle" class="sub">URL + shared token</text>

  <rect data-id="server" x="270" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="server" x="360" y="56" text-anchor="middle" class="label">Bun service</text>
  <text data-id="server" x="360" y="74" text-anchor="middle" class="sub">HTTP + SQLite queue</text>

  <rect data-id="fetch" x="510" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="fetch" x="600" y="56" text-anchor="middle" class="label">Fetch + extract</text>
  <text data-id="fetch" x="600" y="74" text-anchor="middle" class="sub">clean HTML · local images</text>

  <rect data-id="epub" x="750" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="epub" x="840" y="56" text-anchor="middle" class="label">EPUB packager</text>
  <text data-id="epub" x="840" y="74" text-anchor="middle" class="sub">self-contained article</text>

  <rect data-id="calibre" x="990" y="30" width="180" height="60" rx="8" class="box"/>
  <text data-id="calibre" x="1080" y="56" text-anchor="middle" class="label">Calibre library</text>
  <text data-id="calibre" x="1080" y="74" text-anchor="middle" class="sub">files + metadata.db</text>

  <rect data-id="reader" x="990" y="118" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="reader" x="1080" y="144" text-anchor="middle" class="label">OPDS / KOReader</text>
  <text data-id="reader" x="1080" y="162" text-anchor="middle" class="sub">delivery + offline reading</text>

  <path data-from="safari" data-to="server" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="server" data-to="fetch" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="fetch" data-to="epub" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="epub" data-to="calibre" d="M930,60 L990,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="calibre" data-to="reader" d="M1080,90 L1080,118" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="600" y="198" text-anchor="middle" class="sub">Saved article URL to offline EPUB</text>
</svg>
