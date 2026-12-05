// Run from the project root with Node 22.15+ to import a compact CC0 puzzle deck.
import { writeFileSync } from 'node:fs';
import { zstdDecompressSync, constants } from 'node:zlib';
import { Chess } from 'chess.js';

const url = 'https://database.lichess.org/lichess_db_puzzle.csv.zst';
const response = await fetch(url, {
  headers: { Range: 'bytes=0-3145727' },
  signal: AbortSignal.timeout(30000),
});
if (response.status !== 206) {
  await response.body?.cancel();
  throw new Error('Expected a partial download from the Lichess database.');
}
const csv = zstdDecompressSync(Buffer.from(await response.arrayBuffer()), {
  finishFlush: constants.ZSTD_e_flush,
}).toString('utf8');
const deck = [];
const colors = { w: 0, b: 0 };
const seen = new Set();
for (const row of csv.slice(0, csv.lastIndexOf('\n')).split('\n')) {
  const [id, fen, line, rating, deviation, popularity, plays] = row.split(',');
  if (!/^[\da-zA-Z]{5}$/.test(id) || !fen || seen.has(fen.split(' ').slice(0, 4).join(' '))) continue;
  const moves = line.split(' ');
  if (![2, 4, 6, 8].includes(moves.length) || +rating < 950 || +rating > 2050 ||
      +deviation > 95 || +popularity < 90 || +plays < 350) continue;
  const chess = new Chess(fen);
  const color = chess.turn() === 'w' ? 'b' : 'w';
  if (colors[color] >= 400) continue;
  try {
    for (const uci of moves) {
      chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    }
  } catch { continue; }
  colors[color]++;
  seen.add(fen.split(' ').slice(0, 4).join(' '));
  deck.push({ id, fen, moves, rating: Number(rating) });
  if (deck.length === 800) break;
}
if (deck.length !== 800) throw new Error('Not enough puzzles: ' + deck.length);
// Interleave varied difficulties without relying on Math.random or runtime APIs.
function order(id) {
  return [...id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
}
deck.sort((a, b) => order(a.id) - order(b.id));
writeFileSync('app/skak-dagsins/puzzles.json', '[\n' + deck.map(entry => '  ' + JSON.stringify(entry)).join(',\n') + '\n]\n');
console.log('Imported', deck.length, 'validated puzzles.');

