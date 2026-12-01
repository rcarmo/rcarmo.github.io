---
id: go-system-one
repo: rcarmo/go-system-one
section: ai-ml
status: experimental
created: 2026-09-22
logo: assets/logos-opt/go-system-one.svg
tagline: Local finite-choice decisions with Gemma -- yes/no probabilities, named choices and ordered scores in Go.
---

## About
Go System One uses Gemma 4 12B to answer questions with a fixed set of allowed outcomes: yes/no probabilities, named choices and ordered scores. Given a support ticket, for example, it can estimate whether it is urgent, pick a team and score its severity, returning a probability distribution over the allowed answers.

It applies a Jev-like decision interface to a pinned Gemma checkpoint; it does not load Jev weights or claim parity with a released Jev model. Inference runs in a native Go runtime, on CPU with SIMD or on NVIDIA GPUs through hand-tuned PTX kernels loaded via the driver API, without cgo, llama.cpp or a CUDA toolkit. On an RTX 3060 the pinned benchmark request has a median of 72.80 ms. Model files are downloaded separately under the Gemma licence.

## How it works
The caller supplies context, instructions and the allowed answers. The server validates the request and compiles those answers into a tree of token sequences, and Gemma scores only the paths in that tree, reusing prompt state and shared prefixes.

Scores are normalised over the supplied candidates. A choice returns the winning label and its distribution; an ordered score returns the expected level, which can be fractional; a `noul` question returns the probability of yes. These are the model's preferences among the allowed answers and are not calibrated against real-world correctness. Confidence values follow a public approximation whose parity with TypeSafe's is unverified.

## Features
### Typed questions
`POST /v1/systemone` accepts one state and TypeSafe-style `noul`, `choice` or `score` questions, including structured descriptions of the choices.

### Batch decisions
`POST /v1/decision` evaluates independent contexts against boolean and enum fields, with automatic or explicit tree scoring.

### Native Go inference
CPU/SIMD and NVIDIA execution for the pinned Gemma checkpoint, checked against a CPU oracle and llama.cpp reference results.

### Browser playground
An embedded web UI for both APIs, showing answers, candidate distributions and request timings.

## Gallery
- [Decision playground](assets/screenshots/go-system-one/playground.png) -- Noul, Choice and Score results with candidate probabilities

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

  <rect data-id="request" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="request" x="120" y="56" text-anchor="middle" class="label">HTTP request</text>
  <text data-id="request" x="120" y="74" text-anchor="middle" class="sub">State + allowed answers</text>

  <rect data-id="candidates" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="candidates" x="360" y="56" text-anchor="middle" class="label">Candidate tree</text>
  <text data-id="candidates" x="360" y="74" text-anchor="middle" class="sub">Validate + tokenise</text>

  <rect data-id="scorer" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="scorer" x="600" y="56" text-anchor="middle" class="label">Gemma scoring</text>
  <text data-id="scorer" x="600" y="74" text-anchor="middle" class="sub">CPU/SIMD or NVIDIA PTX</text>

  <rect data-id="answers" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="answers" x="840" y="56" text-anchor="middle" class="label">Typed answers</text>
  <text data-id="answers" x="840" y="74" text-anchor="middle" class="sub">Choice, score or P(yes)</text>

  <path data-from="request" data-to="candidates" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="candidates" data-to="scorer" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="scorer" data-to="answers" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="480" y="110" text-anchor="middle" class="sub">Constrained candidate scoring with Gemma</text>
</svg>
