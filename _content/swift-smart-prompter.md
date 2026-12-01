---
section: apple
status: active
created: 2026-09-06
logo: assets/logos-opt/swift-smart-prompter.png
tagline: Local macOS meeting prompts from on-device transcription, talking points and Apple Intelligence.
---

## About
Smart Prompter listens during video calls, follows a script of talking points and suggests a short next response. A floating cue panel sits above the call while the main window holds the script, live transcripts and manual corrections. It started as a small demo of what Apple's on-device speech and language models can do on relatively low-end hardware, and grew from there.

It needs macOS 26, with Apple Intelligence enabled for the contextual suggestions. No cloud API or account is required, and audio and transcripts are not written to disk.

## How it works
ScreenCaptureKit captures the microphone and system audio as separate streams, and on-device speech recognition labels them "You" and "Call". Everyone on the other side of the call is therefore labelled "Call"; individual remote participants are not identified.

The app compares the transcript with the talking points and tracks which ones have been covered, using lemmatisation where macOS provides it and fuzzy keyword matching otherwise. When the Apple Intelligence model is available it also classifies coverage and writes the suggested response; without it, the cue panel shows the next uncovered point. If the script and the conversation are in different languages, the topics are translated once at the start of a session with an installed on-device translation pair.

## Features
### Floating cue panel
A semi-opaque panel that can be moved and resized, keeping the next prompt above the call window.

### On-device transcription
Separate microphone and system-audio transcripts from the selected on-device speech recogniser.

### Contextual suggestions
Apple Intelligence suggests a short next response from the conversation and the remaining talking points.

### Manual agenda control
Click a topic to mark or unmark it. Unchecking an automatically covered item keeps it uncovered for the rest of that session.

### Speech languages
Pick an installed speech model or download another supported language from the app.

### Script translation
Topics written in another language are translated on-device, falling back to the originals when no translation model is installed.

## Gallery
- [Smart Prompter](assets/screenshots/swift-smart-prompter.png) -- Floating cue panel and active talking points

## Posts
- [Swift 6.4 Released](https://taoofmac.com/space/links/2026/09/15/1843) — 2026-09-15
- [Notes for August 29–September 5](https://taoofmac.com/space/notes/2026/09/05/2100) — 2026-09-05

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 968 178">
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
  <rect width="968" height="178" class="bg" rx="8"/>

  <rect x="22" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="audio" x="34" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="audio" x="124" y="64" text-anchor="middle" class="label">Call audio</text>
  <rect data-id="mic" x="38" y="98" width="82" height="48" rx="6" class="box"/>
  <text data-id="mic" x="79" y="126" text-anchor="middle" class="label" style="font-size:11px">Microphone</text>
  <rect data-id="system" x="128" y="98" width="82" height="48" rx="6" class="box"/>
  <text data-id="system" x="169" y="126" text-anchor="middle" class="label" style="font-size:11px">System audio</text>

  <rect data-id="speech" x="278" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="speech" x="368" y="64" text-anchor="middle" class="label">Speech recognition</text>

  <rect data-id="coverage" x="518" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="coverage" x="608" y="64" text-anchor="middle" class="label">Talking points</text>

  <rect data-id="cue" x="758" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="cue" x="848" y="64" text-anchor="middle" class="label">Floating cue</text>

  <path data-from="audio" data-to="speech" d="M214,60 L278,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="speech" data-to="coverage" d="M458,60 L518,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="coverage" data-to="cue" d="M698,60 L758,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="484" y="174" text-anchor="middle" class="sub">On-device call transcription and meeting prompts</text>
</svg>
