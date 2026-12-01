---
section: ai-ml
status: experimental
created: 2026-01-03
tagline: A compact 256-dimensional text embedding model for semantic search and clustering on CPUs.
logo: assets/logos-opt/asterisk-embedding-model.png
---

## About
Asterisk is a compact text embedding model based on a small Transformer encoder, producing 256-dimensional vectors. It is meant for semantic search, clustering and de-duplication on CPUs and low-resource hardware, without sending personal data to an external embedding service. It is not tuned for benchmark scores: it trades some accuracy for size and speed.

## Motivation
I wanted to try using vector search for the [`feed-summarizer`](feed-summarizer) de-dupe/grouping logic in useful time, as well as build a vector index for my ArchiveBox and Obsidian data without making millions of calls to an external provider with all of my personal data on it.

And I wanted it _fast_ and able to run on one of the low-power ARM SBCs I have around. I ended up going down a rabbit hole that preceded [`go-gte`](go-gte). Partway during the training process on my potato RTX3060, I decided that Go would be a great choice for both portability and maintainability (even if ARM NEON is still much slower than Intel chips).

## How it works
The architecture follows Andrew Semenov's [Asterisk*: Keep it Simple](https://arxiv.org/abs/2411.05691) paper: two layers, two attention heads, a 512-wide hidden layer and about 2.6M parameters, with a GPT-2 BPE tokenizer. Training pairs each summary in the NEWSROOM dataset (about 1.3M article-summary pairs) with the first paragraph of its article, and mixes an InfoNCE contrastive loss with knowledge distillation from `all-MiniLM-L6-v2`. The trained model is exported to ONNX and quantised to INT8.

## Features
### 🥧 Small on disk
The INT8 ONNX model is about 30MB and runs on CPU. Memory use is still high: ONNX Runtime plus the GPT-2 tokenizer takes over 700MB of RAM.

### 🎯 Distillation training
`DISTILL_ALPHA` sets the balance between contrastive loss and distillation from the teacher model. A full run takes two to three hours on a 12GB RTX3060.

### 📦 ONNX and GGUF
The `dist` folder ships the INT8 ONNX model and tokenizer, plus a Q8_0 GGUF conversion. The examples use ONNX Runtime from Python.

### 🔬 Reproducible pipeline
`make all` runs data preparation, teacher embeddings, training, export and vendoring. `make benchmark` measures latency and `make demo` ranks sample sentences by similarity.

## Posts
- [My Rube Goldberg RSS Pipeline](https://taoofmac.com/space/blog/2026/01/17/2130) — 2026-01-17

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

  <rect data-id="text-input" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="text-input" x="120" y="56" text-anchor="middle" class="label">Text input</text>
  <text data-id="text-input" x="120" y="74" text-anchor="middle" class="sub">sentence / query</text>

  <rect data-id="tokenizer" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="tokenizer" x="360" y="56" text-anchor="middle" class="label">Tokenizer</text>
  <text data-id="tokenizer" x="360" y="74" text-anchor="middle" class="sub">GPT-2 BPE</text>

  <rect data-id="encoder" x="510" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="encoder" x="600" y="56" text-anchor="middle" class="label">Asterisk encoder</text>
  <text data-id="encoder" x="600" y="74" text-anchor="middle" class="sub">2 layers · INT8 ONNX</text>

  <rect data-id="vector" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="vector" x="840" y="56" text-anchor="middle" class="label">256-dim</text>
  <text data-id="vector" x="840" y="74" text-anchor="middle" class="sub">vector</text>

  <path data-from="text-input" data-to="tokenizer" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="tokenizer" data-to="encoder" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <text data-from="tokenizer" data-to="encoder" x="480" y="54" text-anchor="middle" class="sub edge-label">tokens</text>
  <path data-from="encoder" data-to="vector" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="encoder" data-to="vector" x="720" y="54" text-anchor="middle" class="sub edge-label">embed</text>

  <text x="480" y="110" text-anchor="middle" class="sub">Compact sentence embeddings for semantic search, clustering and de-duplication</text>
</svg>
