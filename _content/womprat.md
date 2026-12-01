---
id: womprat
repo: rcarmo/womprat
section: remote-access
status: active
created: 2026-06-09
logo: assets/logos-opt/womprat.png
tagline: A single-binary Windows client for SSH, web, VNC and RDP access to machines on a tailnet.
---

## About
Womprat opens SSH terminals, web applications, VNC desktops and RDP desktops on a Tailscale network in one tabbed window. It runs its own `tsnet` node, so the machine needs neither the system Tailscale client nor any route changes, and closing Womprat closes that node. Windows ARM64 is the primary target; releases also include Windows x64 and a Linux x86-64 AppImage.

## How it works
Every tab reaches the tailnet through the embedded node. Browser tabs use WebView2 on Windows (WebKitGTK on Linux) through a loopback proxy, SSH sessions and downloads use a Go client, and VNC and RDP go through a local WebSocket bridge. If the tailnet route is unavailable, traffic fails closed instead of falling back to host DNS or the normal network. The loopback proxies do not authenticate local programs, so other software on the machine can use them while Womprat is connected.

Settings, saved tabs, history, host profiles and credentials are encrypted at rest, with user-scoped DPAPI on Windows or AES-GCM and a machine-local key file on Linux. An optional master password adds a check before Womprat starts its Tailscale node or serves protected data.

## Features
### 🔑 Embedded tsnet
Registers its own node with a Tailscale auth key. Public sites need an exit node, selected in Settings.

### 💻 SSH terminals
Tabbed terminals using saved keys or a password prompt. Host keys are pinned on first use and later mismatches are rejected.

### 🌐 Browser tabs
Native web views with back and forward, zoom, drag-to-reorder, optional session restore and address-bar search.

### 🖥 VNC and RDP
Remote desktops in tabs. RDP server certificates are not verified, and RDP H.264 graphics are not implemented.

### 📦 Single binary
One `.exe`, with no installer or administrator rights, that needs the WebView2 runtime current Windows 10 and 11 installations include. Encrypted settings are tied to the Windows user, so each machine needs its own configuration.

## Posts
- [Notes for June 7-14](https://taoofmac.com/space/notes/2026/06/14/1800) — 2026-06-14

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1058 178">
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
  <rect width="1058" height="178" class="bg" rx="8"/>

  <rect data-id="user" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="user" x="120" y="56" text-anchor="middle" class="label">Desktop user</text>
  <text data-id="user" x="120" y="74" text-anchor="middle" class="sub">Windows ARM64 / x64 · Linux</text>

  <rect x="262" y="22" width="294" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="app" x="319" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="app" x="409" y="56" text-anchor="middle" class="label">Womprat</text>
  <text data-id="app" x="409" y="74" text-anchor="middle" class="sub">Go · WebView2 / WebKitGTK</text>
  <rect data-id="ssh" x="278" y="98" width="82" height="48" rx="6" class="box-green"/>
  <text data-id="ssh" x="319" y="119" text-anchor="middle" class="label" style="font-size:11px">SSH tabs</text>
  <text data-id="ssh" x="319" y="133" text-anchor="middle" class="sub" style="font-size:9px">host-key pinning</text>
  <rect data-id="browser" x="368" y="98" width="82" height="48" rx="6" class="box-accent"/>
  <text data-id="browser" x="409" y="119" text-anchor="middle" class="label" style="font-size:11px">Browser tabs</text>
  <text data-id="browser" x="409" y="133" text-anchor="middle" class="sub" style="font-size:9px">loopback proxy</text>
  <rect data-id="remote" x="458" y="98" width="82" height="48" rx="6" class="box-orange"/>
  <text data-id="remote" x="499" y="119" text-anchor="middle" class="label" style="font-size:11px">VNC / RDP</text>
  <text data-id="remote" x="499" y="133" text-anchor="middle" class="sub" style="font-size:9px">WebSocket bridge</text>

  <rect data-id="tsnet" x="608" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="tsnet" x="698" y="56" text-anchor="middle" class="label">tsnet</text>
  <text data-id="tsnet" x="698" y="74" text-anchor="middle" class="sub">embedded node · fails closed</text>

  <rect data-id="tailnet" x="848" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="tailnet" x="938" y="56" text-anchor="middle" class="label">Tailnet</text>
  <text data-id="tailnet" x="938" y="74" text-anchor="middle" class="sub">hosts + services</text>

  <path data-from="user" data-to="app" d="M210,60 L319,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="app" data-to="tsnet" d="M499,60 L608,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="tsnet" data-to="tailnet" d="M788,60 L848,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="529" y="174" text-anchor="middle" class="sub">Single-binary tailnet client - SSH, web, VNC and RDP tabs over an embedded tsnet node</text>
</svg>
