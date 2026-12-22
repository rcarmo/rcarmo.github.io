---
id: qwen4-zhouyi-engine
repo: rcarmo/qwen4-zhouyi-engine
section: ai-ml
status: experimental
created: 2026-12-21
logo: assets/logos-opt/qwen4-zhouyi-engine.png
favicon: assets/logos-opt/qwen4-zhouyi-engine-favicon.svg
tagline: Standalone pure-C Qwen4-35B-A3B engine and OpenAI server for Zhouyi v3 NPU and Armv9.2 SVE2.
---

## About
`qwen4-zhouyi-engine` is a standalone C inference engine and OpenAI-compatible HTTP/SSE server for [`Qwen4-35B-A3B`](https://huggingface.co/ggml-org/Qwen4-35B-A3B-GGUF) (`qwen4exp`) on the CIX P1 / Sky1 SoC in the Minisforum MS-R1, pairing Armv9.2 Cortex-A720 SVE2 performance cores with the Arm China Zhouyi v3 NPU (`/dev/aipu`). It links only `libc`, `libm`, `pthread` and `libgomp` at runtime -- reading 3-shard GGUF v3 weights via `MAP_SHARED` `mmap`, assembling Zhouyi X2 VLIW kernels in C and driving `/dev/aipu` through direct `ioctl` calls, with my [llama-cpp](llama-cpp) fork used offline as a numerical oracle.

## How it works
Prompt prefill compiles 128-bit Zhouyi X2 VLIW instruction bundles (`q2k`, `q8f`, `f16`) in C and schedules 13-task TCB chains across the NPU's 12 TECs. Up to 720 routed `Q2_K` and `Q4_K` expert bundles and 256 dense `Q8_0` projection slots stay resident in zero-copy ASID0 memory, while an asynchronous worker overlaps 75 to 80 per cent of dense and MoE prefill tiles against SVE2 CPU work and `BT = 64` WY-chunked Gated Delta-Net updates (`39.9` to `43.6 tok/s` at `1.3K` tokens).

Single-stream generation runs on the Cortex-A720 SVE2 cores, where width-1 decode outperforms NPU dispatch over `43 GB/s` LPDDR5. A 2-bit coarse head (`output_q2h`, `151.5 MiB`) with exact `Q8_0` top-256 rescoring drives two-step `MTP2` (`blk.40` re-quantised to `Q4_K` at load) alongside Ranked Adaptive N-Gram (`6/127`) speculation, reaching `15.2` to `17.8 tok/s` (`11.2` to `11.9 tok/s` target-only, up from `7.7 tok/s` in `llama.cpp`). Refcounted 2 MiB Copy-on-Write recurrent slabs and IEEE `FP16` QSA caches export multi-offset checkpoints in one unsplit pass, preserve divergent sibling KV tails and pin tool-loop base states for [Pi](https://pi.dev) and [dip](dip) (`99.2` to `99.5%` tool-turn cache hits).

## Features
### Pure-C Zhouyi X2 VLIW prefill
Generates 128-bit TEC bundles and 32-byte DMA descriptors in C, running fused single-launch `gate + up` `Q2_K` kernels and `q4m` `down` projections directly from ASID0 (`5.84 ms` warm 24-row mixed MoE) with `/dev/aipu` timeout quarantine and SVE2 fallback.

### Hybrid qwen4exp trunk
Implements four-stream Hyper-Connections, Block-1 PLE with a 4-way Engram cache, 30 `BT = 64` WY-factored Gated Delta-Net layers, 10 register-tiled 8:1 GQA Causal QSA layers with `O(N)` quickselect indexing and Top-8 routed plus shared MoE experts.

### 2-bit rescored MTP2 and N-Gram decode
Shares trunk `mmap` pages, re-quantises `blk.40` experts to `Q4_K` via `MADV_DONTNEED`, pairs `output_q2h` top-256 rescoring with Ranked Adaptive N-Gram (`6/127`) drafting and fast-forwards partial accepts without extra matrix multiplications.

### CoW slabs and branched prefix caching
Snapshots 30-layer recurrent states in `O(1)` via 2 MiB Copy-on-Write slabs, preserves lazy `FP16` divergent KV suffixes across sibling branches (`vllm#75424`) and applies reasoning-aware `WITHIN_TOOL_LOOP` eviction (`vllm#75697`).

### OpenAI server, Pi provider and Web UI
Streams `/v1/chat/completions` with `<think>` to `reasoning_content` splitting, XML tool-call parsing, deterministic token-ID replay for multi-turn coding loops and a vendored Llama Chat interface on port `9932`.

### Dynamic hardware discovery
Detects heterogeneous Armv9.2 performance cores, SVE2/FP16/BF16 capabilities and physical RAM budgets from `sysfs` at startup, backed by offline shard, sanitiser and `/dev/aipu` replay checks.

## Posts
- [2026 In Review](https://taoofmac.com/space/blog/2026/12/19/1932) — 2026-12-19
- [Notes for December 13-18](https://taoofmac.com/space/notes/2026/12/18/2203) — 2026-12-18
- [A Quick Note on Qwen4-35B-A3B](https://taoofmac.com/space/notes/2026/12/06/1631) — 2026-12-06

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
  <text data-id="client" x="120" y="56" text-anchor="middle" class="label">Pi / OpenAI client</text>
  <text data-id="client" x="120" y="74" text-anchor="middle" class="sub">HTTP · SSE · tool IDs</text>

  <rect data-id="webui" x="30" y="118" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="webui" x="120" y="144" text-anchor="middle" class="label">Llama Chat UI</text>
  <text data-id="webui" x="120" y="162" text-anchor="middle" class="sub">Thinking · live tok/s</text>

  <rect data-id="server" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="server" x="360" y="56" text-anchor="middle" class="label">engine_server</text>
  <text data-id="server" x="360" y="74" text-anchor="middle" class="sub">Session · prefix cache</text>

  <rect data-id="gguf" x="270" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="gguf" x="360" y="144" text-anchor="middle" class="label">GGUF v3 + MTP</text>
  <text data-id="gguf" x="360" y="162" text-anchor="middle" class="sub">mmap · Q2_K / Q4_K / Q8_0</text>

  <rect data-id="npu" x="510" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="npu" x="600" y="56" text-anchor="middle" class="label">Zhouyi v3 NPU</text>
  <text data-id="npu" x="600" y="74" text-anchor="middle" class="sub">X2 VLIW · ASID0 prefill</text>

  <rect data-id="cow" x="510" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="cow" x="600" y="144" text-anchor="middle" class="label">CoW + FP16 KV</text>
  <text data-id="cow" x="600" y="162" text-anchor="middle" class="sub">2 MiB GDN · branched tails</text>

  <rect data-id="decode" x="750" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="decode" x="840" y="56" text-anchor="middle" class="label">SVE2 + MTP2</text>
  <text data-id="decode" x="840" y="74" text-anchor="middle" class="sub">A720 · q2h + N-Gram</text>

  <rect data-id="stream" x="990" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="stream" x="1080" y="56" text-anchor="middle" class="label">Token stream</text>
  <text data-id="stream" x="1080" y="74" text-anchor="middle" class="sub">SSE · reasoning · tools</text>

  <path data-from="client" data-to="server" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="webui" data-to="server" d="M210,148 L226,148 Q240,148 240,134 L240,74 Q240,60 254,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="server" data-to="npu" d="M450,60 L510,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="gguf" data-to="npu" d="M450,148 L466,148 Q480,148 480,134 L480,74 Q480,60 494,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="npu" data-to="decode" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="cow" data-to="decode" d="M690,148 L706,148 Q720,148 720,134 L720,74 Q720,60 734,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="decode" data-to="stream" d="M930,60 L990,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="600" y="198" text-anchor="middle" class="sub">Cooperative Zhouyi v3 NPU prefill and Armv9.2 SVE2 speculative decode on CIX P1</text>
</svg>
