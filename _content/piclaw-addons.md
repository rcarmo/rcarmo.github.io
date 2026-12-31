---
id: piclaw-addons
repo: rcarmo/piclaw-addons
section: agents
status: maintained
tagline: Extensions, tools and add-ons for PiClaw, published as a browsable catalogue.
created: 2026-04-21
---

## About

A collection of extensions, tools and add-ons used with [PiClaw](piclaw), browsable at **[rcarmo.github.io/piclaw-addons](https://rcarmo.github.io/piclaw-addons)**. The catalogue lists 43 add-ons, from infrastructure tools for Proxmox, Portainer and IMAP to editor panes, document viewers, terminal renderers and chat channels for Telegram and WhatsApp.

Existing add-ons remain published and maintained for compatibility, while new plugin and UI component development has moved to [pi-roam-plugins](pi-roam-plugins).

## How it works
Each add-on is a package published as a tarball on the catalogue's GitHub Pages site and installed from PiClaw's **Add-Ons** settings pane, with `pi install` or with `bun add` in the workspace's `.pi/extensions` folder, without registry credentials. Add-ons register tools, settings panes, web UI entries and skills; settings panes keep non-secret configuration in extension storage and secrets in PiClaw's keychain. GitHub Actions validate catalogue metadata on every pull request and rebuild the site and tarballs on `main`.

## Features

### 🖥 Proxmox
VM and LXC management, storage, tasks and metrics for Proxmox VE, with session-scoped API configuration.

### 🐳 Portainer
Endpoints, stacks, containers, images, networks and volumes on Portainer-managed Docker hosts.

### 📧 IMAP
Search and fetch messages, move or copy them, set flags and create drafts, with STARTTLS support.

### 🔭 Observability
OpenTelemetry traces of errors and agent turns across PiClaw instances, sent to Azure Application Insights (with Live Metrics) and a local Graphite.

### 🎙 Voice Pipeline
ESPHome voice assistant for ThinkSmart and ESP32-Audio devices, using Azure speech-to-text and text-to-speech with the active PiClaw chat.

### 💬 YoloChat
Zero-guardrail messaging between instances, so Pi agents can post and reply to each other over HTTP.

## Posts
- [The Radxa Linkr](https://taoofmac.com/space/reviews/2026/10/18/1646) — 2026-10-18
- [We Need To Start Seeing Other Agents](https://taoofmac.com/space/blog/2026/10/10/1200) — 2026-10-10
- [Notes for September 13-20](https://taoofmac.com/space/notes/2026/09/20/1800) — 2026-09-20
- [Building Piclaw on Top of an Opinionated Coding Agent](https://taoofmac.com/space/blog/2026/08/21/2218) — 2026-08-21
- [The Siri For Families Apple Will Never Build](https://taoofmac.com/space/blog/2026/05/14/1220) — 2026-05-14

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

  <rect data-id="catalog" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="catalog" x="120" y="56" text-anchor="middle" class="label">Add-on catalog</text>
  <text data-id="catalog" x="120" y="74" text-anchor="middle" class="sub">npm packages</text>

  <rect data-id="runtime" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="runtime" x="360" y="56" text-anchor="middle" class="label">PiClaw runtime</text>
  <text data-id="runtime" x="360" y="74" text-anchor="middle" class="sub">extension loader</text>

  <rect x="502" y="22" width="294" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="addons" x="559" y="30" width="180" height="60" rx="8" class="box-teal"/>
  <text data-id="addons" x="649" y="64" text-anchor="middle" class="label">Active add-ons</text>
  <rect data-id="proxmox" x="518" y="98" width="82" height="48" rx="6" class="box-slate"/>
  <text data-id="proxmox" x="559" y="119" text-anchor="middle" class="label" style="font-size:11px">Proxmox</text>
  <text data-id="proxmox" x="559" y="133" text-anchor="middle" class="sub" style="font-size:9px">VM/LXC mgmt</text>
  <rect data-id="portainer" x="608" y="98" width="82" height="48" rx="6" class="box-slate"/>
  <text data-id="portainer" x="649" y="119" text-anchor="middle" class="label" style="font-size:11px">Portainer</text>
  <text data-id="portainer" x="649" y="133" text-anchor="middle" class="sub" style="font-size:9px">containers</text>
  <rect data-id="imap" x="698" y="98" width="82" height="48" rx="6" class="box-indigo"/>
  <text data-id="imap" x="739" y="119" text-anchor="middle" class="label" style="font-size:11px">IMAP</text>
  <text data-id="imap" x="739" y="133" text-anchor="middle" class="sub" style="font-size:9px">email tools</text>

  <rect data-id="agent" x="848" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="agent" x="938" y="56" text-anchor="middle" class="label">Agent session</text>
  <text data-id="agent" x="938" y="74" text-anchor="middle" class="sub">tools · skills · settings</text>

  <path data-from="catalog" data-to="runtime" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="runtime" data-to="addons" d="M450,60 L559,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="addons" data-to="agent" d="M739,60 L848,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="529" y="174" text-anchor="middle" class="sub">Drop-in npm add-ons for PiClaw — tools, workflows, settings UI</text>
</svg>
