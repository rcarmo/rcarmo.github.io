---
section: networking
status: stable
created: 2025-11-21
tagline: Turns RSS, Atom and Mastodon sources into AI-summarised topic bulletins, published as HTML and RSS.
logo: assets/logos-opt/feed-summarizer.png
---

## About
Feed Summarizer is an `asyncio`-based Python service that fetches RSS/Atom (and optionally Mastodon) sources, stores raw items in SQLite, summarises them with Azure OpenAI, groups the summaries into topic bulletins and publishes each bulletin as an HTML page and an RSS entry. It powers feeds.carmo.io, and started as a Node-RED flow for personal use before becoming a Python script.

## How it works
The pipeline runs in four stages: fetch, summarise, publish and upload. The fetcher polls feeds concurrently with conditional requests (ETag and Last-Modified) and backs off on errors. The summariser sends new items to Azure OpenAI in batches, and the publisher renders the bulletins into a local `public/` tree, which can then be synced to Azure Blob Storage static website hosting.

`python main.py run` does one full pass and can be called from cron. `python main.py scheduled` keeps running and triggers the pipeline at the times listed in `feeds.yaml`, in a configured timezone.

## Features
### 📰 Reader mode
Optional full-text extraction with readability-lxml, and GitHub README enrichment for repository links, to give the model more context than the feed description.

### 🧹 Duplicate merging
SimHash, with an optional BM25/FTS5 fallback, merges near-duplicate summaries and keeps every source link.

### 📄 HTML and RSS output
Bulletins are rendered as responsive HTML and RSS 2.0 feeds, with optional passthrough feeds of raw items.

### ☁️ Azure publishing
Uploads skip unchanged files by MD5 and can delete remote files that no longer exist locally. OpenTelemetry traces can be exported to Azure Application Insights.

## Posts
- [Notes for September 13-20](https://taoofmac.com/space/notes/2026/09/20/1800) — 2026-09-20
- [Seizing The Means Of Production (Again)](https://taoofmac.com/space/notes/2026/02/01/1940) — 2026-02-01
- [My Rube Goldberg RSS Pipeline](https://taoofmac.com/space/blog/2026/01/17/2130) — 2026-01-17
- [How I Manage My Personal Infrastructure in 2026](https://taoofmac.com/space/blog/2026/01/09/1900) — 2026-01-09
- [Notes for December 25-31](https://taoofmac.com/space/notes/2025/12/31/1830) — 2025-12-31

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

  <rect data-id="sources" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="sources" x="120" y="56" text-anchor="middle" class="label">RSS / Atom / Mastodon</text>
  <text data-id="sources" x="120" y="74" text-anchor="middle" class="sub">feeds.yaml</text>

  <rect data-id="fetcher" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="fetcher" x="360" y="56" text-anchor="middle" class="label">Fetcher</text>
  <text data-id="fetcher" x="360" y="74" text-anchor="middle" class="sub">conditional GET · reader mode</text>

  <rect data-id="store" x="270" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="store" x="360" y="144" text-anchor="middle" class="label">SQLite</text>
  <text data-id="store" x="360" y="162" text-anchor="middle" class="sub">raw items + state</text>

  <rect data-id="summarizer" x="510" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="summarizer" x="600" y="56" text-anchor="middle" class="label">Summariser</text>
  <text data-id="summarizer" x="600" y="74" text-anchor="middle" class="sub">batches · SimHash merge</text>

  <rect data-id="llm" x="510" y="118" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="llm" x="600" y="144" text-anchor="middle" class="label">Azure OpenAI</text>
  <text data-id="llm" x="600" y="162" text-anchor="middle" class="sub">summaries</text>

  <rect data-id="publisher" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="publisher" x="840" y="56" text-anchor="middle" class="label">Publisher</text>
  <text data-id="publisher" x="840" y="74" text-anchor="middle" class="sub">HTML + RSS 2.0 bulletins</text>

  <rect data-id="azure" x="750" y="118" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="azure" x="840" y="144" text-anchor="middle" class="label">Azure Blob</text>
  <text data-id="azure" x="840" y="162" text-anchor="middle" class="sub">optional static website</text>

  <path data-from="sources" data-to="fetcher" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="fetcher" data-to="store" d="M360,90 L360,118" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="store" data-to="summarizer" d="M450,148 L466,148 Q480,148 480,134 L480,74 Q480,60 494,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="summarizer" data-to="llm" d="M600,90 L600,118" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="summarizer" data-to="publisher" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="publisher" data-to="azure" d="M840,90 L840,118" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="480" y="198" text-anchor="middle" class="sub">asyncio pipeline - fetch, summarise, publish, upload</text>
</svg>
