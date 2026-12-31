---
id: pi-roam-sandbox
repo: rcarmo/pi-roam-sandbox
section: agents
status: active
created: 2026-12-23
tagline: Containerised Pi Roam sandbox with zero-login local relay, optional Caddy mTLS, sandboxed Chromium and an extensible agent toolbox.
---

## About
`pi-roam-sandbox` packages [Pi Roam](https://pi.dev/roam) (`@earendil-works/pi-roam`) in a Debian `bookworm-slim` container for Linux ARM64 and x86-64, with its web UI ready on `https://localhost:8799/` without a Radius account or password prompt. A direct descendant of [`agentbox`](agentbox), it pairs an isolated persistent `/home/pi` volume with Homebrew, `gh`, Node.js, npm, Bun, sandboxed Chromium and passwordless `sudo` so agents can install tools without touching the host machine.

In the default open relay mode, anyone who can reach the published port gets full owner access to the container and its stored credentials, so the Compose stack binds to `127.0.0.1` unless explicitly configured otherwise. Optional Compose overlays add first-boot model seeding, mutual-TLS device authentication via Caddy and a rootless Docker sidecar daemon.

## Motivation
I still never run coding agents directly on my personal machines. When I moved my daily workflow from [`piclaw`](piclaw) to Pi Roam and [`pi-roam-plugins`](pi-roam-plugins), I wanted the same self-contained container boundary that [`agentbox`](agentbox) gave me -- minus sign-in friction on localhost or trusted links, able to jump straight into Coding, and embeddable inside a [`rexweb`](rexweb) viewer pane next to a shell.

## How it works
Unmodified Pi Roam listens on loopback (`:8799`) inside the container, fronted by a local HTTPS and WebSocket gateway (`gateway.mjs`) and a small `rcarmo.sandbox` server plugin. At container start, `entrypoint.sh` generates a fresh random proof file; in `SIGN_IN_MODE=relay`, the gateway checks `ALLOWED_HOSTS`, stamps each forwarded request with that proof, and lets `rcarmo.sandbox` supply the verified external origin and owner identity through Pi Roam's relay APIs. Setting `SIGN_IN_MODE=native` disables automatic owner relay and requires Pi Roam's own one-time owner link or an installed sign-in plugin.

Tools (`pi-roam`, Bun, Homebrew, `gh`, Node and the Docker CLI) live under `/opt` and `/home/linuxbrew` so mounting `./home` over `/home/pi` keeps Pi Roam's state, provider logins, SSH keys and global `bun`/`npm` packages across container rebuilds. A tailored `seccomp.json` (Moby 26.1.5 with `clone` and `unshare` permitted) lets Chromium run its own namespace sandbox inside the unprivileged container without `--no-sandbox`.

## Features
### 🚪 Relay, native and Caddy mTLS modes
Zero-account owner relay on localhost by default, Pi Roam's native sign-in when `SIGN_IN_MODE=native`, or client-certificate mutual TLS through `compose.caddy.yaml` over a private Unix socket with no exposed gateway TCP port.

### 🧰 Persistent `/home/pi` and agent toolbox
Preinstalled `git`, `ripgrep`, OpenSSH, Homebrew, `gh`, Node.js, Bun and passwordless `sudo`, with `/home/pi` bind-mounted so sessions, credentials and user-installed packages survive image updates.

### 🌐 Sandboxed Chromium
Includes Chromium, fonts and a custom `seccomp.json` profile so Playwright and browser tools run with Chromium's sandbox active inside an unprivileged container.

### 🐳 Opt-in rootless Docker sidecar
`compose.docker.yaml` attaches a separate rootless Docker daemon container (with an accompanying AppArmor profile for Ubuntu 23.10+) instead of exposing the host's Docker socket.

### 🌱 First-boot model seeding and rexweb embedding
`compose.seed.yaml` copies `models.json` and `pi.json` on initial creation and opens `/` straight into Coding, while `FRAME_ANCESTORS` and the bundled `rexweb-embed` skill open Pi Roam inside a [`rexweb`](rexweb) viewer pane.

## Posts
- [Notes for December 19–27](https://taoofmac.com/space/notes/2026/12/27/1200) — 2026-12-27

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1058 202">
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
  <rect width="1058" height="202" class="bg" rx="8"/>

  <rect data-id="browser" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="browser" x="120" y="56" text-anchor="middle" class="label">Browser / rexweb</text>
  <text data-id="browser" x="120" y="74" text-anchor="middle" class="sub">HTTPS · WebSocket · mTLS</text>

  <rect data-id="gateway" x="270" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="gateway" x="360" y="56" text-anchor="middle" class="label">Sandbox gateway</text>
  <text data-id="gateway" x="360" y="74" text-anchor="middle" class="sub">gateway.mjs · Caddy socket</text>

  <rect x="502" y="22" width="294" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="container" x="559" y="30" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="container" x="649" y="64" text-anchor="middle" class="label">Pi Roam container</text>
  <rect data-id="roam" x="518" y="98" width="82" height="48" rx="6" class="box-green"/>
  <text data-id="roam" x="559" y="119" text-anchor="middle" class="label" style="font-size:11px">Pi Roam</text>
  <text data-id="roam" x="559" y="133" text-anchor="middle" class="sub" style="font-size:9px">:8799 relay</text>
  <rect data-id="tools" x="608" y="98" width="82" height="48" rx="6" class="box-teal"/>
  <text data-id="tools" x="649" y="119" text-anchor="middle" class="label" style="font-size:11px">Toolbox</text>
  <text data-id="tools" x="649" y="133" text-anchor="middle" class="sub" style="font-size:9px">gh · bun · node</text>
  <rect data-id="chrome" x="698" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="chrome" x="739" y="119" text-anchor="middle" class="label" style="font-size:11px">Chromium</text>
  <text data-id="chrome" x="739" y="133" text-anchor="middle" class="sub" style="font-size:9px">seccomp</text>

  <rect data-id="home" x="848" y="30" width="180" height="60" rx="8" class="box"/>
  <text data-id="home" x="938" y="56" text-anchor="middle" class="label">Persistent /home/pi</text>
  <text data-id="home" x="938" y="74" text-anchor="middle" class="sub">config · keys · packages</text>

  <rect data-id="docker" x="848" y="118" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="docker" x="938" y="144" text-anchor="middle" class="label">Rootless Docker</text>
  <text data-id="docker" x="938" y="162" text-anchor="middle" class="sub">opt-in sidecar daemon</text>

  <path data-from="browser" data-to="gateway" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="gateway" data-to="container" d="M450,60 L559,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="container" data-to="home" d="M739,60 L848,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="container" data-to="docker" d="M739,60 L780,60 Q794,60 794,74 L794,134 Q794,148 808,148 L848,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="529" y="198" text-anchor="middle" class="sub">Containerised Pi Roam behind an HTTPS/Caddy gateway with persistent /home/pi and opt-in rootless Docker</text>
</svg>
