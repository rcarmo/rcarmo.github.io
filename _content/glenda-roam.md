---
id: glenda-roam
repo: rcarmo/glenda-roam
public_url: https://rcarmo.github.io/glenda-roam
section: retro-embedded
status: experimental
created: 2027-01-01
logo: assets/logos-opt/glenda-roam.png
tagline: A Plan 9 proposal for agent workspaces, using 9front, 9/UX and the Glenda coding agent.
---

## About
Glenda Roam is a proposal for an agent environment built on Plan 9 ideas. It takes the workspace and authority model described in [Pi Roam architecture](https://rcarmo.github.io/pi-roam-plugins/book/) and applies it to [9front](https://9front.org), the [9/UX desktop](https://progrium.github.io/9ux/) and its [Glenda coding agent](https://progrium.github.io/9ux/glenda.html). The repository publishes the design note and the tools that build it. The proposed runtime has yet to be built or measured. The Glenda artwork is by Renée French.

## How it works
In the proposal, a session builder walks the path from the root place to the session and compiles it into a Plan 9 namespace. It applies the configuration cascade and binds policy last. Things are served as 9P files; the agent attaches with a scoped grant, and a broker checks which operations that grant allows.

The proposed places server commits changes to the workspace tree. A separate log server holds each session's transcript and task checkpoints. The design has to account for two limits: paths can resolve differently in different namespaces, and a transaction on one 9P server cannot atomically change another.

## Features
### 📖 Design note
The [Glenda Roam book](https://rcarmo.github.io/glenda-roam/book/) pairs the proposed components with source references for Pi Roam and 9/UX. It explains the trade-offs and the order in which the runtime could be built. A [PDF edition](https://rcarmo.github.io/glenda-roam/book/glenda-roam.pdf) is also available.

### 🔑 Credentials at the network boundary
A filtered `/net` would allow only configured destinations and add credentials from factotum for those requests. The credentials would stay out of the agent's namespace.

### 🧾 Numbered events and session logs
A committed write would return an event sequence number. The caller could pass that number to a `wait` file before reading back the change, without having to poll. The session log would give a restarted agent a checkpoint to resume from.

### 👤 On-screen confirmation
An agent could propose an irreversible action, such as publishing or deleting. The broker would apply it only after a person confirms it on screen. The design depends on keeping input injection out of the agent's namespace.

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

  <rect data-id="places" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="places" x="120" y="56" text-anchor="middle" class="label">Place path</text>
  <text data-id="places" x="120" y="74" text-anchor="middle" class="sub">Root to session</text>

  <rect data-id="builder" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="builder" x="360" y="56" text-anchor="middle" class="label">Session builder</text>
  <text data-id="builder" x="360" y="74" text-anchor="middle" class="sub">Policy bound last</text>

  <rect data-id="ns" x="510" y="30" width="180" height="60" rx="8" class="box"/>
  <text data-id="ns" x="600" y="56" text-anchor="middle" class="label">Session namespace</text>
  <text data-id="ns" x="600" y="74" text-anchor="middle" class="sub">Started with newns</text>

  <rect data-id="agent" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="agent" x="840" y="56" text-anchor="middle" class="label">Agent view</text>
  <text data-id="agent" x="840" y="74" text-anchor="middle" class="sub">Grant-scoped 9P</text>

  <path data-from="places" data-to="builder" d="M210,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="builder" data-to="ns" d="M450,60 L510,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="ns" data-to="agent" d="M690,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="480" y="110" text-anchor="middle" class="sub">Proposed: compile a place path into a session namespace, then give the agent a grant-scoped view</text>
</svg>
