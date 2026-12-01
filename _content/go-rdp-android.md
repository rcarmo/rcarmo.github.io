---
id: go-rdp-android
repo: rcarmo/go-rdp-android
section: remote-access
status: experimental
created: 2026-04-30
tagline: Native Android RDP server experiment in Kotlin and Go, without ADB as the runtime architecture.
logo: assets/logos-opt/go-rdp-android.png
---

## About
go-rdp-android explores how far a normal installed Android app can go toward exposing the Android screen over RDP without relying on ADB. It is written in Kotlin and Go, with a Go RDP server core bridged into the app through gomobile and built on [go-rdp](go-rdp) as the original protocol implementation and reference. Screen capture uses MediaProjection and input goes through an AccessibilityService.

It is a CI-first prototype. GitHub Actions builds the APK, runs it in an Android emulator, connects FreeRDP to it with RDP, TLS and NLA security, and checks screenshots and input. Physical devices and Microsoft Remote Desktop have not been validated yet, and the README says it should not be exposed to untrusted networks.

## How it works
The Kotlin app runs a foreground service that captures the screen through a MediaProjection virtual display and passes RGBA frames to the Go server core. The core handles the RDP connection sequence, TLS and NLA authentication, and sends frames as RDPGFX Planar updates, falling back to 24-bit bitmap tiles for clients without RDPGFX. Unchanged tiles are skipped, and an adaptive capture interval plus bounded queues drop or coalesce frames when the client falls behind. Mouse, keyboard and touch events from the client become Accessibility gestures, which are more limited than shell or ADB input injection.

## Features

### 📱 Installed app
Runs as a normal Android app with no root and no developer mode; the user grants screen capture and accessibility access.

### 🔗 Go server core
TPKT, X.224, MCS and GCC handling, TLS and Hybrid/NLA authentication, failed-login lockout and a persistent TLS certificate, bound into Android with gomobile.

### 🖥 MediaProjection capture
Screen capture through Android's MediaProjection API, with an optional downscale mode. Protected content cannot be captured.

### 👆 Accessibility input
Pointer taps and drags and RDPEI touch contacts become Accessibility gestures. Keyboard text and secondary buttons are still limited.

### 🧪 Desktop mock server
A standalone Go mock server and a scriptable probe client test the RDP path without an Android device.

## Posts
- [Notes for May 3-10](https://taoofmac.com/space/notes/2026/05/10/1433) — 2026-05-10
- [Notes for April 27 – May 3](https://taoofmac.com/space/notes/2026/05/03/2200) — 2026-05-03

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 202">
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
  <rect width="720" height="202" class="bg" rx="8"/>

  <rect data-id="capture" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="capture" x="120" y="56" text-anchor="middle" class="label">MediaProjection</text>
  <text data-id="capture" x="120" y="74" text-anchor="middle" class="sub">Kotlin service · RGBA</text>

  <rect data-id="core" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="core" x="360" y="56" text-anchor="middle" class="label">Go server core</text>
  <text data-id="core" x="360" y="74" text-anchor="middle" class="sub">gomobile · TLS · NLA</text>

  <rect data-id="client" x="510" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="client" x="600" y="56" text-anchor="middle" class="label">RDP client</text>
  <text data-id="client" x="600" y="74" text-anchor="middle" class="sub">tested with FreeRDP</text>

  <rect data-id="a11y" x="510" y="118" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="a11y" x="600" y="144" text-anchor="middle" class="label">Accessibility</text>
  <text data-id="a11y" x="600" y="162" text-anchor="middle" class="sub">client input as gestures</text>

  <path data-from="capture" data-to="core" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="capture" data-to="core" x="240" y="54" text-anchor="middle" class="sub edge-label">frames</text>
  <path data-from="core" data-to="client" d="M450,60 L510,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="core" data-to="client" x="480" y="54" text-anchor="middle" class="sub edge-label">RDP</text>
  <path data-from="core" data-to="a11y" d="M450,60 L466,60 Q480,60 480,74 L480,134 Q480,148 494,148 L510,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="360" y="198" text-anchor="middle" class="sub">Android RDP server prototype -- Kotlin capture and input around a Go server core bound with gomobile</text>
</svg>
