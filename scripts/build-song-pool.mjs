// Builds public/lag-dagsins/song-pool.json: every song on the yearly Deezer chart playlists, most popular first,
// as [title, artist, chart year, seconds, album id]. Used for suggestions and for comparing guesses. Run: node scripts/build-song-pool.mjs
import { writeFile, mkdir } from 'node:fs/promises';
import { API, charts, cleanTitle, normalize } from '../app/lag-dagsins/song-game.mjs';

const seen = new Map();
for (const [year, id] of Object.entries(charts)) {
  const res = await fetch(`${API}/playlist/${id}/tracks?limit=100`);
  if (!res.ok) throw new Error(`${year}: HTTP ${res.status}`);
  const { data, error } = await res.json();
  if (error || !data) throw new Error(`${year}: ${error?.message || 'no data'}`);
  for (const t of data) {
    const title = cleanTitle(t.title_short || t.title), artist = t.artist.name;
    const key = `${normalize(title)}|${normalize(artist)}`;
    const old = seen.get(key);
    // Keep the earliest chart year and the most popular release's length and album.
    if (!old || old.rank < t.rank) seen.set(key, { title, artist, rank: t.rank, year: Math.min(Number(year), old?.year ?? Infinity), seconds: t.duration, albumId: t.album.id, trackId: t.id, artistId: t.artist.id });
    else old.year = Math.min(old.year, Number(year));
  }
  await new Promise(r => setTimeout(r, 150)); // stay well under Deezer's rate limit
}
const pool = [...seen.values()].sort((a, b) => b.rank - a.rank).map(s => [s.title, s.artist, s.year, s.seconds, s.albumId, s.trackId, s.artistId]);
await mkdir('public/lag-dagsins', { recursive: true });
await writeFile('public/lag-dagsins/song-pool.json', JSON.stringify(pool));
console.log(`Wrote ${pool.length} songs.`);
