---
id: nixos-azure-arm64
repo: rcarmo/nixos-azure-arm64
section: cloud-infra
status: experimental
created: 2026-11-16
tagline: Build, publish and test NixOS Arm64 images for Azure Gen2 VMs.
---

## About
`nixos-azure-arm64` builds a NixOS image for Azure Arm64 virtual machines, publishes it to Azure Compute Gallery and checks that new VMs provision correctly. It combines the Azure Linux agent with cloud-init, using custom Azure modules derived from nixpkgs.

The image fixes several mismatches between the upstream Azure modules and Arm64 Gen2 guests, including VHD sizing, serial-console configuration, admin-user provisioning and SSH host-key generation.

## How it works
A pinned Nix flake produces a fixed-size VHD. The deployment script builds it locally or on a temporary Azure Arm64 VM, uploads it and publishes a gallery version. Remote builds use Azure Run Command, so the builder needs no inbound SSH access.

A verification VM checks agent readiness, admin access, failed services and root-disk growth. The script then enlarges the disk and repeats the storage checks. NixOS grows the root partition and ext4 filesystem at boot; cloud-init's competing resize mechanisms are disabled.

## Features
### Local or Azure builds
Local builds need Nix with flakes on an Arm64 Linux host, an Arm64 remote builder or binfmt emulation, which is slow. Remote builds need only the Azure CLI; the builder VM starts from the newest gallery image, or Ubuntu 24.04 if there is none.

### Compute Gallery publishing
Build, upload and publish versioned images, then create VMs from the resulting gallery version.

### Azure provisioning
waagent provides Azure guest functions and cloud-init creates the admin user. Root SSH login is disabled; NixOS owns SSH host-key generation.

### Root-disk growth
The root partition and filesystem expand at boot, covering both larger disks at VM creation and later disk resizing.

### Declarative updates
The flake is installed under `/etc/nixos`, ready for `nixos-rebuild switch` on deployed VMs.

### Resource cleanup
Temporary build and test resources are tagged for cleanup, including failed runs. Gallery pruning is a separate command.

### Deployment requirements
Requires Azure permissions to create VMs, disks and gallery images in an existing resource group.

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

  <rect data-id="flake" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="flake" x="120" y="56" text-anchor="middle" class="label">Pinned Nix flake</text>
  <text data-id="flake" x="120" y="74" text-anchor="middle" class="sub">Azure guest modules</text>

  <rect data-id="build" x="270" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="build" x="360" y="56" text-anchor="middle" class="label">VHD build</text>
  <text data-id="build" x="360" y="74" text-anchor="middle" class="sub">Local or Azure Arm64</text>

  <rect data-id="gallery" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="gallery" x="600" y="56" text-anchor="middle" class="label">Compute Gallery</text>
  <text data-id="gallery" x="600" y="74" text-anchor="middle" class="sub">Versioned image</text>

  <rect data-id="verify" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="verify" x="840" y="56" text-anchor="middle" class="label">Verification VM</text>
  <text data-id="verify" x="840" y="74" text-anchor="middle" class="sub">Provision + grow disk</text>

  <path data-from="flake" data-to="build" d="M210,60 L270,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="build" data-to="gallery" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="gallery" data-to="verify" d="M690,60 L750,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="480" y="110" text-anchor="middle" class="sub">NixOS Arm64 image build and Azure provisioning checks</text>
</svg>
