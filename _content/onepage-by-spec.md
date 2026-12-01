---
section: networking
status: maintained
created: 2025-02-21
tagline: Single-file homepage and link dashboard with type-ahead search, and a demo of LLM code generation from a written spec.
---

## About
onepage-by-spec is a homepage and link dashboard in a single HTML file, with keyboard-oriented type-ahead search for links. It was written for restricted environments, such as industrial remote desktops, where there may be no web server or Internet access: copy the file over, set the browser to open it on startup, and it works. It is also a demo of LLM code generation from a written spec, mostly with `gpt-4o` and `o1`, with styling and bugs fixed by hand.

## How it works
`dashboard.html` holds all the HTML, CSS and JavaScript, with no external dependencies. Links are defined as plain text in a `<script type="text/plain">` tag at the top of the file, grouped into categories with one `Title | Description | URL` line per link. A pencil button opens the same list in a text area, where changes can be applied and then saved as a new copy of the file to replace the old one.

The repository keeps `spec.md`, `decisions.md` and `todo.md` next to the page. The spec started as a short paragraph and was refined alongside the code; at the end the LLM was asked to update the spec to match the implementation and list what was still missing.

## Features
### ⌨️ Type-ahead search
Typing filters links by title, description or URL into a floating list; Enter opens the selected link and Escape clears the search.

### 📌 Tabbed categories
Each category is a tab, selectable with the mouse or the left and right arrow keys.

### 🕒 Greeting and clocks
A time-of-day greeting, the date and small clocks for UTC, CET, Seattle and India.

### 🗂️ Single HTML file
Opens from a `file://` URL and follows the system light or dark theme.

### 🤖 Spec-driven origin
The spec, technical decisions and to-do list are kept alongside the generated code.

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
  <rect width="1058" height="178" class="bg" rx="8"/>

  <rect data-id="spec" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="spec" x="120" y="56" text-anchor="middle" class="label">Written spec</text>
  <text data-id="spec" x="120" y="74" text-anchor="middle" class="sub">spec.md · decisions.md</text>

  <rect data-id="llm" x="270" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="llm" x="360" y="56" text-anchor="middle" class="label">LLM codegen</text>
  <text data-id="llm" x="360" y="74" text-anchor="middle" class="sub">gpt-4o · o1 · hand fixes</text>

  <rect x="502" y="22" width="294" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="html" x="559" y="30" width="180" height="60" rx="8" class="box-warm"/>
  <text data-id="html" x="649" y="56" text-anchor="middle" class="label">dashboard.html</text>
  <text data-id="html" x="649" y="74" text-anchor="middle" class="sub">HTML · CSS · JS</text>
  <rect data-id="links" x="518" y="98" width="82" height="48" rx="6" class="box"/>
  <text data-id="links" x="559" y="119" text-anchor="middle" class="label" style="font-size:11px">Links block</text>
  <text data-id="links" x="559" y="133" text-anchor="middle" class="sub" style="font-size:9px">text/plain tag</text>
  <rect data-id="search" x="608" y="98" width="82" height="48" rx="6" class="box-accent"/>
  <text data-id="search" x="649" y="119" text-anchor="middle" class="label" style="font-size:11px">Type-ahead</text>
  <text data-id="search" x="649" y="133" text-anchor="middle" class="sub" style="font-size:9px">filter links</text>
  <rect data-id="tabs" x="698" y="98" width="82" height="48" rx="6" class="box-accent"/>
  <text data-id="tabs" x="739" y="119" text-anchor="middle" class="label" style="font-size:11px">Tabs</text>
  <text data-id="tabs" x="739" y="133" text-anchor="middle" class="sub" style="font-size:9px">categories</text>

  <rect data-id="browser" x="848" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="browser" x="938" y="56" text-anchor="middle" class="label">Browser</text>
  <text data-id="browser" x="938" y="74" text-anchor="middle" class="sub">file:// · no server</text>

  <path data-from="spec" data-to="llm" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="llm" data-to="html" d="M450,60 L559,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="html" data-to="browser" d="M739,60 L848,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="529" y="174" text-anchor="middle" class="sub">Single-file link dashboard generated by an LLM from a written spec</text>
</svg>
