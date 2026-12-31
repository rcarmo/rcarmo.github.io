---
section: agents
status: maintained
created: 2026-01-11
tagline: Docker sandbox for coding agents, with preinstalled tools and opt-in Docker, SSH and RDP.
logo: assets/logos-opt/agentbox.png
---

## About
Agentbox is a Docker-based sandbox for coding agents, built on Debian stable with Copilot CLI, Codex and Pi preinstalled alongside `git`, `gh`, `bun`, `uv` and Homebrew. It was originally inspired by [Batrachian Toad](https://github.com/batrachianai/toad) and works well with [`webterm`](webterm) for running several agent sessions.

A `:gui` image adds an XFCE desktop over RDP, and a workspace skeleton with `SKILL.md` templates gives agents a project layout to start from.
## Motivation
Since I never run agents on my personal machines and spend a lot of time on an iPad (as well as switching to and from desktop/laptop/other OSes), I needed something that would work remotely _and_ from whatever I was using at the time. And since I can survive most places with `vim` and `tmux`, this seemed like a good way to have persistent sandboxes (both TUI and graphical) I could get at over [Tailscale](https://tailscale.com). 

Together with [`webterm`](webterm), this proved to be a very effective environment until I built [`piclaw`](piclaw), and I still use and maintain it for other purposes; [`pi-roam-sandbox`](pi-roam-sandbox) adapts the same containerised toolbox pattern for Pi Roam.
## How it works
The entrypoint checks `ENABLE_DOCKER`, `ENABLE_SSH` and `ENABLE_RDP` and starts only the services that are set to `true`; all three default to off. The `agent` user has passwordless `sudo`. `make init-workspace` copies the skeleton from `/home/agent/workspace-skel` into `/workspace` without overwriting existing files.

## Features
### 🤖 Agents preinstalled
Copilot CLI, Codex and Pi are in the image. Toad, OpenCode, Gemini CLI and Mistral Vibe install with `make -C ~` targets.

### 🔒 Opt-in services
Docker, SSH and RDP are off unless enabled with environment variables.

### 🖥 CLI and GUI images
`:latest` is headless. `:gui` adds XFCE, XRDP and VS Code.

### 📘 Workspace skeleton
`SKILL.md` templates and agent skills, copied into `/workspace` without overwriting existing files.

### 🐳 Docker-in-Docker
When the container runs in privileged mode, agents get their own Docker daemon.

## Posts
- [We Need To Start Seeing Other Agents](https://taoofmac.com/space/blog/2026/10/10/1200) — 2026-10-10
- [Building Piclaw on Top of an Opinionated Coding Agent](https://taoofmac.com/space/blog/2026/08/21/2218) — 2026-08-21
- [Thoughts on AI-Assisted Software Development in 2026](https://taoofmac.com/space/notes/2026/02/01/2130) — 2026-02-01
- [Seizing The Means Of Production (Again)](https://taoofmac.com/space/notes/2026/02/01/1940) — 2026-02-01
- [Notes for January 19-25](https://taoofmac.com/space/notes/2026/01/25/2030) — 2026-01-25

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 818 202">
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
  <rect width="818" height="202" class="bg" rx="8"/>

  <rect data-id="client" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="client" x="120" y="56" text-anchor="middle" class="label">Remote client</text>
  <text data-id="client" x="120" y="74" text-anchor="middle" class="sub">SSH · mosh · RDP</text>

  <rect data-id="webterm" x="30" y="118" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="webterm" x="120" y="144" text-anchor="middle" class="label">webterm</text>
  <text data-id="webterm" x="120" y="162" text-anchor="middle" class="sub">browser terminal</text>

  <rect x="262" y="22" width="294" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="container" x="319" y="30" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="container" x="409" y="56" text-anchor="middle" class="label">agentbox container</text>
  <text data-id="container" x="409" y="74" text-anchor="middle" class="sub">Debian stable · opt-in services</text>
  <rect data-id="agents" x="278" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="agents" x="319" y="119" text-anchor="middle" class="label" style="font-size:11px">Agents</text>
  <text data-id="agents" x="319" y="133" text-anchor="middle" class="sub" style="font-size:9px">Copilot · Pi</text>
  <rect data-id="tools" x="368" y="98" width="82" height="48" rx="6" class="box"/>
  <text data-id="tools" x="409" y="119" text-anchor="middle" class="label" style="font-size:11px">Tools</text>
  <text data-id="tools" x="409" y="133" text-anchor="middle" class="sub" style="font-size:9px">gh · bun · uv</text>
  <rect data-id="dind" x="458" y="98" width="82" height="48" rx="6" class="box-green"/>
  <text data-id="dind" x="499" y="119" text-anchor="middle" class="label" style="font-size:11px">Docker</text>
  <text data-id="dind" x="499" y="133" text-anchor="middle" class="sub" style="font-size:9px">privileged</text>

  <rect data-id="workspace" x="608" y="30" width="180" height="60" rx="8" class="box-warm"/>
  <text data-id="workspace" x="698" y="56" text-anchor="middle" class="label">/workspace</text>
  <text data-id="workspace" x="698" y="74" text-anchor="middle" class="sub">mounted project folder</text>

  <path data-from="client" data-to="container" d="M210,60 L319,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="webterm" data-to="container" d="M210,148 L251,148 Q265,148 265,134 L265,74 Q265,60 279,60 L319,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="container" data-to="workspace" d="M499,60 L608,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="409" y="198" text-anchor="middle" class="sub">Coding-agent sandbox with opt-in SSH, RDP and Docker-in-Docker</text>
</svg>
