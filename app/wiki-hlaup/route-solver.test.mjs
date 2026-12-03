
import test from 'node:test';
import assert from 'node:assert/strict';
import { findShortestPath, findWikiRoute, RouteSearchLimit } from './route-solver.mjs';

test('shortest path is directed, and beats an earlier longer alternative', async () => {
  const links = { Start: ['Long A', 'Short A'], 'Long A': ['Long B'], 'Long B': ['Long C'],
    'Long C': ['Finish'], 'Short A': ['Short B', 'Start'], 'Short B': ['Finish'], Finish: [] };
  const neighbors = async (title, reverse) => reverse
    ? Object.keys(links).filter(key => links[key].includes(title)) : links[title];
  assert.deepEqual(await findShortestPath('Start', 'Finish', neighbors), ['Start', 'Short A', 'Short B', 'Finish']);
  assert.equal(await findShortestPath('Finish', 'Start', neighbors), null);
  await assert.rejects(findShortestPath('Start', 'Finish', neighbors, { maxExpanded: 1 }), RouteSearchLimit);
});

test('the live solver follows continuation, uses incoming and outgoing game articles, and handles missing pages', async () => {
  const calls = [];
  const fetcher = async url => {
    const p = url.searchParams;
    calls.push(Object.fromEntries(p));
    const pages = p.has('gplcontinue') ? [{ ns: 0, title: 'Bridge' }]
      : p.get('generator') === 'links' ? [
        { ns: 0, title: 'Finish', missing: true },
        { ns: 1, title: 'Talk:Finish' },
        { ns: 0, title: 'Decoy' },
      ] : [{ ns: 0, title: 'Bridge' }];
    const continuation = calls.length === 1 ? { continue: 'gplcontinue||', gplcontinue: 'next' } : null;
    return { ok: true, json: async () => ({ query: { pages }, ...(continuation ? { continue: continuation } : { batchcomplete: true }) }) };
  };
  assert.deepEqual(await findWikiRoute('Start', 'Finish', { fetcher }), ['Start', 'Bridge', 'Finish']);
  assert.equal(calls[0].redirects, '1');
  assert.equal(calls[2].gblredirect, '1');
  const empty = async () => ({ ok: true, json: async () => ({ batchcomplete: true }) });
  assert.equal(await findWikiRoute('Start', 'Finish', { fetcher: empty }), null);
});

