---
repo: piku/piku
section: cloud-infra
status: stable
created: 2016-03-26
featured: true
tagline: git push deployments to your own servers, however small.
logo: assets/logos-opt/piku.png
---

## About
piku gives you `git push` deployments to your own servers, however small. It is a single Python script, inspired by dokku, that runs as a git hook: push your code and it installs dependencies, starts the processes in your Procfile under uwsgi and puts them behind nginx. It started on a 256MB first-generation Raspberry Pi, still runs on one, and is now mostly used as a micro-PaaS on Intel and ARM cloud servers.

## How it works
When you push, piku detects the runtime from the files in your repository (`requirements.txt`, `pyproject.toml`, `package.json`, `go.mod`, `pom.xml`, `deps.edn` and so on) and installs dependencies into an isolated environment per app. It then reads the Procfile and starts each worker under uwsgi, which acts as the process supervisor. An optional `release` worker runs once per deploy.

Nginx is reconfigured on each deploy. Virtual hosts, TLS certificates (self-signed or from Let's Encrypt), static paths and response caching are set from an ENV file committed with the code. `config:set` and `ps:scale` change settings and worker counts remotely without a new push.

piku is about 1,900 lines of Python, needs Python 3.10 or later, and depends on `click` plus the distribution's `git`, `ssh`, `nginx` and `uwsgi`. It is considered stable: the feature set is done, and it changes when new runtimes are added or bugs are reported.

## Features
### ⌥ Heroku-style workflow
`git remote add piku piku@server:app`, then `git push piku main`. Settings and scaling are CLI commands over SSH.

### 🌐 Many runtimes
Python (pip, Poetry or uv), Node, Go, Ruby, Java (Maven or Gradle), Clojure (CLI or Leiningen), PHP, Rust and static sites. Anything that runs from a shell can be a worker.

### 🔒 Virtual hosts and TLS
Several apps per host, each on its own hostname, with certificates from Let's Encrypt or self-signed.

### ⬆ Remote configuration
`ps:scale web=3` and `config:set KEY=val` apply without redeploying.

### 🐧 Small POSIX hosts
Targets Debian and Ubuntu on Intel and ARM; also deployed on FreeBSD, Cygwin and WSL.

## Posts
- [Getting Takahē to run on Piku](https://taoofmac.com/space/blog/2022/12/21/0900) — 2022-12-21
- [Deployment Pains](https://taoofmac.com/space/blog/2019/10/13/1630) — 2019-10-13
- [The Third Python](https://taoofmac.com/space/blog/2018/07/08/1330) — 2018-07-08
- [Third Python's The Charm](https://taoofmac.com/space/blog/2016/12/04/1351) — 2016-12-04
- [Some Breakage May Ensue](https://taoofmac.com/space/blog/2016/04/25/1400) — 2016-04-25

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

  <rect data-id="developer" x="30" y="30" width="180" height="60" rx="8" class="box-rose"/>
  <text data-id="developer" x="120" y="56" text-anchor="middle" class="label">Developer</text>
  <text data-id="developer" x="120" y="74" text-anchor="middle" class="sub">git push</text>

  <rect data-id="piku-hook" x="270" y="30" width="180" height="60" rx="8" class="box-teal"/>
  <text data-id="piku-hook" x="360" y="56" text-anchor="middle" class="label">piku hook</text>
  <text data-id="piku-hook" x="360" y="74" text-anchor="middle" class="sub">post-receive</text>

  <rect data-id="uwsgi" x="510" y="30" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="uwsgi" x="600" y="56" text-anchor="middle" class="label">uwsgi</text>
  <text data-id="uwsgi" x="600" y="74" text-anchor="middle" class="sub">process manager</text>

  <rect data-id="nginx" x="510" y="118" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="nginx" x="600" y="144" text-anchor="middle" class="label">nginx</text>
  <text data-id="nginx" x="600" y="162" text-anchor="middle" class="sub">reverse proxy</text>

  <rect data-id="env-deps" x="510" y="206" width="180" height="60" rx="8" class="box-accent"/>
  <text data-id="env-deps" x="600" y="232" text-anchor="middle" class="label">env + deps</text>
  <text data-id="env-deps" x="600" y="250" text-anchor="middle" class="sub">virtualenv / buildpacks</text>

  <rect data-id="workers" x="750" y="30" width="180" height="60" rx="8" class="box-orange"/>
  <text data-id="workers" x="840" y="56" text-anchor="middle" class="label">Workers</text>
  <text data-id="workers" x="840" y="74" text-anchor="middle" class="sub">Procfile</text>

  <rect data-id="tls-vhosts" x="750" y="118" width="180" height="60" rx="8" class="box"/>
  <text data-id="tls-vhosts" x="840" y="144" text-anchor="middle" class="label">TLS + vhosts</text>
  <text data-id="tls-vhosts" x="840" y="162" text-anchor="middle" class="sub">Let's Encrypt</text>

  <rect data-id="any-language" x="750" y="206" width="180" height="60" rx="8" class="box-green"/>
  <text data-id="any-language" x="840" y="232" text-anchor="middle" class="label">Any language</text>
  <text data-id="any-language" x="840" y="250" text-anchor="middle" class="sub">Python / Node / Go</text>

  <path data-from="developer" data-to="piku-hook" d="M210,60 L270,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="piku-hook" data-to="uwsgi" d="M450,60 L510,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="piku-hook" data-to="nginx" d="M450,52 L466,52 Q480,52 480,66 L480,134 Q480,148 494,148 L510,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="piku-hook" data-to="env-deps" d="M450,68 L459,68 Q468,68 468,77 L468,222 Q468,236 482,236 L510,236" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="uwsgi" data-to="workers" d="M690,60 L750,60" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="nginx" data-to="tls-vhosts" d="M690,148 L750,148" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>
  <path data-from="env-deps" data-to="any-language" d="M690,236 L750,236" fill="none" stroke="#5070a0" stroke-width="1.5" stroke-linecap="round" marker-end="url(#ah)"/>

  <text x="480" y="286" text-anchor="middle" class="sub">Any POSIX host — Raspberry Pi to cloud VM</text>
</svg>
