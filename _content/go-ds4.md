---
id: go-ds4
repo: rcarmo/go-ds4
section: ai-ml
status: active
created: 2026-05-08
logo: assets/logos-opt/go-ds4.png
tagline: Go inference engine for large sparse MoE models such as DeepSeek V4 Flash, with CPU and GPU backends.
---

## About
go-ds4 is a Go port of antirez's DS4 C inference engine for large sparse mixture-of-experts models such as DeepSeek V4 Flash, a 128GB model with 43 layers and 256 routed experts. It can be used as a Go package, an interactive chat CLI or an OpenAI-compatible HTTP server, and is a playground for making inference on that class of model practical on commodity hardware.

The default CPU, CUDA and Vulkan build is pure Go with no cgo. The CUDA and Vulkan backends target Linux with discrete GPUs. An experimental Metal backend, which does need cgo, studies whether memory-mapped streaming and compact expert caches can run the model on Macs with less than 128GB of RAM.

## How it works
Model weights are memory-mapped from a GGUF file. Each layer runs Multi-head Latent Attention and then routes each token to its top 4 or 6 experts, with the expert projections in 2-bit quantised formats. Quantised dot products use hand-written AVX2 and NEON assembly in Go's own assembler syntax; with `-gpu`, routed experts run on CUDA or Vulkan instead. The CLI and the server share the same engine.

The README lists decode speeds of about 1 to 2 tokens per second on an i7-12700, with or without an RTX 3060, and about 2 to 4 tokens per second on a 36GB M3 Max with Metal. The Metal path is a research backend, not a practical interactive one.

## Features
### ⚡ SIMD kernels
AVX2+FMA and NEON assembly for the quantised dot products and normalisation, built by the Go toolchain without an external assembler.

### 🖥 GPU backends
Optional CUDA and Vulkan paths, plus an experimental Metal backend behind a build tag.

### 🦙 Sparse MoE models
DeepSeek V4 Flash with top-6 expert routing, or top-4 with `-fast`.

### 🌐 OpenAI-compatible API
`ds4server` exposes `/v1/chat/completions` for local experiments with OpenAI-style clients.

### 📦 Go build
`go build ./cmd/ds4chat` builds the CLI with no mandatory C/C++ runtime.

### 🗺 Memory-mapped weights
Weights are read through `mmap` instead of being copied into a loading buffer; inference still has to page the required parts in from storage.

## Posts
- [My AI Model Tier List for mid-2026](https://taoofmac.com/space/blog/2026/07/11/1500) — 2026-07-11
- [Notes for May 3-10](https://taoofmac.com/space/notes/2026/05/10/1433) — 2026-05-10
- [The Local AI Moat](https://taoofmac.com/space/blog/2026/05/09/2130) — 2026-05-09

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 968 202">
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
  <rect width="968" height="202" class="bg" rx="8"/>

  <rect data-id="model" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="model" x="120" y="56" text-anchor="middle" class="label">GGUF weights</text>
  <text data-id="model" x="120" y="74" text-anchor="middle" class="sub">DeepSeek V4 Flash · 128 GB</text>

  <rect x="262" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="engine" x="274" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="engine" x="364" y="56" text-anchor="middle" class="label">Inference engine</text>
  <text data-id="engine" x="364" y="74" text-anchor="middle" class="sub">43 transformer layers</text>
  <rect data-id="attn" x="278" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="attn" x="319" y="119" text-anchor="middle" class="label" style="font-size:11px">MLA</text>
  <text data-id="attn" x="319" y="133" text-anchor="middle" class="sub" style="font-size:9px">latent attention</text>
  <rect data-id="moe" x="368" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="moe" x="409" y="119" text-anchor="middle" class="label" style="font-size:11px">MoE experts</text>
  <text data-id="moe" x="409" y="133" text-anchor="middle" class="sub" style="font-size:9px">top-4 or top-6</text>

  <rect data-id="cpu" x="518" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="cpu" x="608" y="56" text-anchor="middle" class="label">CPU kernels</text>
  <text data-id="cpu" x="608" y="74" text-anchor="middle" class="sub">AVX2 · NEON assembly</text>

  <rect data-id="gpu" x="518" y="118" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="gpu" x="608" y="144" text-anchor="middle" class="label">GPU backends</text>
  <text data-id="gpu" x="608" y="162" text-anchor="middle" class="sub">CUDA · Vulkan · Metal</text>

  <rect data-id="out" x="758" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="out" x="848" y="56" text-anchor="middle" class="label">CLI and server</text>
  <text data-id="out" x="848" y="74" text-anchor="middle" class="sub">ds4chat · ds4server</text>

  <path data-from="model" data-to="engine" d="M210,60 L274,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="model" data-to="engine" x="242" y="52" text-anchor="middle" class="sub edge-label">mmap</text>
  <path data-from="engine" data-to="cpu" d="M454,60 L518,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="engine" data-to="gpu" d="M454,52 L472,52 Q486,52 486,66 L486,134 Q486,148 500,148 L518,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="cpu" data-to="out" d="M698,60 L758,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="gpu" data-to="out" d="M698,148 L714,148 Q728,148 728,134 L728,66 Q728,52 742,52 L758,52" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="484" y="198" text-anchor="middle" class="sub">Sparse MoE inference in Go -- memory-mapped GGUF weights, CPU SIMD and optional GPU backends</text>
</svg>
