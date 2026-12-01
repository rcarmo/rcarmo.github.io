---
section: apple
status: active
created: 2026-04-28
logo: assets/logos-opt/kotlin-airplay-receiver.png
repo: rcarmo/kotlin-airplay-receiver
tagline: A small Android AirPlay receiver made for the Lenovo ThinkSmart View.
---

## About
A small Android AirPlay receiver made for the Lenovo ThinkSmart View (Android 8.1, 8-inch 1280×800 screen). It advertises itself as an AirPlay/RAOP target under the device name, receives H.264 screen mirroring and, optionally, AAC audio. Listening starts on launch; a startup pane sets stream resolution, display behaviour and audio before a sender connects, and after that the app behaves like a dedicated receiver. Other Android devices may work, but they are not the design target.

## How it works
The Kotlin application layer handles lifecycle, the startup pane, surface management and audio output through `AudioTrack`. A native C/C++ stack handles AirPlay and RAOP, mirroring, crypto and AAC decoding, with JNI bridging to Kotlin. Bonjour advertisement uses Android NSD.

By default the receiver advertises a 1280×720 stream for the lowest latency and renders it into a centred 16:9 surface without distortion. A 1080p mode advertises 1920×1080 and lets the surface scale it down. Audio is off by default to keep video latency down; when it is off, the receiver rejects the sender's audio setup and mirroring carries on. When the sender disconnects, the app exits back to the previous screen.

## Features
### 📡 AirPlay / RAOP receiver
Advertises under the Android device name and answers the AirPlay `/info` request with the selected resolution.

### 🎬 H.264 screen mirroring
720p by default or 1080p on request, rendered to a centred proportional `SurfaceView`.

### 🔊 Optional AAC audio
The native RAOP stack decodes AAC and plays PCM through `AudioTrack`; a vertical swipe on the right edge changes media volume.

### 🖥 Display and diagnostics
Display policy can follow the OS, stay awake or wake on stream activity. A traffic monitor overlay, pulled in from the top-right corner, shows bandwidth and local packet-to-render latency.

### 📦 CI-built APKs
GitHub Actions builds `Receiver-release.apk` on every push and attaches it to tagged releases, signed with v1 and v2 signatures for Android 8.1.

### 🔒 GPLv3
Licensed under GPLv3 because of the retained native Playfair component. Vendored code is listed in `docs/vendor-audit.md`.

## Posts
- [Notes for April 27 – May 3](https://taoofmac.com/space/notes/2026/05/03/2200) — 2026-05-03

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 968 202">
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
  <rect width="968" height="202" class="bg" rx="8"/>

  <rect data-id="sender" x="30" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="sender" x="120" y="56" text-anchor="middle" class="label">Apple sender</text>
  <text data-id="sender" x="120" y="74" text-anchor="middle" class="sub">AirPlay mirroring</text>

  <rect x="262" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="app" x="274" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="app" x="364" y="56" text-anchor="middle" class="label">Receiver app</text>
  <text data-id="app" x="364" y="74" text-anchor="middle" class="sub">Kotlin · startup pane</text>
  <rect data-id="nsd" x="278" y="98" width="82" height="48" rx="6" class="box-slate"/>
  <text data-id="nsd" x="319" y="119" text-anchor="middle" class="label" style="font-size:11px">NSD</text>
  <text data-id="nsd" x="319" y="133" text-anchor="middle" class="sub" style="font-size:9px">advertising</text>
  <rect data-id="raop" x="368" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="raop" x="409" y="119" text-anchor="middle" class="label" style="font-size:11px">RAOP</text>
  <text data-id="raop" x="409" y="133" text-anchor="middle" class="sub" style="font-size:9px">native C/C++</text>

  <rect data-id="video" x="518" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="video" x="608" y="56" text-anchor="middle" class="label">SurfaceView</text>
  <text data-id="video" x="608" y="74" text-anchor="middle" class="sub">H.264 · 720p/1080p</text>

  <rect data-id="audio" x="518" y="118" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="audio" x="608" y="144" text-anchor="middle" class="label">AudioTrack</text>
  <text data-id="audio" x="608" y="162" text-anchor="middle" class="sub">AAC to PCM, optional</text>

  <rect data-id="screen" x="758" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="screen" x="848" y="56" text-anchor="middle" class="label">ThinkSmart View</text>
  <text data-id="screen" x="848" y="74" text-anchor="middle" class="sub">1280×800 · Android 8.1</text>

  <path data-from="sender" data-to="app" d="M210,60 L274,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="app" data-to="video" d="M454,60 L518,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="app" data-to="audio" d="M454,60 L472,60 Q486,60 486,74 L486,134 Q486,148 500,148 L518,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="video" data-to="screen" d="M698,60 L758,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="484" y="198" text-anchor="middle" class="sub">AirPlay mirroring to a Lenovo ThinkSmart View</text>
</svg>
