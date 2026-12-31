---
section: agents
status: maintained
created: 2026-03-12
tagline: An MCP server that reads and edits Word, Excel and PowerPoint files without Office installed.
---

## About
This is a Python MCP server that lets agents read and edit unencrypted `.docx`, `.xlsx`, `.xlsm` and `.pptx` files and create new Word, Excel and PowerPoint documents. It works on the OOXML files directly through `python-docx`, `openpyxl` and `python-pptx`, so it does not need Microsoft Office. Legacy binary Office formats, encrypted packages and Information Rights Management are not supported. The project accepts patches but does not offer support or issue tracking.

## How it works
The server runs over local stdio by default; its transport library, `umcp`, also supports Streamable HTTP and older HTTP/SSE or raw TCP. A small set of unified tools picks the right handler from the file extension: `office_read` and `office_inspect` to look at content and structure, `office_patch`, `office_table`, `office_comment`, `office_template` and `office_image` to change it, and `office_audit` to check the result. `office_help` maps a task to a suggested workflow.

Edits are made on a private copy, which is reopened and then written to the destination in one step. Each mutating call returns per-target results, and `strict` or `dry_run` modes stop partial changes. The server does not recalculate Excel formulas or check rendered layout; patched cells are flagged as needing recalculation.

## Features
### 📄 Word
Paragraph, table and placeholder edits that keep formatting across runs, anchored inserts, tracked-change replacements, and threaded comments that can be resolved and reopened.

### 📊 Excel
Read workbooks, sheets or cell ranges as JSON or Markdown, including formulas instead of cached values, and patch cells while keeping their styles.

### 📑 PowerPoint
Add, delete, duplicate, hide, reorder and import slides, set speaker notes, and patch text in named shapes.

### 📝 Markdown conversion
Create Word documents, Excel workbooks and slide decks from Markdown, passed inline or as a file path to avoid MCP argument size limits.

### 🖼 Images and tables
Insert PNG, JPEG or GIF images into all three formats, and create or update tables in Word and PowerPoint.

## Posts
- [Notes For September 27-October 3](https://taoofmac.com/space/notes/2026/10/03/1840) — 2026-10-03
- [Lessons on Building MCP Servers](https://taoofmac.com/space/blog/2026/04/29/2341) — 2026-04-29
- [Notes for March 9–15](https://taoofmac.com/space/notes/2026/03/15/1900) — 2026-03-15

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 290">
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
  <rect width="720" height="290" class="bg" rx="8"/>

  <rect data-id="agent" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="agent" x="120" y="56" text-anchor="middle" class="label">MCP client</text>
  <text data-id="agent" x="120" y="74" text-anchor="middle" class="sub">stdio · HTTP</text>

  <rect data-id="mcp-server" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="mcp-server" x="360" y="56" text-anchor="middle" class="label">MCP server</text>
  <text data-id="mcp-server" x="360" y="74" text-anchor="middle" class="sub">unified tools</text>

  <rect data-id="word" x="510" y="30" width="180" height="60" rx="8" class="box-warm"/>
  <text data-id="word" x="600" y="56" text-anchor="middle" class="label">Word</text>
  <text data-id="word" x="600" y="74" text-anchor="middle" class="sub">python-docx</text>

  <rect data-id="excel" x="510" y="118" width="180" height="60" rx="8" class="box-warm"/>
  <text data-id="excel" x="600" y="144" text-anchor="middle" class="label">Excel</text>
  <text data-id="excel" x="600" y="162" text-anchor="middle" class="sub">openpyxl</text>

  <rect data-id="powerpoint" x="510" y="206" width="180" height="60" rx="8" class="box-warm"/>
  <text data-id="powerpoint" x="600" y="232" text-anchor="middle" class="label">PowerPoint</text>
  <text data-id="powerpoint" x="600" y="250" text-anchor="middle" class="sub">python-pptx</text>

  <path data-from="agent" data-to="mcp-server" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="mcp-server" data-to="word" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="mcp-server" data-to="excel" d="M450,60 L466,60 Q480,60 480,74 L480,134 Q480,148 494,148 L510,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="mcp-server" data-to="powerpoint" d="M450,60 L466,60 Q480,60 480,74 L480,222 Q480,236 494,236 L510,236" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="360" y="286" text-anchor="middle" class="sub">Reads and edits OOXML files directly, without Office installed</text>
</svg>
