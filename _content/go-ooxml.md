---
section: libraries
status: experimental
created: 2026-01-30
tagline: A Go library for reading and writing Word, Excel and PowerPoint (OOXML) files.
logo: assets/logos-opt/go-ooxml.png
---

## About
go-ooxml is a Go library for reading and writing Office Open XML documents: Word (.docx), Excel (.xlsx) and PowerPoint (.pptx). It is developed against the ECMA-376 specification and uses only the Go standard library at runtime.

## How it works
An OOXML document is a ZIP archive of XML parts tied together by relationships and content types. The `packaging` package reads and writes that archive, and the `document`, `spreadsheet` and `presentation` packages give typed access to paragraphs, cells, slides and shapes for creating new files.

Existing files are changed through retained-source editing sessions, which check the parts they change and refuse unsupported or ambiguous edits. The implemented subsets are ordinary text replacement in DOCX, plain-shape and existing notes text in PPTX, and style-checked numeric edits in XLSX. Formula calculation, general worksheet restructuring, slide import and complete revision handling are outside them, and the tests do not check how Office renders or calculates the output.

## Features
### 📄 Word
Paragraphs, runs, tables, headers and footers, styles, numbering, comments and hyperlinks.

### 📊 Excel
Sheets, cells, shared strings, styles, tables, comments and named ranges. Cached formula results can be read.

### 📽 PowerPoint
Slides, layouts, text boxes, shapes, tables, pictures and speaker notes.

### 🔧 Standard library only
The runtime has no dependencies outside the Go standard library; the Godog acceptance tests live in a separate module.

## Posts
- [Notes For September 27-October 3](https://taoofmac.com/space/notes/2026/10/03/1840) — 2026-10-03
- [Notes for March 9–15](https://taoofmac.com/space/notes/2026/03/15/1900) — 2026-03-15
- [Notes for February 8-15](https://taoofmac.com/space/notes/2026/02/15/1530) — 2026-02-15
- [Notes for January 26 - February 1](https://taoofmac.com/space/notes/2026/02/01/2200) — 2026-02-01
- [Thoughts on AI-Assisted Software Development in 2026](https://taoofmac.com/space/notes/2026/02/01/2130) — 2026-02-01

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1058 178">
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
  <rect width="1058" height="178" class="bg" rx="8"/>

  <rect data-id="input" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="input" x="120" y="56" text-anchor="middle" class="label">.docx / .xlsx / .pptx</text>
  <text data-id="input" x="120" y="74" text-anchor="middle" class="sub">ZIP of XML parts</text>

  <rect data-id="packaging" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="packaging" x="360" y="56" text-anchor="middle" class="label">packaging</text>
  <text data-id="packaging" x="360" y="74" text-anchor="middle" class="sub">parts · relationships</text>

  <rect x="502" y="22" width="294" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="apis" x="559" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="apis" x="649" y="64" text-anchor="middle" class="label">Typed APIs</text>
  <rect data-id="doc" x="518" y="98" width="82" height="48" rx="6" class="box"/>
  <text data-id="doc" x="559" y="119" text-anchor="middle" class="label" style="font-size:11px">document</text>
  <text data-id="doc" x="559" y="133" text-anchor="middle" class="sub" style="font-size:9px">paragraphs</text>
  <rect data-id="sheet" x="608" y="98" width="82" height="48" rx="6" class="box"/>
  <text data-id="sheet" x="649" y="119" text-anchor="middle" class="label" style="font-size:11px">spreadsheet</text>
  <text data-id="sheet" x="649" y="133" text-anchor="middle" class="sub" style="font-size:9px">cells</text>
  <rect data-id="pres" x="698" y="98" width="82" height="48" rx="6" class="box"/>
  <text data-id="pres" x="739" y="119" text-anchor="middle" class="label" style="font-size:11px">presentation</text>
  <text data-id="pres" x="739" y="133" text-anchor="middle" class="sub" style="font-size:9px">slides</text>

  <rect data-id="output" x="848" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="output" x="938" y="56" text-anchor="middle" class="label">Saved package</text>
  <text data-id="output" x="938" y="74" text-anchor="middle" class="sub">new file or checked edit</text>

  <path data-from="input" data-to="packaging" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="packaging" data-to="apis" d="M450,60 L559,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="apis" data-to="output" d="M739,60 L848,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="529" y="174" text-anchor="middle" class="sub">Go OOXML library - read and write .docx, .xlsx and .pptx</text>
</svg>
