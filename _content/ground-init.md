---
section: cloud-infra
status: active
created: 2023-03-20
tagline: Set up a local Linux or macOS desktop from a cloud-init-style YAML file.
logo: assets/logos-opt/ground-init.png
---

## About
ground-init is a single Python script that sets up a local Linux or macOS desktop from a YAML file. The name is a pun on `cloud-init`, and the YAML format stays as close to it as possible. It was written to stop setting up GNOME desktops by hand in every new LXC sandbox and to automate reinstalling a Fedora desktop; macOS support via Homebrew came later. It needs Python 3.10 or later and PyYAML.

## How it works
Each top-level key in the YAML file is a step, and steps run in the order they appear in the file. `--steps` runs only the named ones. Environment variables such as `${HOME}` are expanded when the file is loaded.

`packages` installs with `apt` on Debian and Ubuntu, `dnf` on Fedora, `rpm-ostree` on Fedora Silverblue and `brew` on macOS, where a `cask:` prefix installs a cask. Other steps add PPAs, COPR repositories and Flatpak apps, upgrade installed packages, add users to groups, write or append files with permissions, clone or update git repositories and run build commands in them, and run arbitrary shell commands. The commands run as given, so whether a re-run is safe depends on the step: `build` pulls existing checkouts instead of cloning again, but `write_files` and `runcmd` always run.

## Features
### 📄 cloud-init-style YAML
Steps such as `packages`, `write_files` and `runcmd` follow cloud-init's naming and layout.

### 🐧 Linux and macOS
apt, dnf, rpm-ostree and Homebrew, plus PPAs, COPR and Flatpak.

### 📦 Sample configurations
The repository includes configurations for Fedora and Ubuntu desktops, Proxmox, piku, Network UPS Tools, USB Ethernet gadgets and building software from source.

## Posts
- [Notes for April 20-26](https://taoofmac.com/space/notes/2026/04/26/2144) — 2026-04-26
- [Seizing The Means Of Production (Again)](https://taoofmac.com/space/notes/2026/02/01/1940) — 2026-02-01
- [Notes for December 25-31](https://taoofmac.com/space/notes/2025/12/31/1830) — 2025-12-31
- [Reviving a MacBook Air with Fedora Silverblue](https://taoofmac.com/space/blog/2025/11/05/2200) — 2025-11-05
- [Notes for March 20-26](https://taoofmac.com/space/notes/2023/03/26/1940) — 2023-03-26

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 290">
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
  <rect width="960" height="290" class="bg" rx="8"/>

  <rect data-id="config" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="config" x="120" y="56" text-anchor="middle" class="label">YAML file</text>
  <text data-id="config" x="120" y="74" text-anchor="middle" class="sub">cloud-init-style steps</text>

  <rect data-id="script" x="270" y="30" width="180" height="60" rx="8" class="box-teal"/>
  <text data-id="script" x="360" y="56" text-anchor="middle" class="label">ground-init.py</text>
  <text data-id="script" x="360" y="74" text-anchor="middle" class="sub">steps in file order</text>

  <rect data-id="pkg" x="510" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="pkg" x="600" y="56" text-anchor="middle" class="label">Packages</text>
  <text data-id="pkg" x="600" y="74" text-anchor="middle" class="sub">apt · dnf · brew</text>

  <rect data-id="files" x="510" y="118" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="files" x="600" y="144" text-anchor="middle" class="label">Files and groups</text>
  <text data-id="files" x="600" y="162" text-anchor="middle" class="sub">write_files · groups</text>

  <rect data-id="build" x="510" y="206" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="build" x="600" y="232" text-anchor="middle" class="label">Builds and commands</text>
  <text data-id="build" x="600" y="250" text-anchor="middle" class="sub">git · runcmd</text>

  <rect data-id="host" x="750" y="118" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="host" x="840" y="144" text-anchor="middle" class="label">Local machine</text>
  <text data-id="host" x="840" y="162" text-anchor="middle" class="sub">Linux or macOS desktop</text>

  <path data-from="config" data-to="script" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="script" data-to="pkg" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="script" data-to="files" d="M450,52 L466,52 Q480,52 480,66 L480,134 Q480,148 494,148 L510,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="script" data-to="build" d="M450,68 L459,68 Q468,68 468,77 L468,222 Q468,236 482,236 L510,236" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="pkg" data-to="host" d="M690,60 L706,60 Q720,60 720,74 L720,134 Q720,148 734,148 L750,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="files" data-to="host" d="M690,148 L716,148 Q720,148 720,152 L720,152 Q720,156 724,156 L750,156" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="build" data-to="host" d="M690,236 L706,236 Q720,236 720,222 L720,178 Q720,164 734,164 L750,164" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="480" y="286" text-anchor="middle" class="sub">cloud-init-style YAML steps applied to a local Linux or macOS desktop</text>
</svg>
