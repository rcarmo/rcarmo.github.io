import { describe, expect, test } from "bun:test";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { runDir } from "./project-paths";
import { join } from "node:path";
import { chromium } from "playwright";
import { proseDashes, proseDashesHtml } from "./typography";

describe("prose dashes", () => {
  test("spaced and closed-up prose, including multiple pairs", () => {
    expect(proseDashes("Go -- local inference. Fast--without a server."))
      .toBe("Go — local inference. Fast—without a server.");
    expect(proseDashes("one--two--three")).toBe("one—two—three");
    expect(proseDashes("already — done; single-hyphen; ---; ----"))
      .toBe("already — done; single-hyphen; ---; ----");
  });

  test("preserves flags and code, even when a command is not marked up", () => {
    for (const text of ["--help", "cmd --gpu --model=qwen", 'Use "--flag"',
      "`a--b`", "``code ` -- literal``"]) {
      expect(proseDashes(text)).toBe(text);
    }
    expect(proseDashes("Use `--help` -- then continue")).toBe("Use `--help` — then continue");
    expect(proseDashes("cmd --flag -- next")).toBe("cmd --flag — next");
  });

  test("preserves URLs and is idempotent", () => {
    const input = "https://host/a--b?q=--test -- see www.example.org/a--b and mailto:a--b@example.org";
    const output = "https://host/a--b?q=--test — see www.example.org/a--b and mailto:a--b@example.org";
    expect(proseDashes(input)).toBe(output);
    expect(proseDashes(output)).toBe(output);
  });
});

describe("HTML output typography", () => {
  test("covers headings, body, cards, captions and linked text", () => {
    const html = '<h2>One--two</h2><p>Go -- <strong>fast--local</strong></p>' +
      '<div class="card-desc">Small -- portable</div><figcaption>A -- B</figcaption>' +
      '<a href="/a--b?q=--yes" title="x > y -- literal">Read -- more</a>';
    expect(proseDashesHtml(html)).toBe('<h2>One—two</h2><p>Go — <strong>fast—local</strong></p>' +
      '<div class="card-desc">Small — portable</div><figcaption>A — B</figcaption>' +
      '<a href="/a--b?q=--yes" title="x > y -- literal">Read — more</a>');
  });

  test("does not rewrite comments, scripts, CSS, code blocks or diagrams", () => {
    const opaque = [
      '<!-- keep -- here -->',
      '<code>a--b --flag</code>',
      '<pre><code>cmd --help\n---\na--b</code></pre>',
      '<script>const x="a--b"; n--;</script>',
      '<style>:root { --color: red; } .x::after{content:" -- "}</style>',
      '<svg viewBox="0 0 10 10"><text>A -- B</text><path d="M0 0"/></svg>',
      '<textarea>literal -- input</textarea>',
      '<kbd>--help</kbd><samp>a--b</samp>',
      '<math><mtext>a--b</mtext></math>',
    ];
    for (const html of opaque) {
      expect(proseDashesHtml(html + '<p>After -- text</p>'))
        .toBe(html + '<p>After — text</p>');
    }
  });

  test("preserves all attributes, bare flags and visible URLs", () => {
    const html = '<p data-x="a--b">Use --help -- see https://host/a--b</p><img src="a--b.svg" alt="A -- B">';
    expect(proseDashesHtml(html)).toBe('<p data-x="a--b">Use --help — see https://host/a--b</p><img src="a--b.svg" alt="A -- B">');
  });
});

test("site build renders typography across all prose surfaces", async () => {
  const dir = mkdtempSync(join(runDir, "portfolio-typography-"));
  const output = join(runDir, `portfolio-typography-site-${process.pid}-${crypto.randomUUID()}`);
  try {
    for (const name of ["build.ts", "typography.ts", "project-paths.ts", "scratch-root.ts"]) cpSync(join(import.meta.dir, name), join(dir, name));
    mkdirSync(join(dir, "_content"));
    mkdirSync(join(dir, "assets/logos-opt"), { recursive: true });
    mkdirSync(join(dir, "assets/screenshots"));
    writeFileSync(join(dir, "assets/frontend.test.ts"), "throw new Error('must not publish tests')");
    writeFileSync(join(dir, "alt.html"), [
      '<meta property="og:image" content="https://rcarmo.github.io/assets/og/scenic-mode.png">',
      '<meta property="og:image:type" content="image/png">',
      '<meta name="twitter:card" content="summary_large_image">',
      '<meta name="twitter:image" content="https://rcarmo.github.io/assets/og/scenic-mode.png">',
    ].join("\n"));
    const diagram = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 20"><text>A -- B</text></svg>';
    writeFileSync(join(dir, "assets/logos-opt/logo.svg"), diagram);
    writeFileSync(join(dir, "assets/screenshots/shot--one.svg"), diagram);
    const publicUrl = "https://example.org/demo?a=1&b=2";
    const source = [
      "---", "section: ai-ml", "status: active", "created: 2026-01-01", "featured: true",
      'repo: rcarmo/demo\" onmouseover=\"window.BAD=1\" data-x=\"</script><script>window.BAD=2</script>',
      `public_url: ${publicUrl}`,
      "logo: assets/logos-opt/logo.svg", "tagline: Fast -- local", "---", "",
      "## About", "Before--after. Use `a--b` and --help -- safely. Literal `<script type=\"text/plain\">` plus `<n>` and `*code*`.", "",
      "<p>Raw -- prose <code>a--b</code></p>", "",
      "## Motivation", "Why -- now", "",
      "## How it works", "[Docs -- details](https://example.org/a--b)", "",
      "## Features", "### 9P namespace", "Feature -- body", "", "### ⚡ Fast -- local", "Other -- feature", "",
      "## Gallery", "- [Shot -- title](assets/screenshots/shot--one.svg) -- Caption -- body", "",
      "## Posts", "- [Post -- title](https://example.org/post--name) — 2026-01-01", "",
      "## Releases", "Release -- notes", "",
      "## Diagram", diagram, "",
    ].join("\n");
    writeFileSync(join(dir, "_content/demo.md"), source);
    const profileDir = process.env.PORTFOLIO_PROFILE_DIR;
    const profileArgs = profileDir ? ["--cpu-prof", "--cpu-prof-interval=100", `--cpu-prof-dir=${profileDir}`, "--cpu-prof-name=fixture-build.cpuprofile", "--heap-prof", "--heap-prof-interval=1024", `--heap-prof-dir=${profileDir}`, "--heap-prof-name=fixture-build.heapprofile"] : [];
    const run = Bun.spawnSync([process.execPath, ...profileArgs, "run", "build.ts"], { cwd: dir, env: { ...process.env, PORTFOLIO_SITE_DIR: output }, stdout: "pipe", stderr: "pipe" });
    expect(run.exitCode, run.stderr.toString()).toBe(0);
    expect(run.stdout.toString()).toContain("✓ 4 PNG cards");
    expect([...new Bun.Glob("**/*.test.ts").scanSync({ cwd: output })]).toEqual([]);
    const html = readFileSync(join(output, "projects/demo/index.html"), "utf8");
    for (const text of ["Fast — local", "Before—after", "Why — now", "Docs — details",
      "Feature — body", "Shot — title", "Caption — body", "Post — title", "Release — notes", "Raw — prose"]) {
      expect(html).toContain(text);
    }
    for (const text of ['href="https://example.org/a--b"', 'href="https://example.org/post--name"',
      '/assets/screenshots/shot--one.svg', '<code>a--b</code>', '--help — safely', diagram]) {
      expect(html).toContain(text);
    }
    expect(html).toContain('alt="Fast — local logo"');
    expect(html).toContain('aria-label="Shot — title"');
    expect(html).toContain('aria-label="Show slide 1: Shot — title"');
    expect(html).toContain('<code>&lt;script type=&quot;text/plain&quot;&gt;</code>');
    expect(html).toContain('<code>&lt;n&gt;</code>');
    expect(html).toContain('<code>*code*</code>');
    expect(html).not.toContain('<script type="text/plain">');
    expect(html).toContain('<h3 class="feature-title">9P namespace</h3>');
    expect(html).not.toContain('<div class="feature-icon">9</div>');
    expect(html).toContain('<h2 class="sec-label">Features</h2>');
    expect(html).toContain('<label for="site-search">Search projects</label>');
    expect(html).toContain('<dialog id="lightbox-overlay"');
    expect(html).toContain('<button id="lightbox-close" type="button"');
    expect(html).not.toContain('<script>window.BAD=2</script>');
    expect(html).toContain('&quot; onmouseover=&quot;');
    expect(html).toContain('closeBtn.focus()');
    expect(html).toContain('lightboxOpener?.focus()');
    expect(html).toContain('<section class="sec" id="s-diagram">');
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: "domcontentloaded" });
      expect(await page.locator("code").allTextContents()).toContain('<script type="text/plain">');
      expect(await page.locator("main > section").evaluateAll(sections => sections.map(s => s.id)))
        .toContain("s-features");
      expect(await page.locator("main > section").evaluateAll(sections => sections.map(s => s.id)))
        .toContain("s-diagram");
      expect(await page.evaluate(() => (window as any).BAD)).toBeUndefined();
      const actions = page.locator('.hero-actions');
      const links = actions.getByRole('link');
      const siteLink = actions.getByRole('link', { name: 'View Site', exact: true });
      const repoLink = actions.getByRole('link', { name: 'View on GitHub', exact: true });
      expect(await links.count()).toBe(2);
      expect(await links.first().getAttribute('href')).toBe(publicUrl);
      expect(await siteLink.getAttribute('target')).toBe('_blank');
      expect(await siteLink.getAttribute('rel')).toBe('noopener');
      expect(await repoLink.locator('svg:first-child').getAttribute('aria-hidden')).toBe('true');
      await siteLink.focus();
      await page.keyboard.press('Tab');
      expect(await repoLink.evaluate(link => document.activeElement === link)).toBe(true);
      const opener = page.locator('.hero-gallery-caption-item.is-active .btn-sm');
      await opener.click();
      expect(await page.locator('#lightbox-overlay').evaluate(dialog => (dialog as HTMLDialogElement).open)).toBe(true);
      expect(await page.evaluate(() => document.activeElement?.id)).toBe("lightbox-close");
      await page.locator('#lightbox-close').click();
      expect(await opener.evaluate(el => document.activeElement === el)).toBe(true);
      await page.close();
    } finally { await browser.close(); }
    for (const field of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
      expect(html).toContain(`${field} content="Fast — local"`);
    }
    const indexHtml = readFileSync(join(output, "index.html"), "utf8");
    expect(indexHtml).toContain("Fast — local");
    expect(indexHtml).toContain('<h2 class="idx-section-title">Featured</h2>');
    expect(indexHtml).not.toContain('id="site-search"');
    expect(indexHtml).toContain('mountTypeahead(itemsFromCards, { typeToFind: true })');
    expect(indexHtml).toMatch(/>1<span class="hero-stat-total"> \/ \d+<\/span>/);
    expect(indexHtml).toContain('Projects / public repos');
    expect(readFileSync(join(output, "assets/og/demo.svg"), "utf8")).toContain("Fast — local");
    expect(readFileSync(join(dir, "_content/demo.md"), "utf8")).toBe(source);

    const bin = join(dir, "bin"); mkdirSync(bin);
    writeFileSync(join(bin, "rsvg-convert"), `#!/bin/sh\nif [ "$1" = "--version" ]; then echo fixture-rsvg; exit 0; fi\nout=\nwhile [ $# -gt 0 ]; do if [ "$1" = "-o" ]; then shift; out=$1; fi; shift; done\nprintf partial > "$out"\nexit 2\n`, { mode: 0o755 });
    const failedPng = Bun.spawnSync([process.execPath, "run", "build.ts"], {
      cwd: dir, env: { ...process.env, PATH: bin, PORTFOLIO_SITE_DIR: output }, stdout: "pipe", stderr: "pipe",
    });
    expect(failedPng.exitCode).not.toBe(0);
    expect(failedPng.stderr.toString()).toContain("PNG rendering failed");
    expect(existsSync(join(output, "projects/demo/social.png"))).toBe(false);
    expect(existsSync(join(output, "projects/demo/social.svg"))).toBe(false);
    expect(existsSync(join(output, "assets/og/demo.png"))).toBe(false);

    rmSync(join(bin, "rsvg-convert"));
    writeFileSync(join(dir, "_content/demo.md"), source.replace(`public_url: ${publicUrl}\n`, ""));
    const noPng = Bun.spawnSync([process.execPath, "run", "build.ts"], {
      cwd: dir, env: { ...process.env, PATH: bin, PORTFOLIO_SITE_DIR: output }, stdout: "pipe", stderr: "pipe",
    });
    expect(noPng.exitCode, noPng.stderr.toString()).toBe(0);
    expect(noPng.stdout.toString()).toContain("0 PNG cards (rsvg-convert unavailable)");
    const noPngHtml = readFileSync(join(output, "index.html"), "utf8");
    expect(noPngHtml).not.toContain('property="og:image"');
    expect(noPngHtml).not.toContain('name="twitter:image"');
    expect(noPngHtml).toContain('name="twitter:card" content="summary"');
    const noPngAlt = readFileSync(join(output, "alt.html"), "utf8");
    expect(noPngAlt).not.toContain('property="og:image"');
    expect(noPngAlt).not.toContain('name="twitter:image"');
    expect(noPngAlt).toContain('name="twitter:card" content="summary"');
    const noSiteHtml = readFileSync(join(output, "projects/demo/index.html"), "utf8");
    expect(noSiteHtml).toContain('View on GitHub');
    expect(noSiteHtml).not.toContain('View Site');
    expect([...new Bun.Glob("**/*.test.ts").scanSync({ cwd: output })]).toEqual([]);

    for (const invalid of ['javascript:void(0)', '//example.org/demo', 'https://', 'https://user:pass@example.org']) {
      writeFileSync(join(dir, "_content/demo.md"), source.replace(publicUrl, invalid));
      const rejected = Bun.spawnSync([process.execPath, "run", "build.ts"], {
        cwd: dir, env: { ...process.env, PATH: bin, PORTFOLIO_SITE_DIR: output }, stdout: "pipe", stderr: "pipe",
      });
      expect(rejected.exitCode).not.toBe(0);
      expect(rejected.stderr.toString()).toContain("Invalid public_url for demo");
    }

    writeFileSync(join(dir, "private-marker.svg"), diagram);
    const escapedLogo = source.replace("logo: assets/logos-opt/logo.svg", "logo: private-marker.svg");
    writeFileSync(join(dir, "_content/demo.md"), escapedLogo);
    const rejectedLogo = Bun.spawnSync([process.execPath, "run", "build.ts"], {
      cwd: dir, env: { ...process.env, PORTFOLIO_SITE_DIR: output }, stdout: "pipe", stderr: "pipe",
    });
    expect(rejectedLogo.exitCode).not.toBe(0);
    expect(rejectedLogo.stderr.toString()).toContain("Invalid logo for demo: private-marker.svg");
  } finally {
    rmSync(dir, { recursive: true, force: true });
    rmSync(output, { recursive: true, force: true });
  }
});
