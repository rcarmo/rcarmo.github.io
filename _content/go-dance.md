---
section: cloud-infra
status: active
created: 2026-04-27
logo: assets/logos-opt/go-dance.png
tagline: A simple private certificate authority for LAN and homelab use, wrapping an embedded step-ca.
---

## About
`dance` is a small private certificate authority for LAN and homelab use. A single Go binary embeds a `step-ca` authority and adds a landing page for installing the root certificate, a password-protected admin UI and an ACME endpoint, so Caddy and other ACME clients can get certificates for local services. It is an early scaffold: the pieces below work, and richer enrolment and policy workflows are still to come.

## How it works
`step-ca` runs in-process from a standard `ca.json`, keeping its own certificate database. `dance` keeps admins and audit events in a separate SQLite file and reads the CA database to list recently issued certificates. Configuration is through `DANCE_*` environment variables; when no embedded authority is configured, ACME requests can be proxied to an external `step-ca`. An HTTPS enrolment API with scoped bearer credentials, described through OpenAPI and `llms.txt`, lets agents and scripts manage enrolment.

## Features
### 🔐 Embedded private CA
`step-ca` runs inside the same process, so there is no separate daemon to manage.

### 📜 ACME endpoint
Local services enrol through ACME. EAB tokens for the ACME provisioners are created and deleted from the admin UI.

### 🖥 Admin UI
Root fingerprint and validity, recent certificate inventory, certificate detail pages and revocation.

### 📲 Trust onboarding
Per-platform pages for installing the root certificate on macOS, iOS, Windows and Linux, including an Apple `.mobileconfig` profile and a PowerShell script.

### 📦 Release builds
Linux and Windows binaries for AMD64 and ARM64, `linux/amd64` and `linux/arm64` container images, and a Nix flake. There are no macOS release builds.

## Posts
- [Notes for November 1–8](https://taoofmac.com/space/notes/2026/11/08/1521) — 2026-11-08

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

  <rect data-id="browser" x="30" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="browser" x="120" y="56" text-anchor="middle" class="label">Browser</text>
  <text data-id="browser" x="120" y="74" text-anchor="middle" class="sub">enrollment page</text>

  <rect data-id="server" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="server" x="360" y="56" text-anchor="middle" class="label">Go HTTP server</text>
  <text data-id="server" x="360" y="74" text-anchor="middle" class="sub">embedded step-ca</text>

  <rect data-id="ca" x="510" y="30" width="180" height="60" rx="8" class="box"/>
  <text data-id="ca" x="600" y="56" text-anchor="middle" class="label">Private CA</text>
  <text data-id="ca" x="600" y="74" text-anchor="middle" class="sub">root + intermediate</text>

  <rect data-id="certs" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="certs" x="840" y="56" text-anchor="middle" class="label">Certificates</text>
  <text data-id="certs" x="840" y="74" text-anchor="middle" class="sub">TLS · mTLS · ACME</text>

  <path data-from="browser" data-to="server" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="browser" data-to="server" x="240" y="54" text-anchor="middle" class="sub edge-label">HTTPS</text>
  <path data-from="server" data-to="ca" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="ca" data-to="certs" d="M690,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="480" y="110" text-anchor="middle" class="sub">Local-first private CA with web enrollment UI</text>
</svg>
