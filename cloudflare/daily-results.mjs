const minimumResults = 5;
const tokenPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const scopes = new Set(['shared', 'en', 'is', 'easy', 'medium', 'hard']);

export async function dailyResults(request, db, today, gameIds, json) {
  const url = new URL(request.url);
  const game = url.searchParams.get('game');
  const day = url.searchParams.get('day');
  const scope = url.searchParams.get('scope');
  if (!gameIds.has(game) || day !== today || !scopes.has(scope)) {
    return json({error: 'Daily results unavailable.'}, 404);
  }
  if (request.method === 'POST') {
    if (request.headers.get('Origin') !== url.origin ||
        request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') {
      return json({error: 'Request not accepted.'}, 403);
    }
    const reader = request.body?.getReader();
    if (!reader) return json({error: 'Missing result.'}, 400);
    const bytes = new Uint8Array(256);
    let length = 0;
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      if (length + value.length > bytes.length) {
        await reader.cancel();
        return json({error: 'Request too large.'}, 413);
      }
      bytes.set(value, length);
      length += value.length;
    }
    let result;
    try { result = JSON.parse(new TextDecoder().decode(bytes.subarray(0, length))); }
    catch { return json({error: 'Invalid result.'}, 400); }
    const {token, solved, attempts = null} = result ?? {};
    if (typeof token !== 'string' || !tokenPattern.test(token) || typeof solved !== 'boolean' ||
        (attempts !== null && !(Number.isInteger(attempts) && attempts >= 0 && attempts <= 99))) {
      return json({error: 'Invalid result.'}, 400);
    }
    // Attempts only describe a solved round; a gave-up round has no meaningful count.
    await db.prepare('INSERT OR IGNORE INTO daily_results (day, game, scope, token, solved, attempts) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(day, game, scope, token, Number(solved), solved ? attempts : null).run();
  } else if (request.method !== 'GET') {
    return json({error: 'Method not allowed.'}, 405);
  }
  const {total, solved} = await db.prepare('SELECT COUNT(*) AS total, SUM(solved) AS solved FROM daily_results WHERE day = ? AND game = ? AND scope = ?')
    .bind(day, game, scope).first();
  if (total < minimumResults) return json({total: null, solved: null, attempts: []});
  const {results} = await db.prepare('SELECT attempts, COUNT(*) AS count FROM daily_results WHERE day = ? AND game = ? AND scope = ? AND solved = 1 AND attempts IS NOT NULL GROUP BY attempts ORDER BY attempts')
    .bind(day, game, scope).all();
  return json({total, solved, attempts: results.map(row => [row.attempts, row.count])});
}
