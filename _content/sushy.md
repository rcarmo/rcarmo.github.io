---
id: sushy
repo: rcarmo/sushy
section: cloud-infra
status: maintained
created: 2014-09-23
tagline: A wiki and blog engine with a filesystem back-end, full-text indexing and multiple markup formats.
---

## About
`sushy` is the wiki and blog engine that ran taoofmac.com from around 2015 until 2018, when the site moved back to plain Python. Each page is a folder of ordinary files, and a SQLite database holds a full-text index and link metadata that can be rebuilt from the content at any time.

It is written mostly in Hy. The current work is a clean-up of the legacy code to run on Hy 1.0, with a new layout, more `aiohttp` and better link and image handling still on the roadmap.

Related background: [Python](https://taoofmac.com/space/dev/python).

## How it works
A content tree holds one folder per page with its assets. Every page starts with RFC2822-style headers as front matter, and the file extension or an explicit `Content-Type` header selects the renderer: Markdown is the preferred format, with Textile, HTML and plain text kept for older content.

An indexer watches the content tree and updates the SQLite full-text index as pages change. The HTTP server renders pages on demand through the theme, with ETag, Last-Modified and HEAD handling so that repeat requests are cheap, and generates Atom feeds, a sitemap and OpenSearch descriptions from the same content and index. Configuration comes from environment variables, and the repository deploys on [piku](piku).

## Features
### Filesystem source of truth
Pages, metadata and attachments are ordinary files, one folder per page, to be edited and versioned with other tools.

### Multiple renderers
Markdown, Textile, HTML and plain text, with syntax highlighting and preliminary rendering of IPython notebooks.

### Full-text indexing
SQLite search with friendlier results, page aliases and internal link tracking for "see also" lists.

### HTTP caching
ETag, Last-Modified and HEAD responses keep on-demand rendering cheap, with or without a cache in front.

### Publishing features
Atom feeds with inlined CSS, a sitemap, OpenSearch, image thumbnails and blog prev/next navigation alongside wiki pages.

### Deliberate omissions
No web editor, revision history or comments; site thumbnailing for external links moved to a separate application.

## Posts
- [Static Considerations](https://taoofmac.com/space/blog/2018/05/31/2003) — 2018-05-31
- [Some Breakage May Ensue](https://taoofmac.com/space/blog/2016/04/25/1400) — 2016-04-25
- [Rebuilding This Site, Slowly](https://taoofmac.com/space/blog/2015/08/09/2000) — 2015-08-09
- [Getting Hy On Dokku With New Relic](https://taoofmac.com/space/blog/2015/02/01/1930) — 2015-02-01
- [Moving to CloudFlare](https://taoofmac.com/space/blog/2014/12/20/1000) — 2014-12-20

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

  <rect data-id="content" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="content" x="120" y="56" text-anchor="middle" class="label">Content tree</text>
  <text data-id="content" x="120" y="74" text-anchor="middle" class="sub">pages · front matter · assets</text>

  <rect data-id="render" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="render" x="360" y="56" text-anchor="middle" class="label">Renderer</text>
  <text data-id="render" x="360" y="74" text-anchor="middle" class="sub">front matter · markup · theme</text>

  <rect data-id="index" x="270" y="118" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="index" x="360" y="144" text-anchor="middle" class="label">Indexer</text>
  <text data-id="index" x="360" y="162" text-anchor="middle" class="sub">content indexing</text>

  <rect data-id="sqlite" x="510" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="sqlite" x="600" y="144" text-anchor="middle" class="label">SQLite FTS</text>
  <text data-id="sqlite" x="600" y="162" text-anchor="middle" class="sub">search · aliases · links</text>

  <rect data-id="http" x="750" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="http" x="840" y="56" text-anchor="middle" class="label">HTTP server</text>
  <text data-id="http" x="840" y="74" text-anchor="middle" class="sub">pages · feeds · sitemap</text>

  <rect data-id="client" x="990" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="client" x="1080" y="56" text-anchor="middle" class="label">Browser / reader</text>
  <text data-id="client" x="1080" y="74" text-anchor="middle" class="sub">HTML · Atom · OpenSearch</text>

  <path data-from="content" data-to="render" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="content" data-to="index" d="M210,52 L226,52 Q240,52 240,66 L240,134 Q240,148 254,148 L270,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="index" data-to="sqlite" d="M450,148 L510,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="render" data-to="http" d="M450,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="sqlite" data-to="http" d="M690,148 L706,148 Q720,148 720,134 L720,66 Q720,52 734,52 L750,52" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="http" data-to="client" d="M930,60 L990,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="600" y="198" text-anchor="middle" class="sub">Filesystem content with rebuildable SQLite search state</text>
</svg>
