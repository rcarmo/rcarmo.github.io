---
section: cloud-infra
status: stable
created: 2025-08-09
tagline: Switch the Steam account on a shared Linux gaming PC from Apple's Home app.
---

## About
A Python service that exposes Steam accounts as the inputs of a virtual HomeKit Television accessory on Linux, so the Home app can switch which account a shared gaming PC logs into. It was written for a headless machine, to switch Steam users without fiddling with a KVM.

## How it works
The service uses HAP-python to advertise the accessory and reads the accounts from Steam's `loginusers.vdf`, labelling each input with its persona name. Selecting an input stops the Steam (or gamescope) session, rewrites `AutoLoginUser` in `registry.vdf` and the login flags in `loginusers.vdf`, and starts Steam again with the new account. Everything happens through local files.

It runs as a systemd user service and keeps HomeKit pairing state under `~/.local/state/homekit-steam-user-switcher/`. A `--switch` option changes account from the command line without HomeKit.

## Features
### 🏠 HomeKit accessory
Steam users appear as inputs on a virtual Television accessory, which can also be used in scenes.

### 🎮 Local account switching
Updates Steam's own configuration files and restarts the session to apply the change.

### 🐧 Linux user service
Runs under systemd in the desktop user's session and needs Python 3.9 or later.

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 188">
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
  <rect width="720" height="188" class="bg" rx="8"/>

  <rect data-id="homekit" x="30" y="30" width="180" height="60" rx="8" class="box"/>
  <text data-id="homekit" x="120" y="56" text-anchor="middle" class="label">HomeKit</text>
  <text data-id="homekit" x="120" y="74" text-anchor="middle" class="sub">virtual switch</text>

  <rect data-id="hap-server" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="hap-server" x="360" y="56" text-anchor="middle" class="label">HAP server</text>
  <text data-id="hap-server" x="360" y="74" text-anchor="middle" class="sub">Python HAP-python</text>

  <rect data-id="steam-config" x="270" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="steam-config" x="360" y="144" text-anchor="middle" class="label">Steam config</text>
  <text data-id="steam-config" x="360" y="162" text-anchor="middle" class="sub">loginusers.vdf</text>

  <rect data-id="active-user" x="510" y="30" width="180" height="60" rx="8" class="box"/>
  <text data-id="active-user" x="600" y="56" text-anchor="middle" class="label">Active user</text>
  <text data-id="active-user" x="600" y="74" text-anchor="middle" class="sub">registry write</text>

  <path data-from="homekit" data-to="hap-server" d="M210,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="hap-server" data-to="steam-config" d="M360,90 L360,118" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="steam-config" data-to="active-user" d="M450,148 L466,148 Q480,148 480,134 L480,74 Q480,60 494,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="hap-server" data-to="active-user" d="M450,60 L476,60 Q480,60 480,56 L480,56 Q480,52 484,52 L510,52" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>


</svg>
