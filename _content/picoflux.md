---
id: picoflux
repo: rcarmo/picoflux
section: networking
status: active
created: 2026-06-24
logo: assets/logos-opt/picoflux.png
tagline: A Miniflux fork using embedded pure-Go SQLite, WAL and FTS5 instead of PostgreSQL.
---

## About
`picoflux` is an unofficial [Miniflux](https://github.com/miniflux/v2) fork that replaces PostgreSQL with an embedded pure-Go SQLite database, so the whole application is one static binary and one database file, without CGo or a separate database service.

The feed reader, web interface, APIs, integrations and configuration are inherited from Miniflux and behave the same way, apart from `DATABASE_URL` being a file path. The fork's own work is the storage layer, search, schema, release builds and a Reeder Classic theme for tablet and phone reading.

## How it works
Feed refresh and article extraction use the normal Miniflux application services. Entries, users and configuration live in one SQLite database opened with WAL, a busy timeout and foreign-key enforcement, tuned for a single writer.

Triggers maintain an FTS5 index that replaces PostgreSQL's `tsvector` search. Results use BM25 ranking with titles weighted above body text, plus a recency boost. `PRAGMA user_version` tracks the consolidated SQLite schema.

## Features
### Embedded database
Uses `modernc.org/sqlite`; no PostgreSQL server, `libpq` or CGo is required.

### Full-text search
FTS5 triggers keep search data current, with title-weighted BM25 ranking and a recency boost.

### Static deployment
Builds with `CGO_ENABLED=0`. Tagged releases publish Linux and macOS binaries for amd64 and arm64, and Alpine and distroless container images for several architectures, including riscv64.

### Consolidated schema
Collapses Miniflux's 132 incremental PostgreSQL migrations into one SQLite baseline with an explicit schema version.

### Reeder Classic theme
A per-user theme with one, two or three panes depending on screen width, swipe and long-press gestures and Reeder-style keyboard shortcuts. Links and forms still work without JavaScript.

### Miniflux compatibility
Keeps the web interface, REST API, Fever API, Google Reader API and normal feed-processing behaviour, so existing clients and the upstream documentation still apply.

### Fresh import boundary
There is no automatic PostgreSQL migration. Existing installations export OPML and import it into a new Picoflux database.

## Posts
- [My E-ink Summer Report](https://taoofmac.com/space/blog/2026/08/30/1800) — 2026-08-30
- [Notes for August 3–8](https://taoofmac.com/space/notes/2026/08/08/1200) — 2026-08-08
- [Notes for June 21-28](https://taoofmac.com/space/notes/2026/06/28/1200) — 2026-06-28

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

  <rect data-id="feeds" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="feeds" x="120" y="56" text-anchor="middle" class="label">RSS / Atom feeds</text>
  <text data-id="feeds" x="120" y="74" text-anchor="middle" class="sub">scheduled refresh</text>

  <rect data-id="fetch" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="fetch" x="360" y="56" text-anchor="middle" class="label">Miniflux services</text>
  <text data-id="fetch" x="360" y="74" text-anchor="middle" class="sub">fetch · parse · scrape</text>

  <rect data-id="db" x="510" y="30" width="180" height="60" rx="8" class="box"/>
  <text data-id="db" x="600" y="56" text-anchor="middle" class="label">SQLite database</text>
  <text data-id="db" x="600" y="74" text-anchor="middle" class="sub">WAL · foreign keys</text>

  <rect data-id="fts" x="510" y="118" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="fts" x="600" y="144" text-anchor="middle" class="label">FTS5 search</text>
  <text data-id="fts" x="600" y="162" text-anchor="middle" class="sub">triggers · BM25 · recency</text>

  <rect data-id="api" x="750" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="api" x="840" y="56" text-anchor="middle" class="label">Picoflux server</text>
  <text data-id="api" x="840" y="74" text-anchor="middle" class="sub">web · REST · Fever · GReader</text>

  <rect data-id="clients" x="990" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="clients" x="1080" y="56" text-anchor="middle" class="label">Readers</text>
  <text data-id="clients" x="1080" y="74" text-anchor="middle" class="sub">browser · mobile clients</text>

  <path data-from="feeds" data-to="fetch" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="fetch" data-to="db" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="db" data-to="fts" d="M600,90 L600,118" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="db" data-to="api" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="fts" data-to="api" d="M690,148 L706,148 Q720,148 720,134 L720,66 Q720,52 734,52 L750,52" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="api" data-to="clients" d="M930,60 L990,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="600" y="198" text-anchor="middle" class="sub">Miniflux feed processing with embedded SQLite storage</text>
</svg>
