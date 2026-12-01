---
section: networking
status: maintained
created: 2026-01-06
tagline: Schedule Syncthing folder rescans at set times with cron expressions, through the REST API.
logo: assets/logos-opt/syncthing-kicker.png
---

## About
syncthing-kicker is a small Go utility that triggers Syncthing folder rescans at specific times of the day or week. Syncthing only rescans at fixed intervals, and frequent full scans can load a NAS CPU heavily, so this lets the scans run when the machine is otherwise idle, such as 5AM on Mondays, Wednesdays and Fridays.

## How it works
It reads its settings from environment variables, including the Syncthing API URL and key. On each cron match it calls `POST /rest/db/scan` for the configured folders, or all of them, and a few seconds later checks `GET /rest/db/status` for each folder and logs the result. It can run as a long-lived container next to Syncthing, or once from another scheduler.

## Features
### ⏰ Cron schedules
Standard five-field cron expressions, evaluated in the timezone set by `CRON_TZ` or `TZ`.

### 📋 Per-folder schedules
One global schedule for a list of folder IDs, or a separate schedule for each folder.

### 🧪 One-shot and dry runs
Options to scan at startup, exit after the first scan, or log scans without calling the API.

### 🐳 Docker
Includes a Dockerfile and a Compose example; all configuration is through environment variables.

## Posts
- [Notes for January 1-18](https://taoofmac.com/space/notes/2026/01/18/1830) — 2026-01-18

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

  <rect data-id="cron" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="cron" x="120" y="56" text-anchor="middle" class="label">Cron schedule</text>
  <text data-id="cron" x="120" y="74" text-anchor="middle" class="sub">global or per folder</text>

  <rect data-id="kicker" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="kicker" x="360" y="56" text-anchor="middle" class="label">Kicker</text>
  <text data-id="kicker" x="360" y="74" text-anchor="middle" class="sub">env config</text>

  <rect data-id="scan" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="scan" x="600" y="56" text-anchor="middle" class="label">Syncthing API</text>
  <text data-id="scan" x="600" y="74" text-anchor="middle" class="sub">POST /rest/db/scan</text>

  <rect data-id="status" x="750" y="30" width="180" height="60" rx="8" class="box-cyan"/>
  <text data-id="status" x="840" y="56" text-anchor="middle" class="label">Status check</text>
  <text data-id="status" x="840" y="74" text-anchor="middle" class="sub">GET /rest/db/status</text>

  <path data-from="cron" data-to="kicker" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="kicker" data-to="scan" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="scan" data-to="status" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="scan" data-to="status" x="720" y="52" text-anchor="middle" class="sub edge-label">after 5s</text>

  <text x="480" y="110" text-anchor="middle" class="sub">Scheduled Syncthing folder rescans through the REST API</text>
</svg>
