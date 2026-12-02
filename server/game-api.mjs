import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { GAMES, solve, validateDate } = require('../public/leikjasvor/downloads/games.js');
const games = new Map(GAMES.map(game => [game.id, game]));
const allowedOrigins = new Set((process.env.GAME_ALLOWED_ORIGINS ||
  'https://solvihrafn.is,https://www.solvihrafn.is,http://localhost:3010,http://127.0.0.1:3010')
  .split(',').map(value => value.trim()));
const cache = new Map();
const pending = new Map();
const visitors = new Map();

function reply(status, data, origin) {
  return new Response(JSON.stringify(data), { status, headers: {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff', Vary: 'Origin',
    ...(origin ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, OPTIONS' } : {}),
  } });
}

export async function handleGameRequest(request, address = 'local') {
  const origin = request.headers.get('origin');
  if (origin && !allowedOrigins.has(origin)) return reply(403, { error: 'Origin is not allowed.' });
  if (request.method === 'OPTIONS') return new Response(null, { status: 204,
    headers: origin ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, OPTIONS', Vary: 'Origin' } : {} });
  if (request.method !== 'GET') return reply(405, { error: 'Use GET.' }, origin);
  const url = new URL(request.url);
  if (url.pathname === '/health') return reply(200, { ok: true, games: games.size }, origin);
  if (url.pathname !== '/api/games') return reply(404, { error: 'Not found.' }, origin);
  const game = games.get(url.searchParams.get('game'));
  const date = url.searchParams.get('date') || undefined;
  if (!game) return reply(400, { error: 'Unknown game.' }, origin);
  try {
    if (date) validateDate(date);
    if (date && !game.dates) return reply(422, { error: 'This game does not support date lookups.' }, origin);
  } catch (error) { return reply(422, { error: error.message }, origin); }

  const now = Date.now();
  const key = `${game.id}:${date || 'latest'}`;
  const saved = cache.get(key);
  if (saved && saved.expires > now) return reply(200, saved.value, origin);
  for (const [id, visitor] of visitors) if (visitor.until <= now) visitors.delete(id);
  const visitor = visitors.get(address) || { count: 0, until: now + 60000 };
  if (visitor.count >= 20 || visitors.size >= 1000) return reply(429, { error: 'Too many requests. Wait a minute before trying again.' }, origin);
  visitor.count++; visitors.set(address, visitor);
  if (!pending.has(key) && pending.size >= 3) return reply(503, { error: 'The answer service is busy. Try again shortly.' }, origin);
  if (!pending.has(key)) {
    const task = solve(game, date).then(lines => {
      if (!Array.isArray(lines) || !lines.length || lines.some(line => typeof line !== 'string')) throw new Error('Invalid answer data.');
      const value = { game: game.id, date: date || null, fetchedAt: new Date().toISOString(), lines };
      // One-minute cache protects the upstream sites; the original retrieval time stays visible.
      if (cache.size >= 1000) cache.delete(cache.keys().next().value);
      cache.set(key, { value, expires: Date.now() + 60000 });
      return value;
    }).finally(() => pending.delete(key));
    pending.set(key, task);
  }
  try { return reply(200, await pending.get(key), origin); }
  catch { return reply(502, { error: 'The game did not return an answer. Its puzzle may be unavailable or its site may have changed.' }, origin); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.GAME_API_PORT || 8787);
  const host = process.env.GAME_API_HOST || '127.0.0.1';
  createServer(async (incoming, outgoing) => {
    try {
      const request = new Request(new URL(incoming.url, 'http://localhost'), {
        method: incoming.method, headers: incoming.headers,
      });
      const result = await handleGameRequest(request, incoming.socket.remoteAddress || 'unknown');
      outgoing.writeHead(result.status, Object.fromEntries(result.headers));
      outgoing.end(await result.text());
    } catch { outgoing.writeHead(500); outgoing.end('Internal error'); }
  }).listen(port, host, () => console.log(`Game answer service: http://${host}:${port}`));
}
