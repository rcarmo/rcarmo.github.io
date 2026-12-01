---
section: cloud-infra
status: archived
created: 2019-05-09
tagline: An Azure template for a resizable k3s cluster, with agents in a VM scale set that can run as spot instances.
---

## About
An Azure Resource Manager template, driven by a Makefile, that deploys a [k3s](https://k3s.io) cluster on Ubuntu LTS: a single master VM, a VM scale set for agents and the network infrastructure around them. Agents can be added and removed by resizing the scale set, which suits running the node pool as spot instances. It is based on [azure-docker-swarm-cluster](https://github.com/rcarmo/azure-docker-swarm-cluster) and was written for experimentation; AKS is the option for production.

## How it works
The cluster is split across two resource groups. `make deploy-storage` creates the `-storage` group with an Azure Files share that every node mounts at `/srv`. `make params` packs the `cloud-init` files and SSH keys into a parameter file, and `make deploy-compute` submits it with the ARM template to the `-compute` group. VMs are provisioned through `customData` rather than VM extensions.

On first boot, `cloud-init` installs k3s and a few helper scripts. `master0` runs a small HTTP server, reachable only inside the cluster, that hands out join tokens to new agents and lets them signal when they leave; agents leave and rejoin on reboot, and the server cleans up the node table. A managed identity with role assignments lets the master manage the scale set.

## Features
### ☁️ Makefile workflow
`make keys`, `deploy-storage`, `params` and `deploy-compute` set the cluster up; other targets scale, stop, start or reimage the agents.

### 🎛️ Environment overrides
VM SKUs, agent count and priority, region, SSH port and k3s version are Makefile variables that can be set in a `.env` file. Defaults are `B1ls` VMs with spot agents.

### 🪶 Shared storage
The Azure Files share at `/srv` holds manifests, data and an optional private registry, and survives redeploying the compute group.

### 🔑 Spot-friendly agents
Join and leave helpers keep cluster membership in step with the scale set, and eviction notifications are handled.

### 🗑️ Split teardown
`make destroy-compute` removes the VMs at the end of the day and keeps storage; `make destroy-cluster` removes both resource groups.

## Posts
- [A Diffuse Return](https://taoofmac.com/space/blog/2022/11/27/1800) — 2022-11-27
- [2020 In Review](https://taoofmac.com/space/blog/2020/12/28/1830) — 2020-12-28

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
  <text data-id="arm-template" x="120" y="74" text-anchor="middle" class="sub">cluster.json</text>

  <rect data-id="storage-resource-group" x="270" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="storage-resource-group" x="360" y="56" text-anchor="middle" class="label">Storage resource group</text>
  <text data-id="storage-resource-group" x="360" y="74" text-anchor="middle" class="sub">Storage account + Azure Files</text>

  <rect data-id="master-vm-s" x="270" y="118" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="master-vm-s" x="360" y="144" text-anchor="middle" class="label">Master VM(s)</text>
  <text data-id="master-vm-s" x="360" y="162" text-anchor="middle" class="sub">availability set + NIC/PIP/NSG</text>

  <rect data-id="agent-vmss" x="270" y="206" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="agent-vmss" x="360" y="232" text-anchor="middle" class="label">Agent VMSS</text>
  <text data-id="agent-vmss" x="360" y="250" text-anchor="middle" class="sub">autoscale settings</text>

  <rect data-id="managed-identity" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="managed-identity" x="600" y="56" text-anchor="middle" class="label">Managed identity</text>
  <text data-id="managed-identity" x="600" y="74" text-anchor="middle" class="sub">role assignment for scale ops</text>

  <rect data-id="cloud-init-bootstrap" x="510" y="118" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="cloud-init-bootstrap" x="600" y="144" text-anchor="middle" class="label">Cloud-init bootstrap</text>
  <text data-id="cloud-init-bootstrap" x="600" y="162" text-anchor="middle" class="sub">k3s install + join/leave helper</text>

  <rect data-id="k3s-cluster" x="750" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="k3s-cluster" x="840" y="56" text-anchor="middle" class="label">k3s cluster</text>
  <text data-id="k3s-cluster" x="840" y="74" text-anchor="middle" class="sub">server, agents, shared /srv</text>

  <path data-from="arm-template" data-to="storage-resource-group" d="M210,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="arm-template" data-to="master-vm-s" d="M210,52 L226,52 Q240,52 240,66 L240,134 Q240,148 254,148 L270,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="arm-template" data-to="agent-vmss" d="M210,68 L219,68 Q228,68 228,77 L228,222 Q228,236 242,236 L270,236" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="master-vm-s" data-to="managed-identity" d="M450,148 L466,148 Q480,148 480,134 L480,74 Q480,60 494,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="agent-vmss" data-to="cloud-init-bootstrap" d="M450,236 L466,236 Q480,236 480,222 L480,162 Q480,148 494,148 L510,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="managed-identity" data-to="k3s-cluster" d="M690,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="cloud-init-bootstrap" data-to="k3s-cluster" d="M690,148 L706,148 Q720,148 720,134 L720,66 Q720,52 734,52 L750,52" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="480" y="286" text-anchor="middle" class="sub">actual template structure: separate storage/compute concerns, master identity, agent VM scale set, and cloud-init managed cluster membership</text>
</svg>
