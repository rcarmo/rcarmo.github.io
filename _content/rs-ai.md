---
id: rs-ai
repo: rcarmo/rs-ai
section: ai-ml
status: archived
hidden: true
created: 2026-06-08
tagline: Rust port of Pi's AI API -- streaming, tools, images and classifiers; archived at v1.0.1.
---

## About
`rs-ai` is a Rust port of `@earendil-works/pi-ai` for applications that need provider switching, streaming and tool calls without a separate integration for each API. It also includes image generation and classifier operations.

The repository is archived and development has stopped. The main branch retains the v1.0.1 runtime; unfinished v1.1.0 work is preserved on the [release branch](https://github.com/rcarmo/rs-ai/tree/release/v1.1.0). Use the v1.0.1 Git tag for the released code; the crate is not published to crates.io.

## How it works
A model registry selects the provider and request settings. Provider implementations send HTTP, SSE or WebSocket requests and translate responses into a shared Rust event stream for text, reasoning, tools, usage and completion.

Common helpers handle OAuth, retries, prompt-cache metadata, streamed tool-argument JSON and context limits. Dropping the returned stream cancels the work. Images and classifiers have separate APIs; Bedrock uses the AWS SDK and can be excluded by disabling default features.

## Features
### Shared Rust types
Provider-neutral messages, tools, usage and events, with JSON-compatible types for cross-language transcript hand-off.

### Streaming and tool calls
`stream` and `complete` entry points, JSON Schema tools, reasoning events and partial argument parsing.

### Native provider transports
HTTP/SSE clients, Codex WebSocket support and optional Bedrock AWS SDK integration.

### Images and classifiers
Image generation plus classifier operations for TypeSafe System One, Cloudflare Workers AI and llama.cpp.

### OAuth and runtime helpers
Provider login flows, retry/proxy handling, request/response hooks and cancellation by dropping the stream.

### Frozen release
Use the v1.0.1 Git tag; the preserved v1.1.0 branch is incomplete.

## Posts
- [We Need To Start Seeing Other Agents](https://taoofmac.com/space/blog/2026/10/10/1200) — 2026-10-10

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

  <rect data-id="app" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="app" x="120" y="56" text-anchor="middle" class="label">Rust application</text>
  <text data-id="app" x="120" y="74" text-anchor="middle" class="sub">stream · complete · tools</text>

  <rect data-id="registry" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="registry" x="360" y="56" text-anchor="middle" class="label">rs-ai registry</text>
  <text data-id="registry" x="360" y="74" text-anchor="middle" class="sub">models + providers</text>

  <rect data-id="compat" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="compat" x="600" y="56" text-anchor="middle" class="label">Runtime layer</text>
  <text data-id="compat" x="600" y="74" text-anchor="middle" class="sub">env · compat · retries</text>

  <rect data-id="provider" x="750" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="provider" x="840" y="56" text-anchor="middle" class="label">Provider transport</text>
  <text data-id="provider" x="840" y="74" text-anchor="middle" class="sub">HTTP · WebSocket · AWS SDK</text>

  <rect data-id="events" x="990" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="events" x="1080" y="56" text-anchor="middle" class="label">Shared event stream</text>
  <text data-id="events" x="1080" y="74" text-anchor="middle" class="sub">text · reasoning · tools · usage</text>

  <path data-from="app" data-to="registry" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="registry" data-to="compat" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="compat" data-to="provider" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="provider" data-to="events" d="M930,60 L990,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="600" y="110" text-anchor="middle" class="sub">Provider-neutral LLM streaming API for Rust</text>
</svg>
