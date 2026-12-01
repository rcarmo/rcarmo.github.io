---
id: llama-cpp
repo: rcarmo/llama-cpp
section: ai-ml
status: active
created: 2026-06-09
logo: assets/logos-opt/llama-cpp.png
tagline: llama.cpp fork tuned and measured for long-context local inference on Intel and SpaceMIT K3 hardware.
---

## About
This [`llama.cpp`](https://github.com/ggml-org/llama.cpp) fork focuses on long-context local inference on two hardware platforms: a LattePanda Sigma with an Intel Core i5-1340P, and SpaceMIT K3 boards with RVV and IME acceleration.

The work covers CPU tuning, model loading and platform-specific kernels. A change is only enabled if the complete model or service does not regress, since faster individual kernels do not always make inference faster.

## How it works
On the Sigma, a native Clang build runs memory-mapped GGUF models with model compute pinned to the eight P-core threads; adding the E-cores reduces generation throughput. The boot-enabled service runs Gemma 4 E4B: Iris Xe handles cold prompt prefill through Vulkan, then hands the K/V cache to the CPU without copying it, and the CPU generates with an MTP assistant. It serves one conversation at a time on an OpenAI-compatible endpoint that Pi uses.

The K3 backend adds RVV kernels, IME1/IME2 dispatch, TCM staging, AI-core affinity and load-time weight repacking. These paths are checked for output correctness and complete-model throughput.

## Features
### Intel local provider
Gemma 4 E4B with MTP is the only boot-enabled model. Ornith, Qwen and Maple profiles are validated but disabled, kept for explicit tests or rollback.

### Long-context validation
Tests cover long prompts and KV-cache reuse with Gemma, Ornith and Qwen.

### Expert I/O
Router-aware prefetching maps selected GGUF expert ranges, checks page residency and advises only nonresident data under bounded policy.

### Speculative decoding
An assistant model proposes tokens for the target model to verify, with checkpoint restoration for rejected proposals.

### SpaceMIT backend
Adds RVV, IME and TCM paths, quantised-weight repacking, routed-MoE handling and optional compact-IQ tile caching.

### GPU limits
Iris Xe is only used for Gemma's cold prefill. Full and partial generation offload through Vulkan or SYCL was slower than the CPU or failed correctness checks on the Sigma.

## Posts
- [The LattePanda Sigma](https://taoofmac.com/space/reviews/2026/09/13/1700) — 2026-09-13
- [Notes for August 9–16](https://taoofmac.com/space/notes/2026/08/16/1900) — 2026-08-16
- [Maple-Preview](https://taoofmac.com/space/links/2026/08/05/0909) — 2026-08-05
- [Squeezing Open Models At Scale](https://taoofmac.com/space/links/2026/08/04/1335) — 2026-08-04
- [My AI Model Tier List for mid-2026](https://taoofmac.com/space/blog/2026/07/11/1500) — 2026-07-11

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 202">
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
  <rect width="1200" height="202" class="bg" rx="8"/>

  <rect data-id="client" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="client" x="120" y="56" text-anchor="middle" class="label">Pi client</text>
  <text data-id="client" x="120" y="74" text-anchor="middle" class="sub">OpenAI-compatible API</text>

  <rect data-id="service" x="270" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="service" x="360" y="56" text-anchor="middle" class="label">Local provider</text>
  <text data-id="service" x="360" y="74" text-anchor="middle" class="sub">one conversation</text>

  <rect data-id="prefill" x="510" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="prefill" x="600" y="56" text-anchor="middle" class="label">Iris Xe prefill</text>
  <text data-id="prefill" x="600" y="74" text-anchor="middle" class="sub">Vulkan · K/V hand-off</text>

  <rect data-id="models" x="510" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="models" x="600" y="144" text-anchor="middle" class="label">GGUF models</text>
  <text data-id="models" x="600" y="162" text-anchor="middle" class="sub">mmap · target + MTP</text>

  <rect data-id="decode" x="750" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="decode" x="840" y="56" text-anchor="middle" class="label">CPU MTP decode</text>
  <text data-id="decode" x="840" y="74" text-anchor="middle" class="sub">8 P-core threads</text>

  <rect data-id="k3" x="750" y="118" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="k3" x="840" y="144" text-anchor="middle" class="label">SpaceMIT K3</text>
  <text data-id="k3" x="840" y="162" text-anchor="middle" class="sub">RVV · IME · TCM</text>

  <rect data-id="result" x="990" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="result" x="1080" y="56" text-anchor="middle" class="label">Response</text>
  <text data-id="result" x="1080" y="74" text-anchor="middle" class="sub">SSE · telemetry</text>

  <path data-from="client" data-to="service" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="service" data-to="prefill" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="prefill" data-to="decode" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="decode" data-to="result" d="M930,60 L990,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="models" data-to="decode" d="M690,148 L706,148 Q720,148 720,134 L720,74 Q720,60 734,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="models" data-to="k3" d="M690,148 L750,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="600" y="198" text-anchor="middle" class="sub">Gemma service on the Sigma, plus the SpaceMIT K3 backend</text>
</svg>
