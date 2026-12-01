---
section: retro-embedded
status: active
created: 2026-03-01
tagline: Orange Pi 6 Plus patches for the official Orange Pi build system, for building Debian images.
logo: assets/logos-opt/orangepi-build.png
---

## About
A fork of [orangepi-xunlong/orangepi-build](https://github.com/orangepi-xunlong/orangepi-build), the official Orange Pi build system, with patches for building Debian images for the Orange Pi 6 Plus (Cix P1 SoC). The changes cover Debian Trixie, the boot chain, first boot and GPU/NPU support; the background is in [The Orange Pi 6 Plus -- Building the Image](https://taoofmac.com/space/reviews/2026/04/11/1900#building-the-image).

## How it works
The build runs as root on an Ubuntu 22.04 host (an x86_64 VM works) and cross-compiles the kernel packages, then assembles a Debian root filesystem with `debootstrap` into a flashable image under `output/images/`. The board, kernel branch and release are chosen with `BOARD`, `BRANCH` and `RELEASE`; the Orange Pi 6 Plus server image uses `orangepi6plus`, `next` and `trixie`. Image customisations live in `userpatches/customize-image.sh`.

Images are built by hand on a build host; pushing to the repository does not trigger a build.

## Features
### 🍊 Orange Pi 6 Plus
Trixie, boot-chain, first-boot and GPU/NPU fixes for the Cix P1 board. GRUB defaults to Device Tree boot.

### 📦 Flashable images
`BUILD_OPT=image` produces kernel packages and an uncompressed `.img` for writing to an SD card, with a `.sha` checksum where generated.

### 🔧 Makefile helpers
`make build` wraps `build.sh` for ordinary builds, and `make build-detached` runs it in the background with logs under `output/`.

### 🗜️ EROFS support
The shipped kernel configurations build EROFS in, with LZ4 compression, so separate EROFS images can be mounted after a kernel rebuild.

### 🖥 Multi-board support
The upstream build system covers about 25 boards across Allwinner (H6, H616, T527, A733), Rockchip (RK3399, RK3566, RK3588S, RK3588), Cix P1, Starfive JH7110 and Ky X1.

## Posts
- [The Orange Pi 6 Plus](https://taoofmac.com/space/reviews/2026/04/11/1900) — 2026-04-11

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

  <rect data-id="patches" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="patches" x="120" y="56" text-anchor="middle" class="label">Fork patches</text>
  <text data-id="patches" x="120" y="74" text-anchor="middle" class="sub">Cix P1 · userpatches</text>

  <rect x="262" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="builder" x="274" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="builder" x="364" y="56" text-anchor="middle" class="label">build.sh</text>
  <text data-id="builder" x="364" y="74" text-anchor="middle" class="sub">Ubuntu 22.04 host</text>
  <rect data-id="kernel" x="278" y="98" width="82" height="48" rx="6" class="box-warm"/>
  <text data-id="kernel" x="319" y="119" text-anchor="middle" class="label" style="font-size:11px">Kernel</text>
  <text data-id="kernel" x="319" y="133" text-anchor="middle" class="sub" style="font-size:9px">debs</text>
  <rect data-id="rootfs" x="368" y="98" width="82" height="48" rx="6" class="box-warm"/>
  <text data-id="rootfs" x="409" y="119" text-anchor="middle" class="label" style="font-size:11px">Rootfs</text>
  <text data-id="rootfs" x="409" y="133" text-anchor="middle" class="sub" style="font-size:9px">debootstrap</text>

  <rect data-id="image" x="518" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="image" x="608" y="56" text-anchor="middle" class="label">Debian image</text>
  <text data-id="image" x="608" y="74" text-anchor="middle" class="sub">output/images/</text>

  <rect data-id="board" x="758" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="board" x="848" y="56" text-anchor="middle" class="label">Orange Pi 6 Plus</text>
  <text data-id="board" x="848" y="74" text-anchor="middle" class="sub">Cix P1 · SD card</text>

  <path data-from="patches" data-to="builder" d="M210,60 L274,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="builder" data-to="image" d="M454,60 L518,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="image" data-to="board" d="M698,60 L758,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <text data-from="image" data-to="board" x="728" y="52" text-anchor="middle" class="sub edge-label">flash</text>

  <text x="484" y="174" text-anchor="middle" class="sub">Orange Pi 6 Plus Debian image build</text>
</svg>
