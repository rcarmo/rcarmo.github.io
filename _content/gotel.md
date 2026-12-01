---
section: networking
status: active
created: 2026-01-08
tagline: A small OpenTelemetry collector with SQLite trace storage and a web UI for traces, errors and metrics.
logo: assets/logos-opt/gotel.png
---

## About
gotel is a small OpenTelemetry collector that receives traces over OTLP, stores them in SQLite and serves them through a query API. A separate Bun web UI shows errors, slow operations, trace search, metrics and agent/LLM usage, links metric buckets to complete traces and exports redacted investigation bundles. It does not need Jaeger or another storage backend.

## How it works
The collector is a single Go binary built on the OpenTelemetry Collector libraries. Its embedded default pipeline is OTLP gRPC and HTTP receivers, then the `memory_limiter` and `batch` processors, then a SQLite exporter; a `config.yaml` overrides it. The exporter also derives span count, average duration and error count metrics per service and operation from each batch, and the query API exposes traces, spans, exceptions and services, plus a Graphite-style `/render` endpoint for the metrics.

The web UI runs as its own Bun process that serves the Preact frontend and proxies API requests. Docker Compose starts both. Listeners bind to loopback by default, and the API has no authentication of its own, so remote access needs an authenticated reverse proxy.

## Features
### 📦 Single collector binary
`go build -o gotel .` and run it; the default configuration is embedded.

### 🗄 SQLite storage
Traces, exceptions and derived metrics in one local database file, with configurable retention.

### 🌐 Web UI
Errors, slow operations, trace timelines, metrics and agent/LLM usage on port 3000.

### 📊 Standard OTLP
Receives traces on the usual ports: gRPC on 4317 and HTTP on 4318.

## Posts
- [Notes for January 1-18](https://taoofmac.com/space/notes/2026/01/18/1830) — 2026-01-18
- [How I Manage My Personal Infrastructure in 2026](https://taoofmac.com/space/blog/2026/01/09/1900) — 2026-01-09

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 114">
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
  <rect width="1200" height="114" class="bg" rx="8"/>

  <rect data-id="sources" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="sources" x="120" y="56" text-anchor="middle" class="label">OTLP sources</text>
  <text data-id="sources" x="120" y="74" text-anchor="middle" class="sub">traces</text>

  <rect data-id="collector" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="collector" x="360" y="56" text-anchor="middle" class="label">Collector</text>
  <text data-id="collector" x="360" y="74" text-anchor="middle" class="sub">gRPC + HTTP · batch</text>

  <rect data-id="sqlite" x="510" y="30" width="180" height="60" rx="8" class="box"/>
  <text data-id="sqlite" x="600" y="56" text-anchor="middle" class="label">SQLite</text>
  <text data-id="sqlite" x="600" y="74" text-anchor="middle" class="sub">traces · metrics</text>

  <rect data-id="api" x="750" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="api" x="840" y="56" text-anchor="middle" class="label">Query API</text>
  <text data-id="api" x="840" y="74" text-anchor="middle" class="sub">port 3200</text>

  <rect data-id="web" x="990" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="web" x="1080" y="56" text-anchor="middle" class="label">Web UI</text>
  <text data-id="web" x="1080" y="74" text-anchor="middle" class="sub">Bun · port 3000</text>

  <path data-from="sources" data-to="collector" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="sources" data-to="collector" x="240" y="52" text-anchor="middle" class="sub edge-label">OTLP</text>
  <path data-from="collector" data-to="sqlite" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="sqlite" data-to="api" d="M690,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="api" data-to="web" d="M930,60 L990,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="600" y="110" text-anchor="middle" class="sub">Small OpenTelemetry collector with SQLite storage and a separate web UI</text>
</svg>
