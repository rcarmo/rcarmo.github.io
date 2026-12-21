---
id: keepass-mcp
repo: rcarmo/keepass-mcp
section: agents
status: experimental
created: 2026-12-21
logo: assets/logos-opt/keepass-mcp.png
favicon: assets/logos-opt/keepass-mcp-favicon.svg
tagline: Go MCP server and Fluent 2 web UI for shared KeePass .kdbx vaults.
---

## About
`keepass-mcp` gives AI agents and humans a shared credential store backed by a standard KeePass `.kdbx` database, so existing passwords, keys and TOTP seeds can be imported, exported or edited directly in desktop tools such as KeePassXC without custom storage formats. One Go executable serves both [Model Context Protocol](https://modelcontextprotocol.io) endpoints and an embedded Preact web interface styled on Fluent 2 in the same visual language as [ms-durable](ms-durable), with its MCP protocol layer ported from [umcp](umcp).

## How it works
Over HTTP, the `Authorization: Bearer` token decrypts the `.kdbx` file (optionally combined with a server-held `--key-file`); over `stdio`, the key comes from `KEEPASS_PASSWORD`. Sessions bind to an `HMAC-SHA256` principal digest rather than keeping or logging raw credentials. Argon2 key derivation is concurrency-bounded, a file-fingerprint cache reloads the database when external tools edit it on disk, and mutations snapshot `Entry.Histories` before writing via temporary file, `fsync` and atomic rename.

Search and entry inspection redact protected values by default. Dedicated tools fetch one secret field at a time, calculate 6-digit RFC 6238 TOTP codes on the server without exposing Base32 seeds, and extract OpenSSH public keys, `SHA256` fingerprints or X.509 certificate validity without exposing private keys.

## Features
### Multi-revision Go umcp core
Supports MCP revisions `2024-11-05` through `2025-11-25` over session-aware Streamable HTTP (with SSE `Last-Event-ID` replay), legacy HTTP+SSE and `stdio`, including `elicitation/create` confirmation forms before purges or secret rotations.

### Out-of-band attachment transfer
Implements the experimental MCP `2026-07-28` `io.modelcontextprotocol/files` upload and download endpoints so binary attachments stay out of model context, with Base64 tool fallbacks for older MCP clients.

### Server-side secret generation
Creates random passwords, 1,024-word passphrases, 256-bit tokens and Ed25519 or RSA-4096 OpenSSH keypairs with Go's CSPRNG so models do not invent weak credentials.

### KDBX 3.1, 4.0 and 4.1 support
Reads and writes AES-256, ChaCha20 and Twofish vaults using Argon2id, Argon2d or AES-KDF, with `--read-only` mode and `dry_run` checks for non-destructive testing.

### Embedded Fluent 2 web interface
Bundled with Bun and embedded via `go:embed`, `/login` exchanges the bearer token for an AES-GCM sealed `HttpOnly` session cookie and opens a three-pane vault browser with typeahead search, folder and tag filters, hygiene audits, live TOTP timers and `otpauth://` QR codes.

### Namespacing guidelines and skill
Includes seven MCP prompts, `keepass://guidelines/*` resources for `logins/`, `tokens/`, `agents/`, `infra/`, `keys/` and `notes/` hierarchies, and an installable `keepass-vault` Agent Skill.

## Gallery
- [Fluent 2 web interface](assets/screenshots/keepass-mcp/fluent-webui.png) -- Three-pane vault browser with typeahead search, SSH public key inspection, live TOTP timer and enrolment QR code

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

  <rect data-id="agent" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="agent" x="120" y="56" text-anchor="middle" class="label">MCP client</text>
  <text data-id="agent" x="120" y="74" text-anchor="middle" class="sub">HTTP · SSE · stdio</text>

  <rect data-id="browser" x="30" y="118" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="browser" x="120" y="144" text-anchor="middle" class="label">Browser</text>
  <text data-id="browser" x="120" y="162" text-anchor="middle" class="sub">Bearer login · cookie</text>

  <rect data-id="mcp" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="mcp" x="360" y="56" text-anchor="middle" class="label">Go umcp server</text>
  <text data-id="mcp" x="360" y="74" text-anchor="middle" class="sub">Tools · prompts · files</text>

  <rect data-id="webui" x="270" y="118" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="webui" x="360" y="144" text-anchor="middle" class="label">Preact Web UI</text>
  <text data-id="webui" x="360" y="162" text-anchor="middle" class="sub">Typeahead · TOTP · QR</text>

  <rect data-id="vault" x="510" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="vault" x="600" y="56" text-anchor="middle" class="label">Vault manager</text>
  <text data-id="vault" x="600" y="74" text-anchor="middle" class="sub">Argon2 · OTP · CSPRNG</text>

  <rect data-id="kdbx" x="750" y="30" width="180" height="60" rx="8" class="box"/>
  <text data-id="kdbx" x="840" y="56" text-anchor="middle" class="label">KeePass .kdbx</text>
  <text data-id="kdbx" x="840" y="74" text-anchor="middle" class="sub">KDBX 3.1 / 4.x · history</text>

  <path data-from="agent" data-to="mcp" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="browser" data-to="webui" d="M210,148 L270,148" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="mcp" data-to="vault" d="M450,60 L510,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="webui" data-to="vault" d="M450,148 L466,148 Q480,148 480,134 L480,74 Q480,60 494,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="vault" data-to="kdbx" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="480" y="198" text-anchor="middle" class="sub">MCP clients and the embedded Web UI sharing one encrypted KeePass vault</text>
</svg>
