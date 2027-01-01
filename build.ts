#!/usr/bin/env bun
/**
 * Portfolio site builder.
 *
 * Reads _content/*.md as the sole content source.
 * Generates project pages + index.html.
 * All live metrics (stars, forks, releases) come from client-side GitHub API.
 *
 * Usage: bun run build.ts
 */
import { copyFileSync, mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync, lstatSync, realpathSync, rmSync, statSync } from "node:fs";
import { extname, join, resolve, relative, sep } from "node:path";
import { proseDashes, proseDashesHtml } from "./typography";
import { prepareSite, sourceRoot, siteRoot } from "./project-paths";

// ── Paths ────────────────────────────────────────────────────────────────────
const ROOT    = sourceRoot;
const CONTENT = join(ROOT, "_content");
const OUT     = join(siteRoot, "projects");
const ASSETS  = join(siteRoot, "assets");
const OG_OUT  = join(ASSETS, "og");
const SITE_URL = "https://rcarmo.github.io";
// Last verified from GitHub GET /users/rcarmo on 2026-12-31; live data takes precedence.
const PUBLIC_REPO_COUNT_FALLBACK = 446;
const ASSET_VERSION = Date.now().toString(36);
const CLARITY_SNIPPET = `<script type="text/javascript">
  (function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  })(window,document,"clarity","script","wiph32r6h2");
<\/script>`;
prepareSite();
mkdirSync(OUT, { recursive: true });
mkdirSync(OG_OUT, { recursive: true });

// ── Types ────────────────────────────────────────────────────────────────────
interface Frontmatter {
  repo?: string;        // GitHub full_name, default rcarmo/{id}
  public_url?: string;  // Optional project website
  section: string;      // section key (auto-discovered)
  status: string;       // stable | maintained | experimental | archived
  tagline: string;      // one-liner
  created?: string;     // ISO date (YYYY-MM-DD) for maintainable fallback icon selection
  logo?: string;        // path to logo image (transparent bg)
  favicon?: string;     // optional project-specific browser icon
  hidden?: boolean;     // omit from site
  featured?: boolean;    // pin to top of index
}

interface Section {
  heading: string;      // e.g. "About", "How it works"
  body: string;         // raw markdown/html body
}

interface Project {
  id: string;           // filename without .md
  fm: Frontmatter;      // parsed frontmatter
  sections: Section[];  // parsed ## sections
  raw: string;          // raw markdown body (below frontmatter)
}

// ── Languages to filter from display ─────────────────────────────────────────
const SKIP_LANGS = new Set([
  'Dockerfile','Makefile','HTML','CSS','YAML','JSON','TOML',
  'Shell','Batchfile','PowerShell','Roff','Nix',
]);

// ── Markdown parsing ─────────────────────────────────────────────────────────

function parseFrontmatter(src: string): { fm: Frontmatter; body: string } {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) throw new Error("Missing frontmatter");
  const lines = m[1].split("\n");
  const fm: any = {};
  for (const line of lines) {
    const idx = line.indexOf(":");
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim();
    let val: any = line.slice(idx + 1).trim();
    if (val === "true") val = true;
    else if (val === "false") val = false;
    return fm; // this is wrong, let me fix
  }
  return { fm: fm as Frontmatter, body: m[2] };
}

function parseSections(body: string): Section[] {
  const sections: Section[] = [];
  const parts = body.split(/^## /m);
  for (const part of parts) {
    if (!part.trim()) continue;
    const nlIdx = part.indexOf("\n");
    if (nlIdx < 0) continue;
    const heading = part.slice(0, nlIdx).trim();
    const sectionBody = part.slice(nlIdx + 1).trim();
    sections.push({ heading, body: sectionBody });
  }
  return sections;
}

function parseFeatures(body: string): { icon: string; title: string; body: string }[] {
  const features: { icon: string; title: string; body: string }[] = [];
  const parts = body.split(/^### /m);
  for (const part of parts) {
    if (!part.trim()) continue;
    const nlIdx = part.indexOf("\n");
    const heading = nlIdx >= 0 ? part.slice(0, nlIdx).trim() : part.trim();
    const featureBody = nlIdx >= 0 ? part.slice(nlIdx + 1).trim() : "";
    const first = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(heading)][0]?.segment || "";
    const remainder = heading.slice(first.length);
    const hasEmoji = /\p{Extended_Pictographic}/u.test(first) && /^\s+/.test(remainder);
    const icon = hasEmoji ? first : "→";
    const title = hasEmoji ? remainder.trimStart() : heading;
    features.push({ icon, title, body: featureBody });
  }
  return features;
}

function parsePosts(body: string): { title: string; url: string; date: string }[] {
  const posts: { title: string; url: string; date: string }[] = [];
  const lines = body.split("\n").filter(l => l.trim().startsWith("- ") || l.trim().startsWith("* "));
  for (const line of lines) {
    const m = line.match(/\[([^\]]+)\]\(([^)]+)\)(?:\s*[—–-]\s*(\S+))?/);
    if (m) posts.push({ title: m[1], url: m[2], date: m[3] || "" });
  }
  return posts;
}

function gallerySrc(src: string): string {
  // Absolute URLs stay as-is; relative paths get / prefix
  return /^https?:\/\//.test(src) ? src : `/${src}`;
}

function parseGallery(body: string): { title: string; src: string; caption: string }[] {
  const items: { title: string; src: string; caption: string }[] = [];
  const lines = body.split("\n").filter(l => l.trim().startsWith("- ") || l.trim().startsWith("* "));
  for (const line of lines) {
    const m = line.match(/\[([^\]]+)\]\(([^)]+)\)(?:\s*[—–-]\s*(.+))?/);
    if (m) items.push({ title: m[1].trim(), src: m[2].trim(), caption: (m[3] || "").trim() });
  }
  return items;
}

// ── Read all projects ────────────────────────────────────────────────────────

function readProjects(): Project[] {
  const files = readdirSync(CONTENT).filter(f => f.endsWith(".md")).sort();
  const projects: Project[] = [];

  for (const file of files) {
    const id = file.replace(/\.md$/, "");
    const src = readFileSync(join(CONTENT, file), "utf-8");

    const fmMatch = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (!fmMatch) { console.warn(`  ⚠ ${file}: no frontmatter, skipping`); continue; }

    // Parse YAML frontmatter (simple key: value parser)
    const fm: any = {};
    for (const line of fmMatch[1].split("\n")) {
      const idx = line.indexOf(":");
      if (idx < 0) continue;
      const key = line.slice(0, idx).trim();
      let val: string | boolean = line.slice(idx + 1).trim();
      if (val === "true") val = true;
      else if (val === "false") val = false;
      fm[key] = val;
    }

    if (fm.hidden === true) { console.log(`  ⊘ ${id} (hidden)`); continue; }

    // Default repo to rcarmo/{id}
    if (!fm.repo) fm.repo = `rcarmo/${id}`;

    const body = fmMatch[2];
    const sections = parseSections(body);

    projects.push({ id, fm: fm as Frontmatter, sections, raw: body });
  }

  return projects;
}

// ── HTML helpers ─────────────────────────────────────────────────────────────

function esc(s: string): string {
  return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}

function safeJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

function searchControlHtml(): string {
  return `<div class="site-search-control">
      <label for="site-search">Search projects</label>
      <input id="site-search" type="search" role="combobox" aria-autocomplete="list" aria-controls="typeahead-popup" aria-expanded="false" autocomplete="off">
      <div id="typeahead-popup" class="typeahead-popup hidden" role="listbox" aria-label="Search results"></div>
    </div>`;
}

/** Replace known phrases in escaped taglines with clickable links */
function linkifyTagline(escaped: string): string {
  return escaped.replace(
    /infinite tools/i,
    '<a href="https://github.com/rcarmo/piclaw-addons" target="_blank" rel="noopener">infinite tools</a>'
  );
}

/** Render a tagline through the markdown parser (inline, no <p> wrapper) */
function taglineHtml(raw: string): string {
  return mdToHtml(raw).replace(/<\/?p>/g, '');
}

/** Return plain-text tagline for meta tags / OG cards (strip markdown syntax) */
function taglinePlain(raw: string): string {
  return proseDashes(raw.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'));
}

function mimeTypeFor(path: string): string {
  const ext = extname(path).toLowerCase();
  if (ext === ".svg") return "image/svg+xml";
  if (ext === ".png") return "image/png";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".webp") return "image/webp";
  if (ext === ".gif") return "image/gif";
  return "application/octet-stream";
}

function assetDataUri(pathOrNull: string | null): string | null {
  if (!pathOrNull) return null;
  const rel = pathOrNull.replace(/^\//, "");
  const full = join(ROOT, rel);
  if (!existsSync(full)) return null;
  const buf = readFileSync(full);
  return `data:${mimeTypeFor(full)};base64,${buf.toString("base64")}`;
}

function ogImageUrl(name: string): string {
  return `${SITE_URL}/assets/og/${name}.png`;
}

function wrapOgText(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
      continue;
    }
    if (current) lines.push(current);
    current = word;
    if (lines.length === maxLines - 1) break;
  }
  if (lines.length < maxLines && current) lines.push(current);
  if (lines.length > maxLines) lines.length = maxLines;
  const consumed = lines.join(" ");
  if (consumed.length < text.trim().length && lines.length) {
    lines[lines.length - 1] = lines[lines.length - 1].replace(/[\s.]+$/, "") + "…";
  }
  return lines;
}

function buildOgCardSvg(opts: {
  title: string;
  description: string;
  kicker: string;
  imageDataUri?: string | null;
  accent?: string;
  meta?: string;
}): string {
  const accent = opts.accent || "#2563eb";
  const title = esc(opts.title);
  const kicker = esc(opts.kicker);
  const meta = esc(opts.meta || "rcarmo.github.io");
  const imageDataUri = opts.imageDataUri || "";

  // 1280×640, 80px unsafe zone
  const safeX = 80, safeY = 80;
  const safeW = 1280 - 2 * safeX, safeH = 640 - 2 * safeY; // 1120×480

  // Logo: 320×320 inside the card, vertically centred
  const logoSize = 320;
  const logoX = safeX + 24;
  const logoY = safeY + Math.round((safeH - logoSize) / 2);

  const textX = logoX + logoSize + 44;
  const descLines = wrapOgText(opts.description, 30, 3);
  const nameFontSize = title.length > 24 ? 44 : title.length > 18 ? 52 : 60;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     width="1280" height="640" viewBox="0 0 1280 640" role="img" aria-label="${title}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f5f9ff"/>
      <stop offset="100%" stop-color="#eaf1fb"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${accent}"/>
      <stop offset="100%" stop-color="#1d4ed8"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="16" stdDeviation="24" flood-color="#8aa3c4" flood-opacity="0.18"/>
    </filter>
    <clipPath id="logoClip">
      <rect x="${logoX}" y="${logoY}" width="${logoSize}" height="${logoSize}" rx="36"/>
    </clipPath>
  </defs>
  <!-- Background -->
  <rect width="1280" height="640" fill="url(#bg)"/>
  <circle cx="1180" cy="100" r="240" fill="#dbeafe" opacity="0.7"/>
  <circle cx="110" cy="590" r="200" fill="#eff6ff" opacity="0.85"/>
  <!-- Card -->
  <g filter="url(#shadow)">
    <rect x="${safeX}" y="${safeY}" width="${safeW}" height="${safeH}" rx="20" fill="#ffffff"/>
    <rect x="${safeX}" y="${safeY}" width="${safeW}" height="${safeH}" rx="20" fill="none" stroke="#d7e3f4"/>
    <!-- Accent bar: straight, thick -->
    <rect x="${safeX}" y="${safeY}" width="${safeW}" height="24" fill="url(#accent)"/>
    <!-- Repo roundrect — top right, auto-sized -->
    ${(() => { const rw = Math.max(meta.length * 11 + 28, 120); return `<rect x="${safeX + safeW - rw - 20}" y="${safeY + 38}" width="${rw}" height="44" rx="8" fill="#eff6ff" stroke="#dbeafe"/>
    <text x="${safeX + safeW - 20 - rw/2}" y="${safeY + 67}" text-anchor="middle" font-family="JetBrains Mono,ui-monospace,monospace" font-size="18" font-weight="700" fill="#1e3a8a">${meta}</text>`; })()}
    <!-- Logo -->
    <rect x="${logoX}" y="${logoY}" width="${logoSize}" height="${logoSize}" rx="36" fill="#eff6ff" stroke="#dbe5f1"/>
    ${imageDataUri
      ? `<image href="${imageDataUri}" x="${logoX + 10}" y="${logoY + 10}" width="${logoSize - 20}" height="${logoSize - 20}" preserveAspectRatio="xMidYMid meet" clip-path="url(#logoClip)"/>`
      : `<text x="${logoX + logoSize/2}" y="${logoY + logoSize * 0.62}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="96" font-weight="700" fill="#2563eb">\u25c9</text>`}
    <!-- Kicker -->
    <text x="${textX}" y="${safeY + 120}" font-family="Inter,system-ui,sans-serif" font-size="24" font-weight="700" letter-spacing="1.5" fill="${accent}">${kicker}</text>
    <!-- Title -->
    <text x="${textX}" y="${safeY + 195}" font-family="Inter,system-ui,sans-serif" font-size="${nameFontSize}" font-weight="700" fill="#0f172a">${title}</text>
    <!-- Description -->
    ${descLines.map((line, i) =>
      `<text x="${textX}" y="${safeY + 262 + i * 48}" font-family="Inter,system-ui,sans-serif" font-size="34" fill="#334155">${esc(line)}</text>`
    ).join('\n    ')}
    <!-- Site -->
    <text x="${safeX + safeW - 24}" y="${safeY + safeH - 28}" text-anchor="end" font-family="Inter,system-ui,sans-serif" font-size="22" font-weight="600" fill="#64748b">rcarmo.github.io</text>
  </g>
</svg>`;
}

const RSVG_CONVERT: string | null = ['/home/linuxbrew/.linuxbrew/bin/rsvg-convert', 'rsvg-convert'].find(p => {
  try { return Bun.spawnSync([p,'--version']).exitCode === 0; } catch { return false; }
}) ?? null;

// PNG rendering spawns one rsvg-convert per card (~100 ms each, mostly
// process start-up), so queue the jobs and run them in parallel at the end.
type PngJob = { svgPath: string; pngPath: string; failed: string; missing: string; removeSvg: boolean };
const pngJobs: PngJob[] = [];

async function renderPngJobs(): Promise<number> {
  if (!RSVG_CONVERT) {
    console.warn(`  ⚠ rsvg-convert not available; PNG social images disabled`);
    return 0;
  }
  const queue = [...pngJobs];
  const failures: string[] = [];
  const worker = async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      let exitCode = -1;
      let stderr = "";
      try {
        const proc = Bun.spawn([RSVG_CONVERT, '-w', '1280', '-h', '640', '-o', job.pngPath, job.svgPath], { stdout: 'ignore', stderr: 'pipe' });
        exitCode = await proc.exited;
        stderr = await new Response(proc.stderr).text();
      } catch (error) {
        stderr = error instanceof Error ? error.message : String(error);
      }
      if (exitCode !== 0) {
        rmSync(job.pngPath, { force: true });
        if (job.removeSvg) rmSync(job.svgPath, { force: true });
        failures.push(`${job.failed}: ${stderr.trim() || `exit ${exitCode}`}`);
      } else if (job.removeSvg) rmSync(job.svgPath, { force: true });
    }
  };
  await Promise.all(Array.from({ length: Math.min(Math.max(1, navigator.hardwareConcurrency || 4), Math.max(1, queue.length)) }, worker));
  if (failures.length) throw new Error(`PNG rendering failed (${failures.length}):\n${failures.join("\n")}`);
  return queue.length || pngJobs.length;
}

function writeOgCard(name: string, svg: string): void {
  const svgPath = join(OG_OUT, `${name}.svg`);
  writeFileSync(svgPath, svg);
  if (RSVG_CONVERT) pngJobs.push({ svgPath, pngPath: join(OG_OUT, `${name}.png`), failed: `rsvg-convert failed for ${name}`, missing: `PNG for ${name}`, removeSvg: false });
}

// ── Social card (1280×640, GitHub OG-style) ─────────────────────────────────

function buildSocialCardSvg(opts: {
  name: string;
  description: string;
  imageDataUri?: string | null;
}): string {
  const name = esc(opts.name);
  const imageDataUri = opts.imageDataUri || '';

  // Word-wrap the description: ~38 chars per line, max 3 lines
  const descLines = wrapOgText(opts.description, 38, 3);
  const lineHeight = 48;

  // Safe zone: 80px border (light grey outside)
  const safeX = 80, safeY = 80;
  const safeW = 1280 - 2 * safeX, safeH = 640 - 2 * safeY; // 1120×480

  // Logo: 320×320, centred vertically in safe zone
  const logoSize = 320;
  const logoX = safeX + 40;
  const logoY = safeY + Math.round((safeH - logoSize) / 2);

  // Text starts after logo + gap
  const textX = logoX + logoSize + 56;

  // Vertically centre name + description block in safe zone
  const nameLineH = 64;
  const gapAfterName = 20;
  const textBlockH = nameLineH + gapAfterName + descLines.length * lineHeight;
  const textY = safeY + Math.round((safeH - textBlockH) / 2);
  const nameY = textY + nameLineH - 8;
  const descStartY = nameY + gapAfterName + lineHeight - 6;

  // Adaptive name font size: shrink for long names
  const nameFontSize = name.length > 24 ? 44 : name.length > 18 ? 52 : 60;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     width="1280" height="640" viewBox="0 0 1280 640" role="img" aria-label="${name}">
  <!-- Unsafe zone (light grey) -->
  <rect width="1280" height="640" fill="#f0f0f0"/>
  <!-- Safe zone (white) -->
  <rect x="${safeX}" y="${safeY}" width="${safeW}" height="${safeH}" fill="#ffffff"/>
  <defs>
    <clipPath id="socialLogoClip">
      <rect x="${logoX}" y="${logoY}" width="${logoSize}" height="${logoSize}" rx="36"/>
    </clipPath>
  </defs>
  <!-- Logo -->
  <rect x="${logoX}" y="${logoY}" width="${logoSize}" height="${logoSize}" rx="36" fill="#f3f4f6" stroke="#e5e7eb"/>
  ${imageDataUri
    ? `<image href="${imageDataUri}" x="${logoX + 10}" y="${logoY + 10}" width="${logoSize - 20}" height="${logoSize - 20}" preserveAspectRatio="xMidYMid meet" clip-path="url(#socialLogoClip)"/>`
    : `<text x="${logoX + logoSize/2}" y="${logoY + logoSize * 0.62}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="96" font-weight="700" fill="#9ca3af">\u25c9</text>`}
  <!-- Name -->
  <text x="${textX}" y="${nameY}" font-family="Inter,system-ui,sans-serif" font-size="${nameFontSize}" font-weight="700" fill="#111827">${name}</text>
  <!-- Description -->
  ${descLines.map((line, i) =>
    `<text x="${textX}" y="${descStartY + i * lineHeight}" font-family="Inter,system-ui,sans-serif" font-size="34" fill="#4b5563">${esc(line)}</text>`
  ).join('\n  ')}
</svg>`;
}

function writeSocialCard(id: string, svg: string): void {
  const dir = join(OUT, id);
  mkdirSync(dir, { recursive: true });
  const svgPath = join(dir, 'social.svg');
  const pngPath = join(dir, 'social.png');
  if (!RSVG_CONVERT) return;
  writeFileSync(svgPath, svg);
  // The intermediate SVG is removed once its PNG has been rendered.
  pngJobs.push({ svgPath, pngPath, failed: `social card failed for ${id}`, missing: `social card for ${id}`, removeSvg: true });
}

function buildMetaTags(opts: {
  title: string;
  description: string;
  canonicalUrl: string;
  imageUrl: string | null;
  imageAlt: string;
  type?: string;
}): string {
  const type = opts.type || "website";
  const description = proseDashes(opts.description);
  const tags = [
    `<meta name="description" content="${esc(description)}">`,
    `<meta property="og:type" content="${esc(type)}">`,
    `<meta property="og:site_name" content="rcarmo.github.io">`,
    `<meta property="og:title" content="${esc(opts.title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${esc(opts.canonicalUrl)}">`,
  ];
  if (opts.imageUrl) tags.push(
    `<meta property="og:image" content="${esc(opts.imageUrl)}">`,
    `<meta property="og:image:type" content="image/png">`,
    `<meta property="og:image:width" content="1280">`,
    `<meta property="og:image:height" content="640">`,
    `<meta property="og:image:alt" content="${esc(opts.imageAlt)}">`,
  );
  tags.push(`<meta name="twitter:card" content="${opts.imageUrl ? "summary_large_image" : "summary"}">`,
    `<meta name="twitter:title" content="${esc(opts.title)}">`,
    `<meta name="twitter:description" content="${esc(description)}">`);
  if (opts.imageUrl) tags.push(
    `<meta name="twitter:image" content="${esc(opts.imageUrl)}">`,
    `<meta name="twitter:image:alt" content="${esc(opts.imageAlt)}">`,
  );
  return tags.join("\n");
}

function mdToHtml(md: string, resolveProjectLinks = false): string {
  // Minimal markdown→html: paragraphs, inline code, bold, italic, links.
  // Code is tokenised before formatting so literal tags and markdown metacharacters
  // remain inert and do not influence surrounding emphasis.
  return md
    .split(/\n\n+/)
    .map(block => {
      block = block.trim();
      if (!block) return "";
      if (block.startsWith("<")) return block;
      const code: string[] = [];
      block = block.replace(/`([^`]+)`/g, (_match, text) => {
        const token = `\u0000CODE${code.length}\u0000`;
        code.push(`<code>${esc(text)}</code>`);
        return token;
      });
      block = block
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\*([^*]+)\*/g, "<em>$1</em>")
        .replace(/(^|[\s(])_([^_\n]+)_(?=$|[\s).,!?;:])/g, "$1<em>$2</em>")
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, href) => {
          const isLocal = resolveProjectLinks &&
            !/^https?:\/\//.test(href) &&
            !href.startsWith('/') &&
            !href.startsWith('.');
          const resolved = isLocal ? `/projects/${href}/` : href;
          const external = /^https?:\/\//.test(resolved);
          return `<a href="${esc(resolved)}"${ external ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`;
        })
        .replace(/\u0000CODE(\d+)\u0000/g, (_match, index) => code[Number(index)] || "");
      return `<p>${block}</p>`;
    })
    .join("\n");
}

function mdToHtmlLocal(md: string): string {
  return mdToHtml(md, true);
}

// ── Logo handling ────────────────────────────────────────────────────────────

let RANDOM_FALLBACK_PROJECT_ID: string | null = null;

function projectAgeYears(project: Project): number {
  const currentYear = new Date().getUTCFullYear();
  const createdYear = Number(project.fm.created?.slice(0, 4));
  return Number.isFinite(createdYear) && createdYear > 0
    ? Math.max(0, currentYear - createdYear)
    : 4;
}

function resolvedLogoPath(raw: string): string | null {
  const logoRoot = resolve(ROOT, "assets/logos-opt");
  const requested = resolve(ROOT, raw);
  const rel = relative(logoRoot, requested);
  if (!rel || rel === ".." || rel.startsWith(`..${sep}`) || existsSync(requested) === false) return null;
  try {
    const physical = realpathSync(requested);
    const physicalRel = relative(realpathSync(logoRoot), physical);
    if (physicalRel === "" || physicalRel === ".." || physicalRel.startsWith(`..${sep}`) || !statSync(physical).isFile()) return null;
    return physical;
  } catch { return null; }
}

function selectRandomFallbackProject(projects: Project[]): void {
  const eligible = projects.filter(project => !hasRealLogo(project) && projectAgeYears(project) >= 2).sort((a, b) => a.id.localeCompare(b.id));
  if (!eligible.length) {
    RANDOM_FALLBACK_PROJECT_ID = null;
    return;
  }
  const seed = eligible.map(project => project.id).join('|');
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  const pick = eligible[hash % eligible.length];
  RANDOM_FALLBACK_PROJECT_ID = pick.id;
}

function fallbackLogoPath(project: Project): string | null {
  const age = projectAgeYears(project);
  const fallbackName = project.id === RANDOM_FALLBACK_PROJECT_ID
    ? "default-05.png"
    : `default-0${Math.min(age, 4)}.png`;
  const fallbackPath = `assets/logos-opt/${fallbackName}`;
  const fullPath = join(ROOT, fallbackPath);
  return existsSync(fullPath) ? `/${fallbackPath}` : null;
}

function hasRealLogo(project: Project): boolean {
  return !!project.fm.logo && !!resolvedLogoPath(project.fm.logo);
}

function logoSrc(project: Project): string | null {
  const logoPath = project.fm.logo;
  if (logoPath) {
    if (!resolvedLogoPath(logoPath)) throw new Error(`Invalid logo for ${project.id}: ${logoPath}`);
    return `/${logoPath.replace(/^\/+/, "")}`;
  }

  return fallbackLogoPath(project);
}

// ── Section helpers ──────────────────────────────────────────────────────────

function getSection(project: Project, heading: string): Section | undefined {
  return project.sections.find(s =>
    s.heading.toLowerCase() === heading.toLowerCase()
  );
}

function getSectionHtml(project: Project, heading: string): string {
  const s = getSection(project, heading);
  return s ? mdToHtmlLocal(s.body) : "";
}

// ── Build project page ───────────────────────────────────────────────────────

function buildProjectPage(project: Project, allProjects: Project[]): string {
  const { id, fm } = project;
  const fullName = fm.repo || `rcarmo/${id}`;
  const ghUrl = `https://github.com/${fullName}`;
  const publicSite = typeof fm.public_url === "string" && /^https?:\/\/[^/?#\\\s]/i.test(fm.public_url)
    ? URL.parse(fm.public_url) : null;
  if (fm.public_url !== undefined && (!publicSite || publicSite.username || publicSite.password)) {
    throw new Error(`Invalid public_url for ${id}: expected an absolute HTTP(S) URL without credentials`);
  }
  const canonicalUrl = `${SITE_URL}/projects/${id}/`;
  const logo = logoSrc(project);
  const customFavicon = fm.favicon;
  if (customFavicon !== undefined && (typeof customFavicon !== "string" || !resolvedLogoPath(customFavicon))) {
    throw new Error(`Invalid favicon for ${id}: ${customFavicon}`);
  }
  const favicon = customFavicon ? `/${customFavicon.replace(/^\/+/, "")}` : "/favicon.ico";
  const palette = {
    'ai-ml': '#7a4cff',
    'agents': '#2d6dff',
    'cloud-infra': '#1ba1e3',
    'apple': '#db2777',
    'retro-embedded': '#d97706',
    'networking': '#0f9f7a',
    'libraries': '#a16207',
    'terminal': '#1f7a50',
    'remote-access': '#6d28d9',
    'featured': '#2563eb',
  } as Record<string, string>;
  writeOgCard(id, buildOgCardSvg({
    title: id,
    description: taglinePlain(fm.tagline || ''),
    kicker: (fm.section || 'project').replace(/-/g, ' ').toUpperCase(),
    imageDataUri: assetDataUri(logo),
    accent: palette[fm.section || ''] || '#2563eb',
    meta: fullName,
  }));

  // Social card (1280×640, GitHub OG-style)
  writeSocialCard(id, buildSocialCardSvg({
    name: id,
    description: taglinePlain(fm.tagline || ''),
    imageDataUri: assetDataUri(logo),
  }));

  const metaTags = buildMetaTags({
    title: `${id} — rcarmo`,
    description: taglinePlain(fm.tagline || ''),
    canonicalUrl,
    imageUrl: RSVG_CONVERT ? ogImageUrl(id) : null,
    imageAlt: `${id} project card`,
    type: 'website',
  });

  // Gather content sections
  const aboutHtml    = getSectionHtml(project, "About");
  const motivationSection = getSection(project, "Motivation") || getSection(project, "Background");
  const motivationHtml = motivationSection ? mdToHtmlLocal(motivationSection.body) : "";
  const motivationLabel = motivationSection?.heading || "";
  const howHtml      = getSectionHtml(project, "How it works");
  const gallerySection = getSection(project, "Gallery");
  const gallery      = gallerySection ? parseGallery(gallerySection.body) : [];
  const featuresSection = getSection(project, "Features");
  const features     = featuresSection ? parseFeatures(featuresSection.body) : [];
  const diagramSection = getSection(project, "Diagram");
  const releasesSection = getSection(project, "Releases");
  const postsSection = getSection(project, "Posts");
  const posts        = postsSection ? parsePosts(postsSection.body) : [];

  // TOC
  const toc: { id: string; label: string }[] = [];
  if (aboutHtml) toc.push({ id: "s-about", label: "Overview" });
  if (motivationHtml) toc.push({ id: "s-motivation", label: motivationLabel });
  if (howHtml) toc.push({ id: "s-how", label: "How it works" });
  if (features.length) toc.push({ id: "s-features", label: "Features" });
  if (diagramSection) toc.push({ id: "s-diagram", label: "Diagram" });
  if (releasesSection) toc.push({ id: "s-releases", label: "Releases" });
  if (posts.length) toc.push({ id: "s-posts", label: "Posts" });

  const tocHtml = toc.map(t =>
    `<a href="#${t.id}" class="toc-link" data-section="${t.id}">${esc(t.label)}</a>`
  ).join("\n      ");

  const featuresHtml = features.map(f => `
    <div class="feature">
      <div class="feature-icon">${esc(f.icon)}</div>
      <div>
        <h3 class="feature-title">${esc(f.title)}</h3>
        <div class="feature-body">${mdToHtmlLocal(f.body)}</div>
      </div>
    </div>`).join("\n");

  const postsHtml = posts.map(p => `
    <div class="post">
      <span class="post-date">${esc(p.date)}</span>
      <a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a>
    </div>`).join("\n");

  const heroGalleryHtml = gallery.length ? `
  <section class="hero-media-band">
    <div class="hero-media-inner">
      <div class="hero-gallery" data-gallery tabindex="0" aria-label="Project gallery">
        <div class="hero-gallery-stage">
          ${gallery.map((item, index) => {
            const isSvg = /\.svg$/i.test(item.src);
            const isVideo = /\.(mp4|webm|mov)$/i.test(item.src);
            const src = gallerySrc(item.src);
            const poster = gallerySrc(item.src.replace(/\.[^.]+$/, '-poster.jpg'));
            const mediaEl = isSvg
              ? `<object type="image/svg+xml" data="${esc(src)}" class="gallery-svg" aria-label="${esc(proseDashes(item.title))}"></object>`
              : isVideo
                ? `<video controls playsinline preload="metadata" poster="${esc(poster)}" aria-label="${esc(proseDashes(item.title))}"><source src="${esc(src)}" type="video/${item.src.toLowerCase().endsWith('.webm') ? 'webm' : 'mp4'}"></video>`
                : `<img src="${esc(src)}" alt="${esc(proseDashes(item.title))}" loading="lazy">`;
            return `
          <figure class="hero-gallery-slide${index === 0 ? ' is-active' : ''}" data-gallery-slide data-fullsrc="${esc(src)}">
            ${mediaEl}
          </figure>`;
          }).join("")}
        </div>
        <div class="hero-gallery-meta">
          <div class="hero-gallery-nav-row">
            <div class="hero-gallery-nav">
              <button type="button" class="hero-gallery-btn" data-gallery-prev aria-label="Previous slide">◀</button>
              <input class="hero-gallery-goto" data-gallery-goto type="number" min="1" value="1" title="Jump to slide">
              <span class="hero-gallery-status" data-gallery-status>/ ${gallery.length}</span>
              <button type="button" class="hero-gallery-btn" data-gallery-next aria-label="Next slide">▶</button>
            </div>
            <div class="hero-gallery-hint">←/→ keyboard navigation</div>
          </div>
          <div class="hero-gallery-caption">
            ${gallery.map((item, index) => `
            <div class="hero-gallery-caption-item${index === 0 ? ' is-active' : ''}" data-gallery-caption>
              <div class="hero-gallery-caption-title">${esc(item.title)}</div>
              ${item.caption ? `<div class="hero-gallery-caption-body">${esc(item.caption)}</div>` : ""}
              <div class="hero-gallery-caption-actions">
                <a class="btn btn-sm" href="${esc(gallerySrc(item.src))}" target="_blank" rel="noopener">${/\.(mp4|webm|mov)$/i.test(item.src) ? 'Open video' : 'View full size'} ↗</a>
              </div>
            </div>`).join("")}
          </div>
          <div class="hero-gallery-thumbs" role="tablist" aria-label="Gallery thumbnails">
            ${gallery.map((item, index) => {
              const thumbSrc = /\.(mp4|webm|mov)$/i.test(item.src)
                ? item.src.replace(/\.[^.]+$/, '-poster.jpg')
                : item.src;
              return `
            <button type="button" class="hero-gallery-thumb${index === 0 ? ' is-active' : ''}" data-gallery-thumb aria-label="Show slide ${index + 1}: ${esc(proseDashes(item.title))}">
              <img src="${esc(gallerySrc(thumbSrc))}" alt="" loading="lazy">
            </button>`;
            }).join("")}
          </div>
          ${(() => {
            const candidates = [
              join(ROOT, 'assets/diagrams', id + '-keymap.svg'),
              join(ROOT, 'assets/diagrams', id.replace(/^zmk-config-/, '') + '-keymap.svg'),
            ];
            const found = candidates.find(c => existsSync(c));
            if (!found) return '';
            const src = '/assets/diagrams/' + found.split('/assets/diagrams/')[1];
            return `<div class="hero-gallery-fullmap"><button type="button" class="btn btn-secondary" data-lightbox="${src}">View full keymap SVG ↗</button></div>`;
          })()}
        </div>
      </div>
    </div>
  </section>` : "";

  const relatedCandidates = allProjects
    .filter(p => p.fm.section === fm.section && p.id !== id)
    .map(p => ({
      id: p.id,
      fullName: p.fm.repo || `rcarmo/${p.id}`,
      logo: logoSrc(p),
    }));

  const logoImg = logo
    ? `<img class="hero-logo" src="${esc(logo)}" alt="${esc(taglinePlain(fm.tagline || id))} logo">`
    : "";

  const statusBadge = fm.status
    ? `<span class="badge badge-${esc(fm.status)}">${esc(fm.status)}</span>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(id)} — rcarmo</title>
${metaTags}
<link rel="stylesheet" href="/assets/css/style.css">
<link id="dynamic-favicon" rel="icon" href="${esc(favicon)}">
<link rel="apple-touch-icon" href="/favicon.png">
<link rel="canonical" href="${esc(canonicalUrl)}">
${CLARITY_SNIPPET}
</head>
<body>
  <nav class="topnav">
    <a href="/" class="nav-home">rcarmo</a>
    <div class="nav-links">
      <a href="https://carmo.io/" class="nav-link">Profile</a>
      <a href="https://taoofmac.com/" class="nav-link">Writing</a>
      <a href="${esc(ghUrl)}" target="_blank" rel="noopener" class="nav-link">GitHub ↗</a>
    </div>
    ${searchControlHtml()}
  </nav>

  <header class="hero hero-project" id="hero" data-section="${esc(fm.section || "")}">
    <div class="hero-inner">
      ${logoImg}
      <div class="hero-text">
        <div class="hero-kicker">Project</div>
        <div class="hero-title-row">
          <h1>${esc(id)}</h1>
          ${statusBadge}
        </div>
        <p class="hero-tagline">${taglineHtml(fm.tagline || "")}</p>
        <div id="hero-meta-island-${esc(id)}" class="hero-meta">
          <!-- live: stars, forks, language -->
        </div>
        <div class="hero-actions">
          ${publicSite ? `<a class="btn btn-secondary" href="${esc(publicSite.href)}" target="_blank" rel="noopener">View Site</a>` : ""}
          <a class="btn btn-primary" href="${esc(ghUrl)}" target="_blank" rel="noopener">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>
            View on GitHub <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
      <div id="hero-related-${esc(id)}" class="hero-related" hidden></div>
    </div>
  </header>
${heroGalleryHtml}

  <div class="page-layout">
    <aside class="toc-sidebar">
      ${tocHtml}
    </aside>

    <main class="content">
      <div id="stats-island-${esc(id)}" class="stats-bar">
        <!-- live: stars, forks, issues, created -->
      </div>

${aboutHtml ? `      <section class="sec" id="s-about">
        <h2 class="sec-label">Overview</h2>
        ${aboutHtml}
      </section>` : ""}

${motivationHtml ? `      <section class="sec sec-motivation" id="s-motivation">
        <h2 class="sec-label">${esc(motivationLabel)}</h2>
        <div class="motivation-body">${motivationHtml}</div>
      </section>` : ""}

${howHtml ? `      <section class="sec" id="s-how">
        <h2 class="sec-label">How it works</h2>
        ${howHtml}
      </section>` : ""}

${features.length ? `      <section class="sec" id="s-features">
        <h2 class="sec-label">Features</h2>
        <div class="features-grid">
          ${featuresHtml}
        </div>
      </section>` : ""}

${diagramSection ? `      <section class="sec" id="s-diagram">
        <h2 class="sec-label">Architecture</h2>
        <div class="diagram-wrap">${diagramSection.body}</div>
      </section>` : ""}

${releasesSection ? `      <section class="sec" id="s-releases">
        <h2 class="sec-label">Releases</h2>
        ${releasesSection.body ? mdToHtml(releasesSection.body) : ""}
        <div id="rel-island-${esc(id)}">
          <!-- live: last 5 releases -->
        </div>
      </section>` : ""}

${posts.length ? `      <section class="sec" id="s-posts">
        <h2 class="sec-label">Posts</h2>
        <div class="posts">${postsHtml}</div>
      </section>` : ""}
    </main>
  </div>

  <footer>
    <span class="foot-l">rcarmo.github.io</span>
    <span class="foot-r"><a href="/">Home</a> · <a href="${esc(ghUrl)}">Source</a></span>
  </footer>

  <dialog id="lightbox-overlay" aria-label="Image viewer">
    <button id="lightbox-close" type="button" aria-label="Close">×</button>
    <div id="lightbox-inner"></div>
  </dialog>

  <script type="module" src="/assets/js/repo-island.mjs?v=${ASSET_VERSION}"></script>
  <script type="module">
    import { mount } from '/assets/js/repo-island.mjs?v=${ASSET_VERSION}';
    import { mountTypeahead } from '/assets/js/typeahead.js?v=${ASSET_VERSION}';
    mount({
      fullName: ${safeJson(fullName)},
      createdYear: ${safeJson(fm.created?.slice(0, 4) || '')},
      heroMetaEl: document.getElementById(${safeJson(`hero-meta-island-${id}`)}),
      statsEl:    document.getElementById(${safeJson(`stats-island-${id}`)}),
      releasesEl: document.getElementById(${safeJson(`rel-island-${id}`)}),
      relatedEl:  document.getElementById(${safeJson(`hero-related-${id}`)}),
      relatedCandidates: ${safeJson(relatedCandidates)},
    });
    const TYPEAHEAD_DATA = ${safeJson(allProjects.map(p => ({
      name: p.id,
      tagline: taglinePlain(p.fm.tagline || ''),
      url: `/projects/${p.id}/`,
      logo: logoSrc(p) || '',
      section: p.fm.section || '',
    })))};
    mountTypeahead(() => TYPEAHEAD_DATA);
  </script>
  <script>
    // Lightbox
    const overlay = document.getElementById('lightbox-overlay');
    const inner = document.getElementById('lightbox-inner');
    const closeBtn = document.getElementById('lightbox-close');
    let lightboxOpener = null;
    function openLightbox(src, opener) {
      lightboxOpener = opener || document.activeElement;
      const el = document.createElement(src.endsWith('.svg') ? 'object' : 'img');
      if (el instanceof HTMLObjectElement) {
        el.type = 'image/svg+xml'; el.data = src;
      } else el.src = src;
      inner.replaceChildren(el);
      overlay.showModal();
      closeBtn.focus();
      document.body.style.overflow = 'hidden';
    }
    function closeLightbox() {
      if (overlay.open) overlay.close();
    }
    if (overlay) {
      overlay.addEventListener('close', function(){
        document.body.style.overflow = '';
        inner.replaceChildren();
        lightboxOpener?.focus();
        lightboxOpener = null;
      });
      overlay.addEventListener('click', function(e){ if(e.target===overlay) closeLightbox(); });
      closeBtn.addEventListener('click', closeLightbox);
      document.querySelectorAll('[data-lightbox]').forEach(function(btn){
        btn.addEventListener('click', function(){ openLightbox(btn.dataset.lightbox, btn); });
      });
      document.querySelectorAll('.btn-sm[href]').forEach(function(a){
        const src = a.getAttribute('href');
        if(src && (src.endsWith('.svg')||src.endsWith('.png')||src.endsWith('.jpg'))){
          a.addEventListener('click', function(e){
            e.preventDefault();
            openLightbox(src, a);
          });
        }
      });
    }
    // Scroll-spy for TOC
    const tocLinks = document.querySelectorAll('.toc-link');
    if (tocLinks.length) {
      const sections = [...tocLinks].map(l => ({
        link: l,
        el: document.getElementById(l.dataset.section)
      })).filter(s => s.el);
      const obs = new IntersectionObserver(entries => {
        for (const e of entries) {
          if (e.isIntersecting) {
            tocLinks.forEach(l => l.classList.remove('active'));
            const match = sections.find(s => s.el === e.target);
            if (match) match.link.classList.add('active');
          }
        }
      }, { rootMargin: '-20% 0px -70% 0px' });
      sections.forEach(s => obs.observe(s.el));
    }

    document.querySelectorAll('[data-gallery]').forEach((gallery) => {
      const slides = [...gallery.querySelectorAll('[data-gallery-slide]')];
      const captions = [...gallery.querySelectorAll('[data-gallery-caption]')];
      const prev = gallery.querySelector('[data-gallery-prev]');
      const next = gallery.querySelector('[data-gallery-next]');
      const goto = gallery.querySelector('[data-gallery-goto]');
      const status = gallery.querySelector('[data-gallery-status]');
      const thumbs = [...gallery.querySelectorAll('[data-gallery-thumb]')];
      let index = 0;

      function renderGallery(nextIndex) {
        index = Math.max(0, Math.min(slides.length - 1, nextIndex));
        slides.forEach((slide, i) => {
          slide.classList.toggle('is-active', i === index);
        });
        captions.forEach((caption, i) => caption.classList.toggle('is-active', i === index));
        thumbs.forEach((thumb, i) => {
          thumb.classList.toggle('is-active', i === index);
          thumb.setAttribute('aria-pressed', i === index ? 'true' : 'false');
        });
        if (goto) {
          goto.value = String(index + 1);
          goto.max = String(slides.length);
        }
        if (status) status.textContent = '/ ' + slides.length;
        if (prev) prev.disabled = index <= 0;
        if (next) next.disabled = index >= slides.length - 1;
      }

      prev?.addEventListener('click', () => renderGallery(index - 1));
      next?.addEventListener('click', () => renderGallery(index + 1));
      goto?.addEventListener('change', () => renderGallery(Number(goto.value || 1) - 1));
      goto?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') renderGallery(Number(goto.value || 1) - 1);
      });
      thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => renderGallery(i)));
      gallery.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); renderGallery(index - 1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); renderGallery(index + 1); }
        if (e.key === 'Home') { e.preventDefault(); renderGallery(0); }
        if (e.key === 'End') { e.preventDefault(); renderGallery(slides.length - 1); }
      });
      renderGallery(0);
    });
  </script>
</body>
</html>`;
}

// ── Build index page ─────────────────────────────────────────────────────────

function buildIndex(projects: Project[]): string {
  const indexLogo = assetDataUri('/assets/avatar.png');
  writeOgCard('index', buildOgCardSvg({
    title: 'Rui Carmo',
    description: 'Personal open-source platforms, tools and experiments built over more than two decades.',
    kicker: 'PERSONAL OPEN SOURCE',
    imageDataUri: indexLogo,
    accent: '#2563eb',
    meta: `${projects.length} projects`,
  }));
  const metaTags = buildMetaTags({
    title: 'Rui Carmo — Personal open-source work',
    description: 'Personal open-source platforms, tools and experiments by Rui Carmo, built over more than two decades.',
    canonicalUrl: `${SITE_URL}/`,
    imageUrl: RSVG_CONVERT ? ogImageUrl('index') : null,
    imageAlt: 'Rui Carmo personal open-source work',
    type: 'website',
  });
  // Group by section, sort by stars (will be re-sorted client-side with live data)
  const groups = new Map<string, Project[]>();
  for (const p of projects) {
    const s = p.fm.section;
    if (!groups.has(s)) groups.set(s, []);
    groups.get(s)!.push(p);
  }

  // Featured projects (pinned at top, across any section)
  const featured = projects.filter(p => p.fm.featured)
    .sort((a, b) => a.id === 'pi-roam-plugins' ? -1 : b.id === 'pi-roam-plugins' ? 1 : a.id.localeCompare(b.id));

  // Section order: alphabetical (no more special "highlight" section)
  const sectionOrder = [...groups.keys()].sort((a, b) => a.localeCompare(b));

  // Section display names (derive from key)
  const SECTION_LABELS: Record<string,string> = {
    'ai-ml': 'AI & ML',
    'agents': 'Agents',
    'cloud-infra': 'Cloud & Infra',
    'apple': 'Apple',
    'retro-embedded': 'Retro & Embedded',
    'networking': 'Networking & Services',
    'terminal': 'Terminal & CLI',
    'remote-access': 'Remote Access',
    'libraries': 'Libraries',
  };
  function sectionLabel(key: string): string {
    return SECTION_LABELS[key] || key.split("-").map(w => w[0].toUpperCase() + w.slice(1)).join(" ");
  }

  // Collect all fullNames for the hero stats bulk fetch
  const allFullNames = projects.map(p => p.fm.repo || `rcarmo/${p.id}`);

  let sectionsHtml = "";

  // Featured projects card(s)
  if (featured.length) {
    const featCards = featured.map(p => {
      const logo = logoSrc(p);
      const fullName = p.fm.repo || `rcarmo/${p.id}`;
      const logoHtml = `<div class="card-logo card-logo-lg"><img src="${logo}" alt="" loading="lazy"></div>`;
      const badgeHtml = p.fm.status ? `<span class="badge badge-${esc(p.fm.status)}">${esc(p.fm.status)}</span>` : "";
      return `
        <a href="/projects/${p.id}/" class="card card-featured" data-repo="${esc(fullName)}">
          ${logoHtml}
          <div class="card-body card-body-featured">
            <div class="card-name card-name-featured">${esc(p.id)}</div>
            <div class="card-tagline card-tagline-featured">${esc(taglinePlain(p.fm.tagline || ""))}</div>
            <div class="card-foot card-foot-featured">
              ${badgeHtml}
              <div id="card-meta-${p.id}" class="card-meta card-meta-featured"></div>
            </div>
          </div>
        </a>`;
    }).join("\n");

    sectionsHtml += `
    <section class="idx-section idx-featured">
      <h2 class="idx-section-title">Featured</h2>
      <div class="card-grid card-grid-featured">${featCards}</div>
    </section>`;
  }
  for (const sKey of sectionOrder) {
    const sProjects = groups.get(sKey)!;
    const cardsHtml = sProjects.filter(p => !p.fm.featured).map(p => {
      const logo = logoSrc(p);
      const fullName = p.fm.repo || `rcarmo/${p.id}`;
      const logoHtml = `<div class="card-logo"><img src="${logo}" alt="" loading="lazy"></div>`;
      const badgeHtml = p.fm.status ? `<span class="badge badge-${esc(p.fm.status)}">${esc(p.fm.status)}</span>` : "";
      return `
        <a href="/projects/${p.id}/" class="card" data-repo="${esc(fullName)}">
          ${logoHtml}
          <div class="card-body">
            <div class="card-name">${esc(p.id)}</div>
            <div class="card-tagline">${esc(taglinePlain(p.fm.tagline || ""))}</div>
            <div class="card-foot">
              ${badgeHtml}
              <div id="card-meta-${p.id}" class="card-meta">
                <!-- live: stars, language -->
              </div>
            </div>
          </div>
        </a>`;
    }).join("\n");

    sectionsHtml += `
    <section class="idx-section" id="section-${sKey}">
      <h2 class="idx-section-title">${esc(sectionLabel(sKey))}</h2>
      <div class="card-grid">
        ${cardsHtml}
      </div>
    </section>`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rui Carmo — Personal open-source work</title>
${metaTags}
<link rel="stylesheet" href="/assets/css/style.css">
<link id="dynamic-favicon" rel="icon" href="/favicon.ico">
<link rel="apple-touch-icon" href="/favicon.png">
<link rel="canonical" href="${SITE_URL}/">
${CLARITY_SNIPPET}
</head>
<body>
  <nav class="topnav">
    <a href="/" class="nav-home">rcarmo</a>
    <div class="nav-links">
      <a href="https://carmo.io/" class="nav-link">Profile</a>
      <a href="https://taoofmac.com/" class="nav-link">Writing</a>
      <a href="https://github.com/rcarmo" target="_blank" rel="noopener" class="nav-link">GitHub ↗</a>
    </div>
  </nav>

  <header class="hero hero-index" id="hero">
    <div class="hero-inner hero-inner-centered">
      <div class="hero-row hero-row-centered">
        <div class="hero-copy hero-copy-centered">
          <h1 class="hero-title hero-title-centered">Open /<br><strong>source</strong> /<br>craft.</h1>
        </div>
        <div class="hero-aside hero-aside-centered">
          <img class="hero-avatar" src="/assets/avatar.png" alt="Rui Carmo" width="256" height="256">
        </div>
      </div>
      <div id="hero-stats-island" class="hero-stats hero-stats-centered">
        <div class="hero-stat">
          <span class="hero-stat-value">${projects.length}<span class="hero-stat-total"> / ${PUBLIC_REPO_COUNT_FALLBACK}</span></span>
          <span class="hero-stat-label">Projects / public repos</span>
        </div>
      </div>
      <div class="index-positioning">
        <p class="index-intro">A personal archive of open-source projects, experiments and useful tools built over more than two decades.<br>Most began as things I thought should exist, so I started making them.</p>
        <div class="index-context-links" aria-label="Rui Carmo links">
          <a href="https://carmo.io/">Profile</a>
          <a href="https://linkedin.com/in/ruicarmo" target="_blank" rel="noopener">LinkedIn</a>
          <a href="https://taoofmac.com/">Writing</a>
          <a href="https://github.com/rcarmo" target="_blank" rel="noopener">GitHub</a>
          <a href="https://carmo.io/talks/">Talks</a>
        </div>
      </div>
    </div>
  </header>

  <main class="index-main">
    <section class="workshop-intro">
      <p>All of these started as weekend or learning projects, usually because there was a technical problem I wanted to solve or an idea I wanted to explore.</p>
    </section>
    ${sectionsHtml}
  </main>

  <footer>
    <span class="foot-l">rcarmo.github.io</span>
    <span class="foot-r"><a href="https://carmo.io/">Profile</a> · <a href="https://taoofmac.com/">Writing</a> · <a href="https://github.com/rcarmo">GitHub</a></span>
  </footer>

  <script type="module">
    import { mountIndex, mountHeroStats } from '/assets/js/repo-island.mjs?v=${ASSET_VERSION}';
    import { mountTypeahead, itemsFromCards } from '/assets/js/typeahead.js?v=${ASSET_VERSION}';
    const ALL_FULL_NAMES = ${safeJson(allFullNames)};
    mountIndex(ALL_FULL_NAMES);
    mountHeroStats(document.getElementById('hero-stats-island'), ALL_FULL_NAMES, ${PUBLIC_REPO_COUNT_FALLBACK});
    mountTypeahead(itemsFromCards, { typeToFind: true });
  </script>

</body>
</html>`;
}

// ── Main ─────────────────────────────────────────────────────────────────────

function withoutPngMeta(html: string): string {
  return html
    .replace(/\n?<meta property="og:image"[^>]*>/g, "")
    .replace(/\n?<meta property="og:image:(?:type|width|height|alt)"[^>]*>/g, "")
    .replace(/\n?<meta name="twitter:image(?::alt)?"[^>]*>/g, "")
    .replace(/(<meta name="twitter:card" content=")summary_large_image("\s*>)?/g, "$1summary$2");
}

// Publish curated static files, never source/tooling or old generated OG cards.
function copyStatic(from: string, to: string): void {
  const st = lstatSync(from);
  if (st.isSymbolicLink()) throw new Error(`Refusing static asset symlink: ${from}`);
  if (st.isDirectory()) {
    if (from.endsWith(".test.ts")) return;
    mkdirSync(to, { recursive: true });
    for (const name of readdirSync(from)) {
      if (from === join(ROOT, "assets") && name === "og") continue;
      copyStatic(join(from, name), join(to, name));
    }
  } else if (from.endsWith("alt.html") && !RSVG_CONVERT) {
    writeFileSync(to, withoutPngMeta(readFileSync(from, "utf8")));
  } else if (!from.endsWith(".test.ts")) {
    copyFileSync(from, to);
  }
}
for (const name of ["assets", "textile", "wisp", "alt.html", "alt-clusters.json", "favicon.ico", "favicon.png", ".nojekyll", "CNAME"]) {
  if (existsSync(join(ROOT, name))) copyStatic(join(ROOT, name), join(siteRoot, name));
}
const projects = readProjects();
selectRandomFallbackProject(projects);
console.log(`Read ${projects.length} projects from _content/`);
if (RANDOM_FALLBACK_PROJECT_ID) console.log(`Random fallback icon: ${RANDOM_FALLBACK_PROJECT_ID}`);

// Build project pages
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
rmSync(OG_OUT, { recursive: true, force: true });
mkdirSync(OG_OUT, { recursive: true });
writeOgCard('scenic-mode', buildOgCardSvg({
  title: 'rcarmo scenic mode',
  description: 'A scenic 3D explorer for browsing Rui Carmo’s open source project portfolio.',
  kicker: 'SCENIC MODE',
  imageDataUri: assetDataUri('/assets/avatar.png'),
  accent: '#2563eb',
  meta: 'interactive explorer',
}));
let built = 0;
for (const p of projects) {
  const html = proseDashesHtml(buildProjectPage(p, projects));
  const projectDir = join(OUT, p.id);
  mkdirSync(projectDir, { recursive: true });
  writeFileSync(join(projectDir, "index.html"), html);
  console.log(`  ✓ ${p.id}`);
  built++;
}

// Build index
const indexHtml = proseDashesHtml(buildIndex(projects));
writeFileSync(join(siteRoot, "index.html"), indexHtml);
console.log(`  ✓ index.html`);

const renderedPngs = await renderPngJobs();
console.log(RSVG_CONVERT ? `  ✓ ${renderedPngs} PNG cards` : `  ⚠ 0 PNG cards (rsvg-convert unavailable)`);

console.log(`\nBuilt ${built} project pages, skipped ${readdirSync(CONTENT).filter(f=>f.endsWith('.md')).length - built}`);
