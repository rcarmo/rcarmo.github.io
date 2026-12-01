---
section: cloud-infra
status: stable
created: 2022-11-27
tagline: Stable Diffusion on an Azure GPU spot instance, deployed from an ARM template and a Makefile.
---

## About
A quick hack to run Stable Diffusion on an Azure GPU spot instance: an Azure Resource Manager template, driven by a `Makefile`, that deploys an Ubuntu 20.04 VM on an NV6-series spot instance (`Standard_NV6` by default), installs the NVIDIA CUDA toolkit and AUTOMATIC1111's web UI, and mounts an Azure File Share at `/srv` so generated images survive between VM instances. The aim was a more persistent GPU setup than Google Colab notebooks without breaking the bank. It is not meant for production use.

## How it works
`make deploy-storage` creates the shared storage, `make params` generates the template parameters and `make deploy-compute` deploys the ARM template: a boot diagnostics storage account, the network resources and the spot VM. cloud-init then installs CUDA, the web UI and the Stable Diffusion checkpoints from Hugging Face (which needs a `HUGGINGFACE_TOKEN`), and reboots.

A small helper service polls Azure Scheduled Events and runs a controlled shutdown when the VM is about to be preempted, rebooted or redeployed. `make ssh` opens a session with port 7860 forwarded to the web UI. `make destroy-compute` removes only the VM and network, keeping the file share, and `make destroy-environment` removes everything.

## Features
### ⚡ Make targets
Keys, storage, parameters, compute, SSH and teardown are each a `make` target; Azure Cloud Shell has everything needed to run them.

### 💰 Spot pricing
The VM runs at spot priority, and the README includes a Resource Graph query to find the cheapest SKU and region.

### 🧰 Cloud-init setup
CUDA, the web UI, model checkpoints and a couple of web UI extensions are installed on first boot.

### 💾 Persistent outputs
Generated images go to the Azure File Share, so the VM can be destroyed at the end of the day.

## Posts
- [A Diffuse Return](https://taoofmac.com/space/blog/2022/11/27/1800) — 2022-11-27
- [Very Stable Diffusion](https://taoofmac.com/space/blog/2022/09/03/1400) — 2022-09-03

## Diagram
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 290">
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
  <rect width="960" height="290" class="bg" rx="8"/>

  <rect data-id="arm-template" x="30" y="30" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="arm-template" x="120" y="56" text-anchor="middle" class="label">ARM template</text>
  <text data-id="arm-template" x="120" y="74" text-anchor="middle" class="sub">compute.json</text>

  <rect data-id="diagnostics-storage" x="270" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="diagnostics-storage" x="360" y="56" text-anchor="middle" class="label">Diagnostics storage</text>
  <text data-id="diagnostics-storage" x="360" y="74" text-anchor="middle" class="sub">boot diagnostics account</text>

  <rect data-id="gpu-spot-vm" x="270" y="118" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="gpu-spot-vm" x="360" y="144" text-anchor="middle" class="label">GPU spot VM</text>
  <text data-id="gpu-spot-vm" x="360" y="162" text-anchor="middle" class="sub">Ubuntu + OS disk only</text>

  <rect data-id="network-resources" x="270" y="206" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="network-resources" x="360" y="232" text-anchor="middle" class="label">Network resources</text>
  <text data-id="network-resources" x="360" y="250" text-anchor="middle" class="sub">VNet + NIC + PIP + NSG</text>

  <rect data-id="cloud-init" x="510" y="30" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="cloud-init" x="600" y="56" text-anchor="middle" class="label">cloud-init</text>
  <text data-id="cloud-init" x="600" y="74" text-anchor="middle" class="sub">CUDA + AUTOMATIC1111</text>

  <rect data-id="spot-helper" x="510" y="118" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="spot-helper" x="600" y="144" text-anchor="middle" class="label">Spot helper</text>
  <text data-id="spot-helper" x="600" y="162" text-anchor="middle" class="sub">preemption + maintenance</text>

  <rect data-id="web-ui" x="750" y="30" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="web-ui" x="840" y="56" text-anchor="middle" class="label">Web UI</text>
  <text data-id="web-ui" x="840" y="74" text-anchor="middle" class="sub">SSH tunnel → 7860</text>

  <path data-from="arm-template" data-to="diagnostics-storage" d="M210,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="arm-template" data-to="gpu-spot-vm" d="M210,52 L226,52 Q240,52 240,66 L240,134 Q240,148 254,148 L270,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="arm-template" data-to="network-resources" d="M210,68 L219,68 Q228,68 228,77 L228,222 Q228,236 242,236 L270,236" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="gpu-spot-vm" data-to="cloud-init" d="M450,148 L466,148 Q480,148 480,134 L480,74 Q480,60 494,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="gpu-spot-vm" data-to="spot-helper" d="M450,140 L510,140" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="cloud-init" data-to="web-ui" d="M690,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="spot-helper" data-to="web-ui" d="M690,148 L706,148 Q720,148 720,134 L720,66 Q720,52 734,52 L750,52" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="480" y="286" text-anchor="middle" class="sub">actual compute.json layout: diagnostics account, one spot VM, one network stack, and VM bootstrap scripts feeding the web UI</text>
</svg>
