export const WIKI_ORIGIN = 'https://en.wikipedia.org';
const FIRST_DAY = Date.UTC(2026, 11, 3);
const DAY = 86400000;

// A fixed range covers present English Wikipedia page IDs and leaves room for new pages.
// Keeping it fixed prevents Wikipedia growth from changing the day's candidate sequence.
const DAILY_ID_RANGE = 2 ** 27;

export async function dailyRace(now = new Date(), { signal, fetcher = fetch } = {}) {
  const day = Math.max(0, Math.floor((now.getTime() - FIRST_DAY) / DAY));
  const date = new Date(FIRST_DAY + day * DAY).toISOString().slice(0, 10);
  let seed = Math.imul(day + 1, 0x85ebca6b);
  function nextId() {
    seed = (seed + 0x9e3779b9) | 0;
    let n = Math.imul(seed ^ (seed >>> 16), 0x21f0aaad);
    n = Math.imul(n ^ (n >>> 15), 0x735a2d97);
    return ((n ^ (n >>> 15)) >>> 0) % DAILY_ID_RANGE + 1;
  }
  const checked = new Set();
  for (let batch = 0; batch < 6; batch++) {
    signal?.throwIfAborted();
    const ids = [];
    while (ids.length < 50) {
      const id = nextId();
      if (!checked.has(id)) { ids.push(id); checked.add(id); }
    }
    const url = new URL('/w/api.php', WIKI_ORIGIN);
    url.search = new URLSearchParams({ action: 'query', prop: 'info', pageids: ids.join('|'),
      format: 'json', formatversion: '2', origin: '*' });
    const reply = await fetcher(url, { signal, credentials: 'omit' });
    if (!reply.ok) throw new Error('Wikipedia HTTP ' + reply.status);
    const { query } = await reply.json();
    if (!Array.isArray(query?.pages)) throw new Error('Daily articles unavailable');
    const eligible = new Map(query.pages.filter(page => page.ns === 0 && !page.missing && !page.redirect &&
      typeof page.title === 'string' && page.title.trim()).map(page => [page.pageid, page.title]));
    // MediaWiki chooses its own response order; the date-seeded order decides the start.
    for (const id of ids.filter(id => eligible.has(id)).slice(0, 3)) {
      const route = await buildRoute(eligible.get(id), length => nextId() % length, { signal, fetcher });
      if (route) return { ...route, day: day + 1, date };
    }
  }
  throw new Error('Could not build a playable daily route');
}

export async function randomRace({ recent = [], signal, fetcher = fetch } = {}) {
  const url = new URL('/w/api.php', WIKI_ORIGIN);
  url.search = new URLSearchParams({ action: 'query', list: 'random', rnnamespace: '0',
    rnfilterredir: 'nonredirects', rnlimit: '1', format: 'json', formatversion: '2', origin: '*' });
  const excluded = new Set(recent.filter(title => typeof title === 'string').map(titleKey));
  for (let attempt = 0; attempt < 6; attempt++) {
    signal?.throwIfAborted();
    const reply = await fetcher(url, { signal, credentials: 'omit', cache: 'no-store' });
    if (!reply.ok) throw new Error('Wikipedia HTTP ' + reply.status);
    const { query } = await reply.json();
    const page = query?.random?.[0];
    if (page?.ns !== 0 || typeof page.title !== 'string' || !page.title.trim()) throw new Error('Article unavailable');
    const key = titleKey(page.title);
    if (excluded.has(key)) continue;
    excluded.add(key);
    const route = await buildRoute(page.title, length => Math.floor(Math.random() * length),
      { signal, fetcher, excluded });
    if (route) return route;
  }
  throw new Error('Could not build a playable endless route');
}

export const titleKey = name => name.replace(/[_\s]+/g, ' ').trim().normalize('NFC').toLowerCase();
export const articleUrl = title => WIKI_ORIGIN + '/wiki/' + encodeURIComponent(title.replaceAll(' ', '_'));
export const searchKey = name => titleKey(name).normalize('NFD').replace(/\p{M}/gu, '');

const alphabet = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

export function filterLinks(titles, query) {
  const q = searchKey(query);
  return Array.from(titles, title => ({ title, key: searchKey(title) }))
    .filter(({ key }) => !q || key.includes(q))
    .sort((a, b) => (q ? Number(b.key === q) - Number(a.key === q) : 0) || alphabet.compare(a.title, b.title))
    .map(({ title }) => title);
}

export const activeTime = ({ ms, started }, now) => ms + Math.max(0, now - started);

export function linkedTitle(href) {
  if (!href) return null;
  const base = href.split('#', 1)[0];
  const path = base.startsWith('/wiki/') ? base.slice(6) : base.startsWith('./') ? base.slice(2) : '';
  if (!path || path.includes('?')) return null;
  try { return decodeURIComponent(path).replaceAll('_', ' '); } catch { return null; }
}

export async function loadPreviews(titles, { signal, fetcher = fetch } = {}) {
  const url = new URL('/w/api.php', WIKI_ORIGIN);
  url.search = new URLSearchParams({ action: 'query', prop: 'extracts|description', titles: titles.join('|'),
    exintro: '1', explaintext: '1', exchars: '260', exlimit: String(titles.length), redirects: '1',
    format: 'json', formatversion: '2', origin: '*' });
  const reply = await fetcher(url, { signal, credentials: 'omit' });
  if (!reply.ok) throw new Error('Wikipedia HTTP ' + reply.status);
  const { query } = await reply.json();
  if (!Array.isArray(query?.pages)) throw new Error('Previews unavailable');
  const pages = new Map(query.pages.filter(page => !page.missing && page.ns === 0).map(page => [titleKey(page.title), page]));
  const redirects = new Map((query.redirects ?? []).map(({ from, to }) => [titleKey(from), titleKey(to)]));
  return titles.map(title => {
    let key = titleKey(title);
    const seen = new Set();
    while (redirects.has(key) && !seen.has(key)) { seen.add(key); key = redirects.get(key); }
    const page = pages.get(key);
    const text = [page?.extract, page?.description].find(value => typeof value === 'string' && value.trim());
    return text?.trim().replace(/\s+/g, ' ') ?? '';
  });
}

async function parseArticle(title, prop, { signal, fetcher }) {
  const url = new URL('/w/api.php', WIKI_ORIGIN);
  url.search = new URLSearchParams({
    action: 'parse', page: title, prop, redirects: '1',
    disableeditsection: '1', disablelimitreport: '1', format: 'json', formatversion: '2', origin: '*',
  });
  const reply = await fetcher(url, { signal, credentials: 'omit' });
  if (!reply.ok) throw new Error('Wikipedia HTTP ' + reply.status);
  const { parse } = await reply.json();
  if (!parse || typeof parse.title !== 'string') throw new Error('Article unavailable');
  return parse;
}

function articleLinks(parse) {
  const links = new Map();
  for (const link of parse.links || []) {
    if (link.ns === 0 && link.exists && typeof link.title === 'string') {
      const key = titleKey(link.title);
      if (key !== titleKey(parse.title)) links.set(key, link.title);
    }
  }
  return links;
}

export async function loadArticle(title, { signal, fetcher = fetch } = {}) {
  const parse = await parseArticle(title, 'text|links|revid', { signal, fetcher });
  if (typeof parse.text !== 'string') throw new Error('Article unavailable');
  return { title: parse.title, revision: parse.revid, links: articleLinks(parse), html: parse.text };
}

// Build a route using the same link data that players can click in the game.
// Fetch links only, and keep the verified path as the solution for this round.
async function buildRoute(title, choose, { signal, fetcher, excluded = new Set() }) {
  const origin = await parseArticle(title, 'links', { signal, fetcher });
  const direct = articleLinks(origin);
  const visited = new Set([...excluded, titleKey(origin.title)]);
  const solution = [origin.title];
  let current = origin;
  for (let step = 0; step < 3; step++) {
    const links = (step === 0 ? direct : articleLinks(current));
    const keys = [...links.keys()].filter(key => !visited.has(key) && (step === 0 || !direct.has(key))).sort();
    let next;
    for (let attempt = 0; attempt < 3 && keys.length; attempt++) {
      const [key] = keys.splice(choose(keys.length), 1);
      signal?.throwIfAborted();
      const candidate = await parseArticle(links.get(key), 'links', { signal, fetcher });
      // Keep the target title identical to the link in the playable article.
      if (titleKey(candidate.title) === key && Number.isSafeInteger(candidate.pageid) && candidate.pageid > 0) {
        next = candidate;
        break;
      }
    }
    if (!next) break;
    current = next;
    visited.add(titleKey(next.title));
    solution.push(next.title);
  }
  if (solution.length < 2 || !Number.isSafeInteger(origin.pageid) || origin.pageid < 1) return null;
  return { from: origin.title, to: current.title, ids: [origin.pageid, current.pageid], solution };
}

export const formatTime = ms => {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
};
export const isBetter = (result, best) => !best || result.clicks < best.clicks ||
  (result.clicks === best.clicks && result.ms < best.ms);

export function raceShare(race, result, en = false) {
  if (en) return ['Daily Wikipedia Race' + (race.day ? ' #' + race.day : ' · Endless'), race.from + ' → ' + race.to, result.clicks + (result.clicks === 1 ? ' click · ' : ' clicks · ') + formatTime(result.ms), 'https://solvihrafn.is/daily-wikipedia-race/'].join('\n');
  return [
    race.date ? 'Wiki-hlaup #' + race.day : 'Wiki-hlaup \u00b7 Endalaust spil',
    race.from + ' → ' + race.to,
    result.clicks + (result.clicks === 1 ? ' smellur' : ' smellir') + ' · ' + formatTime(result.ms),
    'https://solvihrafn.is/wiki-hlaup/',
  ].join('\n');
}
