---
id: ms-durable
repo: rcarmo/ms-durable
section: agents
status: experimental
created: 2026-11-18
tagline: A FastAPI host for the Microsoft Copilot SDK, with browser chat and a durable SQLite queue.
---

## About
I built MS Durable to try the Microsoft Copilot SDK and to have a reusable chat app and service for other projects. It's a single-user app and an independent project. All authenticated browsers share the same sessions.

## How it works
Copilot runs the agent loop and coding tools in a separate process. The FastAPI host handles browser chat, streams events over SSE and stores sessions, transcripts and queue state in SQLite. Queued user turns resume after a restart; interrupted turns are never resent automatically. Queued delegations are not replayed.

## Features
### Chat and approvals
Permission prompts can be denied, approved once or approved for the session. Native shell tools run as the server user, so use an isolated container or VM for untrusted workloads. The prompts do not sandbox the tools.

### Delegation and plans
An agent can delegate work to up to four idle, opted-in sessions in parallel. Each conversation keeps its own checklist, which updates live.

### Turn timings
The `/timing` view charts first-token latency, streaming, tool calls and time spent waiting for approval.

## Gallery
- [MS Durable presentation](assets/screenshots/ms-durable/ms-durable-presentation-web.mp4) -- Chat approvals, delegation, live plans and what happens to queued turns during a restart

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 742 202">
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
  <rect width="742" height="202" class="bg" rx="8"/>

  <rect data-id="browser" x="30" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="browser" x="120" y="56" text-anchor="middle" class="label">Browser</text>
  <text data-id="browser" x="120" y="74" text-anchor="middle" class="sub">Chat and approvals</text>

  <rect data-id="host" x="292" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="host" x="382" y="56" text-anchor="middle" class="label">FastAPI host</text>
  <text data-id="host" x="382" y="74" text-anchor="middle" class="sub">Sessions and queue</text>

  <rect data-id="copilot" x="532" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="copilot" x="622" y="56" text-anchor="middle" class="label">Copilot runtime</text>
  <text data-id="copilot" x="622" y="74" text-anchor="middle" class="sub">Agent loop and tools</text>

  <rect data-id="db" x="532" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="db" x="622" y="144" text-anchor="middle" class="label">SQLite</text>
  <text data-id="db" x="622" y="162" text-anchor="middle" class="sub">Transcripts and state</text>

  <path data-from="browser" data-to="host" d="M210,60 L292,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="browser" data-to="host" x="251" y="54" text-anchor="middle" class="sub edge-label">HTTP / SSE</text>
  <path data-from="host" data-to="copilot" d="M472,60 L532,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="host" data-to="copilot" x="502" y="54" text-anchor="middle" class="sub edge-label">SDK</text>
  <path data-from="host" data-to="db" d="M472,60 L488,60 Q502,60 502,74 L502,134 Q502,148 516,148 L532,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="371" y="198" text-anchor="middle" class="sub">Browser chat, the Copilot runtime and persistent session state</text>
</svg>
