---
section: remote-access
status: active
created: 2026-02-02
tagline: A DNS to mDNS bridge that makes .local hostnames resolve over Tailscale.
logo: assets/logos-opt/mdnsbridge.png
---

## About
mdnsbridge is a small DNS server that answers ordinary DNS queries for `.local` hostnames. Tailscale clients cannot see mDNS on a home LAN, so mdnsbridge runs on an exit node or subnet router that can, and Tailscale's split DNS sends the `local` domain to it. SSH, web browsers and most iOS apps that resolve names normally can then reach LAN machines by their Bonjour names from anywhere on the tailnet. Apps that browse mDNS/Bonjour directly still do not work, because Tailscale does not carry multicast.

## How it works
For each query, mdnsbridge checks Tailscale first. If `host.local` matches a node in `tailscale status --json`, it answers with a `CNAME` to the node's MagicDNS name plus its addresses, and it answers known `*.ts.net` names from the same local state instead of forwarding them, which avoids DNS loops. Other single-label `.local` names go to the local `avahi-daemon` through `avahi-resolve -4` or `-6`, returning the one address Avahi picks for each family. Multi-label names such as `service.example.com.local` are treated as search-suffix accidents and not resolved.

Since v0.2.0 it can also forward all other DNS queries to an explicit upstream resolver, so one address can serve both mDNS and ordinary DNS. Forwarding is off by default and adds no authentication, so the listener should be bound to a specific address and firewalled.

## Features
### 🔗 Tailscale-first answers
Tailscale node names resolve from live `tailscale status --json` data, refreshed every 10 seconds; if the CLI is missing, the Avahi fallback still works.

### 🌐 Avahi fallback
Unknown `.local` names resolve through `avahi-daemon`, with positive results cached for 5 seconds and negative results for 2.

### 🧭 IPv4 overlap avoidance
An opt-in flag withholds LAN IPv4 answers from Tailscale clients when a usable IPv6 address exists, for remote networks that reuse the same private subnet.

### ⚡ Static binaries
Published Linux binaries for amd64, arm64 and armv7 are static; `make install` installs the right one with a systemd unit. The Avahi tools must be installed separately.

### 🔄 Optional upstream forwarding
Other DNS queries go to a configured upstream over UDP, with TCP fallback for truncated answers, preserving records, TTLs and DNSSEC flags.

## Posts
- [Notes for November 1–8](https://taoofmac.com/space/notes/2026/11/08/1521) — 2026-11-08
- [Notes for April 20-26](https://taoofmac.com/space/notes/2026/04/26/2144) — 2026-04-26
- [Notes for February 2-7](https://taoofmac.com/space/notes/2026/02/07/2000) — 2026-02-07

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

  <rect data-id="client" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="client" x="120" y="56" text-anchor="middle" class="label">DNS client</text>
  <text data-id="client" x="120" y="74" text-anchor="middle" class="sub">Tailscale / resolver</text>

  <rect data-id="bridge" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="bridge" x="360" y="56" text-anchor="middle" class="label">mdnsbridge</text>
  <text data-id="bridge" x="360" y="74" text-anchor="middle" class="sub">Go DNS server</text>

  <rect data-id="avahi" x="510" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="avahi" x="600" y="56" text-anchor="middle" class="label">avahi-resolve</text>
  <text data-id="avahi" x="600" y="74" text-anchor="middle" class="sub">mDNS / Bonjour</text>

  <rect data-id="host" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="host" x="840" y="56" text-anchor="middle" class="label">.local host</text>
  <text data-id="host" x="840" y="74" text-anchor="middle" class="sub">resolved address</text>

  <path data-from="client" data-to="bridge" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="client" data-to="bridge" x="240" y="52" text-anchor="middle" class="sub edge-label">DNS</text>
  <path data-from="bridge" data-to="avahi" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <text data-from="bridge" data-to="avahi" x="480" y="52" text-anchor="middle" class="sub edge-label">mDNS</text>
  <path data-from="avahi" data-to="host" d="M690,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="480" y="110" text-anchor="middle" class="sub">DNS → mDNS bridge for .local hostnames over Tailscale</text>
</svg>
