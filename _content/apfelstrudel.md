---
section: agents
status: experimental
created: 2026-02-07
tagline: Live coding music environment with AI agent chat, built on Strudel.
logo: assets/logos-opt/apfelstrudel.png
---

## About
Apfelstrudel is a live-coding music environment built on [`strudel`](https://strudel.cc), with an AI agent in a chat sidebar next to the pattern editor. You write patterns in Strudel's mini-notation; the agent can read the current pattern, change it, start and stop playback, set the tempo and explain what a pattern does.

## Motivation
I feel guilty about neglecting my music hobby and thought this would be a neat way to use my limited free time to cover two or three of my interests. It ended up being an off-beat (ha!) precursor to [`piclaw`](piclaw) instead.

## How it works
A Bun server serves the frontend and relays chat over a WebSocket to an agent loop. Each chat message goes to the model together with the current editor contents, and the agent acts through tools (`get_pattern`, `set_pattern`, `modify_pattern`, `play_music`, `set_tempo`, `get_strudel_help`, `list_samples` and a few others) that update the editor and transport in the browser. Sound is synthesised in the browser by Strudel's Web Audio output.

## Features
### 🎵 Strudel editor
The Strudel.cc pattern editor (CodeMirror), with the Dirt-Samples library vendored for offline use. `Ctrl+Enter` plays, `Ctrl+.` stops.

### 📑 Tabs and undo
Several patterns in tabs, saved across server restarts, with up to 100 undo steps per tab and a backup taken before the agent changes the code.

### 🔌 LLM providers
OpenAI, Azure OpenAI or a local model through LM Studio, chosen in `.env`.

## Posts
- [Notes for April 20-26](https://taoofmac.com/space/notes/2026/04/26/2144) — 2026-04-26
- [Notes for February 2-7](https://taoofmac.com/space/notes/2026/02/07/2000) — 2026-02-07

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

  <rect x="22" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="browser" x="34" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="browser" x="124" y="64" text-anchor="middle" class="label">Browser</text>
  <rect data-id="editor" x="38" y="98" width="82" height="48" rx="6" class="box-accent"/>
  <text data-id="editor" x="79" y="119" text-anchor="middle" class="label" style="font-size:11px">Strudel editor</text>
  <text data-id="editor" x="79" y="133" text-anchor="middle" class="sub" style="font-size:9px">CodeMirror</text>
  <rect data-id="chat" x="128" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="chat" x="169" y="119" text-anchor="middle" class="label" style="font-size:11px">Chat sidebar</text>
  <text data-id="chat" x="169" y="133" text-anchor="middle" class="sub" style="font-size:9px">agent replies</text>

  <rect data-id="server" x="278" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="server" x="368" y="56" text-anchor="middle" class="label">Bun server</text>
  <text data-id="server" x="368" y="74" text-anchor="middle" class="sub">HTTP + WebSocket</text>

  <rect data-id="agent" x="518" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="agent" x="608" y="56" text-anchor="middle" class="label">Agent loop</text>
  <text data-id="agent" x="608" y="74" text-anchor="middle" class="sub">pattern + chat message</text>

  <rect data-id="tools" x="518" y="118" width="180" height="60" rx="8" class="box-teal"/>
  <text data-id="tools" x="608" y="144" text-anchor="middle" class="label">Agent tools</text>
  <text data-id="tools" x="608" y="162" text-anchor="middle" class="sub">set_pattern · play · set_tempo</text>

  <rect data-id="llm" x="758" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="llm" x="848" y="56" text-anchor="middle" class="label">LLM provider</text>
  <text data-id="llm" x="848" y="74" text-anchor="middle" class="sub">OpenAI / Azure / LM Studio</text>

  <rect data-id="audio" x="758" y="118" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="audio" x="848" y="144" text-anchor="middle" class="label">Web Audio</text>
  <text data-id="audio" x="848" y="162" text-anchor="middle" class="sub">in-browser synthesis</text>

  <path data-from="browser" data-to="server" d="M214,60 L278,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="browser" data-to="server" x="246" y="52" text-anchor="middle" class="sub edge-label">WebSocket</text>
  <path data-from="server" data-to="agent" d="M458,60 L518,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="agent" data-to="llm" d="M698,60 L758,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="agent" data-to="tools" d="M608,90 L608,118" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="tools" data-to="audio" d="M698,148 L758,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <text data-from="tools" data-to="audio" x="728" y="140" text-anchor="middle" class="sub edge-label">playback</text>

  <text x="484" y="198" text-anchor="middle" class="sub">Live coding with Strudel and an agent that edits the pattern through tools</text>
</svg>
