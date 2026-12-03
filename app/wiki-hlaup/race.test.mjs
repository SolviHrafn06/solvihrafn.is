import test from 'node:test';
import assert from 'node:assert/strict';
import pairs from './pairs.mjs';
import { dailyRace, linkedTitle, loadArticle, isBetter, formatTime, raceShare, activeTime, filterLinks, nextEndlessRace } from './race.mjs';

test('daily game changes at Icelandic midnight and does not repeat within a cycle', () => {
  const day = dailyRace(new Date('2026-12-03T00:00:00Z'));
  assert.deepEqual(day, {from:'Snoop Dogg',to:'PlayStation 5',day:1,date:'2026-12-03'});
  assert.deepEqual(dailyRace(new Date('2026-12-03T23:59:59Z')), day);
  const season = Array.from({length:pairs.length},(_,i)=>dailyRace(new Date(Date.UTC(2026,11,3+i))));
  assert.equal(new Set(season.map(x=>[x.from,x.to].join('|'))).size,pairs.length);
  assert.notDeepEqual(season[0],season[1]);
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
  assert.match(raceShare(dailyRace(new Date('2026-12-03')),{clicks:2,ms:65000}),/2 smellir · 1:05/);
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

test('endless draws every other verified route before reshuffling without a back-to-back repeat', () => {
  const today = dailyRace(new Date('2026-12-03'));
  let previous;
  const visited = new Set();
  for (let i = 0; i < pairs.length - 1; i++) {
    previous = nextEndlessRace(today, previous, () => 0);
    const {from, to} = previous.race;
    assert.ok(from !== today.from || to !== today.to);
    assert.ok(pairs.some(pair => pair[0] === from && pair[1] === to));
    visited.add(JSON.stringify(previous.race));
  }
  assert.equal(visited.size, pairs.length - 1);
  const next = nextEndlessRace(today, previous, () => 0);
  assert.notDeepEqual(next.race, previous.race);
  assert.equal(next.seen.length, 1);
  assert.match(raceShare(next.race,{clicks:2,ms:1600}), /^Wiki-hlaup \u00b7 \u00d3endanlegt\n/);
});
