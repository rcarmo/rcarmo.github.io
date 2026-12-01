---
section: retro-embedded
status: experimental
created: 2026-04-25
tagline: Personal Plan 9/9front ports to oddball ARM SBCs, starting with the Orange Pi 4 Pro.
logo: assets/logos-opt/9front.png
---

## About
A port of [9front](http://9front.org), the community fork of Plan 9 from Bell Labs, to the [Orange Pi 4 Pro](http://www.orangepi.org/html/hardWare/computerAndMicrocontrollers/service-and-support/Orange-Pi-4-Pro.html) (Allwinner A733, 8-core ARM64). The repository has a QEMU-based kernel build workflow, an SD card image builder and serial capture helpers for bring-up on the board.

## Motivation
I needed a refresher on `uboot` as a stepping stone to get [Haiku](https://www.haiku-os.org) running on that board, and Plan9/9front is a kernel simple enough to wrap my head around while doing hardware bringup. And being who I am, I decided to be systematic about it.

## How it works
I've set things up so that a cross-compilation workflow builds the kernel inside a running 9front QEMU instance (which also acts as a control to trace the vanilla ARM kernel).

`make portdisk` packs the port files in `port/a733/` into a FAT image, and an `expect` script mounts it inside the VM, compiles against the 9front kernel tree and copies the kernel back out. `make sdcard` then writes it to an SD card image alongside the Allwinner SPL and `uboot`.

It's hard going since a) there is a lot of SD card swapping involved and b) most of the process is setting markers to get some sort of progress out of the board via a serial console, and there isn't really a lot of documentation about how to do this kind of thing (or if there is, it is locked away in some obscure mailing list). And, as extra fun, the order in which things like the MMU and interrupts are set up is all over the place (possibly because of `uboot` Linux-centric assumptions).

The boot chain now gets through `uboot` into the kernel, past the MMU switch and scheduler start-up, and as far as the first user process (`pid1`). Current work is on its first fault-return and syscall path.

## Features
### 🔧 QEMU-first development
Port files are edited on the host and copied into a 9front QEMU session on a FAT disk image. `make kernel` runs the pack, compile and extract steps unattended.

### 🗂️ Arm64 code reuse
Builds on the 9front `sys/src/9/arm64/` kernel. The GIC, timer, early MMU setup, trap and scheduler paths are currently local overrides with bring-up instrumentation; `fpu.c`, `mmu.c`, `sysreg.c` and the cache code are still shared.

### 📟 UART driver
`uartaw.c` drives the Allwinner UART (8250-compatible, MMIO) at `0x02500000` and prints the boot breadcrumbs on the serial console.

### 📦 SD card image builder
Produces a 64 MB bootable image with the Allwinner SPL at 8 KiB, the U-Boot package at 16.8 MiB and a FAT32 partition at 32 MiB holding the kernel and boot script.

### 🧩 Pinned bootstrap blobs
Boot binaries and the DTB, extracted from the vendor Debian 1.0.6 image, are checked in under `bootstrap/orangepi4pro/` and used by the SD card builder by default.

## Posts
- [Notes for April 27 – May 3](https://taoofmac.com/space/notes/2026/05/03/2200) — 2026-05-03
- [Notes for April 20-26](https://taoofmac.com/space/notes/2026/04/26/2144) — 2026-04-26

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 114">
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
  <rect width="960" height="114" class="bg" rx="8"/>

  <rect data-id="host" x="30" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="host" x="120" y="56" text-anchor="middle" class="label">Host</text>
  <text data-id="host" x="120" y="74" text-anchor="middle" class="sub">make sdcard</text>

  <rect data-id="qemu-9front" x="270" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="qemu-9front" x="360" y="56" text-anchor="middle" class="label">QEMU 9front</text>
  <text data-id="qemu-9front" x="360" y="74" text-anchor="middle" class="sub">→ 9a733.u</text>

  <rect data-id="sd-card-image" x="510" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="sd-card-image" x="600" y="56" text-anchor="middle" class="label">SD Card Image</text>
  <text data-id="sd-card-image" x="600" y="74" text-anchor="middle" class="sub">+ boot.scr</text>

  <rect data-id="4-pro" x="750" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="4-pro" x="840" y="56" text-anchor="middle" class="label">4 Pro</text>
  <text data-id="4-pro" x="840" y="74" text-anchor="middle" class="sub">9front kernel</text>

  <path data-from="host" data-to="qemu-9front" d="M210,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <text data-from="host" data-to="qemu-9front" x="240" y="52" text-anchor="middle" class="sub edge-label">QEMU</text>
  <path data-from="qemu-9front" data-to="sd-card-image" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="sd-card-image" data-to="4-pro" d="M690,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <text data-from="sd-card-image" data-to="4-pro" x="720" y="52" text-anchor="middle" class="sub edge-label">flash</text>

  <text x="480" y="110" text-anchor="middle" class="sub">dd →</text>
</svg>
