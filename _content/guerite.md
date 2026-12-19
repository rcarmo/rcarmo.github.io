---
id: guerite
repo: rcarmo/guerite
section: cloud-infra
status: active
created: 2025-12-20
logo: assets/logos-opt/guerite.png
tagline: Label-driven Docker updates, dependency ordering and notifications.
---

## About
Guerite watches labelled Docker containers, pulls updated images and replaces the containers when their schedules allow it. It started as a quick hack to replace [Watchtower](https://github.com/containrrr/watchtower) when that stopped being maintained, and can also schedule restarts, health checks and stale-image pruning.

Within a Compose project, supporting services such as databases are handled before their dependants. Notifications go to Pushover or a webhook.

## How it works
A Python service talks to the Docker API through a local socket or a remote TLS endpoint. Container labels select schedules and policies. Docker Links and an explicit `guerite.depends_on` label define ordering; Compose's own `depends_on` is not exposed by the Docker API.

A container is skipped when a declared dependency is missing, stopped or unhealthy. Swarm-managed containers are skipped because recreating them as standalone containers could lose service-managed configuration.

Replacing a container keeps its name: the old one is renamed, a new one is created with the same configuration, and if a healthcheck is defined Guerite waits for it to pass. If it does not, the old container is renamed back and restarted.

## Features
### Scheduled updates
Cron-style labels control image checks, restarts, recreation and health checks per container.

### Dependency ordering
Links and `guerite.depends_on` labels put supporting services first within each Compose project.

### Monitor-only operation
Check for changes without applying updates; per-container labels can override the default policy.

### Notifications
Pushover and JSON webhooks report selected lifecycle events.

### Image pruning
Optionally remove unused images on a separate schedule.

### Native Go port
The [Go port](https://github.com/rcarmo/guerite/tree/port/go/go) reads the same environment variables and Python state files. It handles scheduled work, Docker event wakeups and the optional HTTP API. The default deployment still uses Python.

### Docker access
The Docker API grants broad control over the host. A read-only filesystem mount of its socket does not make API operations read-only.

## Posts
- [Notes for December 25-31](https://taoofmac.com/space/notes/2025/12/31/1830) — 2025-12-31
- [Notes for December 9-24](https://taoofmac.com/space/notes/2025/12/24/1400) — 2025-12-24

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

  <rect data-id="policy" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="policy" x="120" y="56" text-anchor="middle" class="label">Container labels</text>
  <text data-id="policy" x="120" y="74" text-anchor="middle" class="sub">Schedules + dependencies</text>

  <rect data-id="service" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="service" x="360" y="56" text-anchor="middle" class="label">Guerite</text>
  <text data-id="service" x="360" y="74" text-anchor="middle" class="sub">Python scheduler</text>

  <rect data-id="docker" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="docker" x="600" y="56" text-anchor="middle" class="label">Docker API</text>
  <text data-id="docker" x="600" y="74" text-anchor="middle" class="sub">Pull + replace</text>

  <rect data-id="services" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="services" x="840" y="56" text-anchor="middle" class="label">Managed services</text>
  <text data-id="services" x="840" y="74" text-anchor="middle" class="sub">Dependency order</text>

  <path data-from="policy" data-to="service" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="service" data-to="docker" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="docker" data-to="services" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="480" y="110" text-anchor="middle" class="sub">Scheduled Docker updates with dependency ordering</text>
</svg>
