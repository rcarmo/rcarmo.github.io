---
section: ai-ml
status: active
created: 2026-01-15
tagline: Pure Go GTE-Small text embeddings with hand-written SIMD kernels.
---

## About
A pure Go implementation of the [GTE-Small](https://huggingface.co/thenlper/gte-small) text embedding model, ported from [antirez/gte-pure-C](https://github.com/antirez/gte-pure-C). It produces 384-dimensional, L2-normalised embeddings for similarity search and clustering.

The default build is a single static binary without cgo. Matrix operations use hand-written SIMD assembly (AVX2+FMA on amd64, NEON on arm64) instead of gonum, and the inference path neither starts goroutines nor allocates more than once per embedding. An embedding takes about 10 ms on an i7-12700 and 20 ms on a CIX P1 arm64 board.

## Motivation
This followed [`asterisk`](asterisk-embedding-model) and gave me a reason to work with Go assembly. Non-GPU performance still falls short of what I wanted. Comparing SIMD and NVIDIA execution taught me enough to start [`go-pherence`](go-pherence), even though my potato RTX3060 provides barely any speedup.

I'm pretty happy with it, and it was a great learning experience even if I haven't yet sorted out the vector database I will be using it with.

## How it works
Like Salvatore's original, it loads a GTE-Small model converted from the Hugging Face weights by a Python script, tokenises input with a WordPiece tokeniser, runs the encoder layers through the SIMD kernels and returns a mean-pooled, L2-normalised `[]float32`. Profiling led me away from the `gonum` BLAS implementation AI had suggested and towards kernels that avoid goroutine and allocation overhead: gonum made 1,404 allocations per embedding against one here.

An optional OpenBLAS build through cgo lowers average latency to about 5.5 ms on amd64 at the cost of a dynamic binary. A Q4-quantised model shrinks the weights from 63 MB to 20 MB and keeps rank ordering, but is several times slower because the FP32 weights already fit in L3 cache.

## Features
### 🔢 384-dim embeddings
L2-normalised vectors for cosine similarity, with `Embed`, `EmbedBatch` and a parallel batch call.

### ⚡ Hand-written SIMD
AVX2+FMA on amd64 and NEON on arm64: matrix multiplication, dot product, Q4 dequantisation and packed transpose kernels in Go assembly.

### 🧊 1 allocation per embed
The one allocation lowers uppercase tokens; all-lowercase input allocates nothing.

### 📉 Flat latency
With no goroutine churn, garbage collection pressure stays around 700 bytes/s at 100 queries per second. Batching 100 texts cuts p99 latency further.

### 📦 Static binary
`make` builds a self-contained binary with no C dependencies for amd64 or arm64.

## Gallery
- [Optimization results](assets/screenshots/go-gte/optimization-results.svg) — 4-phase optimization from baseline to SIMD
- [Jitter plot](assets/screenshots/go-gte/jitter-plot.svg) — 5000-embed jitter across discrete and batched modes
- [Batch latency](assets/screenshots/go-gte/batch-latency.svg) — batch size vs latency scaling
- [GOGC comparison](assets/screenshots/go-gte/gogc-comparison.svg) — GC pressure under different GOGC settings

## Posts
- [Notes for April 27 – May 3](https://taoofmac.com/space/notes/2026/05/03/2200) — 2026-05-03

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 818 202">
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
  <rect width="818" height="202" class="bg" rx="8"/>

  <rect data-id="text" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="text" x="120" y="56" text-anchor="middle" class="label">Input text</text>
  <text data-id="text" x="120" y="74" text-anchor="middle" class="sub">query or document</text>

  <rect data-id="weights" x="30" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="weights" x="120" y="144" text-anchor="middle" class="label">Model file</text>
  <text data-id="weights" x="120" y="162" text-anchor="middle" class="sub">.gtemodel FP32 or Q4</text>

  <rect x="262" y="22" width="294" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="pipeline" x="319" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="pipeline" x="409" y="56" text-anchor="middle" class="label">Embed pipeline</text>
  <text data-id="pipeline" x="409" y="74" text-anchor="middle" class="sub">AVX2+FMA or NEON</text>
  <rect data-id="tok" x="278" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="tok" x="319" y="119" text-anchor="middle" class="label" style="font-size:11px">Tokeniser</text>
  <text data-id="tok" x="319" y="133" text-anchor="middle" class="sub" style="font-size:9px">WordPiece</text>
  <rect data-id="attn" x="368" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="attn" x="409" y="119" text-anchor="middle" class="label" style="font-size:11px">Encoder</text>
  <text data-id="attn" x="409" y="133" text-anchor="middle" class="sub" style="font-size:9px">SIMD matmul</text>
  <rect data-id="pool" x="458" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="pool" x="499" y="119" text-anchor="middle" class="label" style="font-size:11px">Mean pool</text>
  <text data-id="pool" x="499" y="133" text-anchor="middle" class="sub" style="font-size:9px">L2 normalise</text>

  <rect data-id="embedding" x="608" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="embedding" x="698" y="56" text-anchor="middle" class="label">384-dim vector</text>
  <text data-id="embedding" x="698" y="74" text-anchor="middle" class="sub">similarity · clustering</text>

  <path data-from="text" data-to="pipeline" d="M210,60 L319,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="weights" data-to="pipeline" d="M210,148 L251,148 Q265,148 265,134 L265,74 Q265,60 279,60 L319,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="pipeline" data-to="embedding" d="M499,60 L608,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="409" y="198" text-anchor="middle" class="sub">Pure Go GTE-Small: single static binary, one allocation per embedding</text>
</svg>
