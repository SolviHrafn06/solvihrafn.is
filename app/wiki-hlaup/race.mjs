import PAIRS from './pairs.mjs';

export const WIKI_ORIGIN = 'https://en.wikipedia.org';
const FIRST_DAY = Date.UTC(2026, 11, 3);
const DAY = 86400000;

export function dailyRace(now = new Date()) {
  const day = Math.max(0, Math.floor((now.getTime() - FIRST_DAY) / DAY));
  const cycle = Math.floor(day / PAIRS.length);
  // Seeded shuffle: the same order for everyone, no repeated pairs within a cycle.
  const order = PAIRS.map((_, index) => index);
  let random = (cycle + 1) >>> 0;
  for (let i = order.length - 1; i > 0; i--) {
    random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
    const j = random % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (cycle === 0) { const i = order.indexOf(0); [order[i], order[0]] = [order[0], order[i]]; }
  const [from, to] = PAIRS[order[day % PAIRS.length]];
  return { from, to, day: day + 1, date: new Date(FIRST_DAY + day * DAY).toISOString().slice(0, 10) };
}

export function nextEndlessRace(today, previous, random = Math.random) {
  const pool = PAIRS.filter(([from, to]) => from !== today.from || to !== today.to);
  let seen = previous?.seen ?? [];
  let remaining = pool.filter(pair => !seen.includes(pair));
  if (!remaining.length) {
    seen = [];
    remaining = pool.filter(([from, to]) => from !== previous.race.from || to !== previous.race.to);
  }
  const pair = remaining[Math.floor(random() * remaining.length)];
  return { race: { from: pair[0], to: pair[1] }, seen: [...seen, pair] };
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

export function raceShare(race, result) {
  return [
    race.date ? 'Wiki-hlaup #' + race.day : 'Wiki-hlaup \u00b7 \u00d3endanlegt',
    race.from + ' → ' + race.to,
    result.clicks + (result.clicks === 1 ? ' smellur' : ' smellir') + ' · ' + formatTime(result.ms),
    'https://solvihrafn.is/wiki-hlaup/',
  ].join('\n');
}
