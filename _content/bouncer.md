---
section: cloud-infra
status: experimental
created: 2026-03-01
logo: assets/logos-opt/bouncer.png
tagline: Passkey reverse proxy with local HTTPS, trusted-proxy and embedded Funnel ingresses.
---

## About
Bouncer protects HTTP backends with WebAuthn passkeys and persistent sessions. One Go process serves local HTTPS, trusted external proxies and multiple embedded Tailscale Funnel nodes, and routes requests to backends by hostname. Sites (hostnames, relying-party IDs and backends) and ingresses (listeners, proxy trust and discovery) are declared separately in one YAML file, which also holds the user database.

## How it works
Requests without a valid session go to a passkey login; authenticated requests are forwarded to the backend, including long-lived SSE streams and WebSocket upgrades. Sessions last 7 days by default and persist across restarts.

New passkeys can only be registered in onboarding mode (`--onboarding`), using a 12-digit one-time code issued on demand. Codes expire after 10 minutes and lock after 10 wrong guesses, and only an operator reset clears the lockout. Local network users can optionally skip the code.

Sending `SIGHUP` reloads hostnames, sites and backends without restarting unchanged listeners. Established streams keep their backend until they disconnect.

## Features
### 🔑 Passkey sign-in
WebAuthn only, with no passwords or TOTP codes. In multi-site mode a session is bound to its site and to the passkey that created it.

### 🔐 Local HTTPS
A built-in root CA issues the server certificates, and Bouncer serves `.mobileconfig` profiles to install that CA on iOS and macOS.

### 🌐 Ingresses
Local sockets with optional mDNS/Bonjour announcements, trusted external proxies such as a Cloudflare connector, and multiple embedded tsnet/Funnel nodes.

### 📣 Enrolment alerts
Optional Pushover notifications with the client IP, user agent and approximate location from Cloudflare headers or a local DB-IP Lite database.

### ❄️ Nix packaging
A locked flake supplies packages and a development shell for Linux x86_64 and aarch64. Runtime state stays outside the Nix store.

### 🧪 Experimental Funnel support
Embedded tsnet/Funnel ingresses pass local tests, but live tailnet enrolment, certificates and teardown have not yet been verified with a tailnet account.

## Posts
- [We Need To Start Seeing Other Agents](https://taoofmac.com/space/blog/2026/10/10/1200) — 2026-10-10
- [Notes for February 23–March 1](https://taoofmac.com/space/notes/2026/03/01/1800) — 2026-03-01

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 202">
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
  <rect width="720" height="202" class="bg" rx="8"/>

  <rect data-id="browser" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="browser" x="120" y="56" text-anchor="middle" class="label">Browser</text>
  <text data-id="browser" x="120" y="74" text-anchor="middle" class="sub">passkey · enrolment token</text>

  <rect data-id="cloudflare" x="30" y="118" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="cloudflare" x="120" y="144" text-anchor="middle" class="label">Other ingresses</text>
  <text data-id="cloudflare" x="120" y="162" text-anchor="middle" class="sub">Proxy / tsnet / Funnel</text>

  <rect data-id="bouncer" x="270" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="bouncer" x="360" y="56" text-anchor="middle" class="label">Bouncer</text>
  <text data-id="bouncer" x="360" y="74" text-anchor="middle" class="sub">WebAuthn · sessions · routing</text>

  <rect data-id="backend" x="510" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="backend" x="600" y="56" text-anchor="middle" class="label">HTTP backend</text>
  <text data-id="backend" x="600" y="74" text-anchor="middle" class="sub">authenticated requests</text>

  <rect data-id="state" x="510" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="state" x="600" y="144" text-anchor="middle" class="label">Local state</text>
  <text data-id="state" x="600" y="162" text-anchor="middle" class="sub">CA · credentials · sessions</text>

  <path data-from="browser" data-to="bouncer" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="bouncer" data-to="backend" d="M450,60 L510,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="bouncer" data-to="state" d="M450,60 L466,60 Q480,60 480,74 L480,134 Q480,148 494,148 L510,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="cloudflare" data-to="bouncer" d="M210,148 L226,148 Q240,148 240,134 L240,74 Q240,60 254,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="360" y="198" text-anchor="middle" class="sub">Passkey gate with explicit reverse-proxy ingresses</text>
</svg>
