import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from './worker.mjs';

test('admin auth, protected writes, homepage controls and UTC release gate', async t => {
  const sql = new DatabaseSync(':memory:');
  t.after(() => sql.close());
  sql.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  function statement(query, args = []) {
    return {bind:(...input) => statement(query,input), first:() => sql.prepare(query).get(...args),
      all:() => ({results:sql.prepare(query).all(...args)}), run:() => sql.prepare(query).run(...args)};
  }
  const DB = {prepare:statement, batch:(items) => items.map(item => item.run())};
  const env = {DB, ADMIN_PASSWORD:'an-admin-secret-for-tests-only'};
  const base = 'https://preview.example';
  const auth = 'Basic ' + btoa('admin:' + env.ADMIN_PASSWORD);
  const request = (path, headers = {}, body) => worker.fetch(new Request(base + path, {
    headers, ...(body !== undefined ? {method:'POST',body:JSON.stringify(body)} : {}),
  }), env);
  const post = (path, body) => request('/admin/api/' + path, {Authorization:auth,Origin:base,'Content-Type':'application/json'}, body);
  assert.equal((await request('/admin/')).status, 401);
  assert.equal((await request('/admin/api/state')).status, 401);
  const page = await request('/admin/', {Authorization:auth});
  assert.equal(page.headers.get('X-Robots-Tag'), 'noindex, nofollow');
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /Schedule a song/);
  assert.match(html, /Cloudflare preview/);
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
  t.mock.method(globalThis,'fetch',async url => {
    assert.equal(url,'https://api.deezer.com/track/123');
    return Response.json({id:123,readable:true,preview:'https://preview.example/audio',title:'Test Track',
      artist:{name:'Test Artist',id:23},duration:60,release_date:'2025-01-01'});
  });
  assert.equal((await post('song',{day:today,track:'123'})).status,400);
  assert.equal((await post('song',{day:future,track:'https://not-deezer.example/track/123'})).status,400);
  assert.equal((await post('song',{day:future,track:'123'})).status,200);
  assert.deepEqual((await (await request('/admin/api/state',{Authorization:auth})).json()).songs,
    [{day:future,title:'Test Track',artist:'Test Artist'}]);
  assert.equal((await request('/api/game-settings/song?date='+future)).status,404);
  assert.deepEqual(await (await request('/api/game-settings/song?date='+today)).json(),{song:null});
  sql.prepare('UPDATE song_overrides SET day = ? WHERE day = ?').run(today,future);
  assert.equal((await (await request('/api/game-settings/song?date='+today)).json()).song.title,'Test Track');
});
