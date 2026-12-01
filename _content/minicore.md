---
id: minicore
repo: rcarmo/minicore
section: networking
status: experimental
created: 2026-09-25
tagline: A small FRRouting network lab with a 3D workbench, MCP diagnostics and reversible faults.
---

## About
Minicore is an IP network simulator with six FRRouting routers, two packet endpoints and nine data links, built for troubleshooting exercises. A 3D browser workbench shows the topology alongside live routing diagnostics, and MCP tools let agents inspect the same network.

Humans and agents can also cause faults -- the fun bit -- then restore the lab and check that routing has recovered. Inspection and fault controls have separate permissions.

## How it works
Docker runs the routers and endpoints on isolated data links with Linux forwarding, OSPF, a provider iBGP full mesh and two access eBGP sessions. A Python/uMCP service supplies the HTTP and MCP interfaces; Preact and Three.js render the workbench.

Read-only Operator tools expose inventory, neighbours, routes and bounded probes. Separately authenticated God tools apply fixed faults such as link loss, delay or a prefix blackhole. Whole-node faults can use an optional inventory-bound host service; the management application has no Docker socket or Linux capabilities.

## Features
### Live routing
Inspect interfaces, BGP/OSPF neighbours, routes and exact-prefix comparisons between BGP, RIB and FIB. Interface rates, routing changes and IGMP signalling are kept in a 60-second in-memory window.

### Interactive workbench
Select routers and links, move inspectors and follow live logs. An accessible fallback complements the 3D view.

### MCP diagnostics
Six Operator tools cover inventory, interfaces, routes, neighbours, bounded probes and shared evidence. Four God tools control the fixed faults and recovery.

### Reversible faults
Apply predefined node/link faults and restore the baseline, including after an interrupted fault.

### Explicit access profiles
The default private profile permits anonymous Operator access on loopback. God tools always need credentials; remote access requires authentication, TLS and source filtering.

### Lab requirements
Needs Linux amd64, Docker Engine 28+, Compose 2.36+, Bun, Python 3.12+ and user-systemd. Host provisioning uses sudo to set file permissions.

## Gallery
- [Minicore workbench](assets/screenshots/minicore/workbench.png) -- Live topology with BGP and interface inspectors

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

  <rect data-id="clients" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="clients" x="120" y="56" text-anchor="middle" class="label">Browser / MCP</text>
  <text data-id="clients" x="120" y="74" text-anchor="middle" class="sub">Workbench + tools</text>

  <rect data-id="api" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="api" x="360" y="56" text-anchor="middle" class="label">Python / uMCP</text>
  <text data-id="api" x="360" y="74" text-anchor="middle" class="sub">Operator / God access</text>

  <rect data-id="control" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="control" x="600" y="56" text-anchor="middle" class="label">Restricted control</text>
  <text data-id="control" x="600" y="74" text-anchor="middle" class="sub">Diagnostics + fixed faults</text>

  <rect data-id="network" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="network" x="840" y="56" text-anchor="middle" class="label">FRRouting lab</text>
  <text data-id="network" x="840" y="74" text-anchor="middle" class="sub">Routers + endpoints</text>

  <path data-from="clients" data-to="api" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="api" data-to="control" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="control" data-to="network" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="480" y="110" text-anchor="middle" class="sub">Routing diagnostics and separately authorised lab faults</text>
</svg>
