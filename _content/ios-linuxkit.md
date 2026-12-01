---
id: ios-linuxkit
repo: rcarmo/ios-linuxkit
section: apple
status: active
created: 2026-04-30
logo: assets/logos-opt/ios-linuxkit.png
tagline: Local ARM64 Linux runtime for iOS, with a default interpreter, optional AOT and Linux-host builds.
---

## About
`ios-linuxkit` runs an AArch64 Linux userland inside an iOS app, with a native AArch64 Linux-host build for development. Derived from iSH, it combines a userspace kernel and filesystems with the Asbestos threaded-code interpreter.

The default interpreter needs no JIT, RWX memory or `MAP_JIT`. Optional ahead-of-time builds link translated Linux code into the application executable; unmatched code falls back to interpretation. The iOS app is a reference terminal; no App Store distribution is planned.

## How it works
An ARM64 decoder and precompiled host gadgets execute guest instructions. A Linux syscall layer and 48-bit guest address space support an Alpine userland with shells, packages and developer runtimes.

AOT translations are recorded and generated before the application is built. The accelerated iOS build covers musl, BusyBox, Bun and the Go toolchain; programs compiled inside the guest still use the interpreter. The outer iOS sandbox is the security boundary; guest emulation does not replace it.

## Features
### 🐧 Local Linux userland
Alpine packages, shells, compilers and agent CLIs on the device, with no remote server required.

### 📱 Interpreter by default
Ordinary iOS and Linux builds use the threaded-code interpreter, which trades native speed for working within iOS's restrictions.

### ⚙️ Optional AOT
The accelerated iOS build is a separate, experimental app scheme. Linux-host AOT tests do not establish iOS-device behaviour.

### 🧠 Guest address space
A 48-bit virtual address space accommodates large runtime reservations; syscall and runtime compatibility still varies by program.

### 🖥 Terminal choices
xterm.js is the default reference frontend; Ghostty Web is also available.

### 🧪 Linux-host development
Native AArch64 builds support instruction, syscall and developer-runtime checks before device testing.

## Posts
- [Apple Shoots Itself on Foot, Agentic Edition](https://taoofmac.com/space/blog/2026/11/28/1108) — 2026-11-28
- [Open Minis Is the iOS Agent I Wish Siri AI Could Be](https://taoofmac.com/space/links/2026/07/20/2213) — 2026-07-20
- [Apple Papercuts](https://taoofmac.com/space/blog/2026/05/18/1320) — 2026-05-18
- [Notes for May 10-17](https://taoofmac.com/space/notes/2026/05/17/2120) — 2026-05-17
- [Announcing ios-linuxkit: Linux on iPad, the Hard Way](https://taoofmac.com/space/blog/2026/05/16/1130) — 2026-05-16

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

  <rect data-id="ios" x="30" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="ios" x="120" y="56" text-anchor="middle" class="label">iOS app</text>
  <text data-id="ios" x="120" y="74" text-anchor="middle" class="sub">Reference terminal</text>

  <rect x="262" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="interp" x="274" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="interp" x="364" y="56" text-anchor="middle" class="label">ARM64 execution</text>
  <text data-id="interp" x="364" y="74" text-anchor="middle" class="sub">Interpreter + optional AOT</text>
  <rect data-id="syscall" x="278" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="syscall" x="319" y="119" text-anchor="middle" class="label" style="font-size:11px">Syscall layer</text>
  <text data-id="syscall" x="319" y="133" text-anchor="middle" class="sub" style="font-size:9px">signals · futex</text>
  <rect data-id="addr" x="368" y="98" width="82" height="48" rx="6" class="box"/>
  <text data-id="addr" x="409" y="119" text-anchor="middle" class="label" style="font-size:11px">48-bit VM</text>
  <text data-id="addr" x="409" y="133" text-anchor="middle" class="sub" style="font-size:9px">large runtimes</text>

  <rect data-id="alpine" x="518" y="30" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="alpine" x="608" y="56" text-anchor="middle" class="label">Alpine Linux</text>
  <text data-id="alpine" x="608" y="74" text-anchor="middle" class="sub">apk + userland</text>

  <rect data-id="runtimes" x="758" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="runtimes" x="848" y="56" text-anchor="middle" class="label">Developer runtimes</text>
  <text data-id="runtimes" x="848" y="74" text-anchor="middle" class="sub">Go · Rust · Node · Python</text>

  <rect data-id="agents" x="758" y="118" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="agents" x="848" y="144" text-anchor="middle" class="label">Agent CLIs</text>
  <text data-id="agents" x="848" y="162" text-anchor="middle" class="sub">Claude · Codex · Pi</text>

  <path data-from="ios" data-to="interp" d="M210,60 L274,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="interp" data-to="alpine" d="M454,60 L518,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="alpine" data-to="runtimes" d="M698,60 L758,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="alpine" data-to="runtimes" x="728" y="52" text-anchor="middle" class="sub edge-label">apk</text>
  <path data-from="alpine" data-to="agents" d="M698,52 L714,52 Q728,52 728,66 L728,134 Q728,148 742,148 L758,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="484" y="198" text-anchor="middle" class="sub">ARM64 Linux runtime - interpreter, optional AOT and Alpine userland</text>
</svg>
