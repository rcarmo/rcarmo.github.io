---
section: retro-embedded
status: maintained
created: 2025-12-30
logo: assets/logos-opt/macemu-jit.png
tagline: Basilisk II and SheepShaver with experimental ARM64 JITs, packaged for the Raspberry Pi.
---

## About
macemu-jit is a fork of the Basilisk II (68K) and SheepShaver (PowerPC) Mac emulators that adds experimental AArch64 JIT backends to both. It also builds them for the Raspberry Pi with SDL2 on framebuffer/KMS, so they run without X11 or a desktop environment, and publishes .deb packages and Docker images.

## How it works
The Basilisk II JIT translates 68K code to native ARM64 at run time. Its default optimisation level generates native code; `B2_JIT_MAX_OPTLEV=1` falls back to interpreter dispatch. The SheepShaver JIT compiles PowerPC blocks to ARM64 and hands unsupported forms to the interpreter instead of compiling them. Both boot to the Mac OS desktop on Linux arm64.

For the Raspberry Pi, SDL2 is built without OpenGL, X11, Wayland or PulseAudio and draws to the framebuffer through KMS. GitHub Actions builds arm64 and armhf packages and pushes the container images to GHCR when a version tag is pushed. The containers run privileged so they can reach the framebuffer, DRM, input and sound devices.

## Features
### ⚡ Basilisk II ARM64 JIT
Boots to the Finder at both optimisation levels, runs Speedometer 4.02 (Graphics score 210 against a Mac Classic) and passes a 301-vector opcode equivalence suite.

### ⚡ SheepShaver ARM64 JIT
Covers integer, FPU, AltiVec, condition-register, branch and memory instructions, and passes 303 interpreter-versus-JIT equivalence cases. In one warm, dispatch-heavy benchmark loop it is still 1.9 times slower than the interpreter.

### 📦 Packages and containers
arm64 .deb packages in GitHub Releases, installed with `dpkg -i`, and Docker images for both emulators.

### 🖥 VNC access
A built-in VNC server with keyboard and mouse input for remote control.

## Posts
- [Notes for July 13–19](https://taoofmac.com/space/notes/2026/07/19/1500) — 2026-07-19
- [Notes for May 10-17](https://taoofmac.com/space/notes/2026/05/17/2120) — 2026-05-17
- [Announcing ios-linuxkit: Linux on iPad, the Hard Way](https://taoofmac.com/space/blog/2026/05/16/1130) — 2026-05-16
- [Notes for May 3-10](https://taoofmac.com/space/notes/2026/05/10/1433) — 2026-05-10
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
  <rect width="968" height="202" class="bg" rx="8"/>

  <rect data-id="guest" x="30" y="30" width="180" height="60" rx="8" class="box-warm"/>
  <text data-id="guest" x="120" y="56" text-anchor="middle" class="label">68K / PPC</text>
  <text data-id="guest" x="120" y="74" text-anchor="middle" class="sub">guest Mac code</text>

  <rect x="262" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="jits" x="274" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="jits" x="364" y="56" text-anchor="middle" class="label">ARM64 JITs</text>
  <text data-id="jits" x="364" y="74" text-anchor="middle" class="sub">interpreter fallback</text>
  <rect data-id="b2" x="278" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="b2" x="319" y="119" text-anchor="middle" class="label" style="font-size:11px">Basilisk II</text>
  <text data-id="b2" x="319" y="133" text-anchor="middle" class="sub" style="font-size:9px">68K</text>
  <rect data-id="ss" x="368" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="ss" x="409" y="119" text-anchor="middle" class="label" style="font-size:11px">SheepShaver</text>
  <text data-id="ss" x="409" y="133" text-anchor="middle" class="sub" style="font-size:9px">PowerPC</text>

  <rect data-id="host" x="518" y="30" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="host" x="608" y="56" text-anchor="middle" class="label">Linux arm64 host</text>
  <text data-id="host" x="608" y="74" text-anchor="middle" class="sub">e.g. Raspberry Pi</text>

  <rect data-id="display" x="758" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="display" x="848" y="56" text-anchor="middle" class="label">SDL2 display</text>
  <text data-id="display" x="848" y="74" text-anchor="middle" class="sub">framebuffer / KMS</text>

  <rect data-id="vnc" x="758" y="118" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="vnc" x="848" y="144" text-anchor="middle" class="label">VNC server</text>
  <text data-id="vnc" x="848" y="162" text-anchor="middle" class="sub">remote access</text>

  <path data-from="guest" data-to="jits" d="M210,60 L274,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="jits" data-to="host" d="M454,60 L518,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="jits" data-to="host" x="486" y="28" text-anchor="middle" class="sub edge-label">native code</text>
  <path data-from="host" data-to="display" d="M698,60 L758,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="host" data-to="vnc" d="M698,52 L714,52 Q728,52 728,66 L728,134 Q728,148 742,148 L758,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="484" y="198" text-anchor="middle" class="sub">Experimental ARM64 JITs for Basilisk II (68K) and SheepShaver (PowerPC) on Linux</text>
</svg>
