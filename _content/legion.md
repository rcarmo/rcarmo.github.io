---
section: cloud-infra
status: experimental
created: 2026-08-30
logo: assets/logos-opt/legion.png
tagline: Self-hosted durable agents and WASM/Bun functions across a self-forming Raft cluster.
---

## About

I started Legion because I wanted Piclaw's backend to survive process and node failures without adopting a cloud control plane. It is a Rust platform for event-sourced AI agent turns and content-addressed WASM or Bun functions, spread across a LAN-first cluster that discovers and reconnects to peers automatically.

Functions, sessions and cluster resources are exposed as paths in a 9P namespace. The project is at an early design stage, and some storage and networking dependencies may still change.

## How it works

Clients reach the 9P namespace through jetstream over iroh QUIC. Agent turns write each model and tool call intent to the event log before running it and append the results as they arrive, so another node can replay the committed log and resume the turn. WASM modules and Bun bundles are stored by content hash and registered separately, so a deployment is identified by its CID; WASM lets the same function run on Intel and ARM nodes.

hiqlite provides Raft-replicated SQLite for metadata, fjall stores the Raft log, and iroh-blobs holds larger content-addressed payloads. Nodes find each other through mDNS on a LAN, are addressed by public key instead of IP address, and exchange membership and health information through iroh-gossip.

## Features

### Durable agent turns

Event-sourced turns record model output, tool calls, budgets and completion state so another node can resume interrupted work.

### Self-forming cluster

mDNS bootstraps local peers; iroh QUIC, gossip and Raft maintain identity, membership and replicated state as addresses change.

### Content-addressed functions

WASM modules and Bun bundles are uploaded as immutable blobs, registered by CID and rolled out through weighted canary routing.

### 9P namespace

Functions, sessions, peers and cluster state appear under `/fn`, `/sessions` and `/cluster` for clients, scripts and agents.

### WASM and Bun runtimes

Wasmtime and Extism run WASM components; supervised Bun subprocesses run JavaScript and TypeScript.

### Operations

OpenTelemetry metrics, restic backups with restore verification, health reporting and reproducible load-test gates.

## Posts
- [Notes for October 4-11](https://taoofmac.com/space/notes/2026/10/11/1355) — 2026-10-11
- [Notes for August 29–September 5](https://taoofmac.com/space/notes/2026/09/05/2100) — 2026-09-05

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

  <rect data-id="clients" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="clients" x="120" y="56" text-anchor="middle" class="label">Clients</text>
  <text data-id="clients" x="120" y="74" text-anchor="middle" class="sub">CLI · REST · Bun workers</text>

  <rect data-id="namespace" x="270" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="namespace" x="360" y="56" text-anchor="middle" class="label">9P namespace</text>
  <text data-id="namespace" x="360" y="74" text-anchor="middle" class="sub">functions · sessions · cluster</text>

  <rect x="502" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="execution" x="514" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="execution" x="604" y="56" text-anchor="middle" class="label">Durable execution</text>
  <text data-id="execution" x="604" y="74" text-anchor="middle" class="sub">event-sourced workloads</text>
  <rect data-id="agents" x="518" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="agents" x="559" y="119" text-anchor="middle" class="label" style="font-size:11px">Agent loop</text>
  <text data-id="agents" x="559" y="133" text-anchor="middle" class="sub" style="font-size:9px">resume turns</text>
  <rect data-id="functions" x="608" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="functions" x="649" y="119" text-anchor="middle" class="label" style="font-size:11px">Functions</text>
  <text data-id="functions" x="649" y="133" text-anchor="middle" class="sub" style="font-size:9px">WASM · Bun</text>

  <rect data-id="store" x="758" y="30" width="180" height="60" rx="8" class="box"/>
  <text data-id="store" x="848" y="56" text-anchor="middle" class="label">Event store</text>
  <text data-id="store" x="848" y="74" text-anchor="middle" class="sub">SQLite · fjall · blob CAS</text>

  <rect data-id="cluster" x="758" y="118" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="cluster" x="848" y="144" text-anchor="middle" class="label">Legion cluster</text>
  <text data-id="cluster" x="848" y="162" text-anchor="middle" class="sub">Raft · iroh QUIC · mDNS</text>

  <path data-from="clients" data-to="namespace" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="namespace" data-to="execution" d="M450,60 L514,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="execution" data-to="store" d="M694,60 L758,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="store" data-to="cluster" d="M848,90 L848,118" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="484" y="198" text-anchor="middle" class="sub">Durable agents and functions on a self-forming Raft cluster</text>
</svg>
