---
section: cloud-infra
status: experimental
created: 2025-11-22
tagline: Transcribe audio and video with Azure Speech batch transcription, with speaker attribution and optional WebVTT.
---

## About
`transcribe.py` is a command-line helper that uploads audio to Azure Storage and runs Azure Speech-to-Text batch transcription with speaker attribution. It writes normalised JSON and, optionally, a WebVTT subtitle file. It is meant for longer recordings where Azure's server-side speaker metadata is useful.

## How it works
Any input that is not already 16 kHz mono PCM WAV (MP3, AAC podcasts, MP4 video and so on) is converted with `ffmpeg` first. The script uploads the audio to a temporary blob container, submits a batch transcription job with time-limited SAS URLs, and turns the result into segments with timestamps and speakers. Credentials come from the environment or a `.env` file; the storage container is removed afterwards unless `--keep-artifacts` is set.

## Features
### 🎙️ Media file input
Anything `ffmpeg` can decode, including audio tracks from video files.

### 🗣️ Speaker attribution
`--min-speakers` and `--max-speakers` hint at the number of voices (2 to 10 by default), and `--languages` takes several locales.

### 🎬 WebVTT subtitle export
`--vtt-output` writes per-phrase subtitles alongside the JSON transcript.

### 🔁 Offline conversion
`--json-input` converts a transcription JSON already downloaded from Azure into the same segments and WebVTT, without credentials or API calls.

### 📦 Small Python script
One script plus the Azure Speech and Blob Storage SDKs, `python-dotenv` and `requests`.

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 202">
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
  <rect width="960" height="202" class="bg" rx="8"/>

  <rect data-id="media-file" x="30" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="media-file" x="120" y="56" text-anchor="middle" class="label">Media file</text>
  <text data-id="media-file" x="120" y="74" text-anchor="middle" class="sub">MP4 / MOV / MP3 / MKV</text>

  <rect data-id="ffmpeg" x="270" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="ffmpeg" x="360" y="56" text-anchor="middle" class="label">ffmpeg</text>
  <text data-id="ffmpeg" x="360" y="74" text-anchor="middle" class="sub">extract 16 kHz mono WAV</text>

  <rect data-id="azure-speech" x="510" y="30" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="azure-speech" x="600" y="56" text-anchor="middle" class="label">Azure Speech</text>
  <text data-id="azure-speech" x="600" y="74" text-anchor="middle" class="sub">batch transcription</text>

  <rect data-id="transcript" x="750" y="30" width="180" height="60" rx="8" class="box-teal"/>
  <text data-id="transcript" x="840" y="56" text-anchor="middle" class="label">Transcript data</text>
  <text data-id="transcript" x="840" y="74" text-anchor="middle" class="sub">normalised JSON</text>

  <rect data-id="subtitles" x="750" y="118" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="subtitles" x="840" y="144" text-anchor="middle" class="label">Subtitles</text>
  <text data-id="subtitles" x="840" y="162" text-anchor="middle" class="sub">optional WebVTT</text>

  <path data-from="media-file" data-to="ffmpeg" d="M210,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="ffmpeg" data-to="azure-speech" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="azure-speech" data-to="transcript" d="M690,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="azure-speech" data-to="subtitles" d="M690,52 L706,52 Q720,52 720,66 L720,134 Q720,148 734,148 L750,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="480" y="198" text-anchor="middle" class="sub">batch transcription returns speaker-attributed JSON and optional WebVTT</text>
</svg>
