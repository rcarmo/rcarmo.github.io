---
section: agents
status: active
created: 2025-05-30
tagline: A multi-transport micro MCP server core in pure Python, synchronous and asyncio.
---

## About
umcp is a small implementation of the [Model Context Protocol](https://modelcontextprotocol.io) in pure Python, inspired by Muthukumaran Navaneethakrishnan's MCP server written in `bash`. The runtime is three files: `umcp.py` (synchronous), `aioumcp.py` (asyncio) and the shared `umcp_shared.py`. It needs Python 3.10+ and no third-party packages. Subclass a server, name methods `tool_*`, `prompt_*` or `resource_*`, and they are exposed over MCP with schemas taken from type hints and descriptions from docstrings.

## How it works
The protocol layer handles JSON-RPC 2.0 over stdio (the default), session-aware Streamable HTTP, legacy HTTP+SSE and raw TCP. It finds `tool_*`, `prompt_*`, `resource_*` and `resource_template_*` methods on the subclass by introspection, builds `inputSchema` from type hints (including `Literal`, `Union` and `TypedDict`) and infers `readOnlyHint`, `destructiveHint` and `openWorldHint` from method names. Return values are serialised into MCP results.

`MCPServer` suits local disk and compute work; its TCP and HTTP servers are threaded, but stdio handles one request at a time. `AsyncMCPServer` suits tools that mostly wait on the network. There is no built-in authentication backend: the HTTP transports expose `authenticate_request()` and `authorize_request()` hooks for the application to fill in.

## Features
### 📡 Local and network transports
stdio, Streamable HTTP with `Mcp-Session-Id` sessions, legacy HTTP+SSE and raw TCP, selected with `--transport` or shorthand flags.

### 🔍 Naming conventions
Name a method `tool_<name>` or `prompt_<name>` and it is discovered, described and wired up without decorators.

### 📐 Schema inference
`Literal`, `Union` and `TypedDict` map to JSON Schema. Arguments are validated strictly, unknown arguments are rejected, and string values are coerced for clients that send everything as strings.

### 📝 Prompts and resources
`prompt_*` methods back `prompts/list` and `prompts/get`; static and templated resources support subscriptions, and tools, prompts and resources can be registered at runtime with list-changed notifications.

## Posts
- [Lessons on Building MCP Servers](https://taoofmac.com/space/blog/2026/04/29/2341) — 2026-04-29
- [Notes for January 19-25](https://taoofmac.com/space/notes/2026/01/25/2030) — 2026-01-25
- [Notes on SKILL.md vs MCP](https://taoofmac.com/space/notes/2026/01/14/0830) — 2026-01-14
- [Notes for September 29-October 12](https://taoofmac.com/space/notes/2025/10/12/1130) — 2025-10-12
- [Creating Per-Project MCP Servers](https://taoofmac.com/space/blog/2025/10/04/1111) — 2025-10-04

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 968 178">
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
  <rect width="968" height="178" class="bg" rx="8"/>

  <rect data-id="code" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="code" x="120" y="56" text-anchor="middle" class="label">Your Python code</text>
  <text data-id="code" x="120" y="74" text-anchor="middle" class="sub">tool_* / prompt_* methods</text>

  <rect x="262" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="server" x="274" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="server" x="364" y="56" text-anchor="middle" class="label">MCPServer</text>
  <text data-id="server" x="364" y="74" text-anchor="middle" class="sub">introspect + JSON Schema</text>
  <rect data-id="disc" x="278" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="disc" x="319" y="119" text-anchor="middle" class="label" style="font-size:11px">Discovery</text>
  <text data-id="disc" x="319" y="133" text-anchor="middle" class="sub" style="font-size:9px">auto naming</text>
  <rect data-id="schema" x="368" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="schema" x="409" y="119" text-anchor="middle" class="label" style="font-size:11px">Schema gen</text>
  <text data-id="schema" x="409" y="133" text-anchor="middle" class="sub" style="font-size:9px">type hints</text>

  <rect data-id="transport" x="518" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="transport" x="608" y="56" text-anchor="middle" class="label">Transport</text>
  <text data-id="transport" x="608" y="74" text-anchor="middle" class="sub">stdio · SSE · TCP</text>

  <rect data-id="client" x="758" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="client" x="848" y="56" text-anchor="middle" class="label">MCP client</text>
  <text data-id="client" x="848" y="74" text-anchor="middle" class="sub">Claude · Copilot · Pi</text>

  <path data-from="code" data-to="server" d="M210,60 L274,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="server" data-to="transport" d="M454,60 L518,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <text data-from="server" data-to="transport" x="486" y="52" text-anchor="middle" class="sub edge-label">JSON-RPC</text>
  <path data-from="transport" data-to="client" d="M698,60 L758,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="484" y="174" text-anchor="middle" class="sub">Zero-dependency Python MCP framework — convention over decoration</text>
</svg>
