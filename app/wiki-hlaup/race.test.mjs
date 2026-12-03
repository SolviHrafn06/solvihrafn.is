import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyRace, linkedTitle, loadArticle, loadPreviews, isBetter, formatTime, raceShare, activeTime, filterLinks, randomRace } from './race.mjs';

test('daily samples live page IDs in the same order all UTC day, then changes at midnight', async () => {
  const sampled = [];
  const fetcher = async url => {
    assert.equal(url.searchParams.get('prop'), 'info');
    const ids = url.searchParams.get('pageids').split('|').map(Number);
    assert.equal(new Set(ids).size, 50);
    sampled.push(ids);
    return { ok: true, json: async () => ({ query: { pages: [
      { pageid: ids[4], ns: 0, title: 'Title ' + ids[4] },
      { pageid: ids[0], ns: 0, title: 'Redirect', redirect: true },
      { pageid: ids[1], ns: 1, title: 'Talk:Not an article' },
      { pageid: ids[2], ns: 0, missing: true },
      { pageid: ids[3], ns: 0, title: 'Title ' + ids[3] },
    ] } }) };
  };
  const day = await dailyRace(new Date('2026-12-03T00:00:00Z'), { fetcher });
  const sameDay = await dailyRace(new Date('2026-12-03T23:59:59Z'), { fetcher });
  const tomorrow = await dailyRace(new Date('2026-12-04T00:00:00Z'), { fetcher });
  assert.deepEqual(sameDay, day);
  assert.deepEqual(sampled[1], sampled[0]);
  assert.notDeepEqual(sampled[2], sampled[0]);
  assert.deepEqual(day.ids, [sampled[0][3], sampled[0][4]]);
  assert.equal(day.date, '2026-12-03');
  assert.equal(tomorrow.day, day.day + 1);
});

test('daily carries the first article through a sparse batch and does not fall back on failure', async () => {
  let call = 0;
  const fetcher = async url => {
    const id = Number(url.searchParams.get('pageids').split('|')[0]);
    const title = ++call === 1 ? 'First' : 'Second';
    return { ok: true, json: async () => ({ query: { pages: [{pageid:id, ns:0, title}] } }) };
  };
  const race = await dailyRace(new Date('2026-12-03'), { fetcher });
  assert.deepEqual([race.from, race.to], ['First','Second']);
  assert.equal(call, 2);
  await assert.rejects(dailyRace(new Date('2026-12-03'), { fetcher: async () => ({ok:false,status:503}) }), /503/);
});
test('only wiki article paths become candidates; the loaded link map removes missing and non-article links', async () => {
  assert.equal(linkedTitle('/wiki/PlayStation_5#Games'), 'PlayStation 5');
  assert.equal(linkedTitle('./Beyonc%C3%A9'), 'Beyoncé');
  assert.equal(linkedTitle('https://example.com/wiki/Wrong'), null);
  assert.equal(linkedTitle('/w/index.php?title=Fake'), null);
  const fetcher = async url => {
    assert.equal(url.searchParams.get('origin'), '*');
    assert.equal(url.searchParams.get('redirects'), '1');
    return {ok:true,json:async()=>({parse:{title:'PlayStation 5',revid:42,text:'<p>console</p>',links:[
      {ns:0,title:'Sony',exists:true},{ns:0,title:'Not real'},{ns:1,title:'Talk:PlayStation',exists:true},
      {ns:0,title:'PlayStation 5',exists:true},
    ]}})};
  };
  assert.deepEqual([...(await loadArticle('PS5',{fetcher})).links.values()],['Sony']);
});
test('fewest clicks win and time breaks ties', () => {
  assert.ok(isBetter({clicks:2,ms:90000},{clicks:3,ms:15000}));
  assert.ok(isBetter({clicks:2,ms:3000},{clicks:2,ms:4000}));
  assert.ok(!isBetter({clicks:3,ms:300},{clicks:2,ms:4000}));
  assert.equal(formatTime(65000),'1:05');
  assert.match(raceShare({date:'2026-12-03',day:1,from:'Start',to:'Finish'},{clicks:2,ms:65000}),/2 smellir · 1:05/);
});

test('the link filter puts exact matches first and otherwise sorts alphabetically', () => {
  const links = ['Sony Pictures', 'Beyonc\u00e9 discography', 'Sony', 'A History of Sony', 'Beyonc\u00e9'];
  assert.deepEqual(filterLinks(links, ' sony '), ['Sony', 'A History of Sony', 'Sony Pictures']);
  assert.deepEqual(filterLinks(links, 'beyonce'), ['Beyonc\u00e9', 'Beyonc\u00e9 discography']);
  assert.equal(filterLinks(links, '')[0], 'A History of Sony');
  assert.deepEqual(filterLinks(links, 'Nintendo'), []);
});

test('the race clock counts active segments, not time spent loading between them', () => {
  const beforeRequest = activeTime({ ms: 0, started: 100 }, 900);
  const afterRequest = activeTime({ ms: beforeRequest, started: 5000 }, 5200);
  assert.equal(beforeRequest, 800);
  assert.equal(afterRequest, 1000);
});

test('endless draws two separate random English Wikipedia articles without a route-length check', async () => {
  const titles = ['Old article', 'Starting point', 'Starting_point', 'Finish'];
  let requests = 0;
  const fetcher = async (url, options) => {
    assert.equal(url.origin, 'https://en.wikipedia.org');
    assert.equal(url.searchParams.get('list'), 'random');
    assert.equal(url.searchParams.get('rnnamespace'), '0');
    assert.equal(url.searchParams.get('rnlimit'), '1');
    assert.equal(url.searchParams.get('rnfilterredir'), 'nonredirects');
    assert.equal(options.cache, 'no-store');
    const title = titles[requests++];
    return { ok: true, json: async () => ({ query: { random: [{ ns: 0, title }] } }) };
  };
  const race = await randomRace({ recent: ['Old article'], fetcher });
  assert.deepEqual(race, { from: 'Starting point', to: 'Finish' });
  assert.equal(requests, 4);
  assert.match(raceShare(race, { clicks: 1, ms: 1600 }), /^Wiki-hlaup \u00b7 Endalaust spil\n/);
});

test('random draw does not fall back to hardcoded pairs when Wikipedia is unavailable', async () => {
  let calls = 0;
  const fetcher = async () => { calls++; return { ok: false, status: 429 }; };
  await assert.rejects(randomRace({ fetcher }), /429/);
  assert.equal(calls, 1);
  const abort = new AbortController(); abort.abort();
  await assert.rejects(randomRace({ fetcher, signal: abort.signal }), { name: 'AbortError' });
  assert.equal(calls, 1);
});

test('article previews use one short plaintext request and keep the start and finish in order', async () => {
  const fetcher = async url => {
    assert.equal(url.searchParams.get('titles'), 'Lichen alias|Perry');
    assert.equal(url.searchParams.get('exintro'), '1');
    assert.equal(url.searchParams.get('explaintext'), '1');
    assert.equal(url.searchParams.get('exlimit'), '2');
    return {ok:true,json:async()=>({query:{redirects:[{from:'Lichen alias',to:'Lecanora mugambii'}],pages:[
      {ns:0,title:'Perry',description:'Screenwriter'},
      {ns:0,title:'Lecanora mugambii',extract:'Lichen species.\nFound in Kenya.'},
    ]}})};
  };
  assert.deepEqual(await loadPreviews(['Lichen alias','Perry'],{fetcher}), ['Lichen species. Found in Kenya.','Screenwriter']);
  const empty = async () => ({ok:true,json:async()=>({query:{pages:[]}})});
  assert.deepEqual(await loadPreviews(['Missing'],{fetcher:empty}), ['']);
  await assert.rejects(loadPreviews(['Perry'],{fetcher:async()=>({ok:false,status:503})}), /503/);
});
