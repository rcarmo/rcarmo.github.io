---
section: libraries
status: active
created: 2026-04-22
logo: assets/logos-opt/go-joker.png
tagline: Performance-optimised Clojure-like Lisp interpreter with five execution tiers, native helpers and web notebooks.
---

## About
I forked [Joker](https://github.com/candid82/joker) because I wanted a Clojure-like extension language inside [`gi`](https://github.com/rcarmo/gi), without starting a JVM. The original interpreter was useful for scripting and linting, but loops and arithmetic were slow enough to get in the way. Most of the work went into making those parts faster while keeping the tree-walker available for code the compiler cannot handle.

The fork also adds GIL-free concurrency, Babashka pod compatibility, browser notebooks, graphics and PDF libraries, and an HTTP server.

## How it works
The reader and parser build expressions that can take one of five execution paths. Eligible recursive integer functions become native Go closures; numeric loops can run through wazero's WebAssembly JIT. Typed IR handles primitive values without boxing, boxed IR handles collections, and the tree-walker executes the remaining forms. Each expression falls back to the next path when the faster one cannot handle it.

How fast a program runs depends on which paths its code takes. The [benchmarks](https://github.com/rcarmo/go-joker/blob/v42.11.0/docs/BENCHMARK_RESULTS_2026-09-06.md) compare portable Joker programs and native helpers separately, alongside Python, Bun, Goja and let-go.

## Features
### ⚡ Native integer functions
Recursive integer `defn` bodies can compile to Go closures, avoiding the allocation and dispatch overhead of the interpreter.

### 🧮 WASM execution
Eligible numeric loops run through wazero. `joker.jit/compile-wasm` exposes this for explicit kernels, including the notebook's image-rendering examples.

### 📦 Typed and boxed IR
Primitive loops avoid Object boxing; collection code uses boxed values. Transient vectors and maps support mutable construction before returning persistent collections.

### 🌐 Web applications
A Ring-style HTTP server supports WebSockets and server-sent events. The router includes path parameters, middleware and CORS handling.

### 🎨 Graphics and documents
`joker.imaging`, `joker.svg` and `joker.pdf` provide image manipulation, SVG generation and PDF output from scripts.

### 🔧 Runtime inspection
Disassemble compiled functions, inspect allocation and GC statistics, and profile or benchmark code from the REPL.

### 📓 Browser notebooks
EDN notebooks combine executable cells with charts, diagrams and images. The local interface uses CodeMirror, ECharts and Mermaid without a CDN; notebooks can also run headlessly and export to Markdown.

## Gallery
- [go-joker presentation](assets/screenshots/go-joker/go-joker-presentation-web.mp4) -- REPL bytecode inspection, five execution tiers, browser notebooks and SDL2 demos
- [Joker vs Python, Bun, Goja and let-go](assets/screenshots/go-joker/benchmark-transposed.svg) — runtime comparisons using portable programs and native helpers
- [Historical speedups](assets/screenshots/go-joker/benchmark-speedup.svg) — selected workloads compared with the earlier interpreter
- [Architecture](assets/screenshots/go-joker/architecture.svg) — 5-tier execution pipeline diagram
- [Web notebook demo](assets/screenshots/go-joker/notebook-rich-demo.png) — EDN notebook with charts and Mermaid diagrams

## Posts
- [We Need To Start Seeing Other Agents](https://taoofmac.com/space/blog/2026/10/10/1200) — 2026-10-10
- [Not a Joke](https://taoofmac.com/space/blog/2026/09/01/2130) — 2026-09-01
- [Notes for May 17-24](https://taoofmac.com/space/notes/2026/05/24/1445) — 2026-05-24
- [Notes for May 3-10](https://taoofmac.com/space/notes/2026/05/10/1433) — 2026-05-10

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1210 466">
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
  <rect width="1210" height="466" class="bg" rx="8"/>

  <rect data-id="source" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="source" x="120" y="56" text-anchor="middle" class="label">Clojure Source</text>
  <text data-id="source" x="120" y="74" text-anchor="middle" class="sub">.joke scripts</text>

  <rect data-id="parser" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="parser" x="360" y="56" text-anchor="middle" class="label">Reader + Parser</text>
  <text data-id="parser" x="360" y="74" text-anchor="middle" class="sub">AST · TCO rewrite</text>

  <rect data-id="compiler" x="510" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="compiler" x="600" y="56" text-anchor="middle" class="label">IR Compiler</text>
  <text data-id="compiler" x="600" y="74" text-anchor="middle" class="sub">45+ opcodes</text>

  <rect data-id="native" x="760" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="native" x="850" y="56" text-anchor="middle" class="label">Native integer</text>
  <text data-id="native" x="850" y="74" text-anchor="middle" class="sub">fib(35) · 0.5s</text>

  <rect data-id="wasm" x="760" y="118" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="wasm" x="850" y="144" text-anchor="middle" class="label">WASM / wazero</text>
  <text data-id="wasm" x="850" y="162" text-anchor="middle" class="sub">numeric loop JIT</text>

  <rect data-id="typed" x="760" y="206" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="typed" x="850" y="232" text-anchor="middle" class="label">Typed IR</text>
  <text data-id="typed" x="850" y="250" text-anchor="middle" class="sub">primitive loops</text>

  <rect data-id="boxed" x="760" y="294" width="180" height="60" rx="8" class="box"/>
  <text data-id="boxed" x="850" y="320" text-anchor="middle" class="label">Boxed IR</text>
  <text data-id="boxed" x="850" y="338" text-anchor="middle" class="sub">collections · transients</text>

  <rect data-id="tree" x="760" y="382" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="tree" x="850" y="408" text-anchor="middle" class="label">Tree-walker</text>
  <text data-id="tree" x="850" y="426" text-anchor="middle" class="sub">full semantics</text>

  <rect data-id="output" x="1000" y="206" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="output" x="1090" y="232" text-anchor="middle" class="label">Result</text>
  <text data-id="output" x="1090" y="250" text-anchor="middle" class="sub">Object value</text>

  <path data-from="source" data-to="parser" d="M210,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="parser" data-to="compiler" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="compiler" data-to="native" d="M690,60 L760,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="compiler" data-to="wasm" d="M690,60 L711,60 Q725,60 725,74 L725,134 Q725,148 739,148 L760,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="compiler" data-to="typed" d="M690,60 L711,60 Q725,60 725,74 L725,222 Q725,236 739,236 L760,236" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="compiler" data-to="boxed" d="M690,60 L711,60 Q725,60 725,74 L725,310 Q725,324 739,324 L760,324" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="compiler" data-to="tree" d="M690,60 L711,60 Q725,60 725,74 L725,398 Q725,412 739,412 L760,412" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <text data-from="compiler" data-to="tree" x="719" y="408" text-anchor="end" class="sub edge-label">fallback</text>
  <path data-from="native" data-to="output" d="M940,60 L956,60 Q970,60 970,74 L970,222 Q970,236 984,236 L1000,236" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="wasm" data-to="output" d="M940,148 L956,148 Q970,148 970,162 L970,222 Q970,236 984,236 L1000,236" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="typed" data-to="output" d="M940,236 L1000,236" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="boxed" data-to="output" d="M940,324 L956,324 Q970,324 970,310 L970,250 Q970,236 984,236 L1000,236" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="tree" data-to="output" d="M940,412 L956,412 Q970,412 970,398 L970,250 Q970,236 984,236 L1000,236" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="605" y="462" text-anchor="middle" class="sub">go-joker — five execution tiers selected per expression</text>
</svg>
