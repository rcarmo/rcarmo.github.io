---
id: guerite
repo: rcarmo/guerite
section: cloud-infra
status: active
created: 2025-12-20
logo: assets/logos-opt/guerite.png
tagline: Native Go automation for scheduled Docker updates, dependency ordering and recovery.
---

## About
Guerite is a native Go service for keeping labelled Docker containers up to date. I started it as a replacement for [Watchtower](https://github.com/containrrr/watchtower) after that project stopped being maintained. It can pull changed images, restart or recreate containers, run health checks, prune stale images and send Pushover or webhook notifications.

The Go 1.24 binary runs from source or in a container. The official image is `ghcr.io/rcarmo/guerite`.

## How it works
Guerite connects to Docker through the local socket or a remote TCP/TLS endpoint. Container labels define cron schedules for image checks, restarts, recreation and health checks. Docker events can wake a sleeping scan early, alongside the normal schedule.

Within a Compose project, Guerite groups containers and orders them from Docker Links and `guerite.depends_on` labels. Compose's own `depends_on` value is not exposed by the Docker API. A downstream action is skipped when a declared dependency is missing, stopped or unhealthy. Replacement operations are skipped for Swarm-managed containers because Docker service configuration could be lost.

Updates preserve the container's name and configuration. Guerite renames the current container, creates and starts a replacement, then waits for a configured healthcheck. If the replacement does not become healthy, it restores the original. A persisted recovery journal lets the Go service reconcile orphaned names and interrupted upgrades after a restart.

## Features
### Native Go runtime
One statically linked service with Docker API, cron scheduling and state persistence. The implementation no longer depends on a Python runtime.

### Dependency-aware updates
Supporting services are handled before dependants, with optional rolling restarts limited to one update or recreate per Compose project in each cycle.

### Safe replacement and recovery
Name-preserving swaps use health timeouts, rollback and persisted backoff state. Stalled or orphaned replacement containers are reconciled on the next run.

### Expected-container monitoring
An optional strict-JSON policy can alert on missing or unhealthy named containers and start existing stopped containers after a grace period. It does not pull, recreate or change their Docker policy.

### Lifecycle controls
Dry-run and monitor-only modes, no-pull and no-restart overrides, container scopes, include/exclude lists and in-container lifecycle hooks cover operational control without changing labels for every run.

### HTTP API and notifications
An optional bearer-protected API triggers a scan and exposes Prometheus-style metrics. Pushover and JSON webhooks report selected update, restart, health, detection, pruning and startup events.

## Posts
- [Notes for December 25-31](https://taoofmac.com/space/notes/2025/12/31/1830) — 2025-12-31
- [Notes for December 9-24](https://taoofmac.com/space/notes/2025/12/24/1400) — 2025-12-24

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 202">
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
  <rect width="960" height="202" class="bg" rx="8"/>

  <rect data-id="policy" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="policy" x="120" y="56" text-anchor="middle" class="label">Container labels</text>
  <text data-id="policy" x="120" y="74" text-anchor="middle" class="sub">schedules + dependencies</text>

  <rect data-id="events" x="30" y="118" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="events" x="120" y="144" text-anchor="middle" class="label">Docker events</text>
  <text data-id="events" x="120" y="162" text-anchor="middle" class="sub">container / image changes</text>

  <rect data-id="monitor" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="monitor" x="360" y="56" text-anchor="middle" class="label">Guerite</text>
  <text data-id="monitor" x="360" y="74" text-anchor="middle" class="sub">Go monitor + scheduler</text>

  <rect data-id="state" x="270" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="state" x="360" y="144" text-anchor="middle" class="label">Persistent state</text>
  <text data-id="state" x="360" y="162" text-anchor="middle" class="sub">backoff + recovery journal</text>

  <rect data-id="docker" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="docker" x="600" y="56" text-anchor="middle" class="label">Docker API</text>
  <text data-id="docker" x="600" y="74" text-anchor="middle" class="sub">socket or TLS endpoint</text>

  <rect data-id="containers" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="containers" x="840" y="56" text-anchor="middle" class="label">Managed containers</text>
  <text data-id="containers" x="840" y="74" text-anchor="middle" class="sub">ordered restart / replace</text>

  <rect data-id="controls" x="750" y="118" width="180" height="60" rx="8" class="box-cyan"/>
  <text data-id="controls" x="840" y="144" text-anchor="middle" class="label">Control outputs</text>
  <text data-id="controls" x="840" y="162" text-anchor="middle" class="sub">HTTP API + notifications</text>

  <path data-from="policy" data-to="monitor" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="events" data-to="monitor" d="M210,148 L226,148 Q240,148 240,134 L240,74 Q240,60 254,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="state" data-to="monitor" d="M360,118 L360,90" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <text data-from="state" data-to="monitor" x="372" y="108" class="sub edge-label">recover</text>
  <path data-from="monitor" data-to="state" d="M374,90 L374,118" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="monitor" data-to="docker" d="M450,60 L510,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="docker" data-to="containers" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="monitor" data-to="controls" d="M450,60 L466,60 Q480,60 480,74 L480,134 Q480,148 494,148 L750,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="480" y="198" text-anchor="middle" class="sub">Native Go monitoring, safe replacement and crash recovery</text>
</svg>
