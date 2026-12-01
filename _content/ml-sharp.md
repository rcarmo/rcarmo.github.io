---
section: ai-ml
status: active
created: 2025-12-16
tagline: A fork of Apple's SHARP with an Apple Silicon fallback for making parallax swipe videos from a single image.
logo: assets/logos-opt/ml-sharp.gif
---

## About
A fork of [apple/ml-sharp](https://github.com/apple/ml-sharp), Apple's SHARP model, which predicts 3D Gaussian splats from a single image. The fork adds an Apple Silicon (MPS) fallback for the demo video generation and a small web app that takes one image and produces a left-to-right "swipe" video.

Related background: [AI image generation](https://taoofmac.com/space/ai/image).

## How it works
`sharp predict` runs the upstream pipeline and writes 3D Gaussian splats as `.ply` files. Rendering a camera trajectory from those splats uses gsplat, which needs a CUDA GPU.

On macOS with MPS, or on CPU, the web demo instead takes the depth map from SHARP's monocular-depth sub-network and warps the image with it to approximate the parallax. On CUDA it predicts the Gaussians and renders a real camera trajectory. `sharp web` starts the app on port 8000.

## Features
### 🍎 Apple Silicon fallback
Swipe videos on Macs through PyTorch MPS, or on CPU, without CUDA.

### 🗺️ Depth-parallax warp
Uses SHARP's own depth output to drive the parallax when gsplat is unavailable.

### 🖥️ Web demo
A FastAPI app for uploading an image and downloading the resulting video.

### 🔭 Upstream CLI
`sharp predict` and `sharp render` work as in Apple's repository, producing `.ply` splats compatible with public 3DGS renderers.

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 728 202">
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
  <rect width="728" height="202" class="bg" rx="8"/>

  <rect data-id="input" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="input" x="120" y="56" text-anchor="middle" class="label">Input image</text>
  <text data-id="input" x="120" y="74" text-anchor="middle" class="sub">single RGB frame</text>

  <rect data-id="weights" x="30" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="weights" x="120" y="144" text-anchor="middle" class="label">SHARP weights</text>
  <text data-id="weights" x="120" y="162" text-anchor="middle" class="sub">Apple checkpoint</text>

  <rect x="262" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="pipeline" x="274" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="pipeline" x="364" y="56" text-anchor="middle" class="label">macOS fallback</text>
  <text data-id="pipeline" x="364" y="74" text-anchor="middle" class="sub">PyTorch + MPS</text>
  <rect data-id="anchor" x="278" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="anchor" x="319" y="119" text-anchor="middle" class="label" style="font-size:11px">SHARP depth</text>
  <text data-id="anchor" x="319" y="133" text-anchor="middle" class="sub" style="font-size:9px">monocular map</text>
  <rect data-id="fuse" x="368" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="fuse" x="409" y="119" text-anchor="middle" class="label" style="font-size:11px">Parallax warp</text>
  <text data-id="fuse" x="409" y="133" text-anchor="middle" class="sub" style="font-size:9px">camera sweep</text>

  <rect data-id="output" x="518" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="output" x="608" y="56" text-anchor="middle" class="label">Swipe video</text>
  <text data-id="output" x="608" y="74" text-anchor="middle" class="sub">depth parallax</text>

  <path data-from="input" data-to="pipeline" d="M210,60 L274,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="weights" data-to="pipeline" d="M210,148 L228,148 Q242,148 242,134 L242,66 Q242,52 256,52 L274,52" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="pipeline" data-to="output" d="M454,60 L518,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="364" y="198" text-anchor="middle" class="sub">SHARP depth drives a local parallax-video fallback on Apple Silicon</text>
</svg>
