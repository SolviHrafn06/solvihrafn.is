import test from 'node:test';
import assert from 'node:assert/strict';
import { handleGameRequest } from './game-api.mjs';

const request = (path, origin = 'https://solvihrafn.is') => new Request(`http://localhost${path}`, { headers: { Origin: origin } });

test('game service validates requests, fetches live, caches, and does not retry', async () => {
  assert.equal((await handleGameRequest(request('/health'))).status, 200);
  assert.equal((await handleGameRequest(request('/api/games?game=nyt-wordle', 'https://unrelated.example'))).status, 403);
  assert.equal((await handleGameRequest(request('/api/games?game=https://example.com'))).status, 400);
  assert.equal((await handleGameRequest(request('/api/games?game=nyt-wordle&date=2026-02-30'))).status, 422);
  assert.equal((await handleGameRequest(request('/api/games?game=nyt-wordle&date=2099-01-01'))).status, 422);
  assert.equal((await handleGameRequest(request('/api/games?game=krillion&date=2026-11-30'))).status, 422);
  assert.equal((await handleGameRequest(new Request('http://localhost/api/games', { method: 'POST' }))).status, 405);

  const originalFetch = globalThis.fetch;
  let calls = 0;
  try {
    globalThis.fetch = async url => {
      calls++;
      assert.equal(String(url), 'https://www.nytimes.com/svc/wordle/v2/2026-11-30.json');
      await new Promise(resolve => setTimeout(resolve, 10));
      return new Response(JSON.stringify({ print_date: '2026-11-30', solution: 'curly', days_since_launch: 1990 }));
    };
    const responses = await Promise.all([
      handleGameRequest(request('/api/games?game=nyt-wordle&date=2026-11-30')),
      handleGameRequest(request('/api/games?game=nyt-wordle&date=2026-11-30')),
    ]);
    for (const response of responses) {
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('access-control-allow-origin'), 'https://solvihrafn.is');
      assert.match((await response.json()).lines.join('\n'), /curly/);
    }
    assert.equal(calls, 1);
    assert.equal((await handleGameRequest(request('/api/games?game=nyt-wordle&date=2026-11-30'))).status, 200);
    assert.equal(calls, 1);
    globalThis.fetch = async () => { calls++; return new Response('{}', { status: 429 }); };
    assert.equal((await handleGameRequest(request('/api/games?game=nyt-wordle&date=2026-11-29'))).status, 502);
    assert.equal(calls, 2, 'Upstream errors must not trigger retries');
    for (let i = 0; i < 20; i++) {
      assert.equal((await handleGameRequest(request('/api/games?game=nyt-wordle&date=2026-11-28'), 'limited-client')).status, 502);
    }
    assert.equal((await handleGameRequest(request('/api/games?game=nyt-wordle&date=2026-11-28'), 'limited-client')).status, 429);
  } finally { globalThis.fetch = originalFetch; }
});
