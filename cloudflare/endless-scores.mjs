// Anonymous top scores for Daily Song's endless mode. A run sends its own random id once.
const tokenPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
// shortcut: scores are self-reported by the browser, so a forged POST can reach the board; add server-checked rounds if that happens.
export const maxScore = 500;
const top = async db => (await db.prepare('SELECT score FROM endless_scores ORDER BY score DESC, day LIMIT 10').all()).results.map(row => row.score);

export async function endlessScores(request, db, today, json) {
  const url = new URL(request.url);
  if (request.method === 'GET') return json({top: await top(db)});
  if (request.method !== 'POST') return json({error: 'Method not allowed.'}, 405);
  if (request.headers.get('Origin') !== url.origin ||
      request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') {
    return json({error: 'Request not accepted.'}, 403);
  }
  const body = await request.text();
  if (body.length > 256) return json({error: 'Request too large.'}, 413);
  let data;
  try { data = JSON.parse(body); } catch { return json({error: 'Invalid score.'}, 400); }
  const {token, score} = data ?? {};
  if (typeof token !== 'string' || !tokenPattern.test(token) || !Number.isInteger(score) || score < 1 || score > maxScore) {
    return json({error: 'Invalid score.'}, 400);
  }
  await db.prepare('INSERT OR IGNORE INTO endless_scores (token, day, score) VALUES (?, ?, ?)').bind(token, today, score).run();
  return json({top: await top(db)});
}

// Only the board is shown, so rows below the top 100 can go.
export const pruneEndlessScores = db => db.prepare(
  'DELETE FROM endless_scores WHERE token NOT IN (SELECT token FROM endless_scores ORDER BY score DESC, day LIMIT 100)').run();
