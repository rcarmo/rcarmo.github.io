---
section: ai-ml
status: experimental
created: 2026-04-22
tagline: Go port of Pi's AI API -- multi-provider inference, tools, images and a native durable agent runtime.
logo: assets/logos-opt/go-ai.png
---

## About
`go-ai` is a Go port of Pi's multi-provider AI library, [`pi-ai`](https://www.npmjs.com/package/@earendil-works/pi-ai). It provides streaming text and reasoning, tool calls, OAuth helpers and image generation, with common message and model types across providers, in pure Go (`CGO_ENABLED=0`).

The current upstream baseline is v1.4.0. Work towards v1.5.0 spans `pi-ai`, `pi-durable` and `pi-codemode`; full alignment is unverified. Alongside inference, the library includes a native durable runtime for conversations, tasks, tools and recovery.

## How it works
Applications register the provider packages they need, select a model and call `Stream()` or `Complete()`. Each provider translates the common Go request types into its API protocol and returns channel-based events for text, reasoning, tools, usage and completion.

Generated registries describe chat, image and classifier models. OAuth and transport helpers handle provider-specific sign-in, SSE and WebSocket connections. The durable runtime adds session state, compaction and recovery through a pure-Go SQLite driver. The earlier memory and journal stores have been removed and their data is not migrated automatically, so check the storage format before upgrading.

## Features
### 🔄 Shared inference API
Streaming and complete responses across OpenAI, Anthropic, Google, Mistral, Bedrock, GitHub Copilot and compatible services.

### 🧰 Tool calling
JSON Schema parameters, streamed arguments and partial JSON parsing, with constrained sampling where providers support it.

### 🧠 Reasoning and replay
Provider thinking levels, signed thinking replay, prompt-cache metadata and stop reasons.

### 🎨 Images and model registries
OpenRouter image generation and generated chat, image and classifier catalogues.

### 🔐 OAuth and transports
Provider-specific login helpers, SSE streaming and Codex WebSocket support with connection reuse.

### 🗃 Durable agent runtime
Persisted conversations, owned tasks and tools, subscriptions, compaction and recovery, stored in SQLite.

### 🔁 Cross-language messages
Messages, context, tools and usage serialise in the same shape as upstream, so logs and agent state can move between Go and TypeScript where the supported surfaces overlap.

## Posts
- [Notes for November 22–28](https://taoofmac.com/space/notes/2026/11/28/2348) — 2026-11-28
- [Notes for April 20-26](https://taoofmac.com/space/notes/2026/04/26/2144) — 2026-04-26

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1066 202">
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
  <rect width="1066" height="202" class="bg" rx="8"/>

  <rect data-id="app" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="app" x="120" y="56" text-anchor="middle" class="label">Your Go app</text>
  <text data-id="app" x="120" y="74" text-anchor="middle" class="sub">Stream() / Complete()</text>

  <rect data-id="config" x="30" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="config" x="120" y="144" text-anchor="middle" class="label">Config</text>
  <text data-id="config" x="120" y="162" text-anchor="middle" class="sub">API keys · OAuth · env</text>

  <rect x="262" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="registry" x="274" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="registry" x="364" y="56" text-anchor="middle" class="label">Registry</text>
  <text data-id="registry" x="364" y="74" text-anchor="middle" class="sub">provider + model discovery</text>
  <rect data-id="tools" x="278" y="98" width="82" height="48" rx="6" class="box-teal"/>
  <text data-id="tools" x="319" y="119" text-anchor="middle" class="label" style="font-size:11px">Tool calling</text>
  <text data-id="tools" x="319" y="133" text-anchor="middle" class="sub" style="font-size:9px">JSON Schema</text>
  <rect data-id="ctx" x="368" y="98" width="82" height="48" rx="6" class="box"/>
  <text data-id="ctx" x="409" y="119" text-anchor="middle" class="label" style="font-size:11px">Context mgmt</text>
  <text data-id="ctx" x="409" y="133" text-anchor="middle" class="sub" style="font-size:9px">cache / limits</text>

  <rect x="510" y="22" width="294" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="providers" x="567" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="providers" x="657" y="64" text-anchor="middle" class="label">Providers</text>
  <rect data-id="openai" x="526" y="98" width="82" height="48" rx="6" class="box-indigo"/>
  <text data-id="openai" x="567" y="119" text-anchor="middle" class="label" style="font-size:11px">OpenAI</text>
  <text data-id="openai" x="567" y="133" text-anchor="middle" class="sub" style="font-size:9px">Chat + Responses</text>
  <rect data-id="anthropic" x="616" y="98" width="82" height="48" rx="6" class="box-indigo"/>
  <text data-id="anthropic" x="657" y="119" text-anchor="middle" class="label" style="font-size:11px">Anthropic</text>
  <text data-id="anthropic" x="657" y="133" text-anchor="middle" class="sub" style="font-size:9px">Messages API</text>
  <rect data-id="copilot" x="706" y="98" width="82" height="48" rx="6" class="box-indigo"/>
  <text data-id="copilot" x="747" y="119" text-anchor="middle" class="label" style="font-size:11px">Copilot</text>
  <text data-id="copilot" x="747" y="133" text-anchor="middle" class="sub" style="font-size:9px">OAuth + token</text>

  <rect data-id="events" x="856" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="events" x="946" y="56" text-anchor="middle" class="label">Event stream</text>
  <text data-id="events" x="946" y="74" text-anchor="middle" class="sub">text · tools · usage</text>

  <path data-from="app" data-to="registry" d="M210,60 L274,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="config" data-to="registry" d="M210,148 L228,148 Q242,148 242,134 L242,66 Q242,52 256,52 L274,52" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="registry" data-to="providers" d="M454,60 L567,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="providers" data-to="events" d="M747,60 L856,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="533" y="198" text-anchor="middle" class="sub">Unified Go inference library — multi-provider streaming with tool calling</text>
</svg>
