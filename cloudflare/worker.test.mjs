import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from './worker.mjs';
import { calendar, fillSchedule, songForDay } from './songs.mjs';
import { pruneEndlessScores } from './endless-scores.mjs';
import pinned from '../app/lag-dagsins/daily-songs.json' with {type:'json'};

function database(t) {
  const sql = new DatabaseSync(':memory:');
  t.after(() => sql.close());
  sql.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  function statement(query, args = []) {
    return {bind:(...input) => statement(query,input), first:() => sql.prepare(query).get(...args),
      all:() => ({results:sql.prepare(query).all(...args)}), run:() => sql.prepare(query).run(...args)};
  }
  const DB = {prepare:statement, batch:(items) => items.map(item => item.run())};
  return {DB, sql};
}

test('daily results count one submission per token, isolate puzzle pools and hide small samples', async t => {
  const {DB} = database(t);
  const day = new Date().toISOString().slice(0, 10);
  const origin = 'https://games.example';
  const path = origin + '/api/game-settings/daily-results?game=lag&day=' + day;
  const send = (scope, {body, game = 'lag', ...options} = {}) => worker.fetch(new Request(path.replace('game=lag', 'game=' + game) + '&scope=' + scope, {
    ...options, ...(body && {method:'POST', body:JSON.stringify(body),
      headers:{Origin:origin, 'Content-Type':'application/json', ...options.headers}}),
  }), {DB});
  const results = async scope => (await send(scope)).json();
  const tokens = Array.from({length:5}, () => crypto.randomUUID());
  assert.deepEqual(await results('shared'), {total:null, solved:null, attempts:[]});
  const first = {token:tokens[0], solved:true};
  assert.equal((await send('shared', {body:first, headers:{Origin:'https://other.example'}})).status, 403);
  assert.equal((await send('shared', {body:{...first, solved:'yes'}})).status, 400);
  assert.equal((await send('shared', {body:{...first, excess:'x'.repeat(300)}})).status, 413);
  assert.equal((await send('shared', {body:{...first, attempts:1.5}})).status, 400);
  assert.equal((await send('shared', {body:{...first, attempts:100}})).status, 400);
  assert.equal((await send('shared', {body:{...first, solved:false, attempts:1}})).status, 400);
  await Promise.all(tokens.map((token, i) => send('shared', {body:{token, solved:i < 3, attempts:[2, 4, 2, null, null][i]}})));
  await send('shared', {body:{...first, solved:false}});
  assert.deepEqual(await results('shared'), {total:5, solved:3, attempts:[]});
  for (const attempts of [4, 10]) await send('shared', {body:{token:crypto.randomUUID(), solved:true, attempts}});
  assert.deepEqual(await results('shared'), {total:7, solved:5, attempts:[[2, 2], [4, 2], [10, 1]]});
  assert.equal((await send('en')).status, 404);
  assert.equal((await send('shared', {game:'ord'})).status, 404);
  for (const token of tokens) await send('en', {game:'ord', body:{token, solved:true, attempts:3}});
  assert.deepEqual(await (await send('en', {game:'ord'})).json(), {total:5, solved:5, attempts:[[3, 5]]});
  assert.deepEqual(await (await send('is', {game:'ord'})).json(), {total:null, solved:null, attempts:[]});
  for (const token of tokens) await send('hard', {game:'domino', body:{token, solved:true}});
  assert.deepEqual(await (await send('hard', {game:'domino'})).json(), {total:5, solved:5, attempts:[]});
  assert.deepEqual(await (await send('medium', {game:'domino'})).json(), {total:null, solved:null, attempts:[]});
  assert.equal((await send('unknown')).status, 404);
  assert.equal((await worker.fetch(new Request(path.replace(day, '2000-01-01') + '&scope=shared'), {DB})).status, 404);
});

test('endless song scores keep one row per run and show the top ten', async t => {
  const {DB, sql} = database(t);
  const origin = 'https://games.example';
  const send = body => worker.fetch(new Request(origin + '/api/game-settings/endless-scores', body === undefined ? {} : {
    method:'POST', body:JSON.stringify(body), headers:{Origin:origin, 'Content-Type':'application/json'}}), {DB});
  assert.deepEqual(await (await send()).json(), {top:[]});
  const token = crypto.randomUUID();
  for (const bad of [{token, score:0}, {token, score:501}, {token, score:2.5}, {token:'x', score:3}]) assert.equal((await send(bad)).status, 400);
  assert.equal((await worker.fetch(new Request(origin + '/api/game-settings/endless-scores', {method:'POST', body:'{}',
    headers:{Origin:'https://other.example', 'Content-Type':'application/json'}}), {DB})).status, 403);
  assert.deepEqual(await (await send({token, score:7})).json(), {top:[7]});
  assert.deepEqual(await (await send({token, score:99})).json(), {top:[7]});
  for (let score = 1; score <= 12; score++) await send({token:crypto.randomUUID(), score});
  assert.deepEqual((await (await send()).json()).top, [12, 11, 10, 9, 8, 7, 7, 6, 5, 4]);
  for (let i = 0; i < 100; i++) sql.prepare('INSERT INTO endless_scores VALUES (?,?,?)').run(crypto.randomUUID(), '2026-01-01', 50);
  await pruneEndlessScores(DB);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM endless_scores').get().n, 100);
});

test('admin auth, protected writes, homepage controls and UTC release gate', async t => {
  const {DB, sql} = database(t);
  const env = {DB, ADMIN_PASSWORD:'an-admin-secret-for-tests-only'};
  const base = 'https://preview.example';
  const auth = 'Basic ' + btoa('admin:' + env.ADMIN_PASSWORD);
  const request = (path, headers = {}, body) => worker.fetch(new Request(base + path, {
    headers, ...(body !== undefined ? {method:'POST',body:JSON.stringify(body)} : {}),
  }), env);
  const post = (path, body) => request('/admin/api/' + path, {Authorization:auth,Origin:base,'Content-Type':'application/json'}, body);
  assert.equal((await request('/admin/')).status, 401);
  assert.equal((await request('/admin/api/state')).status, 401);
  assert.equal((await request('/admin/api/fill', {}, {})).status, 401);
  assert.equal((await request('/admin/api/fill', {Authorization:auth}, {})).status, 403);
  const page = await request('/admin/', {Authorization:auth});
  assert.equal(page.headers.get('X-Robots-Tag'), 'noindex, nofollow');
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /Schedule a song/);
  assert.match(html, /Cloudflare preview/);
  const script = html.match(/<script nonce="[^"]+">([\s\S]*?)<\/script>/)[1];
  assert.doesNotMatch(script, /__name\(/);
  assert.doesNotThrow(() => new Function(script));
  const live = await worker.fetch(new Request(base + '/admin/', {headers:{Authorization:auth}}), {...env, SITE_ENV:'production'});
  assert.match(await live.text(), /Live site/);
  assert.equal((await request('/admin/api/game',{Authorization:auth,Origin:'https://unrelated.example','Content-Type':'application/json'},{})).status,403);
  assert.equal((await post('game',{id:'wiki',hidden:true,featured:true})).status,400);
  assert.equal((await post('game',{id:'wiki',hidden:true,featured:false})).status,200);
  assert.equal((await post('game',{id:'lag',hidden:false,featured:true})).status,200);
  assert.equal((await post('game',{id:'sudoku',hidden:false,featured:true})).status,200);
  assert.deepEqual(await (await request('/api/game-settings/home')).json(), {hidden:['wiki'],featured:'sudoku'});
  const today = new Date().toISOString().slice(0,10);
  const future = new Date(Date.now()+86400000).toISOString().slice(0,10);
  let refused = false;
  t.mock.method(globalThis,'fetch',async (url, options) => {
    if (url === 'https://test.dzcdn.net/audio') {
      assert.equal(options.redirect, 'manual');
      assert.equal(options.headers.Range, 'bytes=0-0');
      return new Response('a', {headers:{'Content-Type':'audio/mpeg'}});
    }
    assert.equal(url,'https://api.deezer.com/track/123');
    assert.match(options.headers['User-Agent'], /DailySong/);
    // The first lookup is refused once, as Deezer sometimes does for Workers.
    if (!refused) { refused = true; return new Response('', {status:403}); }
    return Response.json({id:123,readable:true,preview:'https://test.dzcdn.net/audio',title:'Test Track',
      artist:{name:'Test Artist',id:23},duration:60,release_date:'2025-01-01'});
  });
  assert.equal((await post('song',{day:today,track:'123'})).status,400);
  assert.equal((await post('song',{day:future,track:'https://not-deezer.example/track/123'})).status,400);
  assert.equal((await post('song',{day:future,track:'123'})).status,200);
  assert.deepEqual((await (await request('/admin/api/state',{Authorization:auth})).json()).songs,
    [{day:future,title:'Test Track',artist:'Test Artist'}]);
  const old = new Date(Date.now()-40*86400000).toISOString().slice(0,10);
  const lastWeek = new Date(Date.now()-10*86400000).toISOString().slice(0,10);
  for (const [day,game,token,solved] of [[today,'sudoku','a',1],[today,'sudoku','b',0],[lastWeek,'sudoku','c',1],[today,'ord','a',1],[old,'ord','b',1]])
    sql.prepare('INSERT INTO daily_results (day, game, scope, token, solved) VALUES (?,?,?,?,?)').run(day,game,'shared',token,solved);
  assert.deepEqual((await (await request('/admin/api/state',{Authorization:auth})).json()).played,
    [{game:'sudoku',finished:3,solved:2,week:2,today:2},{game:'ord',finished:1,solved:1,week:1,today:1}]);
  assert.deepEqual((await (await request('/admin/api/state',{Authorization:auth})).json()).daily,
    [{day:lastWeek,finished:1,solved:1},{day:today,finished:3,solved:2}]);
  assert.equal((await request('/api/game-settings/song?date='+future)).status,404);
  assert.deepEqual(await (await request('/api/game-settings/song?date='+today)).json(),{song:pinned[today] ?? null});
  sql.prepare('UPDATE song_overrides SET day = ? WHERE day = ?').run(today,future);
  assert.equal((await (await request('/api/game-settings/song?date='+today)).json()).song.title,'Test Track');
});

test('30-day schedule is restartable, keeps archives and yields to manual picks', async t => {
  const {DB, sql} = database(t);
  const timestamp = Date.UTC(2090,11,29,12);
  const first = '2090-12-30';
  let id = 0;
  const pick = async () => ({id:++id, artist:'Band', title:'Song '+id});
  const saved = {id:999999,artist:'DJ',title:'Special'};
  sql.prepare('INSERT INTO song_overrides VALUES (?,?)').run(first, JSON.stringify(saved));
  for (let i=0; i<6; i++) {
    const result = await fillSchedule(DB, timestamp, pick);
    assert.deepEqual(result,{added:5,remaining:25-5*i});
  }
  assert.deepEqual(await fillSchedule(DB, timestamp, pick), {added:0,remaining:0});
  assert.equal(id,30);
  assert.deepEqual(await songForDay(DB,first),saved);
  sql.prepare('DELETE FROM song_overrides WHERE day = ?').run(first);
  assert.equal((await songForDay(DB,first)).id,1);
  assert.equal((await calendar(DB,'2090-12-29')).at(-1).day,'2091-01-28');
  assert.deepEqual(await fillSchedule(DB,timestamp+86400000,pick),{added:1,remaining:0});
  assert.equal((await songForDay(DB,first)).id,1);
  assert.equal((await worker.fetch(new Request('https://site.test/api/game-settings/song?date='+first),{DB})).status,404);
});

test('outages, repeat recordings and expired clips cannot fill slots', async t => {
  const {DB} = database(t);
  const timestamp = Date.UTC(2090,0,1);
  let attempts = 0;
  const failure = await fillSchedule(DB,timestamp,async () => { attempts++; throw Error('offline'); });
  assert.equal(failure.added,0);
  assert.equal(attempts,8);
  const song = {artist:'Band',title:'Test',id:22};
  const picks = [Object.values(pinned)[0],song,{...song,id:23,title:'Test (feat. X)'},{...song,title:'Alias'}];
  assert.equal((await fillSchedule(DB,timestamp,async () => picks.shift())).added,1);
  t.mock.method(globalThis,'fetch',async url => {
    if (url.includes('/search?')) {
      const q = new URL(url).searchParams.get('q');
      const [,artist,title] = q.match(/^artist:"(.*)" track:"(.*)"$/);
      return Response.json({data:[{id:99,artist:{name:artist},title,readable:true,preview:'sample'}]});
    }
    if (url.endsWith('/track/99')) return Response.json({id:99,artist:{name:'Test'},duration:60,
      title:'Demo',readable:true,preview:'https://test.dzcdn.net/audio'});
    return new Response('expired',{status:403});
  });
  await assert.rejects(worker.scheduled({scheduledTime:timestamp},{DB}),/could not advance/);
});
