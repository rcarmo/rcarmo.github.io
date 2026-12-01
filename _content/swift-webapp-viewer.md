---
section: apple
status: active
created: 2026-04-28
logo: assets/logos-opt/swift-webapp-viewer.png
tagline: A small native macOS shell that opens one website in WebKit windows without Safari's browser chrome.
---

## About
Web App Viewer is a small native Swift app that opens a specific website in WebKit windows with as little visible chrome as macOS allows: there is no address bar, tab strip, bookmark bar, toolbar or Safari-style fullscreen frame. It exists because Safari Web Apps still bring too much browser furniture along, especially in fullscreen.

## How it works
The site comes from `DefaultWebAppURL` in `Info.plist`; if that is blank, a startup window accepts a dropped or pasted URL. Each window is a `WKWebView` that fills the frame. An invisible strip at the top, to the right of the traffic lights, lets you drag the window while the titlebar is hidden, and the traffic lights and scrollbars appear only while the pointer is over the window. Same-origin links stay inside the app, same-origin new-window links open another app window, and external links go to Safari.

It is a focused wrapper rather than a browser, so background Web Push, extensions, tabs and bookmarks are not implemented. Release builds are ad-hoc signed, not notarised.

## Features
### 📦 App installer
Installs the current URL as its own app in `~/Applications`, with its own name, bundle identifier and preference store, and an icon picked from the site's manifest or favicon or dropped in.

### 📜 User Scripts
Per-URL JavaScript injected at document start, matched by regular expression, with a syntax-highlighted editor and per-script enable/disable in Preferences.

### 🔔 Foreground notifications
Supports the standard Web `Notification` API while the app is running.

### 📲 Share Extension + macOS Service
"Open in Web App Viewer" in the Services menu and Share sheet, plus a `webappviewer://open?url=...` URL scheme.

### 🔍 Web Inspector
From the View menu, Option-Command-I, the page context menu or Safari's Develop menu.

### 📁 Downloads + drops
File downloads to `~/Downloads`; accepts `.webloc`, `public.url` and plain-text URL drops on the Dock icon.

## Gallery
- [Startup window](assets/screenshots/swift-webapp-viewer/startup-window.svg) — URL drop/paste window
- [User Scripts](assets/screenshots/swift-webapp-viewer/user-scripts.svg) — Preferences pane with script editor

## Posts
- [App Notes: Web App Viewer](https://taoofmac.com/space/notes/2026/04/29/1730) — 2026-04-29

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 728 178">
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
  <rect width="728" height="178" class="bg" rx="8"/>

  <rect data-id="config" x="30" y="30" width="180" height="60" rx="8" class="box"/>
  <text data-id="config" x="120" y="56" text-anchor="middle" class="label">URL config</text>
  <text data-id="config" x="120" y="74" text-anchor="middle" class="sub">plist / CLI arg</text>

  <rect x="262" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="app" x="274" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="app" x="364" y="56" text-anchor="middle" class="label">WebKit shell</text>
  <text data-id="app" x="364" y="74" text-anchor="middle" class="sub">WKWebView wrapper</text>
  <rect data-id="nav" x="278" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="nav" x="319" y="119" text-anchor="middle" class="label" style="font-size:11px">Navigation</text>
  <text data-id="nav" x="319" y="133" text-anchor="middle" class="sub" style="font-size:9px">URL filtering</text>
  <rect data-id="keys" x="368" y="98" width="82" height="48" rx="6" class="box-accent"/>
  <text data-id="keys" x="409" y="119" text-anchor="middle" class="label" style="font-size:11px">Key handler</text>
  <text data-id="keys" x="409" y="133" text-anchor="middle" class="sub" style="font-size:9px">⌘W · fullscreen</text>

  <rect data-id="window" x="518" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="window" x="608" y="56" text-anchor="middle" class="label">Native window</text>
  <text data-id="window" x="608" y="74" text-anchor="middle" class="sub">no browser furniture</text>

  <path data-from="config" data-to="app" d="M210,60 L274,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="app" data-to="window" d="M454,60 L518,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="364" y="174" text-anchor="middle" class="sub">Native macOS shell for site-specific browsers — no Safari chrome</text>
</svg>
