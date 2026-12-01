---
section: apple
status: stable
created: 2025-12-27
featured: true
tagline: Export Apple Photos assets by year into dated folders, with every resource and optional metadata.
logo: assets/logos-opt/PhotosExport.png
---

## About
PhotosExport is a small macOS command-line tool that exports Apple Photos assets to the filesystem, written because Shortcuts has no Photos export and AppleScript-based solutions are broken. It exports the assets from one calendar year (the current one by default) or a range of years into a `YYYY/MM` folder hierarchy.

## How it works
The tool uses PhotoKit to fetch the assets created in the chosen years and writes out every `PHAssetResource` each asset has: originals, `FullSizeRender` edits, Live Photo paired videos, adjustment data and retouches, where present. Items stored only in iCloud are downloaded during export. Files are named `YYYYMMDDHHMMSSx.ext` from the asset's creation date, with the letter suffix added only to avoid collisions and derived from a hash of the resource name and metadata, so names stay the same across runs.

`--metadata` writes a JSON sidecar per asset with its properties, location and reverse-geocoded place, the list of exported resources and any EXIF, TIFF, GPS, IPTC or XMP data. `--incremental` skips files that already exist instead of overwriting them. It needs macOS 13 or later and Photos access for the terminal app it runs from.

## Features
### 📸 Every resource
Originals, edited renders, Live Photo videos and adjustment data, to the extent Photos exposes them as `PHAssetResource`s.

### 📂 Deterministic names
`YYYYMMDDHHMMSSx.ext`, with lowercase extensions and a suffix letter only on collisions.

### 🗂 Metadata sidecars
Optional per-asset JSON with identifiers, location, exported files and image metadata. It can contain precise locations and camera serials.

### 📋 Error log
Failures are written to `export_errors.log` in the export directory; progress goes to stderr or a `--log-file`.

## Posts
- [Notes for December 25-31](https://taoofmac.com/space/notes/2025/12/31/1830) — 2025-12-31
- [Renaming and Filing Photos and Videos in the HEIC/HEIF era](https://taoofmac.com/space/blog/2023/01/14/1745) — 2023-01-14
- [We Can't Remember It For You Wholesale](https://taoofmac.com/space/blog/2016/09/25/1050) — 2016-09-25

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 818 202">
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
  <rect width="818" height="202" class="bg" rx="8"/>

  <rect data-id="photos" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="photos" x="120" y="56" text-anchor="middle" class="label">Photos library</text>
  <text data-id="photos" x="120" y="74" text-anchor="middle" class="sub">PhotoKit, incl. iCloud</text>

  <rect x="262" y="22" width="294" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="cli" x="319" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="cli" x="409" y="56" text-anchor="middle" class="label">PhotosExport CLI</text>
  <text data-id="cli" x="409" y="74" text-anchor="middle" class="sub">Swift command-line tool</text>
  <rect data-id="assets" x="278" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="assets" x="319" y="119" text-anchor="middle" class="label" style="font-size:11px">Assets</text>
  <text data-id="assets" x="319" y="133" text-anchor="middle" class="sub" style="font-size:9px">by creation year</text>
  <rect data-id="resources" x="368" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="resources" x="409" y="119" text-anchor="middle" class="label" style="font-size:11px">Resources</text>
  <text data-id="resources" x="409" y="133" text-anchor="middle" class="sub" style="font-size:9px">PHAssetResource</text>
  <rect data-id="names" x="458" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="names" x="499" y="119" text-anchor="middle" class="label" style="font-size:11px">Names</text>
  <text data-id="names" x="499" y="133" text-anchor="middle" class="sub" style="font-size:9px">timestamp + letter</text>

  <rect data-id="output" x="608" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="output" x="698" y="56" text-anchor="middle" class="label">Output folders</text>
  <text data-id="output" x="698" y="74" text-anchor="middle" class="sub">YYYY/MM files</text>

  <rect data-id="sidecars" x="608" y="118" width="180" height="60" rx="8" class="box-warm"/>
  <text data-id="sidecars" x="698" y="144" text-anchor="middle" class="label">JSON sidecars</text>
  <text data-id="sidecars" x="698" y="162" text-anchor="middle" class="sub">optional --metadata</text>

  <path data-from="photos" data-to="cli" d="M210,60 L319,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="cli" data-to="output" d="M499,60 L608,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="cli" data-to="sidecars" d="M499,52 L540,52 Q554,52 554,66 L554,134 Q554,148 568,148 L608,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="409" y="198" text-anchor="middle" class="sub">Export a year or range of years from the Photos library into YYYY/MM folders</text>
</svg>
