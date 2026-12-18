import pool from '../public/lag-dagsins/song-pool.json' with {type:'json'};
import pinned from '../app/lag-dagsins/daily-songs.json' with {type:'json'};
import { cleanTitle, normalize } from '../app/lag-dagsins/song-game.mjs';

const key = (artist, title) => normalize(artist) + '|' + normalize(cleanTitle(title));
const dayAfter = (day, n) => new Date(Date.parse(day) + n * 86400000).toISOString().slice(0,10);
const windowDays = 30;

export async function songForDay(db, day) {
  const override = await db.prepare('SELECT snapshot FROM song_overrides WHERE day = ?').bind(day).first();
  if (override) return JSON.parse(override.snapshot);
  const row = await db.prepare('SELECT snapshot FROM daily_songs WHERE day = ?').bind(day).first();
  return row ? JSON.parse(row.snapshot) : pinned[day] ?? null;
}

export async function calendar(db, today) {
  const end = dayAfter(today, windowDays);
  const rows = await db.prepare('SELECT day, snapshot FROM daily_songs WHERE day > ? AND day <= ?')
    .bind(today, end).all();
  const picks = new Map(rows.results.map(row => [row.day, JSON.parse(row.snapshot)]));
  return Array.from({length:windowDays}, (_, i) => {
    const day = dayAfter(today, i + 1);
    const song = picks.get(day) ?? pinned[day];
    return {day, title:song?.title, artist:song?.artist,
      source:picks.has(day) ? 'Automatic' : song ? 'Pinned' : 'Pending'};
  });
}

// Deezer sometimes refuses Worker requests that carry no User-Agent, so send one and retry once.
const deezerHeaders = {'User-Agent':'Mozilla/5.0 (compatible; DailySong/1.0)', Accept:'application/json'};

async function deezer(path) {
  let response;
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) await new Promise(done => setTimeout(done, 400));
    response = await fetch('https://api.deezer.com' + path, {headers:deezerHeaders, signal:AbortSignal.timeout(6500)});
    if (![403, 429].includes(response.status) && response.status < 500) break;
  }
  const endpoint = path.split('/')[1].split('?')[0];
  if (!response.ok) throw new Error('Deezer ' + endpoint + ' HTTP ' + response.status);
  const data = await response.json().catch(() => { throw new Error('Deezer ' + endpoint + ' returned invalid JSON'); });
  if (data.error) throw new Error('Deezer ' + endpoint + ' API error ' + Number(data.error.code));
  return data;
}

// Preview URLs expire. Check the audio now but store only stable metadata.
async function playable(preview) {
  const url = new URL(preview);
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.dzcdn.net')) return false;
  // Workers supports manual redirects. Reject 3xx below without following them.
  const response = await fetch(url.href, {headers:{Range:'bytes=0-0'}, redirect:'manual', signal:AbortSignal.timeout(5000)});
  const reader = response.body?.getReader();
  try {
    return response.ok && response.headers.get('content-type')?.startsWith('audio/') &&
      (await reader?.read())?.value?.length > 0;
  } finally { await reader?.cancel(); }
}

export async function getTrack(id, chartYear) {
  const t = await deezer('/track/' + id);
  if (t.id !== id || !t.readable || !t.preview || !t.artist?.name || !t.duration || !(t.title_short || t.title)) return null;
  if (!await playable(t.preview)) return null;
  let genre = null;
  if (Number.isSafeInteger(t.album?.id)) {
    try { genre = (await deezer('/album/' + t.album.id)).genres?.data?.[0]?.name ?? null; }
    catch { /* A missing genre does not prevent playback. */ }
  }
  const year = Number(t.release_date?.slice(0,4)) || chartYear || null;
  return {id, title:t.title_short || t.title, artist:t.artist.name, artistId:t.artist.id,
    seconds:t.duration, year:chartYear ? Math.min(chartYear, year) : year, genre,
    link:'https://www.deezer.com/track/' + id, cover:t.album?.cover_big ?? null, album:t.album?.title ?? null, playable:true};
}

async function lookup([title, artist, year, , , trackId]) {
  let id = trackId;
  if (!id) {
    const query = encodeURIComponent(`artist:"${artist}" track:"${title}"`);
    const {data} = await deezer('/search?q=' + query + '&limit=10');
    id = data?.find(t => t.readable && t.preview && t.artist?.name &&
      key(t.artist.name, t.title_short || t.title) === key(artist, title))?.id;
  }
  return Number.isSafeInteger(id) ? getTrack(id, year) : null;
}

// Bounded batches keep one invocation below the free Worker subrequest limit.
// A later invocation retries the first gap with a different starting point.
export async function fillSchedule(db, timestamp, choose = lookup) {
  const today = new Date(timestamp).toISOString().slice(0,10);
  const missing = (await calendar(db, today)).filter(item => !item.title);
  if (!missing.length) return {added:0, remaining:0};
  const used = new Set(), ids = new Set();
  const remember = song => { used.add(key(song.artist, song.title)); ids.add(song.id); };
  Object.values(pinned).forEach(remember);
  const overrides = await db.prepare('SELECT snapshot FROM song_overrides').all();
  for (const row of overrides.results) remember(JSON.parse(row.snapshot));
  const history = await db.prepare('SELECT song_key, track_id FROM daily_songs').all();
  for (const row of history.results) { used.add(row.song_key); ids.add(row.track_id); }

  const start = (Math.floor(timestamp / 3600000) * 137) % pool.length;
  let attempts = 0, added = 0;
  for (let i = 0; i < pool.length && attempts < 8 && added < Math.min(5, missing.length); i++) {
    const entry = pool[(start + i * 137) % pool.length];
    if (used.has(key(entry[1], entry[0]))) continue;
    attempts++;
    let song;
    try { song = await choose(entry); }
    catch (error) {
      if (attempts === 1) console.warn('Song lookup failed', error.name, error.message?.startsWith('Deezer ') ? error.message : '');
      continue;
    }
    if (!song || ids.has(song.id) || used.has(key(song.artist, song.title))) continue;
    const day = missing[added].day;
    const row = await db.prepare(`INSERT OR IGNORE INTO daily_songs(day, song_key, track_id, snapshot)
      SELECT ?, ?, ?, ? WHERE ? > date('now') RETURNING day`)
      .bind(day, key(song.artist,song.title), song.id, JSON.stringify(song), day).first();
    if (!row) break; // another run filled the slot, or the day has begun
    remember(song);
    added++;
  }
  return {added, remaining:missing.length - added};
}
