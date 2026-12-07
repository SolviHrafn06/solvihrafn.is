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
  const picked = [];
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
    // MediaWiki chooses its own response order; the date-seeded order decides the pair.
    for (const id of ids) {
      const title = eligible.get(id);
      if (title && !picked.some(page => titleKey(page.title) === titleKey(title))) picked.push({ id, title });
      if (picked.length === 2) return { from: picked[0].title, to: picked[1].title, day: day + 1, date,
        ids: [picked[0].id, picked[1].id] };
    }
  }
  throw new Error('Could not draw two daily articles');
}

export async function randomRace({ recent = [], signal, fetcher = fetch } = {}) {
  const url = new URL('/w/api.php', WIKI_ORIGIN);
  url.search = new URLSearchParams({ action: 'query', list: 'random', rnnamespace: '0',
    rnfilterredir: 'nonredirects', rnlimit: '1', format: 'json', formatversion: '2', origin: '*' });
  const excluded = new Set(recent.filter(title => typeof title === 'string').map(titleKey));
  const titles = [];
  // Only the first result of a MediaWiki random batch is independent. Draw each title separately.
  for (let attempt = 0; attempt < 6 && titles.length < 2; attempt++) {
    signal?.throwIfAborted();
    const reply = await fetcher(url, { signal, credentials: 'omit', cache: 'no-store' });
    if (!reply.ok) throw new Error('Wikipedia HTTP ' + reply.status);
    const { query } = await reply.json();
    const page = query?.random?.[0];
    if (page?.ns !== 0 || typeof page.title !== 'string' || !page.title.trim()) throw new Error('Article unavailable');
    const key = titleKey(page.title);
    if (excluded.has(key)) continue;
    excluded.add(key);
    titles.push(page.title);
  }
  if (titles.length !== 2) throw new Error('Could not draw two different articles');
  return { from: titles[0], to: titles[1] };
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

export async function loadArticle(title, { signal, fetcher = fetch } = {}) {
  const url = new URL('/w/api.php', WIKI_ORIGIN);
  url.search = new URLSearchParams({
    action: 'parse', page: title, prop: 'text|links|revid', redirects: '1',
    disableeditsection: '1', disablelimitreport: '1', format: 'json', formatversion: '2', origin: '*',
  });
  const reply = await fetcher(url, { signal, credentials: 'omit' });
  if (!reply.ok) throw new Error('Wikipedia HTTP ' + reply.status);
  const { parse } = await reply.json();
  if (!parse || typeof parse.text !== 'string') throw new Error('Article unavailable');
  const links = new Map();
  for (const link of parse.links || []) {
    if (link.ns === 0 && link.exists && typeof link.title === 'string') {
      const key = titleKey(link.title);
      if (key !== titleKey(parse.title)) links.set(key, link.title);
    }
  }
  return { title: parse.title, revision: parse.revid, links, html: parse.text };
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
