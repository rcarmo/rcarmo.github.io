---
id: tau-prime
repo: rcarmo/tau-prime
section: agents
status: experimental
created: 2026-07-04
logo: assets/logos-opt/tau-prime.png
tagline: Tau coding agent fork for a-Shell on iOS, with Copilot, LM Studio and native macOS sandboxing.
---

## About
`tau-prime` is a derivative of [Tau](https://github.com/alejandro-ao/tau) for running a terminal coding agent inside a-Shell on iPhone and iPad. It keeps Tau's Python agent architecture and `tau` command, and changes the terminal behaviour, shell tools, providers and packaging where Tau's assumptions do not fit a constrained mobile shell. It does not track the upstream user experience or branding.

It also runs on ordinary Python 3.13 installations, which is where it is developed and tested before moving changes to an iPhone or iPad. On macOS, agent processes and their children are confined by `sandbox-exec` unless `--no-sandbox` is passed.

## How it works
The `tau_ai` package provides provider clients and provider-neutral events. `tau_agent` contains messages, tools, the reusable `AgentHarness` loop and append-only session primitives. `tau_coding` builds the coding tools, provider configuration, CLI, print mode and Textual interface on top of them, and the optional `tau_web` package adds a browser front end. All of them share one SQLite session store at `~/.tau/tau.sqlite3`.

On a-Shell, command execution uses its constrained `sh`; the `bash` tool names remain as aliases so older sessions and prompts still work. The interface starts with its sidebar hidden, follows transcript output and polls the terminal size because a-Shell does not reliably deliver resize events. Redraw behaviour can still vary between a-Shell and iOS versions.

## Features
### iOS terminal behaviour
The sidebar starts hidden and toggles with `Ctrl+B`, the transcript follows new output, and the terminal size is polled as a fallback for missing resize events.

### GitHub Copilot
Device login, token refresh, live model discovery and the matching Copilot endpoints for hosted OpenAI, Claude and Gemini models.

### LM Studio
A credential-free provider with a persistent LAN URL, loaded-model discovery and `/reload`. It stays usable and reports the problem when LM Studio is offline or has no model loaded.

### Provider choice
Also OpenAI and Codex subscription login, Anthropic, Kimi For Coding, ZAI/GLM, OpenCode Zen and Go, OpenRouter, Hugging Face, DeepSeek, Nebius and custom OpenAI-compatible endpoints. Some providers refresh their model lists at runtime.

### Sessions and compaction
Append-only sessions in SQLite with history, branching, and HTML or JSONL export. OpenAI and Codex Responses endpoints use provider-native compaction; other providers use a local summary or pipelined compaction that falls back to a deterministic checkpoint.

### Web front end
`tau web` serves a Preact browser shell over the same session store, and `tau --web` serves the Textual interface through Textual's web server. Tau Web has no browser login yet, so it binds to loopback by default.

### Python extensions and skills
Python extensions can add tools, slash commands, prompt guidelines and input hooks. Skills and prompt templates load from `.tau/` and `.agents/` paths.

### macOS sandbox
Writes are limited to the working directory, Tau Prime's configuration and log directories, `$TMPDIR` and the terminal devices the CLI needs. `tau` refuses to start if `sandbox-exec` is unavailable.

### Repeatable packaging
`make package` runs the test suite, builds the source distribution and smoke-tests it through an isolated `uvx` installation.

## Posts
- [Notes for September 13-20](https://taoofmac.com/space/notes/2026/09/20/1800) — 2026-09-20

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 202">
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
  <rect width="960" height="202" class="bg" rx="8"/>

  <rect data-id="tui" x="30" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="tui" x="120" y="56" text-anchor="middle" class="label">tau_coding</text>
  <text data-id="tui" x="120" y="74" text-anchor="middle" class="sub">CLI · Textual TUI · sessions</text>

  <rect data-id="agent" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="agent" x="360" y="56" text-anchor="middle" class="label">tau_agent</text>
  <text data-id="agent" x="360" y="74" text-anchor="middle" class="sub">AgentHarness · tools · messages</text>

  <rect data-id="shell" x="270" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="shell" x="360" y="144" text-anchor="middle" class="label">Execution boundary</text>
  <text data-id="shell" x="360" y="162" text-anchor="middle" class="sub">a-Shell sh · macOS sandbox</text>

  <rect data-id="ai" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="ai" x="600" y="56" text-anchor="middle" class="label">tau_ai</text>
  <text data-id="ai" x="600" y="74" text-anchor="middle" class="sub">providers · common events</text>

  <rect data-id="workspace" x="510" y="118" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="workspace" x="600" y="144" text-anchor="middle" class="label">Project workspace</text>
  <text data-id="workspace" x="600" y="162" text-anchor="middle" class="sub">files · commands · tests</text>

  <rect data-id="providers" x="750" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="providers" x="840" y="56" text-anchor="middle" class="label">Model providers</text>
  <text data-id="providers" x="840" y="74" text-anchor="middle" class="sub">Copilot · LM Studio · APIs</text>

  <path data-from="tui" data-to="agent" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="agent" data-to="ai" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="ai" data-to="providers" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="agent" data-to="shell" d="M360,90 L360,118" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="shell" data-to="workspace" d="M450,148 L510,148" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="480" y="198" text-anchor="middle" class="sub">Tau Prime package and execution boundaries</text>
</svg>
