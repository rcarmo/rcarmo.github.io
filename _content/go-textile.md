---
id: go-textile
repo: rcarmo/go-textile
section: libraries
status: active
created: 2026-02-10
logo: assets/logos-opt/go-textile.png
tagline: Native Go Textile parser that passes php-textile's fixture suite, with restricted and lite modes.
---

## About
`go-textile` converts Textile markup to HTML in Go. It is another of my "things that should exist" projects: Go never had a full-featured Textile parser, so I took a minimal existing library, SoCloz's `gotextile`, and used GitHub Copilot CLI, Codex and the php-textile test suite to steer a complete native implementation.

The parser aims for parity with php-textile and passes all of its vendored fixtures. The library uses only the Go standard library; YAML support is needed only to load the test fixtures.

I use it to render Textile pages on [The Tao of Mac](https://taoofmac.com/).

## How it works
Input is scanned rune by rune, without regex-heavy parsing. Block parsing handles headings, paragraphs, blockquotes, code, lists, tables, definition lists and HTML blocks; inline parsing then handles emphasis, links, images, footnotes, attributes and glyph substitution before rendering.

`TextileToHtml` uses the default options. `TextileToHtmlWithOptions` selects restricted or lite parsing, HTML5 or XHTML output, link and image prefixes, raw blocks and glyph handling.

## Features
### Block syntax
Headings, blockquotes, code and extended blocks, nested and mixed lists, tables with captions and sections, and definition lists.

### Inline syntax
Emphasis, insertions and deletions, sub/superscript, citations, code spans, links, images, footnotes, acronyms and caps.

### Attributes and glyphs
Class, ID, style, language and title fragments, plus typographic quotes, dashes, ellipses, trademarks, fractions and dimension signs.

### Restricted mode
HTML sanitisation and URL scheme allowlisting, with a separate lite mode for minimal Textile.

### Output options
HTML5 or XHTML void tags, link relationships, URL prefixes, optional raw HTML blocks and glyph control.

### Fixture-driven tests
Vendored php-textile fixtures from a pinned upstream commit, run with `go test ./...` and filtered or limited by environment variables.

## Posts
- [Notes for February 8-15](https://taoofmac.com/space/notes/2026/02/15/1530) — 2026-02-15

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

  <rect data-id="input" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="input" x="120" y="56" text-anchor="middle" class="label">Textile markup</text>
  <text data-id="input" x="120" y="74" text-anchor="middle" class="sub">Options · defaults</text>

  <rect data-id="blocks" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="blocks" x="360" y="56" text-anchor="middle" class="label">Block parser</text>
  <text data-id="blocks" x="360" y="74" text-anchor="middle" class="sub">Lists · tables · code</text>

  <rect data-id="inline" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="inline" x="600" y="56" text-anchor="middle" class="label">Inline parser</text>
  <text data-id="inline" x="600" y="74" text-anchor="middle" class="sub">Links · glyphs · notes</text>

  <rect data-id="html" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="html" x="840" y="56" text-anchor="middle" class="label">HTML output</text>
  <text data-id="html" x="840" y="74" text-anchor="middle" class="sub">HTML5 or XHTML</text>

  <path data-from="input" data-to="blocks" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="blocks" data-to="inline" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="inline" data-to="html" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="480" y="110" text-anchor="middle" class="sub">Native Textile-to-HTML rendering in Go</text>
</svg>
