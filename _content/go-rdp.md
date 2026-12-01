---
section: remote-access
status: active
created: 2026-01-24
tagline: A Go-backed web RDP client and reference RDP implementation in Go.
logo: assets/logos-opt/go-rdp.png
---

## About
go-rdp is a browser-based Remote Desktop client built with Go and WebAssembly. It started from [`rdp-html5`](https://github.com/kulaginds/rdp-html5) but was rewritten from scratch against Microsoft's [MS-RDPBCGR](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rdpbcgr/) specification, with the aim of being a reference RDP implementation in Go. It has mostly been tested against XRDP; Windows servers may have issues, and H.264 is not supported.

## How it works
The Go server is an RDP-to-WebSocket bridge. It runs the RDP client stack (X.224, MCS, security negotiation including NLA, capability exchange, FastPath) against the server on port 3389 and relays updates to the browser over a binary WebSocket. In the browser, a TinyGo WebAssembly module decodes RLE, NSCodec, Planar and RemoteFX bitmaps, and the result is drawn on a Canvas or WebGL renderer. Mouse and keyboard input goes back as FastPath input events, and audio plays through the Web Audio API.

## Features
### 🌐 Browser client
Runs in a browser tab. Passwords are sent over the WebSocket and kept out of the URL.

### 📋 Protocol coverage
TLS 1.2+, NLA (with limitations), clipboard text, audio redirection (PCM, AAC and MP3) and experimental UDP transport.

### ⚙ Deployment
A Docker image on GHCR or a single Go binary, configured with environment variables or flags.

## Posts
- [Notes for May 3-10](https://taoofmac.com/space/notes/2026/05/10/1433) — 2026-05-10
- [Notes for April 27 – May 3](https://taoofmac.com/space/notes/2026/05/03/2200) — 2026-05-03
- [Notes for February 8-15](https://taoofmac.com/space/notes/2026/02/15/1530) — 2026-02-15
- [Notes for January 26 - February 1](https://taoofmac.com/space/notes/2026/02/01/2200) — 2026-02-01
- [Notes for January 19-25](https://taoofmac.com/space/notes/2026/01/25/2030) — 2026-01-25

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 728 178">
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
  <rect width="728" height="178" class="bg" rx="8"/>

  <rect x="22" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="browser" x="34" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="browser" x="124" y="56" text-anchor="middle" class="label">Browser</text>
  <text data-id="browser" x="124" y="74" text-anchor="middle" class="sub">Canvas / WebGL</text>
  <rect data-id="wasm" x="38" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="wasm" x="79" y="119" text-anchor="middle" class="label" style="font-size:11px">WASM</text>
  <text data-id="wasm" x="79" y="133" text-anchor="middle" class="sub" style="font-size:9px">TinyGo codecs</text>
  <rect data-id="audio" x="128" y="98" width="82" height="48" rx="6" class="box-orange"/>
  <text data-id="audio" x="169" y="119" text-anchor="middle" class="label" style="font-size:11px">Audio</text>
  <text data-id="audio" x="169" y="133" text-anchor="middle" class="sub" style="font-size:9px">Web Audio</text>

  <rect data-id="server" x="278" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="server" x="368" y="56" text-anchor="middle" class="label">Go server</text>
  <text data-id="server" x="368" y="74" text-anchor="middle" class="sub">RDP-WebSocket bridge</text>

  <rect data-id="target" x="518" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="target" x="608" y="56" text-anchor="middle" class="label">RDP server</text>
  <text data-id="target" x="608" y="74" text-anchor="middle" class="sub">XRDP · Windows</text>

  <path data-from="browser" data-to="server" d="M214,60 L278,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="browser" data-to="server" x="246" y="52" text-anchor="middle" class="sub edge-label">WebSocket</text>
  <path data-from="server" data-to="target" d="M458,60 L518,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <text data-from="server" data-to="target" x="488" y="52" text-anchor="middle" class="sub edge-label">TCP 3389</text>

  <text x="364" y="174" text-anchor="middle" class="sub">Browser RDP client with a Go WebSocket bridge</text>
</svg>
