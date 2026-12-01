---
section: cloud-infra
status: stable
created: 2025-04-24
tagline: ZFS pool and disk health monitoring for Proxmox VE, with Gotify and Pushover alerts.
---

## About
A Python script that checks ZFS pools and the disks underneath them on a Proxmox VE (or other Linux) server and sends the results to Gotify, Pushover or both. It is a fork of [overcuriousity/proxmox-zpool-monitoring](https://github.com/overcuriousity/proxmox-zpool-monitoring) that rewrites the original Bash script in Python and adds Pushover notifications and logging.

## How it works
The script runs `zpool status` for each pool in `POOLS_TO_MONITOR`, then queries every member disk with `smartctl` for SMART health, temperature, power-on hours and wear. It sends one summary notification per run, with priority raised when a pool is degraded, and a separate notification for each disk only when something needs attention. Configuration is a block of variables at the top of `monitor.py`, and it is meant to run from root's crontab.

## Features
### 📊 Pool and disk health
Pool status plus SMART data for SATA and NVMe drives, including lifetime used or remaining.

### ⏳ SSD endurance
Estimates terabytes written and the daily write rate against a configurable `RATED_TBW`, suggests a replacement date and flags drives that have exceeded their rating or need replacing within a year.

### 🔔 Gotify and Pushover
Either or both services, with notification priority set by pool health or by the disk issue found.

### 🐍 Standard library only
Python 3 with `zpool` from `zfsutils-linux` and `smartctl` from `smartmontools`; no Python packages to install.

## Posts
- [Proxmox on the FriendlyELEC CM3588 NAS Kit](https://taoofmac.com/space/notes/2024/11/09/1940) — 2024-11-09

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 728 202">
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
  <rect width="728" height="202" class="bg" rx="8"/>

  <rect data-id="cron" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="cron" x="120" y="56" text-anchor="middle" class="label">root crontab</text>
  <text data-id="cron" x="120" y="74" text-anchor="middle" class="sub">scheduled run</text>

  <rect x="262" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="monitor" x="274" y="30" width="180" height="60" rx="8" class="box-teal"/>
  <text data-id="monitor" x="364" y="56" text-anchor="middle" class="label">monitor.py</text>
  <text data-id="monitor" x="364" y="74" text-anchor="middle" class="sub">Python standard library</text>
  <rect data-id="zpool" x="278" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="zpool" x="319" y="119" text-anchor="middle" class="label" style="font-size:11px">zpool</text>
  <text data-id="zpool" x="319" y="133" text-anchor="middle" class="sub" style="font-size:9px">pool status</text>
  <rect data-id="smartctl" x="368" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="smartctl" x="409" y="119" text-anchor="middle" class="label" style="font-size:11px">smartctl</text>
  <text data-id="smartctl" x="409" y="133" text-anchor="middle" class="sub" style="font-size:9px">SMART · TBW</text>

  <rect data-id="gotify" x="518" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="gotify" x="608" y="56" text-anchor="middle" class="label">Gotify</text>
  <text data-id="gotify" x="608" y="74" text-anchor="middle" class="sub">summary + disk alerts</text>

  <rect data-id="pushover" x="518" y="118" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="pushover" x="608" y="144" text-anchor="middle" class="label">Pushover</text>
  <text data-id="pushover" x="608" y="162" text-anchor="middle" class="sub">summary + disk alerts</text>

  <path data-from="cron" data-to="monitor" d="M210,60 L274,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="monitor" data-to="gotify" d="M454,60 L518,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="monitor" data-to="pushover" d="M454,52 L472,52 Q486,52 486,66 L486,134 Q486,148 500,148 L518,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="364" y="198" text-anchor="middle" class="sub">Pool and SMART checks sent as Gotify or Pushover alerts</text>
</svg>
