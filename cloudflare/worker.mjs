import { dailyGames } from '../app/daily-catalog.js';
import { adminPage } from './admin.mjs';
import { calendar, fillSchedule, getTrack, songForDay } from './songs.mjs';
import { dailyResults } from './daily-results.mjs';
import { endlessScores, pruneEndlessScores } from './endless-scores.mjs';

const catalog = dailyGames.map(({id,name,href}) => ({id,name,href}));
const gameIds = new Set(catalog.map(game => game.id));
const headers = {'X-Robots-Tag':'noindex, nofollow', 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff'};
const json = (data, status = 200, extra = {}) => Response.json(data, {status, headers:{...headers,...extra}});
const validDay = (day) => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) &&
  new Date(day + 'T00:00:00Z').toJSON()?.slice(0, 10) === day;
const isoDay = () => new Date().toISOString().slice(0,10);
const fail = (error, status = 400) => json({error}, status);

async function authorized(req, secret) {
  const value = req.headers.get('Authorization') ?? '';
  if (!secret || secret.length < 24 || !value.startsWith('Basic ') || value.length > 1024) return false;
  try {
    const encoder = new TextEncoder();
    const [actual, expected] = await Promise.all([atob(value.slice(6)), 'admin:' + secret]
      .map(s => crypto.subtle.digest('SHA-256', encoder.encode(s))));
    const a = new Uint8Array(actual), b = new Uint8Array(expected);
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
    return diff === 0;
  } catch { return false; }
}

function trackId(value) {
  if (typeof value !== 'string') return null;
  if (/^\d{1,14}$/.test(value)) return Number(value) || null;
  try {
    const u = new URL(value);
    const match = u.pathname.match(/^\/(?:[a-z]{2}\/)?track\/(\d{1,14})\/?$/i);
    return u.protocol === 'https:' && ['deezer.com','www.deezer.com'].includes(u.host) && match
      ? Number(match[1]) || null : null;
  } catch { return null; }
}

async function readGames(db) {
  return (await db.prepare('SELECT id, hidden, featured FROM game_settings').all()).results;
}

export default {
  async scheduled(controller, env) {
    await env.DB.prepare("DELETE FROM daily_results WHERE day < date('now', '-34 days')").run();
    await pruneEndlessScores(env.DB);
    const {added, remaining} = await fillSchedule(env.DB, controller.scheduledTime);
    console.log('Daily song schedule', {added, remaining});
    if (remaining && !added) throw new Error('Song schedule could not advance. Check Deezer and D1.');
  },
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname;
    if (path !== '/admin' && !path.startsWith('/admin/') && !path.startsWith('/api/game-settings/')) return env.ASSETS.fetch(req);
    const db = env.DB;
    const today = isoDay();
    try {
      if (path.startsWith('/api/game-settings/')) {
        if (path === '/api/game-settings/daily-results') return await dailyResults(req, db, today, gameIds, json);
        if (path === '/api/game-settings/endless-scores') return await endlessScores(req, db, today, json);
        if (req.method !== 'GET') return fail('Method not allowed.', 405);
        if (path.endsWith('/song')) {
          const day = url.searchParams.get('date');
          if (!validDay(day) || day > today) return fail('Puzzle not available.', 404);
          return json({song:await songForDay(db,day)});
        }
        if (path.endsWith('/home')) {
          const games = await readGames(db);
          return json({hidden:games.filter(g => g.hidden).map(g => g.id),
            featured:games.find(g => g.featured && !g.hidden)?.id ?? null});
        }
        return fail('Not found.', 404);
      }
      if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 24) return fail('Admin sign-in is not configured.', 503);
      if (!await authorized(req, env.ADMIN_PASSWORD)) return json({error:'Sign-in required.'}, 401, {
        'WWW-Authenticate':'Basic realm="Solvihrafn admin", charset="UTF-8"',
      });
      if (path === '/admin' && req.method === 'GET') return new Response(null, {status:308, headers:{...headers,Location:'/admin/'}});
      if (path === '/admin/' && req.method === 'GET') {
        const nonce = crypto.randomUUID();
        return new Response(adminPage(nonce, env.SITE_ENV === 'production'), {headers:{...headers, 'Content-Type':'text/html; charset=UTF-8',
          'Content-Security-Policy':"default-src 'none'; connect-src 'self'; script-src 'nonce-" + nonce +
          "'; style-src 'nonce-" + nonce + "'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"}});
      }
      if (path === '/admin/api/state' && req.method === 'GET') {
        const [games, schedule, rows, played, song, daily] = await Promise.all([readGames(db), calendar(db,today),
          db.prepare('SELECT day, snapshot FROM song_overrides WHERE day > ? ORDER BY day').bind(today).all(),
          // Both languages and difficulties count together. Results older than 34 days are deleted.
          db.prepare(`SELECT game, COUNT(*) AS finished, SUM(solved) AS solved, SUM(day > date(?, '-7 days')) AS week, SUM(day = ?) AS today
            FROM daily_results WHERE day > date(?, '-30 days') GROUP BY game ORDER BY finished DESC, game`).bind(today, today, today).all(),
          songForDay(db, today),
          db.prepare(`SELECT day, COUNT(*) AS finished, SUM(solved) AS solved FROM daily_results
            WHERE day > date(?, '-30 days') GROUP BY day ORDER BY day`).bind(today).all()]);
        return json({catalog, games, schedule, played:played.results, daily:daily.results, today:{day:today, song:song && {title:song.title, artist:song.artist}}, songs:rows.results.map(({day,snapshot}) => {
          const {title,artist} = JSON.parse(snapshot); return {day,title,artist};
        })});
      }
      if (req.method !== 'POST' || req.headers.get('Origin') !== url.origin ||
          req.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return fail('Request not accepted.', 403);
      const body = await req.text();
      if (body.length > 2048) return fail('Request too large.', 413);
      let data;
      try { data = JSON.parse(body); } catch { return fail('Invalid request.'); }
      if (!data || typeof data !== 'object') return fail('Invalid request.');
      if (path === '/admin/api/fill') {
        const result = await fillSchedule(db, Date.now());
        if (result.remaining && !result.added) return fail('No playable songs found. Try again later.', 503);
        return json(result);
      }
      if (path === '/admin/api/game') {
        const {id,hidden,featured} = data;
        if (!gameIds.has(id) || typeof hidden !== 'boolean' || typeof featured !== 'boolean' || (hidden && featured)) {
          return fail('Choose a valid game. A hidden game can’t also be featured.');
        }
        const change = db.prepare('INSERT INTO game_settings (id, hidden, featured) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET hidden = excluded.hidden, featured = excluded.featured')
          .bind(id, Number(hidden), Number(featured));
        if (featured) await db.batch([db.prepare('UPDATE game_settings SET featured = 0 WHERE featured = 1'),change]);
        else await change.run();
        return json({ok:true});
      }
      if (path === '/admin/api/song') {
        const {day,track,remove} = data;
        if (!validDay(day) || day <= today) return fail('Choose a future date (Iceland time).');
        if (remove === true) {
          await db.prepare('DELETE FROM song_overrides WHERE day = ?').bind(day).run();
          return json({ok:true});
        }
        const id = trackId(track);
        if (!id) return fail('Enter a Deezer track link or numeric track ID.');
        const song = await getTrack(id);
        if (!song) return fail('Deezer didn’t return a playable preview for that track.', 422);
        if (day <= isoDay()) return fail('That day has already started.');
        await db.prepare('INSERT INTO song_overrides (day, snapshot) VALUES (?, ?) ON CONFLICT(day) DO UPDATE SET snapshot = excluded.snapshot')
          .bind(day, JSON.stringify(song)).run();
        return json({title:song.title,artist:song.artist});
      }
      return fail('Not found.', 404);
    } catch (error) {
      console.error('Worker request failed', error.name);
      if (path === '/admin/api/song' && error.message?.startsWith('Deezer ')) return fail(error.message, 503);
      return fail('This service is temporarily unavailable.', 503);
    }
  },
};
