// Extend the daily puzzle schedule before it runs out: node scripts/pin-daily-songs.mjs
// Songs come from public/lag-dagsins/song-pool.json (build it with scripts/build-song-pool.mjs); a song already in the
// schedule is never picked again. Existing dates are never reassigned. Only metadata is pinned; preview URLs are fetched during play.
import { readFile, writeFile } from 'node:fs/promises';
import { API, cleanTitle, loadSong, normalize, todayKey } from '../app/lag-dagsins/song-game.mjs';

const file = new URL('../app/lag-dagsins/daily-songs.json', import.meta.url);
const scheduled = JSON.parse(await readFile(file, 'utf8'));
const pool = JSON.parse(await readFile(new URL('../public/lag-dagsins/song-pool.json', import.meta.url), 'utf8'));
const base = Date.parse(todayKey());
const day = 86400000;
const key = (artist, title) => `${normalize(artist)}|${normalize(cleanTitle(title))}`;
const used = new Set(Object.values(scheduled).map(s => key(s.artist, s.title)));
const fetchImpl = (url, options) => fetch(url, { ...options, signal: AbortSignal.timeout(7000) });
const pause = () => new Promise(resolve => setTimeout(resolve, 150)); // stay well under Deezer's rate limit

// Same date, same starting place in the pool, so a rerun picks the same songs.
function start(date) {
  let h = 2166136261;
  for (const c of date) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h % pool.length;
}

// Older pool files have no track ID; find the track by name then.
async function trackId([title, artist, , , , trackId]) {
  if (trackId) return trackId;
  const q = encodeURIComponent(`artist:"${artist}" track:"${title}"`);
  const { data } = await (await fetchImpl(`${API}/search?q=${q}&limit=10`)).json();
  return data?.find(t => key(t.artist.name, t.title_short || t.title) === key(artist, title))?.id;
}

let added = 0;
for (let i = 0; i < 29; i++) {
  const date = new Date(base + i * day).toISOString().slice(0, 10);
  if (scheduled[date]) continue;
  let song, tries = 0;
  for (let j = 0; j < pool.length && tries < 6; j++) {
    const entry = pool[(start(date) + j) % pool.length];
    if (used.has(key(entry[1], entry[0]))) continue;
    tries++;
    try {
      const id = await trackId(entry);
      const candidate = id && await loadSong(date, { fetchImpl, pick: { track: id, year: entry[2] } });
      if (candidate?.preview && !used.has(key(candidate.artist, candidate.title))) { song = candidate; break; }
    } catch (error) {
      console.warn(date, entry[0], error.message);
    } finally {
      await pause();
    }
  }
  if (!song) throw new Error(`No playable track found for ${date}; schedule left unchanged.`);
  const { date: ignored, preview, ...entry } = song;
  scheduled[date] = entry;
  used.add(key(song.artist, song.title));
  added++;
}
if (added) await writeFile(file, JSON.stringify(Object.fromEntries(Object.entries(scheduled).sort()), null, 2) + '\n');
console.log(`Pinned ${added} new puzzles. Last scheduled date: ${Object.keys(scheduled).sort().at(-1)}.`);
