---
id: swift-app-template
repo: rcarmo/swift-app-template
section: apple
status: active
created: 2026-08-22
tagline: SwiftPM template for native macOS 26 SwiftUI apps, with strict concurrency, tests and hardened releases.
---

## About
`swift-app-template` is the starting point for my own macOS apps. It builds a native SwiftUI application with Swift Package Manager 6.2 and no Xcode project, keeping reusable code in an `AppCore` library and the application shell in a `Starter` executable.

The structure combines practices from the projects listed in its `NOTICE.md`, which also records the ideas adopted or rejected from each.

## How it works
`make rename` sets the application name and bundle identifier. `make build` compiles with SwiftPM, assembles the `.app` bundle, copies resources and signs it ad hoc; `make release` produces an optimised, stripped build. Validation checks that `Package.swift` and `Info.plist` agree on macOS 26 and the concurrency settings.

Release builds redact symbols, strip debug information and keep a private dSYM. With a Developer ID certificate and notary profile, `make dist` signs, notarises and staples the app and verifies its checksum. GitHub Actions workflows ship only as disabled reference files.

## Features
### Strict concurrency
Swift 6.2 language mode with MainActor default isolation, checked `Sendable` types, actor-backed services and explicit `@concurrent` work.

### Native macOS patterns
Reference windows, Settings, menus and commands, keyboard focus, sortable tables, sandboxed file import/export, drag and drop, and undo. Remove what a product does not use.

### Observation state
`@Observable` models owned with `@State` and passed through typed environments.

### Tests and linting
Swift Testing coverage with deterministic fakes, plus SwiftFormat and SwiftLint policy.

### Release hardening
Dead-code elimination, symbol redaction and debug stripping, with a check that verifies the release binary.

### Agent guidance
Project-local skills for SwiftUI implementation, concurrency, testing, accessibility, localisation, privacy and releases.

### Requirements
macOS 26 and Swift 6.2 or later, normally supplied by Xcode 26. SwiftFormat and SwiftLint are needed for the lint and release targets.

## Posts
- [Swift 6.4 Released](https://taoofmac.com/space/links/2026/09/15/1843) — 2026-09-15
- [Notes for August 29–September 5](https://taoofmac.com/space/notes/2026/09/05/2100) — 2026-09-05
- [Notes for August 17–23](https://taoofmac.com/space/notes/2026/08/23/1519) — 2026-08-23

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
  <rect width="960" height="114" class="bg" rx="8"/>

  <rect data-id="core" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="core" x="120" y="56" text-anchor="middle" class="label">AppCore library</text>
  <text data-id="core" x="120" y="74" text-anchor="middle" class="sub">State · services · views</text>

  <rect data-id="app" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="app" x="360" y="56" text-anchor="middle" class="label">Starter executable</text>
  <text data-id="app" x="360" y="74" text-anchor="middle" class="sub">Scenes · commands</text>

  <rect data-id="build" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="build" x="600" y="56" text-anchor="middle" class="label">SwiftPM + scripts</text>
  <text data-id="build" x="600" y="74" text-anchor="middle" class="sub">Assemble · sign · harden</text>

  <rect data-id="bundle" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="bundle" x="840" y="56" text-anchor="middle" class="label">macOS app bundle</text>
  <text data-id="bundle" x="840" y="74" text-anchor="middle" class="sub">Ad hoc or notarised</text>

  <path data-from="core" data-to="app" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="app" data-to="build" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="build" data-to="bundle" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="480" y="110" text-anchor="middle" class="sub">SwiftPM build of a native macOS app without an Xcode project</text>
</svg>
