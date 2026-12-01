---
section: networking
status: maintained
created: 2025-12-21
tagline: An experimental refactor of the Node-RED Dashboard runtime to Preact, Bun and Apache ECharts.
---

## About
This is an experimental refactor of the Node-RED Dashboard client, replacing the Angular v1 front end with Preact and HTM, Apache ECharts for charts and Bun for development, build and tests. It keeps the existing Node-RED editor nodes and saved flows. It is not the published dashboard package: for production use, the README points to the legacy [node-red-dashboard](https://github.com/node-red/node-red-dashboard), [FlowFuse Dashboard](https://github.com/FlowFuse/node-red-dashboard) or [UIBUILDER](https://flows.nodered.org/node/node-red-contrib-uibuilder).

## How it works
The Node-RED side is unchanged: the editor nodes send messages to the dashboard as before. The new client is a Preact app that talks to Node-RED over the existing Socket.IO bridge, receives control and state replay messages, and renders tabs and groups in a CSS grid. Themes become CSS variables instead of being compiled with Less at runtime, and strings come from the existing Node-RED locale bundles. For development, the repository is linked into a Node-RED user directory and Node-RED is started under Bun; the UI is then at `/ui`.

## Features
### 📊 ECharts charts and gauges
Line, bar, horizontal bar, pie, polar area, radar, scatter, funnel and heatmap charts, with data zoom, threshold lines and streaming updates. Gauges come in standard, donut, compass and wave styles.

### 🎛 Widget set
Text, buttons, switches, text and numeric inputs, dropdowns, sliders, forms, date and colour pickers, audio and text-to-speech, toasts, links and templates. All are implemented, but not all are fully tested.

### 🗂 Layout and control
Tab navigation and per-tab themes, with groups that can be shown, hidden, collapsed or expanded from flows through `ui_control` messages.

### ♿ Accessibility and i18n
ARIA roles, keyboard navigation, focus management and localised labels, falling back from the flow's language setting to the browser and then English.

### 🧪 Tests
154 Bun tests across 33 files cover widgets, layout, state, the socket bridge and i18n. Playwright end-to-end tests and removing the legacy Angular code are still to do.

## Posts
- [Notes for December 25-31](https://taoofmac.com/space/notes/2025/12/31/1830) — 2025-12-31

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

  <rect data-id="nodered" x="30" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="nodered" x="120" y="56" text-anchor="middle" class="label">Node-RED</text>
  <text data-id="nodered" x="120" y="74" text-anchor="middle" class="sub">dashboard nodes</text>

  <rect data-id="socket" x="270" y="30" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="socket" x="360" y="56" text-anchor="middle" class="label">Socket.IO</text>
  <text data-id="socket" x="360" y="74" text-anchor="middle" class="sub">existing bridge</text>

  <rect data-id="client" x="510" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="client" x="600" y="56" text-anchor="middle" class="label">Preact client</text>
  <text data-id="client" x="600" y="74" text-anchor="middle" class="sub">tabs · groups</text>

  <rect data-id="widgets" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="widgets" x="840" y="56" text-anchor="middle" class="label">Widgets</text>
  <text data-id="widgets" x="840" y="74" text-anchor="middle" class="sub">ECharts · inputs</text>

  <path data-from="nodered" data-to="socket" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="socket" data-to="client" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="client" data-to="widgets" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="480" y="110" text-anchor="middle" class="sub">Preact client for the existing Node-RED Dashboard nodes</text>
</svg>
