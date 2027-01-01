---
id: tsuri
repo: rcarmo/tsuri
section: libraries
status: active
created: 2026-12-23
logo: assets/logos-opt/tsuri.png
tagline: Incremental static-site search in pure Go, with a WebAssembly browser client.
---

## About
Tsuri adds search to a static site without a search server. Its Go indexer turns HTML pages or JSON Lines records into immutable B-tree chunks that can be served alongside the site. Native Go callers and a WebAssembly Web Worker use the same query, ranking and excerpt code.

I use Tsuri for search on [The Tao of Mac](https://taoofmac.com/).

## How it works
The indexer processes one document at a time and sorts terms with an external merge. A private fingerprint cache lets it skip parsing and stemming unchanged documents. Updates reuse B-tree chunks outside the changed key ranges.

The published directory contains `head.json`, manifests and content-addressed chunks. The client follows the manifest to the language index and fetches the chunks the query needs. It loads page fragments for excerpts separately, once it knows which results to display.

## Features
### 🔎 Text search and filters
BM25F ranks matches across titles, headings, body text and selected metadata. Queries support phrases, prefixes, accent folding and adjacent CJK characters, along with facets and sorting. Search matches stems and prefixes; it does not offer edit-distance typo correction.

### 🧩 Go and browser APIs
Use the Go library directly or embed the `<tsuri-search>` web component. The component can sit inline or open as a keyboard-driven search dialog, with links to matching headings.

### 📦 Static publication
The publisher writes new objects before replacing `head.json` atomically. It retains recent manifests and their chunks so a browser tab with the preceding index can finish its queries during a deployment.

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 114">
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
  <rect width="960" height="114" class="bg" rx="8"/>

  <rect data-id="sources" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="sources" x="120" y="56" text-anchor="middle" class="label">Source documents</text>
  <text data-id="sources" x="120" y="74" text-anchor="middle" class="sub">HTML or JSON Lines</text>

  <rect data-id="indexer" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="indexer" x="360" y="56" text-anchor="middle" class="label">Go indexer</text>
  <text data-id="indexer" x="360" y="74" text-anchor="middle" class="sub">Stream and merge</text>

  <rect data-id="index" x="510" y="30" width="180" height="60" rx="8" class="box-warm"/>
  <text data-id="index" x="600" y="56" text-anchor="middle" class="label">Static index</text>
  <text data-id="index" x="600" y="74" text-anchor="middle" class="sub">head.json + B-trees</text>

  <rect data-id="query" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="query" x="840" y="56" text-anchor="middle" class="label">Query runtime</text>
  <text data-id="query" x="840" y="74" text-anchor="middle" class="sub">Go or WASM worker</text>

  <path data-from="sources" data-to="indexer" d="M210,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="indexer" data-to="index" d="M450,60 L510,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="index" data-to="query" d="M690,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="480" y="110" text-anchor="middle" class="sub">The Go indexer publishes static chunks for native Go and browser search</text>
</svg>
