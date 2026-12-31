import { afterAll, beforeAll, describe, test } from 'bun:test';
import { chromium, type Browser, type Page } from 'playwright';
import { expect } from 'playwright/test';

const root = process.cwd();
let server: ReturnType<typeof Bun.serve>;
let browser: Browser;
const textHeaders = { 'content-type': 'text/html; charset=utf-8' };

const fixture = (script = '', cards = '') => `<!doctype html><html><head>
<link rel="stylesheet" href="/assets/css/style.css"></head><body>
<nav class="topnav"><a href="/home">Home</a><div class="site-search-control"><label for="site-search">Search projects</label><input id="site-search" type="search"><div id="typeahead-popup" class="typeahead-popup hidden" role="listbox"></div></div><a id="after-search" href="/after">After</a></nav>
<div class="hero hero-project"><div id="badges" class="hero-title-row"><span class="badge badge-active">active</span><span class="badge badge-stable">stable</span><span class="badge badge-maintained">maintained</span><span class="badge badge-experimental">experimental</span><span class="badge badge-archived">archived</span><span class="badge badge-legacy">legacy</span></div><div id="hero-stats" class="hero-stats"></div><div id="hero-meta"></div></div>
<main><section class="idx-section"><h2 class="idx-section-title">Featured</h2><div class="card-grid">${cards}</div></section><div id="stats"></div><div id="releases"></div><div id="related"></div><p class="sec">${'x'.repeat(4)} <code>${'very-long-inline-code-token-'.repeat(8)}</code></p></main>
<script type="module">${script}</script></body></html>`;

function contentType(path: string) {
  if (path.endsWith('.css')) return 'text/css';
  if (path.endsWith('.js') || path.endsWith('.mjs')) return 'text/javascript';
  return 'application/octet-stream';
}

beforeAll(async () => {
  server = Bun.serve({
    hostname: '127.0.0.1', port: 0,
    async fetch(request) {
      const pathname = new URL(request.url).pathname;
      if (pathname === '/index-fixture') return new Response(fixture(), { headers: textHeaders });
      if (pathname === '/slow-body') {
        const encoder = new TextEncoder();
        const body = new ReadableStream({
          start(controller) {
            controller.enqueue(encoder.encode('['));
            setTimeout(() => {
              try { controller.enqueue(encoder.encode('{}]')); controller.close(); } catch {}
            }, 250);
          },
        });
        return new Response(body, { headers: { 'content-type': 'application/json' } });
      }
      if (pathname === '/nav-fixture.html') return new Response(navFixture, { headers: textHeaders });
      if (pathname === '/terrain.js') return new Response(`export const terrainHeight=()=>0; export const spinePath=[new BABYLON.Vector3(0,0,0),new BABYLON.Vector3(5,0,0),new BABYLON.Vector3(10,0,0)]; export const footPathRoutes=[spinePath];`, { headers: { 'content-type': 'text/javascript' } });
      if (pathname === '/world.js') return new Response(`export const clusterAnchors=[{id:'agents',label:'Agents',anchor:new BABYLON.Vector3(10,0,0),projects:[{url:'/projects/demo/',logo:''}]}];`, { headers: { 'content-type': 'text/javascript' } });
      if (pathname === '/foliage.js') return new Response('export const foliageMats=[];', { headers: { 'content-type': 'text/javascript' } });
      if (pathname === '/nav.js') return new Response(Bun.file(`${root}/assets/js/alt/nav.js`), { headers: { 'content-type': 'text/javascript' } });
      if (pathname === '/index.html') return new Response('<section class="idx-section" id="section-agents"><h2 class="idx-section-title">Agents</h2><a class="card" href="/projects/demo/"><span class="card-name">demo</span></a></section>', { headers: textHeaders });
      if (pathname === '/alt.html') return new Response(Bun.file(`${root}/alt.html`), { headers: textHeaders });
      const relative = pathname === '/repo-island.mjs' ? 'assets/js/repo-island.mjs'
        : pathname === '/typeahead.js' ? 'assets/js/typeahead.js'
        : pathname.startsWith('/assets/') ? pathname.slice(1)
        : null;
      if (relative) {
        const file = Bun.file(`${root}/${relative}`);
        if (await file.exists()) return new Response(file, { headers: { 'content-type': contentType(pathname) } });
      }
      return new Response('not found', { status: 404 });
    },
  });
  browser = await chromium.launch({ headless: true, args: ['--disable-dev-shm-usage'] });
});

afterAll(async () => {
  await browser.close();
  server.stop(true);
});

const navFixture = `<!doctype html><html><body><canvas id="cv"></canvas><nav id="cluster-nav"><button class="nav-btn" data-cluster="agents">Agents</button></nav><aside id="focus-panel" aria-hidden="true" inert><button id="focus-close">Close</button><img id="focus-logo"><div id="focus-name"></div><div id="focus-meta"></div><div id="focus-desc"></div><a id="focus-link"></a><button id="focus-jump">Jump</button></aside><script>
window.BABYLON={Vector3:class{constructor(x,y=0,z=0){this.x=x;this.y=y;this.z=z} clone(){return new BABYLON.Vector3(this.x,this.y,this.z)} add(v){return new BABYLON.Vector3(this.x+v.x,this.y+v.y,this.z+v.z)} subtract(v){return new BABYLON.Vector3(this.x-v.x,this.y-v.y,this.z-v.z)} scale(n){return new BABYLON.Vector3(this.x*n,this.y*n,this.z*n)} normalize(){const l=Math.hypot(this.x,this.y,this.z)||1;return new BABYLON.Vector3(this.x/l,this.y/l,this.z/l)} length(){return Math.hypot(this.x,this.y,this.z)} static DistanceSquared(a,b){return (a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2}},PointerEventTypes:{POINTERPICK:1}};
</script><script type="module">import {initNav} from '/nav.js'; const scene={onPointerObservable:{add(){}},registerBeforeRender(){}}; const camera={position:new BABYLON.Vector3(0,0,0),setTarget(){},detachControl(){},attachControl(){},getTarget(){return new BABYLON.Vector3(0,0,0)}}; const engine={runRenderLoop(){},resize(){},getDeltaTime(){return 16}}; initNav({scene,camera,canvas:document.getElementById('cv'),engine,sun:{direction:{}},terrain:{material:{}}});</script></body></html>`;

async function navigateFixture(page: Page, script: string, cards = '') {
  await page.route('**/fixture', route => route.fulfill({ status: 200, headers: textHeaders, body: fixture(script, cards) }));
  await page.goto(`${server.url}fixture`);
}

describe('repository island regressions', () => {
  test('rate limits settle after one shared request without fallback storm', async () => {
    const page = await browser.newPage();
    let requests = 0;
    await page.route('https://api.github.com/**', route => {
      requests++;
      route.fulfill({ status: 403, headers: { 'x-ratelimit-remaining': '0' }, body: '{}' });
    });
    const cards = `<a class="card" id="z-card" data-repo="rcarmo/z" href="/z"><span class="card-name">z</span><span class="card-meta" id="card-meta-z"></span></a><a class="card" id="a-card" data-repo="rcarmo/a" href="/a"><span class="card-name">a</span><span class="card-meta" id="card-meta-a"></span></a>`;
    await navigateFixture(page, `import {mountIndex,mountHeroStats} from '/repo-island.mjs'; const names=['rcarmo/z','rcarmo/a']; mountIndex(names); mountHeroStats(document.getElementById('hero-stats'),names,439);`, cards);
    await page.waitForTimeout(300);
    expect(requests).toBe(1);
    await expect(page.locator('#card-meta-a')).toContainText('—');
    await expect(page.locator('#hero-stats')).toContainText('Total stars (partial)');
    await expect(page.locator('#hero-stats')).toContainText('Projects / public repos');
    await expect(page.locator('.hero-stat-value').nth(1)).toHaveText('2 / 439');
    expect(await page.locator('.card').evaluateAll(nodes => nodes.map(node => node.id))).toEqual(['z-card', 'a-card']);
    await page.close();
  });

  test('secondary rate limits stop fallback despite remaining quota', async () => {
    for (const response of [
      { status: 403, headers: { 'x-ratelimit-remaining': '50', 'retry-after': '60' } },
      { status: 403, headers: { 'x-ratelimit-remaining': '50' } },
      { status: 429, headers: { 'x-ratelimit-remaining': '50' } },
    ]) {
      const page = await browser.newPage();
      let requests = 0;
      await page.route('https://api.github.com/**', route => {
        requests++;
        return route.fulfill({ ...response, body: '{}' });
      });
      await navigateFixture(page, `import {mountIndex} from '/repo-island.mjs'; mountIndex(${JSON.stringify(Array.from({ length: 20 }, (_, i) => `rcarmo/repo-${i}`))});`);
      await page.waitForTimeout(100);
      expect(requests).toBe(1);
      await page.close();
    }
  });

  test('fresh bulk cache does not depend on a sentinel repository', async () => {
    const page = await browser.newPage();
    await page.addInitScript(() => {
      sessionStorage.setItem('gh_repo_cache_v2', JSON.stringify({
        ts: Date.now(), bulkTs: Date.now(),
        data: { 'rcarmo/a': { full_name: 'rcarmo/a', stargazers_count: 4, forks_count: 0, open_issues_count: 0, language: 'Go' } },
      }));
    });
    const paths: string[] = [];
    await page.route('https://api.github.com/**', route => {
      paths.push(new URL(route.request().url()).pathname);
      return route.fulfill({ status: 404, body: '{}' });
    });
    await navigateFixture(page, `import {mountIndex} from '/repo-island.mjs'; mountIndex(['rcarmo/a']);`);
    await page.waitForTimeout(150);
    expect(paths).toEqual([]);
    await page.close();
  });

  test('individual lookups are concurrency-limited and abort at their deadline', async () => {
    const page = await browser.newPage();
    let active = 0, maximum = 0;
    await page.route('https://api.github.com/**', async route => {
      const path = new URL(route.request().url()).pathname;
      if (path.startsWith('/users/')) return route.fulfill({ json: [] });
      active++;
      maximum = Math.max(maximum, active);
      await new Promise(resolve => setTimeout(resolve, 40));
      active--;
      return route.fulfill({ status: 404, body: '{}' });
    });
    const names = Array.from({ length: 12 }, (_, index) => `other/repo-${index}`);
    await navigateFixture(page, `import {mountIndex,__test__} from '/repo-island.mjs'; mountIndex(${JSON.stringify(names)}); window.deadline=__test__.abortableFetch('/slow-body',{},20).then(response=>response.json()).then(()=>false,()=>true);`);
    await expect.poll(() => maximum).toBeGreaterThan(0);
    expect(maximum).toBeLessThanOrEqual(6);
    expect(await page.evaluate(() => window.deadline)).toBe(true);
    await page.close();
  });

  test('rate-limit fallback retains static related links', async () => {
    const page = await browser.newPage();
    await page.route('https://api.github.com/**', route => route.fulfill({ status: 403, headers: { 'x-ratelimit-remaining': '0' }, body: '{}' }));
    await navigateFixture(page, `import {mount} from '/repo-island.mjs'; mount({fullName:'rcarmo/current',heroMetaEl:document.getElementById('hero-meta'),statsEl:document.getElementById('stats'),releasesEl:document.getElementById('releases'),relatedEl:document.getElementById('related'),relatedCandidates:[{id:'sibling',fullName:'rcarmo/sibling',logo:''}]});`);
    await expect(page.locator('#related .related-link')).toHaveText('sibling');
    await expect(page.locator('#related')).toBeVisible();
    await page.close();
  });

  test('curated totals exclude unlisted repos and sorting preserves focused order', async () => {
    const page = await browser.newPage();
    const cards = `<a class="card" id="first" data-repo="rcarmo/b" href="/b"><span class="card-name">b</span></a><a class="card" id="second" data-repo="rcarmo/a" href="/a"><span class="card-name">a</span></a>`;
    await page.route('https://api.github.com/**', async route => {
      await new Promise(resolve => setTimeout(resolve, 80));
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([
        { full_name: 'rcarmo/a', stargazers_count: 10, forks_count: 0, open_issues_count: 0, language: 'TypeScript' },
        { full_name: 'rcarmo/b', stargazers_count: 5, forks_count: 0, open_issues_count: 0, language: 'Go' },
        { full_name: 'rcarmo/unlisted', stargazers_count: 750, forks_count: 0, open_issues_count: 0, language: 'Python' },
      ]) });
    });
    await navigateFixture(page, `import {mountIndex,mountHeroStats} from '/repo-island.mjs'; const names=['rcarmo/b','rcarmo/a']; mountIndex(names); mountHeroStats(document.getElementById('hero-stats'),names);`, cards);
    await page.locator('#first').focus();
    await page.waitForTimeout(250);
    expect(await page.evaluate(() => document.activeElement?.id)).toBe('first');
    expect(await page.locator('.card').evaluateAll(nodes => nodes.map(node => node.id))).toEqual(['first', 'second']);
    await expect(page.locator('.hero-stat-value').first()).toHaveText('15');
    await expect(page.locator('.hero-stats')).not.toContainText('765');
    await page.close();
  });

  test('hero stats show the account public repo total next to the project count', async () => {
    const page = await browser.newPage();
    await page.route('https://api.github.com/**', route => {
      const url = route.request().url();
      if (url.endsWith('/users/rcarmo')) return route.fulfill({ json: { public_repos: 263 } });
      return route.fulfill({ json: [
        { full_name: 'rcarmo/a', stargazers_count: 10, forks_count: 0, open_issues_count: 0, language: 'TypeScript' },
        { full_name: 'rcarmo/b', stargazers_count: 5, forks_count: 0, open_issues_count: 0, language: 'Go' },
      ] });
    });
    await navigateFixture(page, `import {mountHeroStats} from '/repo-island.mjs'; mountHeroStats(document.getElementById('hero-stats'),['rcarmo/a','rcarmo/b'],439);`);
    await expect(page.locator('#hero-stats')).toContainText('Projects / public repos');
    await expect(page.locator('.hero-stat-total')).toHaveText(' / 263');
    await expect(page.locator('.hero-stat-value').nth(1)).toHaveText('2 / 263');
    await page.close();
  });

  test('remote release strings render as text and release links are constructed', async () => {
    const page = await browser.newPage();
    await page.route('https://api.github.com/**', route => {
      const url = route.request().url();
      if (url.includes('/users/')) return route.fulfill({ json: [{ full_name: 'rcarmo/demo', stargazers_count: 1, forks_count: 0, open_issues_count: 0, language: 'TypeScript' }] });
      if (url.includes('/releases')) return route.fulfill({ json: [{ tag_name: 'v1', published_at: '2026-01-02', name: '<em>unsafe</em>', html_url: 'javascript:alert(1)' }] });
      return route.fulfill({ json: { full_name: 'rcarmo/demo', stargazers_count: 1, forks_count: 0, open_issues_count: 0, language: 'TypeScript' } });
    });
    await navigateFixture(page, `import {mount} from '/repo-island.mjs'; mount({fullName:'rcarmo/demo',heroMetaEl:document.getElementById('hero-meta'),statsEl:document.getElementById('stats'),releasesEl:document.getElementById('releases'),relatedEl:document.getElementById('related')});`);
    await page.waitForSelector('#releases .rel-name');
    expect(await page.locator('#releases em').count()).toBe(0);
    await expect(page.locator('#releases .rel-name')).toHaveText('<em>unsafe</em>');
    await expect(page.locator('#stats .stat-release a')).toHaveAttribute('href', 'https://github.com/rcarmo/demo/releases/tag/v1');
    await page.close();
  });
});

describe('frontend accessibility and layout regressions', () => {
  test('typeahead exposes the active option, closes on Escape and does not trap Tab', async () => {
    const page = await browser.newPage();
    await navigateFixture(page, `import {mountTypeahead} from '/typeahead.js'; mountTypeahead(()=>[{name:'piku',tagline:'Fast',url:'/projects/piku/',section:'Libraries'}]);`);
    const input = page.locator('#site-search');
    await input.fill('piku');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(input).toHaveAttribute('aria-activedescendant', 'typeahead-option-0');
    await expect(page.locator('#typeahead-option-0')).toHaveAttribute('aria-selected', 'true');
    await input.press('Escape');
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await input.press('ArrowDown');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(input).toHaveAttribute('aria-activedescendant', 'typeahead-option-0');
    await input.press('Escape');
    await input.press('Alt+ArrowDown');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await page.evaluate(() => {
      const input = document.getElementById('site-search');
      input.blur();
      input.focus();
    });
    await page.waitForTimeout(10);
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await input.press('Tab');
    await expect(page.locator('#after-search')).toBeFocused();
    await page.close();
  });

  test('homepage typing opens the finder without a field and preserves normal focus and shortcuts', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await navigateFixture(page, `
      import {mountTypeahead, itemsFromCards} from '/typeahead.js';
      document.querySelector('.site-search-control').remove();
      mountTypeahead(itemsFromCards, {typeToFind:true});`, `
      <a class="card" href="/index-fixture"><span class="card-name">piku</span></a>
      <a class="card" href="/after"><span class="card-name">other</span><span class="card-tagline">Piku helper</span></a>
      <input id="unrelated" aria-label="Unrelated">`);
    const popup = page.getByRole('listbox', { name: 'Project search results', includeHidden: true });
    await expect(page.getByRole('combobox')).toHaveCount(0);
    await expect(popup).toBeHidden();
    await page.locator('#unrelated').press('p');
    await expect(page.locator('#unrelated')).toHaveValue('p');
    await expect(popup).toBeHidden();
    const home = page.getByRole('link', { name: 'Home', exact: true });
    await home.focus();
    await page.keyboard.press('Alt+p');
    await expect(popup).toBeHidden();
    await page.keyboard.type('PiKux');
    await expect(popup.getByRole('status')).toHaveText('No matching projects');
    await page.keyboard.press('Backspace');
    await expect(popup).toBeFocused();
    await expect(popup.getByRole('option', { selected: true })).toHaveAccessibleName('piku Featured');
    await page.keyboard.press('ArrowDown');
    await expect(popup.getByRole('option', { selected: true })).toContainText('Piku helper');
    await page.keyboard.press('ArrowUp');
    await expect(popup).toHaveAttribute('aria-activedescendant', 'typeahead-option-0');
    await page.keyboard.press('Escape');
    await expect(popup).toBeHidden();
    await expect(home).toBeFocused();
    await page.keyboard.type('piku');
    await page.keyboard.press('Tab');
    await expect(popup).toBeHidden();
    await expect(page.locator('#after-search')).toBeFocused();
    await page.keyboard.type('piku');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(`${server.url}index-fixture`);
    await page.close();
  });

  test('scenic panel leaves every cluster button exposed at tablet widths', async () => {
    for (const width of [481, 700]) {
      const page = await browser.newPage({ viewport: { width, height: 844 } });
      await page.route('https://www.clarity.ms/**', route => route.abort());
      await page.goto(`${server.url}alt.html`);
      await expect(page.locator('#loading')).toHaveClass(/hidden/, { timeout: 30_000 });
      await page.locator('.nav-btn').first().click();
      const overlap = await page.evaluate(() => [...document.querySelectorAll('.nav-btn')].map(button => {
        const rect = button.getBoundingClientRect();
        const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        return { label: button.textContent, exposed: top === button || button.contains(top) };
      }).filter(result => !result.exposed));
      expect(overlap, `width ${width}`).toEqual([]);
      await page.close();
    }
  }, 60_000);

  test('light status badges meet 4.5:1 after alpha compositing and inline code wraps', async () => {
    const page = await browser.newPage({ viewport: { width: 320, height: 800 }, colorScheme: 'light' });
    await navigateFixture(page, '');
    const result = await page.evaluate(() => {
      const hero = getComputedStyle(document.querySelector('.hero'));
      const parse = value => {
        const values = value.match(/[\d.]+/g)?.map(Number) || [0, 0, 0, 1];
        return [values[0], values[1], values[2], values[3] ?? 1];
      };
      const composite = (front, back) => front.slice(0, 3).map((channel, i) => channel * front[3] + back[i] * (1 - front[3]));
      const lum = rgb => rgb.map(channel => channel / 255).map(channel => channel <= .03928 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4).reduce((sum, channel, i) => sum + channel * [.2126, .7152, .0722][i], 0);
      const background = parse(hero.backgroundColor);
      const ratios = [...document.querySelectorAll('.badge')].map(badge => {
        const style = getComputedStyle(badge);
        const badgeBackground = composite(parse(style.backgroundColor), background);
        const foreground = composite(parse(style.color), badgeBackground);
        const l1 = lum(foreground), l2 = lum(badgeBackground);
        return (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05);
      });
      return { ratios, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    expect(result.ratios.every(ratio => ratio >= 4.5)).toBe(true);
    expect(result.overflow).toBe(0);
    await page.close();
  });

  test('scenic focus panel is inert, non-overlapping on mobile and restores focus', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(`${server.url}nav-fixture.html`);
    await page.locator('.nav-btn').click();
    await expect(page.locator('#focus-panel')).toHaveAttribute('aria-hidden', 'false');
    await page.locator('#focus-close').press('Escape');
    await expect(page.locator('.nav-btn')).toBeFocused();
    await expect(page.locator('#focus-panel')).toHaveAttribute('aria-hidden', 'true');
    expect(await page.locator('#focus-panel').evaluate(panel => panel.inert)).toBe(true);

    await page.route('https://www.clarity.ms/**', route => route.abort());
    await page.route('**/assets/js/babylon.js', route => route.fulfill({ contentType: 'text/javascript', body: 'window.BABYLON={Engine:{isSupported:()=>false},Vector3:class{constructor(x,y=0,z=0){this.x=x;this.y=y;this.z=z}}};' }));
    await page.goto(`${server.url}alt.html`);
    await page.evaluate(() => {
      document.getElementById('loading')?.remove();
      const nav = document.getElementById('cluster-nav');
      nav.innerHTML = ['Agents','AI','Apple','Cloud','Libraries','Networking'].map(x=>`<button class="nav-btn">${x}</button>`).join('');
      const panel = document.getElementById('focus-panel');
      panel.inert = false; panel.classList.add('open');
      panel.style.minHeight = '220px';
    });
    const boxes = await page.evaluate(() => {
      const panel = document.getElementById('focus-panel').getBoundingClientRect();
      const nav = document.getElementById('cluster-nav').getBoundingClientRect();
      return { panelBottom: panel.bottom, navTop: nav.top };
    });
    expect(boxes.panelBottom).toBeLessThanOrEqual(boxes.navTop);
    await page.close();
  });

  test('scenic mode without WebGL shows a working list fallback', async () => {
    const page = await browser.newPage();
    await page.route('https://www.clarity.ms/**', route => route.abort());
    await page.route('**/assets/js/babylon.js', route => route.fulfill({ contentType: 'text/javascript', body: 'window.BABYLON={Engine:{isSupported:()=>false},Vector3:class{constructor(x,y=0,z=0){this.x=x;this.y=y;this.z=z}}};' }));
    await page.goto(`${server.url}alt.html`);
    await expect(page.locator('#loading')).toContainText('Scenic mode is unavailable');
    await expect(page.locator('#loading a')).toHaveAttribute('href', '/index.html');
    await page.close();
  });
});
