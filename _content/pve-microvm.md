---
section: cloud-infra
status: experimental
created: 2026-04-18
featured: true
tagline: QEMU microVMs for Proxmox VE -- direct kernel boot and KVM isolation.
logo: assets/logos-opt/pve-microvm.png
---

## About
`pve-microvm` is a Debian package that adds QEMU `microvm` machine type support to Proxmox VE, for running coding agents and other semi-trusted workloads in hardware-isolated guests managed with the usual Proxmox tools. It can turn OCI container images into bootable VM templates and import compatible Firecracker root filesystems, alongside supported Linux, BSD, Plan 9 and unikernel guests.

The package patches `qemu-server` internals, is highly experimental and has not been tested in production; uninstalling it restores the original files. It has been tested on Proxmox VE 9.1 with QEMU 10.1.2. Each VM has its own kernel; boot times in the project's tests range from 31 ms (SmolBSD) to about 8 s (Debian), and depend on the guest and host.

## How it works
The package adds the QEMU `microvm` machine type to Proxmox's VM management, along with a pre-built 6.12 guest kernel with PCIe virtio, vsock and virtiofs. The kernel is loaded directly, without a conventional PC BIOS. Image tools build templates from OCI images or specialist guest filesystems, and the web UI adds a creation dialog and an xterm.js console.

VM disks use Proxmox storage backends, including LVM, ZFS, NFS and Ceph. Optional virtiofs/9p sharing, vsock SSH-agent forwarding and ephemeral run-and-destroy tools support short-lived workspaces. Sharing files or forwarding credentials expands what a guest can access.

## Features
### Container images as VMs
Convert OCI images into templates with their own kernel and hardware isolation.

### Guest choices
Import Firecracker root filesystems and run supported Linux, BSD, Plan 9 and unikernel guests. Compatibility varies by guest.

### Proxmox management
Creation UI, templates, cloning, backups, storage integration, offline migration and HA relocation within Proxmox workflows.

### Workspace helpers
Optional host-directory sharing, SSH-agent forwarding over vsock and disposable VM execution.

## Gallery
- [pve-microvm presentation](assets/screenshots/pve-microvm/pve-microvm-presentation-web.mp4) -- OCI images as Proxmox VM templates, the web console and Alpine and Debian boot timings measured on an Intel Atom host

## Posts
- [We Need To Start Seeing Other Agents](https://taoofmac.com/space/blog/2026/10/10/1200) — 2026-10-10
- [Running microVMs in Proxmox VE, The Easy Way](https://taoofmac.com/space/blog/2026/06/18/1845) — 2026-06-18
- [Notes for April 27 – May 3](https://taoofmac.com/space/notes/2026/05/03/2200) — 2026-05-03
- [Notes for April 20-26](https://taoofmac.com/space/notes/2026/04/26/2144) — 2026-04-26
- [Notes for April 13-19](https://taoofmac.com/space/notes/2026/04/19/1400) — 2026-04-19

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 968 202">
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
  <rect width="968" height="202" class="bg" rx="8"/>

  <rect data-id="pkg" x="30" y="30" width="180" height="60" rx="8" class="box-warm"/>
  <text data-id="pkg" x="120" y="56" text-anchor="middle" class="label">Debian package</text>
  <text data-id="pkg" x="120" y="74" text-anchor="middle" class="sub">pve-microvm .deb</text>

  <rect data-id="oci" x="30" y="118" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="oci" x="120" y="144" text-anchor="middle" class="label">OCI import</text>
  <text data-id="oci" x="120" y="162" text-anchor="middle" class="sub">container → VM</text>

  <rect x="262" y="22" width="204" height="140" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
  <rect data-id="proxmox" x="274" y="30" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="proxmox" x="364" y="56" text-anchor="middle" class="label">Proxmox VE</text>
  <text data-id="proxmox" x="364" y="74" text-anchor="middle" class="sub">qemu-server patched</text>
  <rect data-id="patch" x="278" y="98" width="82" height="48" rx="6" class="box-purple"/>
  <text data-id="patch" x="319" y="119" text-anchor="middle" class="label" style="font-size:11px">Perl patches</text>
  <text data-id="patch" x="319" y="133" text-anchor="middle" class="sub" style="font-size:9px">machine type</text>
  <rect data-id="kernel" x="368" y="98" width="82" height="48" rx="6" class="box-warm"/>
  <text data-id="kernel" x="409" y="119" text-anchor="middle" class="label" style="font-size:11px">Kernel overlay</text>
  <text data-id="kernel" x="409" y="133" text-anchor="middle" class="sub" style="font-size:9px">virtio devices</text>

  <rect data-id="microvm" x="518" y="30" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="microvm" x="608" y="56" text-anchor="middle" class="label">microvm</text>
  <text data-id="microvm" x="608" y="74" text-anchor="middle" class="sub">QEMU machine type</text>

  <rect data-id="vm" x="758" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="vm" x="848" y="56" text-anchor="middle" class="label">Guest VM</text>
  <text data-id="vm" x="848" y="74" text-anchor="middle" class="sub">Direct kernel boot</text>

  <path data-from="pkg" data-to="proxmox" d="M210,60 L274,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>
  <path data-from="oci" data-to="proxmox" d="M210,148 L228,148 Q242,148 242,134 L242,74 Q242,60 256,60 L274,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="proxmox" data-to="microvm" d="M454,60 L518,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="microvm" data-to="vm" d="M698,60 L758,60" fill="none" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ahs)"/>

  <text x="484" y="198" text-anchor="middle" class="sub">QEMU microVMs for Proxmox VE — own-kernel guests and image tools</text>
</svg>
