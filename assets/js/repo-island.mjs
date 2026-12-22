/**
 * repo-island.mjs — live GitHub data for rcarmo.github.io
 *
 * Vanilla JS only. GitHub enrichment is best-effort: the static portfolio
 * remains complete and usable when the API is unavailable or rate-limited.
 */

const SKIP_LANGS = new Set([
  'Dockerfile', 'Makefile', 'HTML', 'CSS', 'YAML', 'JSON', 'TOML',
  'Shell', 'Batchfile', 'PowerShell', 'Roff', 'Nix',
]);

const LANG_COLOR = {
  Python: '#3572A5', TypeScript: '#3178c6', JavaScript: '#f1e05a', Go: '#00ADD8',
  Rust: '#dea584', Swift: '#F05138', 'C++': '#f34b7d', C: '#555555',
  Java: '#b07219', Ruby: '#701516', Kotlin: '#A97BFF',
};

const CACHE_KEY = 'gh_repo_cache_v2';
const CACHE_TTL = 30 * 60 * 1000;
const REQUEST_DEADLINE = 8000;
const LOOKUP_CONCURRENCY = 6;
let pageRepoPromise = null;
let rateLimited = false;

function realLang(lang) {
  return typeof lang === 'string' && !SKIP_LANGS.has(lang) ? lang : null;
}

function langColor(lang) {
  return LANG_COLOR[lang] || '#7a8190';
}

function finiteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

function fmtNum(value) {
  const n = finiteNumber(value);
  if (n == null) return '—';
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

function fmtDate(iso) {
  return typeof iso === 'string' && /^\d{4}-\d{2}-\d{2}/.test(iso) ? iso.slice(0, 10) : '—';
}

function cleanRepo(repo) {
  if (!repo || typeof repo !== 'object' || typeof repo.full_name !== 'string') return null;
  return {
    full_name: repo.full_name,
    stargazers_count: finiteNumber(repo.stargazers_count),
    forks_count: finiteNumber(repo.forks_count),
    open_issues_count: finiteNumber(repo.open_issues_count),
    created_at: typeof repo.created_at === 'string' ? repo.created_at : null,
    language: realLang(repo.language),
  };
}

function getCache() {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (!parsed || !parsed.data || typeof parsed.data !== 'object') return { data: {}, bulkTs: 0, ts: 0 };
    const ts = Number(parsed.ts) || 0;
    return {
      data: Date.now() - ts <= CACHE_TTL ? parsed.data : {},
      bulkTs: Number(parsed.bulkTs) || 0,
      ts,
    };
  } catch {
    return { data: {}, bulkTs: 0, ts: 0 };
  }
}

function setCache(data, bulkTs) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), bulkTs, data }));
  } catch {
    // Storage can be disabled or full. The page still works without it.
  }
}

function isRateLimit(response) {
  if (!response) return false;
  return response.status === 403
    || response.status === 429
    || response.headers.has('retry-after');
}

function markUnavailableIfRateLimited(response) {
  if (!isRateLimit(response)) return false;
  response?.cancelDeadline?.();
  rateLimited = true;
  return true;
}

async function abortableFetch(url, options = {}, deadline = REQUEST_DEADLINE) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), deadline);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const originalJson = response.json.bind(response);
    response.json = async () => {
      try {
        return await originalJson();
      } finally {
        clearTimeout(timer);
      }
    };
    response.cancelDeadline = () => clearTimeout(timer);
    if (!response.ok) clearTimeout(timer);
    return response;
  } catch (error) {
    clearTimeout(timer);
    throw error;
  }
}

async function runLimited(items, limit, worker) {
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (!rateLimited && cursor < items.length) {
      const item = items[cursor++];
      await worker(item);
    }
  });
  await Promise.all(runners);
}

function repoApiUrl(fullName) {
  const parts = String(fullName || '').split('/');
  if (parts.length !== 2 || !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(parts[0]) || !/^[A-Za-z0-9._-]+$/.test(parts[1])) return null;
  return `https://api.github.com/repos/${parts.map(encodeURIComponent).join('/')}`;
}

async function loadRepos(fullNames) {
  const names = [...new Set(fullNames.filter(Boolean))];
  const cache = getCache();
  const repoMap = { ...cache.data };
  const bulkFresh = cache.bulkTs > 0 && Date.now() - cache.bulkTs <= CACHE_TTL;
  let changed = false;

  if (!bulkFresh && !rateLimited) {
    try {
      const response = await abortableFetch('https://api.github.com/users/rcarmo/repos?per_page=100&type=owner&sort=stars&direction=desc');
      if (markUnavailableIfRateLimited(response)) return repoMap;
      if (response.ok) {
        const repos = await response.json();
        if (Array.isArray(repos)) {
          for (const raw of repos) {
            const repo = cleanRepo(raw);
            if (repo) repoMap[repo.full_name] = repo;
          }
          changed = true;
          cache.bulkTs = Date.now();
        }
      }
    } catch {
      // Offline, timeout and other transient failures leave static content intact.
    }
  }

  if (!rateLimited) {
    const missing = names.filter(name => !repoMap[name] && repoApiUrl(name));
    await runLimited(missing, LOOKUP_CONCURRENCY, async (name) => {
      if (rateLimited) return;
      try {
        const response = await abortableFetch(repoApiUrl(name));
        if (markUnavailableIfRateLimited(response)) return;
        if (!response.ok) return;
        const repo = cleanRepo(await response.json());
        if (repo) {
          repoMap[repo.full_name] = repo;
          changed = true;
        }
      } catch {
        // A single failed lookup must not prevent the remaining static portfolio.
      }
    });
  }

  if (changed) setCache(repoMap, cache.bulkTs || (bulkFresh ? cache.bulkTs : 0));
  return repoMap;
}

function fetchAllRepos(fullNames) {
  // One page has one enrichment population. Keep even a settled failure for
  // the page lifetime so a second island cannot retry a rate limit.
  if (!pageRepoPromise) pageRepoPromise = loadRepos(fullNames);
  return pageRepoPromise;
}

function appendMetric(parent, className, label, icon) {
  const span = document.createElement('span');
  span.className = `metric ${className}`.trim();
  if (icon) span.append(icon.cloneNode(true));
  span.append(document.createTextNode(label));
  parent.append(span);
  return span;
}

function iconSvg(className, path, width, height = width) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', className);
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  svg.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('fill', 'currentColor');
  p.setAttribute('d', path);
  svg.append(p);
  return svg;
}

function starIcon(size = 16) {
  return iconSvg('icon-star', 'M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z', size);
}

function forkIcon(size = 14) {
  return iconSvg('icon-fork', 'M5 3.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm0 2.122a2.25 2.25 0 10-1.5 0v.878A2.25 2.25 0 005.75 8.5h1.5v2.128a2.251 2.251 0 101.5 0V8.5h1.5a2.25 2.25 0 002.25-2.25v-.878a2.25 2.25 0 10-1.5 0v.878a.75.75 0 01-.75.75h-4.5A.75.75 0 015 6.25v-.878zm3.75 7.378a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm3-8.75a.75.75 0 100-1.5.75.75 0 000 1.5z', size);
}

function appendLanguage(parent, lang) {
  if (!lang) return;
  const metric = document.createElement('span');
  metric.className = 'metric metric-lang';
  const dot = document.createElement('span');
  dot.className = 'lang-dot';
  dot.style.background = langColor(lang);
  metric.append(dot, document.createTextNode(lang));
  parent.append(metric);
}

function renderCardMeta(el, repo) {
  if (!el) return;
  el.replaceChildren();
  appendMetric(el, 'metric-stars', repo ? ` ${fmtNum(repo.stargazers_count)}` : ' —', starIcon(14));
  appendLanguage(el, realLang(repo?.language));
}

function sortIndexSections(repoMap) {
  for (const grid of document.querySelectorAll('.idx-section .card-grid')) {
    if (grid.classList.contains('card-grid-featured') || grid.contains(document.activeElement)) continue;
    const cards = Array.from(grid.querySelectorAll('.card[data-repo]'));
    const hasMetadata = cards.some(card => finiteNumber(repoMap[card.dataset.repo]?.stargazers_count) != null);
    if (!hasMetadata) continue;
    const sorted = [...cards].sort((a, b) => {
      const starsA = finiteNumber(repoMap[a.dataset.repo]?.stargazers_count) ?? -1;
      const starsB = finiteNumber(repoMap[b.dataset.repo]?.stargazers_count) ?? -1;
      if (starsA !== starsB) return starsB - starsA;
      const nameA = a.querySelector('.card-name')?.textContent?.trim() || '';
      const nameB = b.querySelector('.card-name')?.textContent?.trim() || '';
      return nameA.localeCompare(nameB);
    });
    if (sorted.some((card, index) => card !== cards[index])) {
      grid.append(...sorted);
    }
  }
}

function renderHeroMeta(el, repo) {
  if (!el) return;
  el.replaceChildren();
  if (!repo) {
    appendMetric(el, '', 'GitHub data unavailable');
    return;
  }
  appendMetric(el, 'metric-stars', ` ${fmtNum(repo.stargazers_count)}`, starIcon(16));
  if ((repo.forks_count ?? 0) > 0) appendMetric(el, 'metric-forks', ` ${fmtNum(repo.forks_count)}`, forkIcon(14));
  appendLanguage(el, realLang(repo.language));
}

function githubUrlForTag(fullName, tag, release = false) {
  const apiPath = repoApiUrl(fullName);
  if (!apiPath || typeof tag !== 'string' || !tag) return null;
  const safeName = fullName.split('/').map(encodeURIComponent).join('/');
  const kind = release ? 'releases/tag' : 'tree';
  const url = new URL(`https://github.com/${safeName}/${kind}/${encodeURIComponent(tag)}`);
  return url.protocol === 'https:' && url.hostname === 'github.com' ? url.href : null;
}

async function fetchLatestVersion(fullName) {
  const base = repoApiUrl(fullName);
  if (!base || rateLimited) return null;
  try {
    const releasesRes = await abortableFetch(`${base}/releases?per_page=1`);
    if (markUnavailableIfRateLimited(releasesRes)) return null;
    if (releasesRes.ok) {
      const releases = await releasesRes.json();
      const release = Array.isArray(releases) ? releases[0] : null;
      if (typeof release?.tag_name === 'string' && release.tag_name) {
        return { tag: release.tag_name, url: githubUrlForTag(fullName, release.tag_name, true) };
      }
    }
  } catch {
    return null;
  }

  if (rateLimited) return null;
  try {
    const tagsRes = await abortableFetch(`${base}/tags?per_page=1`);
    if (markUnavailableIfRateLimited(tagsRes)) return null;
    if (!tagsRes.ok) return null;
    const tags = await tagsRes.json();
    const tag = Array.isArray(tags) ? tags[0]?.name : null;
    if (typeof tag !== 'string' || !tag) return null;
    return { tag, url: githubUrlForTag(fullName, tag) };
  } catch {
    return null;
  }
}

function addStat(parent, label, value, className = '') {
  const stat = document.createElement('div');
  stat.className = `stat ${className}`.trim();
  const labelEl = document.createElement('div');
  labelEl.className = 'stat-label';
  labelEl.textContent = label;
  const valueEl = document.createElement('div');
  valueEl.className = 'stat-value';
  if (className.includes('stat-release')) valueEl.classList.add('stat-value-sm');
  valueEl.textContent = value;
  stat.append(labelEl, valueEl);
  parent.append(stat);
  return { stat, valueEl };
}

function renderStatsBar(el, repo, fullName, createdYear) {
  if (!el) return;
  el.replaceChildren();
  const yearDisplay = createdYear || repo?.created_at?.slice(0, 4) || '—';
  addStat(el, 'Stars', fmtNum(repo?.stargazers_count));
  addStat(el, 'Forks', fmtNum(repo?.forks_count));
  addStat(el, 'Open issues', fmtNum(repo?.open_issues_count));
  const created = addStat(el, 'Created', yearDisplay);
  created.valueEl.classList.add('stat-value-sm');

  if (!fullName) return;
  const release = addStat(el, 'Version', '', 'stat-release stat-value-sm');
  release.stat.hidden = true;
  fetchLatestVersion(fullName).then(version => {
    if (!version?.url) return;
    const link = document.createElement('a');
    link.href = version.url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = version.tag;
    release.valueEl.replaceChildren(link);
    release.stat.hidden = false;
  }).catch(() => {});
}

function appendHeroStat(parent, value, label, valueClass = '') {
  const stat = document.createElement('div');
  stat.className = 'hero-stat';
  const valueEl = document.createElement('span');
  valueEl.className = `hero-stat-value ${valueClass}`.trim();
  valueEl.textContent = value;
  const labelEl = document.createElement('span');
  labelEl.className = 'hero-stat-label';
  labelEl.textContent = label;
  stat.append(valueEl, labelEl);
  parent.append(stat);
}

const USER_CACHE_KEY = 'gh_user_cache_v1';

// Total public repositories on the GitHub account, shown next to the
// portfolio's project count. One request, skipped once rate-limited, cached
// for the same TTL as repository metadata.
async function fetchPublicRepoCount() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(USER_CACHE_KEY) || 'null');
    if (cached && Date.now() - (Number(cached.ts) || 0) <= CACHE_TTL) return finiteNumber(cached.publicRepos);
  } catch {
    // Ignore unreadable cache entries.
  }
  if (rateLimited) return null;
  try {
    const response = await abortableFetch('https://api.github.com/users/rcarmo');
    if (markUnavailableIfRateLimited(response) || !response.ok) return null;
    const publicRepos = finiteNumber((await response.json())?.public_repos);
    if (publicRepos === null) return null;
    try {
      sessionStorage.setItem(USER_CACHE_KEY, JSON.stringify({ ts: Date.now(), publicRepos }));
    } catch {
      // Storage can be disabled or full.
    }
    return publicRepos;
  } catch {
    return null;
  }
}

function renderHeroStats(el, repoMap, curatedFullNames, publicRepos = null) {
  if (!el) return;
  el.replaceChildren();
  const curated = curatedFullNames.map(name => repoMap[name]).filter(Boolean);
  const missing = curatedFullNames.length - curated.length;
  const totalStars = curated.reduce((sum, repo) => sum + (finiteNumber(repo.stargazers_count) ?? 0), 0);
  const langCount = {};
  for (const repo of curated) {
    const lang = realLang(repo.language);
    if (lang) langCount[lang] = (langCount[lang] || 0) + 1;
  }
  const top3 = Object.entries(langCount).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([lang]) => lang);
  appendHeroStat(el, curated.length ? fmtNum(totalStars) : '—', missing ? 'Total stars (partial)' : 'Total stars');
  appendHeroStat(el, String(curatedFullNames.length), publicRepos !== null ? 'Projects / public repos' : 'Projects');
  if (publicRepos !== null) {
    const total = document.createElement('span');
    total.className = 'hero-stat-total';
    total.textContent = ` / ${fmtNum(publicRepos)}`;
    el.lastElementChild.querySelector('.hero-stat-value').append(total);
  }
  appendHeroStat(el, top3.join(' · ') || '—', missing ? 'Top languages (partial)' : 'Top languages', 'hero-stat-langs');
}

function safeLocalUrl(value) {
  try {
    const url = new URL(value, window.location.origin);
    return url.origin === window.location.origin ? `${url.pathname}${url.search}${url.hash}` : null;
  } catch {
    return null;
  }
}

function renderHeroRelated(el, currentFullName, relatedCandidates, repoMap) {
  if (!el) return;
  el.replaceChildren();
  const ranked = (relatedCandidates || [])
    .map(candidate => ({ ...candidate, repo: repoMap[candidate.fullName] || null }))
    .filter(candidate => candidate.fullName !== currentFullName)
    .sort((a, b) => {
      const starsA = finiteNumber(a.repo?.stargazers_count);
      const starsB = finiteNumber(b.repo?.stargazers_count);
      if (starsA == null && starsB != null) return 1;
      if (starsA != null && starsB == null) return -1;
      if (starsA !== starsB) return starsB - starsA;
      return a.id.localeCompare(b.id);
    })
    .slice(0, 5);

  if (!ranked.length) {
    el.hidden = true;
    return;
  }
  const label = document.createElement('div');
  label.className = 'related-label';
  label.textContent = 'Related';
  el.append(label);
  for (const candidate of ranked) {
    const href = safeLocalUrl(`/projects/${encodeURIComponent(candidate.id)}/`);
    if (!href) continue;
    const link = document.createElement('a');
    link.href = href;
    link.className = 'related-link';
    if (candidate.logo) {
      const img = document.createElement('img');
      img.src = safeLocalUrl(candidate.logo) || '/assets/logos-opt/default.png';
      img.alt = '';
      img.className = 'related-logo';
      link.append(img);
    } else {
      const placeholder = document.createElement('span');
      placeholder.className = 'related-logo';
      placeholder.setAttribute('aria-hidden', 'true');
      link.append(placeholder);
    }
    const text = document.createElement('span');
    text.textContent = candidate.id;
    link.append(text);
    el.append(link);
  }
  el.hidden = false;
}

async function renderReleaseList(el, fullName) {
  if (!fullName || !el) return;
  el.replaceChildren();
  const loading = document.createElement('div');
  loading.className = 'rel-loading';
  const skel = document.createElement('span');
  skel.className = 'skel';
  skel.style.width = '10rem';
  loading.append(skel);
  el.append(loading);
  const base = repoApiUrl(fullName);
  if (!base || rateLimited) {
    el.replaceChildren();
    return;
  }
  try {
    const res = await abortableFetch(`${base}/releases?per_page=5`);
    if (markUnavailableIfRateLimited(res) || !res.ok) {
      el.replaceChildren();
      return;
    }
    const releases = await res.json();
    if (!Array.isArray(releases) || !releases.length) {
      el.replaceChildren();
      return;
    }
    const list = document.createElement('div');
    list.className = 'release-list';
    for (const release of releases.slice(0, 5)) {
      const item = document.createElement('div');
      item.className = 'release-item';
      for (const [className, value] of [
        ['rel-tag', typeof release?.tag_name === 'string' ? release.tag_name : ''],
        ['rel-date', fmtDate(release?.published_at)],
        ['rel-name', typeof release?.name === 'string' && release.name !== release.tag_name ? release.name : ''],
      ]) {
        const span = document.createElement('span');
        span.className = className;
        span.textContent = value;
        item.append(span);
      }
      list.append(item);
    }
    el.replaceChildren(list);
  } catch {
    el.replaceChildren();
  }
}

export function mount({ fullName, createdYear, heroMetaEl, statsEl, releasesEl, relatedEl, relatedCandidates = [] }) {
  const names = [fullName, ...relatedCandidates.map(candidate => candidate.fullName)].filter(Boolean);
  fetchAllRepos(names).then(repoMap => {
    renderHeroMeta(heroMetaEl, repoMap[fullName] || null);
    renderStatsBar(statsEl, repoMap[fullName] || null, fullName, createdYear);
    renderHeroRelated(relatedEl, fullName, relatedCandidates, repoMap);
  }).catch(() => {
    renderHeroMeta(heroMetaEl, null);
    renderStatsBar(statsEl, null, fullName, createdYear);
    renderHeroRelated(relatedEl, fullName, relatedCandidates, {});
  });
  renderReleaseList(releasesEl, fullName);
}

export function mountIndex(allFullNames) {
  fetchAllRepos(allFullNames).then(repoMap => {
    for (const fullName of allFullNames) {
      renderCardMeta(document.getElementById(`card-meta-${fullName.split('/').pop()}`), repoMap[fullName] || null);
    }
    sortIndexSections(repoMap);
  }).catch(() => {
    for (const fullName of allFullNames) {
      renderCardMeta(document.getElementById(`card-meta-${fullName.split('/').pop()}`), null);
    }
    sortIndexSections({});
  });
}

export function mountHeroStats(el, allFullNames, publicRepoFallback = null) {
  if (!el) return;
  // Leave the HTML count visible while GitHub loads. Fetch the account total
  // after the shared repo load so a rate-limited page still makes one request.
  fetchAllRepos(allFullNames)
    .then(async repoMap => renderHeroStats(el, repoMap, allFullNames, (await fetchPublicRepoCount()) ?? publicRepoFallback))
    .catch(() => renderHeroStats(el, {}, allFullNames, publicRepoFallback));
}

export const __test__ = {
  abortableFetch,
  cleanRepo,
  fmtNum,
  githubUrlForTag,
  isRateLimit,
  renderHeroStats,
  renderReleaseList,
};
