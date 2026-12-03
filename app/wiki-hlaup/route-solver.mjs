
import { titleKey, WIKI_ORIGIN } from './race.mjs';

export class RouteSearchLimit extends Error {}

function trace(node, seen) {
  const path = [];
  while (node) {
    path.push(node.title);
    node = seen.get(node.parent);
  }
  return path;
}

// Complete one depth at a time, starting with the smaller frontier. Once
// the two explored sides meet, every shorter path has already been ruled out.
export async function findShortestPath(from, to, neighbors, { signal, maxExpanded = 42 } = {}) {
  const a = titleKey(from), b = titleKey(to);
  if (a === b) return [from];
  const start = { seen: new Map([[a, { title: from }]]), frontier: [a], reverse: false };
  const finish = { seen: new Map([[b, { title: to }]]), frontier: [b], reverse: true };
  let expanded = 0;
  while (start.frontier.length && finish.frontier.length) {
    signal?.throwIfAborted();
    const forward = start.frontier.length <= finish.frontier.length;
    const here = forward ? start : finish;
    const other = forward ? finish : start;
    const next = [];
    for (let i = 0; i < here.frontier.length;) {
      if (expanded >= maxExpanded) throw new RouteSearchLimit('Search limit reached');
      const parents = here.frontier.slice(i, i + Math.min(3, maxExpanded - expanded));
      i += parents.length;
      expanded += parents.length;
      const group = await Promise.allSettled(parents.map(key => neighbors(here.seen.get(key).title, here.reverse)));
      let error;
      for (let j = 0; j < group.length; j++) {
        const batch = group[j];
        if (batch.status === 'rejected') { error ??= batch.reason; continue; }
        for (const title of batch.value) {
          const key = titleKey(title);
          if (here.seen.has(key)) continue;
          here.seen.set(key, { title, parent: parents[j] });
          if (other.seen.has(key)) {
            const head = trace(start.seen.get(key), start.seen).reverse();
            const tail = trace(finish.seen.get(key), finish.seen);
            return [...head, ...tail.slice(1)];
          }
          next.push(key);
        }
      }
      if (error) throw error;
    }
    here.frontier = next;
  }
  return null;
}

export async function findWikiRoute(from, to, { signal, fetcher = fetch, maxRequests = 45 } = {}) {
  let remaining = maxRequests;
  async function neighbors(title, reverse) {
    const titles = new Set();
    let continuation;
    do {
      signal?.throwIfAborted();
      if (remaining-- <= 0) throw new RouteSearchLimit('Search limit reached');
      const params = reverse
        ? { generator: 'backlinks', gbltitle: title, gblnamespace: '0', gblredirect: '1', gbllimit: 'max' }
        : { generator: 'links', titles: title, gplnamespace: '0', gpllimit: 'max', redirects: '1' };
      const url = new URL('/w/api.php', WIKI_ORIGIN);
      url.search = new URLSearchParams({ action: 'query', prop: 'info', origin: '*',
        format: 'json', formatversion: '2', ...params, ...continuation });
      const reply = await fetcher(url, { signal, credentials: 'omit' });
      if (!reply.ok) throw new Error('Wikipedia HTTP ' + reply.status);
      const body = await reply.json();
      if (body.error || (!body.query && !Object.hasOwn(body, 'batchcomplete'))) throw new Error('Wikipedia link lookup failed');
      for (const page of body.query?.pages ?? []) {
        if (page.ns === 0 && !page.missing && !page.redirect && typeof page.title === 'string') titles.add(page.title);
      }
      continuation = body.continue;
    } while (continuation);
    return titles;
  }
  return findShortestPath(from, to, neighbors, { signal, maxExpanded: maxRequests });
}

