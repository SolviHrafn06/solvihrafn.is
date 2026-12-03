// Extend the daily puzzle schedule before it runs out: node scripts/pin-daily-songs.mjs
// Existing dates are never reassigned. Only metadata is pinned; preview URLs are fetched during play.
import { readFile, writeFile } from 'node:fs/promises';
import { loadSong, normalize, todayKey } from '../app/lag-dagsins/song-game.mjs';

const file = new URL('../app/lag-dagsins/daily-songs.json', import.meta.url);
const scheduled = JSON.parse(await readFile(file, 'utf8'));
const base = Date.parse(todayKey());
const day = 86400000;
const key = song => `${normalize(song.artist)}|${normalize(song.title)}`;
const used = new Set(Object.values(scheduled).map(key));
const fetchImpl = (url, options) => fetch(url, { ...options, signal: AbortSignal.timeout(7000) });
let added = 0;

for (let i = 0; i < 29; i++) {
  const date = new Date(base + i * day).toISOString().slice(0, 10);
  if (scheduled[date]) continue;
  let song;
  for (let j = 0; j < 6; j++) {
    const seed = new Date(base + (i + j * 119) * day).toISOString().slice(0, 10);
    try {
      const candidate = await loadSong(seed, { fetchImpl });
      if (candidate.preview && !used.has(key(candidate))) { song = candidate; break; }
    } catch (error) {
      console.warn(date, error.message);
    } finally {
      await new Promise(resolve => setTimeout(resolve, 150));
    }
  }
  if (!song) throw new Error(`No playable track found for ${date}; schedule left unchanged.`);
  const { date: ignored, preview, ...entry } = song;
  scheduled[date] = entry;
  used.add(key(song));
  added++;
}
if (added) await writeFile(file, JSON.stringify(Object.fromEntries(Object.entries(scheduled).sort()), null, 2) + '\n');
console.log(`Pinned ${added} new puzzles. Last scheduled date: ${Object.keys(scheduled).sort().at(-1)}.`);
