---
section: libraries
status: maintained
created: 2013-03-17
tagline: A reimplementation of the Readability/Decruft algorithm using BeautifulSoup and html5lib.
---

## About
soup-strainer is a Python reimplementation of the Readability "decruft" algorithm. It scores the markup of an HTML page to work out which parts are the article and which are navigation, comments, sharing widgets and other clutter, then returns cleaned-up markup with the article. Most Python ports of the time used lxml; this one takes the parts it needed from those implementations, refactors them and ports them to BeautifulSoup 4, so it can run as pure Python with html5lib.

The December 2026 Python 3 port needs Python 3.10 or later, uses the installed BeautifulSoup and html5lib instead of vendored copies, and fixes a bug that left the Python 2 version returning an empty document.

## How it works
`Strainer.feed()` first removes elements whose class or ID matches "unlikely" patterns such as comments, sidebars and navigation. It then scores the remaining text blocks by text length, link density, ARIA attributes, tag type and positive or negative class and ID names, including a few Portuguese and German hints such as `artigo` and `kommentar`. The best block is extended with siblings that score well or look like body paragraphs, and the result is sanitised.

If that aggressive pass finds nothing, or returns less than 250 characters, it runs again without removing the unlikely elements. html5lib is the default parser; BeautifulSoup's lxml or standard-library `html.parser` can be selected instead.

## Features
### 📰 Article extraction
Returns the main content block as HTML, optionally prettified or annotated with the score of each element.

### 🔗 Link density scoring
Blocks where most of the text is link text, such as navigation and related-link lists, score lower.

### 🧹 Markup clean-up
Removes scripts, styles, forms, iframes, embeds and comments, and strips sizing, style, colour and event attributes and Word `Mso` classes.

### 🐍 Pure Python
Runs on Python 3.10 or later with BeautifulSoup and html5lib alone; lxml is an optional, faster parser.

## Posts
- [soup-strainer](https://taoofmac.com/space/links/2013/03/17/1710) — 2013-03-17

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 968 178">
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
  <rect width="968" height="178" class="bg" rx="8"/>

  <rect data-id="html" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="html" x="120" y="56" text-anchor="middle" class="label">Raw HTML</text>
  <text data-id="html" x="120" y="74" text-anchor="middle" class="sub">web page / email</text>

  <rect data-id="parser" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="parser" x="360" y="56" text-anchor="middle" class="label">html5lib parser</text>
  <text data-id="parser" x="360" y="74" text-anchor="middle" class="sub">spec-compliant DOM</text>

  <rect x="502" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="scorer" x="514" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="scorer" x="604" y="56" text-anchor="middle" class="label">Block scorer</text>
  <text data-id="scorer" x="604" y="74" text-anchor="middle" class="sub">text density · link ratio</text>
  <rect data-id="strip" x="518" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="strip" x="559" y="119" text-anchor="middle" class="label" style="font-size:11px">Strip</text>
  <text data-id="strip" x="559" y="133" text-anchor="middle" class="sub" style="font-size:9px">ads · nav · junk</text>
  <rect data-id="norm" x="608" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="norm" x="649" y="119" text-anchor="middle" class="label" style="font-size:11px">Normalize</text>
  <text data-id="norm" x="649" y="133" text-anchor="middle" class="sub" style="font-size:9px">whitespace · tags</text>

  <rect data-id="article" x="758" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="article" x="848" y="56" text-anchor="middle" class="label">Clean article</text>
  <text data-id="article" x="848" y="74" text-anchor="middle" class="sub">sanitized HTML</text>

  <path data-from="html" data-to="parser" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="parser" data-to="scorer" d="M450,60 L514,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="scorer" data-to="article" d="M694,60 L758,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="484" y="174" text-anchor="middle" class="sub">Readability decruft — extract article content from any web page</text>
</svg>
