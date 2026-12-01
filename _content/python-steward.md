---
section: agents
status: experimental
created: 2025-12-20
tagline: Python CLI for running LLMs with a Copilot-style toolset.
logo: assets/logos-opt/python-steward.png
---

## About
Steward is a Python CLI for running LLMs with a Copilot-style toolset. It is developed mainly against Azure OpenAI, also works with OpenAI-compatible hosts, and has a local echo provider that needs no credentials. It was bootstrapped by an earlier [Bun version](https://github.com/rcarmo/bun-steward) and installs with `pip`. Besides the CLI and an interactive REPL, it can run as an MCP server or an ACP agent over stdio.

## How it works
The runner sends the prompt and the tool list to the model, executes the tool calls it gets back and feeds the results in again, stopping when the model is done or a step limit is reached. Tools are Python functions in a registry that builds their JSON schemas from type hints. Settings come from command-line options and `STEWARD_*` environment variables, which can be loaded from a `.env` file.

File access is confined to the working directory, or to a sandbox directory created with `--sandbox`. Shell execution is off unless `STEWARD_ALLOW_EXECUTE=1` is set, and then has allow and deny lists, timeouts and audit logging. `--session` persists conversations with checkpoints, and a `[[PLAN]]` prefix makes the agent write a plan and wait for approval before changing anything.

## Features
### 🔧 Copilot-style tools
File viewing, search and editing, `apply_patch`, sync and async shell sessions, Git helpers, web fetch and search, a to-do list and stored memories.

### 🤖 Providers
Azure OpenAI, OpenAI-compatible hosts and an echo provider for testing.

### 🔌 MCP and ACP
Runs as an MCP server or ACP agent over stdio, and can call tools on external MCP servers configured in `.steward/mcp.json`.

### 🧪 Code mode
A QuickJS sandbox, `run_js`, with `search` and `execute` wrappers that let scripts discover and call MCP tools.

### 📚 Skills
Finds and loads `SKILL.md` files in the workspace.

## Posts
- [Notes for February 2-7](https://taoofmac.com/space/notes/2026/02/07/2000) — 2026-02-07
- [Vibing with the Agent Control Protocol](https://taoofmac.com/space/notes/2026/02/01/2100) — 2026-02-01
- [Notes for January 19-25](https://taoofmac.com/space/notes/2026/01/25/2030) — 2026-01-25

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 290">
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
  <rect width="960" height="290" class="bg" rx="8"/>

  <rect data-id="front" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="front" x="120" y="56" text-anchor="middle" class="label">Front ends</text>
  <text data-id="front" x="120" y="74" text-anchor="middle" class="sub">CLI · REPL · ACP</text>

  <rect data-id="runner" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="runner" x="360" y="56" text-anchor="middle" class="label">Runner</text>
  <text data-id="runner" x="360" y="74" text-anchor="middle" class="sub">tool loop · max steps</text>

  <rect data-id="llm" x="510" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="llm" x="600" y="56" text-anchor="middle" class="label">LLM provider</text>
  <text data-id="llm" x="600" y="74" text-anchor="middle" class="sub">Azure · OpenAI · echo</text>

  <rect data-id="tools" x="510" y="118" width="180" height="60" rx="8" class="box-teal"/>
  <text data-id="tools" x="600" y="144" text-anchor="middle" class="label">Tool registry</text>
  <text data-id="tools" x="600" y="162" text-anchor="middle" class="sub">schemas from type hints</text>

  <rect data-id="ws" x="750" y="118" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="ws" x="840" y="144" text-anchor="middle" class="label">Workspace</text>
  <text data-id="ws" x="840" y="162" text-anchor="middle" class="sub">files · shell · git</text>

  <rect data-id="mcp" x="750" y="206" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="mcp" x="840" y="232" text-anchor="middle" class="label">MCP servers</text>
  <text data-id="mcp" x="840" y="250" text-anchor="middle" class="sub">.steward/mcp.json</text>

  <path data-from="front" data-to="runner" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="runner" data-to="llm" d="M450,60 L510,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="runner" data-to="tools" d="M450,52 L466,52 Q480,52 480,66 L480,134 Q480,148 494,148 L510,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="tools" data-to="ws" d="M690,148 L750,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="tools" data-to="mcp" d="M690,140 L706,140 Q720,140 720,154 L720,222 Q720,236 734,236 L750,236" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="480" y="286" text-anchor="middle" class="sub">Python CLI agent -- tool loop over Azure OpenAI or OpenAI-compatible models</text>
</svg>
