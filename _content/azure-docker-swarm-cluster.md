---
section: cloud-infra
status: archived
created: 2016-09-13
tagline: A dynamically resizable Docker Swarm cluster for Azure, deployed from an ARM template and a Makefile.
---

## About
azure-docker-swarm-cluster is a barebones Azure Resource Manager template that deploys a Docker Swarm cluster on Ubuntu 18.04: 1 to 5 master VMs, a VM scale set for workers and the network around them. Workers can be added and removed by resizing the scale set, and a few helper scripts make nodes join and leave the swarm as they are created and destroyed. It was built in 2016 as a template for services that scale dynamically, and to show how to use `cloud-init`, VM scale sets and other ARM template features.

## How it works
The template creates a storage account with an Azure File Share mounted on every machine, master VMs in an availability set, the worker scale set and a public load balancer in front of the workers. VMs are provisioned from `cloud-init` files passed as `customData`, so each fresh deployment installs the current Docker release instead of relying on VM extensions or a baked image.

`master0` runs a small HTTP server, reachable only inside the cluster, that hands out worker join tokens and has an endpoint for agents to signal they are leaving; it also cleans up the node table once they are gone. Agents fetch a token and join on boot, and drain and leave on shutdown. An autoscale setting adds workers when average CPU goes above 50% and removes them below 25%.

The defaults are `B1ls` VMs with 32GB managed disks. The README describes it as written for conciseness: the token exchange has no TLS or shared secret, and the load balancer has no health probes.

## Features
### 📈 CPU-based autoscaling
Azure autoscale rules grow and shrink the worker scale set between configurable minimum and maximum counts.

### 🔑 Join and leave helpers
`cloud-init` installs systemd units on each agent that join the swarm on boot and drain the node on shutdown.

### ⚙️ Makefile workflow
Make targets wrap the Azure CLI for each step: `deploy-storage`, `deploy-compute`, `scale-agents-<n>`, `destroy-cluster` and so on.

### 🧪 Test services
Targets deploy a Swarm visualiser, a replicated or global web service and a Redis-backed stack, plus `chaos-monkey` to restart agents in random order.

## Posts
- [Life as a middle-aged Geek](https://taoofmac.com/space/blog/2016/09/15/2240) — 2016-09-15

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

  <rect data-id="shared-storage" x="270" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="shared-storage" x="360" y="56" text-anchor="middle" class="label">Shared storage</text>
  <text data-id="shared-storage" x="360" y="74" text-anchor="middle" class="sub">Storage account + Azure Files</text>

  <rect data-id="masters" x="270" y="118" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="masters" x="360" y="144" text-anchor="middle" class="label">Masters</text>
  <text data-id="masters" x="360" y="162" text-anchor="middle" class="sub">availability set + NIC/PIP/NSG</text>

  <rect data-id="workers" x="270" y="206" width="180" height="60" rx="8" class="box-purple"/>
  <text data-id="workers" x="360" y="232" text-anchor="middle" class="label">Workers</text>
  <text data-id="workers" x="360" y="250" text-anchor="middle" class="sub">VM scale set + autoscale</text>

  <rect data-id="network-edge" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="network-edge" x="600" y="56" text-anchor="middle" class="label">Network edge</text>
  <text data-id="network-edge" x="600" y="74" text-anchor="middle" class="sub">VNet + public LB + inbound NAT</text>

  <rect data-id="cloud-init-helpers" x="510" y="118" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="cloud-init-helpers" x="600" y="144" text-anchor="middle" class="label">Cloud-init helpers</text>
  <text data-id="cloud-init-helpers" x="600" y="162" text-anchor="middle" class="sub">swarm init / join / leave</text>

  <rect data-id="swarm-cluster" x="750" y="30" width="180" height="60" rx="8" class="box-slate"/>
  <text data-id="swarm-cluster" x="840" y="56" text-anchor="middle" class="label">Swarm cluster</text>
  <text data-id="swarm-cluster" x="840" y="74" text-anchor="middle" class="sub">masters + agents</text>

  <path data-from="arm-template" data-to="shared-storage" d="M210,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="arm-template" data-to="masters" d="M210,52 L226,52 Q240,52 240,66 L240,134 Q240,148 254,148 L270,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="arm-template" data-to="workers" d="M210,68 L219,68 Q228,68 228,77 L228,222 Q228,236 242,236 L270,236" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="masters" data-to="network-edge" d="M450,148 L466,148 Q480,148 480,134 L480,74 Q480,60 494,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="workers" data-to="cloud-init-helpers" d="M450,236 L466,236 Q480,236 480,222 L480,162 Q480,148 494,148 L510,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="network-edge" data-to="swarm-cluster" d="M690,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="cloud-init-helpers" data-to="swarm-cluster" d="M690,148 L706,148 Q720,148 720,134 L720,66 Q720,52 734,52 L750,52" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="480" y="286" text-anchor="middle" class="sub">actual ARM layout: storage, masters, worker VMSS, load balancer, autoscale, and cloud-init bootstrap scripts</text>
</svg>
