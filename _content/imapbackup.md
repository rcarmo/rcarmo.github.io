---
section: libraries
status: maintained
created: 2013-10-24
tagline: A Python script for full, incremental backups of IMAP mailboxes to local mbox files.
---

## About
imapbackup is a Python script for creating full backups of IMAP mailboxes as standard `mbox` files. It was first published around 2007 to back up mailboxes that Mac OS X Mail.app handled inconsistently, and has since had contributions from people using it for systems administration. Each run copies every message from every folder, or a chosen subset, and skips messages it already has.

Related background: [Python](https://taoofmac.com/space/dev/python).

## How it works
The script connects over IMAP or IMAP over SSL (port 993 with `--ssl`) and only performs read operations: folders are selected read-only and messages fetched with `BODY.PEEK`. For each folder it scans the local mbox for existing `Message-Id` headers and appends only messages that are not there yet; messages without a `Message-Id` get a stable synthetic one so they are not copied twice.

There are three versions: `imapbackup.py` for Python 2.5+ (frozen, with optional gzip compression), `imapbackup38.py` for Python 3.8+, and the experimental `imapbackup312.py` for Python 3.12+, which drops built-in compression.

## Features
### 📬 Incremental copies
Re-runs append new messages to the existing mbox files instead of downloading everything again.

### 📁 One mbox per folder
Folder names become dotted file names, or a Thunderbird-style `.sbd` directory layout with `--thunderbird`. The files can be imported into Mail.app.

### 🔍 Folder selection
`--folders` and `--exclude-folders` limit the backup to part of the mailbox.

### 🍏 iCloud workaround
`--icloud` forces `BODY.PEEK` fetches for servers that would otherwise change message flags.

### 🐍 Standard library only
No dependencies beyond Python itself.

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 728 178">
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
  <rect width="728" height="178" class="bg" rx="8"/>

  <rect data-id="imap-server" x="30" y="30" width="180" height="60" rx="8" class="box-indigo"/>
  <text data-id="imap-server" x="120" y="56" text-anchor="middle" class="label">IMAP server</text>
  <text data-id="imap-server" x="120" y="74" text-anchor="middle" class="sub">IMAP or IMAP over SSL</text>

  <rect x="262" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="imapbackup" x="274" y="30" width="180" height="60" rx="8" class="box-teal"/>
  <text data-id="imapbackup" x="364" y="56" text-anchor="middle" class="label">imapbackup</text>
  <text data-id="imapbackup" x="364" y="74" text-anchor="middle" class="sub">read-only IMAP session</text>
  <rect data-id="scan" x="278" y="98" width="82" height="48" rx="6" class="box"/>
  <text data-id="scan" x="319" y="119" text-anchor="middle" class="label" style="font-size:11px">Scan mbox</text>
  <text data-id="scan" x="319" y="133" text-anchor="middle" class="sub" style="font-size:9px">Message-Ids</text>
  <rect data-id="fetch" x="368" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="fetch" x="409" y="119" text-anchor="middle" class="label" style="font-size:11px">Fetch new</text>
  <text data-id="fetch" x="409" y="133" text-anchor="middle" class="sub" style="font-size:9px">BODY.PEEK</text>

  <rect data-id="mbox" x="518" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="mbox" x="608" y="56" text-anchor="middle" class="label">Local mbox files</text>
  <text data-id="mbox" x="608" y="74" text-anchor="middle" class="sub">one file per folder</text>

  <path data-from="imap-server" data-to="imapbackup" d="M210,60 L274,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="imapbackup" data-to="mbox" d="M454,60 L518,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <text data-from="imapbackup" data-to="mbox" x="486" y="52" text-anchor="middle" class="sub edge-label">append</text>

  <text x="364" y="174" text-anchor="middle" class="sub">Incremental runs append only messages whose Message-Id is not already saved</text>
</svg>
