// Songs come from Deezer's public API (no key; browsers call it via JSONP) and its official "Deezer Best Of" yearly
// "Top Hits" playlists, so every pick is a chart hit. Checked 2026-12-02.
export const API = 'https://api.deezer.com';
export const TOP_PER_LIST = 50; // shortcut: only the 50 highest places per year, to keep picks well known; widen if repeats show up.
export const charts = {
  1971: 10780135542, 1972: 10778757682, 1973: 10775127922, 1974: 10764131542, 1975: 10761516262, 1976: 10757717782,
  1977: 10749728262, 1978: 10745975822, 1979: 10743157762, 1980: 10727755642, 1981: 10704004302, 1982: 10702272842,
  1983: 10701318182, 1984: 10699860242, 1985: 10698676702, 1986: 10685554042, 1987: 10684010922, 1988: 10678781122,
  1989: 10133312182, 1991: 9920509622, 1992: 9920680402, 1993: 9920803062, 1994: 9927915042, 1995: 9931111742,
  1996: 9941287122, 1997: 10385482422, 1998: 10423994242, 1999: 10660130722, 2000: 11837091441, 2001: 11837090081,
  2002: 11837088801, 2003: 11837087601, 2004: 11837085661, 2005: 11837082861, 2006: 11837078821, 2007: 11837077721,
  2008: 4091244662, 2009: 5361722742, 2010: 5339620562, 2011: 5313710582, 2012: 5311155022, 2013: 5310925582,
  2014: 5310662982, 2015: 5310238702, 2016: 5310088722, 2017: 3453772742, 2018: 5132762464, 2019: 1283499335,
  2020: 3185085222, 2021: 12345421311, 2022: 12345460211, 2023: 12345467671, 2024: 13693726841, 2025: 4461060364, 2026: 2255104706,
};
// Days with a chosen song instead of a drawn one: Deezer track ID and chart year.
export const fixed = { '2026-12-02': { track: 565127, year: 2006 } };
export const MAX_GUESS_LENGTH = 100;
const years = Object.keys(charts).map(Number);

// Iceland keeps UTC all year, so the UTC calendar date is the Icelandic date.
export function todayKey(now = new Date()) { return now.toISOString().slice(0, 10); }

export function pickForDate(key) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || Number.isNaN(Date.parse(`${key}T00:00:00Z`))) throw new Error('Bad date');
  if (fixed[key]) return fixed[key];
  let h = 2166136261; // FNV-1a, so neighbouring dates land far apart
  for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const slot = h % (years.length * TOP_PER_LIST);
  const year = years[Math.floor(slot / TOP_PER_LIST)];
  return { playlist: charts[year], index: slot % TOP_PER_LIST, year };
}

// Drops featured artists and version tags; the bare form also drops any other brackets.
export function cleanTitle(title) {
  return String(title).replace(/\s*[([](feat|ft|with|featuring)\.?\s[^)\]]*[)\]]/gi, '')
    .replace(/\s+-\s+.*\b(remaster(ed)?|version|edit|mix|live|mono|stereo|single)\b.*$/i, '').trim();
}
const bareTitle = title => cleanTitle(title).replace(/\s*[([][^)\]]*[)\]]/g, '').trim();

export function normalize(text) {
  return String(text).slice(0, MAX_GUESS_LENGTH).toLocaleLowerCase('is')
    .replace(/þ/g, 'th').replace(/ð/g, 'd').replace(/æ/g, 'ae').replace(/&/g, ' and ').replace(/['’`]/g, '')
    .normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

function sameArtist(guess, song) {
  if (guess.artistId != null && song.artistId != null) return String(guess.artistId) === String(song.artistId);
  const artist = normalize(guess.artist || '');
  return Boolean(artist) && artist === normalize(song.artist || '');
}

export function isCorrect(guess, song, selection = null) {
  if (selection && !sameArtist(selection, song)) return false;
  const g = normalize(guess);
  return g !== '' && (g === normalize(cleanTitle(song.title)) || g === normalize(bareTitle(song.title)));
}

export function duration(seconds) { return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; }

const initials = text => text.split(/\s+/).map(w => (w.match(/[\p{L}\p{N}]/u) || [w[0]])[0].toLocaleUpperCase('is'));

// Title with hidden letters; punctuation and spaces always show.
// level 0: every letter hidden, 1: first letter of each word, 2: also every other letter.
export function maskTitle(title, level) {
  return cleanTitle(title).split(' ').map(word => {
    let i = 0;
    return [...word].map(c => {
      if (!/[\p{L}\p{N}]/u.test(c)) return c;
      const show = (level >= 1 && i === 0) || (level >= 2 && i % 2 === 0);
      i++;
      return show ? c : '_';
    }).join('');
  }).join(' ');
}

// Vague to specific. Audio and cover steps are dropped when Deezer has no preview or cover.
export function hintSteps(song) {
  const audio = seconds => song.preview ? [{ kind: 'audio', seconds, label: `Hlusta á ${seconds} sekúndur` }] : [];
  const cover = (blur, label) => song.cover ? [{ kind: 'cover', blur, label }] : [];
  return [
    ...audio(2),
    { kind: 'board', level: 0, label: 'Sjá hvað titillinn er langur' },
    ...cover(28, 'Sjá plötuumslagið'),
    { kind: 'text', label: 'Upphafsstafir flytjandans', value: initials(song.artist).join('. ') + '.' },
    ...audio(5),
    { kind: 'board', level: 1, label: 'Fyrstu stafir í titlinum' },
    ...cover(10, 'Skýrari mynd'),
    { kind: 'text', label: 'Flytjandi', value: song.artist },
    ...audio(10),
    { kind: 'board', level: 2, label: 'Fleiri stafir' },
  ];
}

export const ENDLESS_HINTS = 10; // per endless run, not per song
export const ENDLESS_TRIES = 6; // guesses per song in endless play; hints there cost no guesses

// Hints come in groups revealed by one press. Daily: the long ladder, one step per press.
// Endless: three strong groups that together should be enough without giving the title away.
export function hintGroups(song, endless = false) {
  if (!endless) return hintSteps(song).map(step => ({ label: step.label, items: [step] }));
  const keep = items => items.filter(i => (i.kind !== 'audio' || song.preview) && (i.kind !== 'cover' || song.cover));
  return [
    { label: song.preview ? 'Flytjandi og hljóðbrot' : 'Sjá flytjanda', items: keep([{ kind: 'text', label: 'Flytjandi', value: song.artist }, { kind: 'audio', seconds: 5, label: 'Hlusta á 5 sekúndur' }]) },
    { label: song.cover ? 'Stafir í titlinum og plötuumslag' : 'Sjá fyrstu stafi', items: keep([{ kind: 'board', level: 1, label: 'Fyrstu stafir í titlinum' }, { kind: 'cover', blur: 8, label: 'Plötuumslag, óskýrt' }]) },
    { label: song.preview ? 'Fleiri stafir og meira af laginu' : 'Sjá fleiri stafi', items: keep([{ kind: 'board', level: 2, label: 'Fleiri stafir' }, { kind: 'audio', seconds: 10, label: 'Hlusta á 10 sekúndur' }]) },
  ];
}

// One insertion, deletion, substitution, or adjacent transposition. Only used for suggestions.
function oneEdit(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) return oneEdit(b, a);
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

const compact = text => text.replaceAll(' ', '');
const exactSearch = (query, title, artist) => query === title ||
  (artist && (query === `${title} ${artist}` || query === `${artist} ${title}`));

function suggestionScore(q, queryWords, t, a) {
  if (exactSearch(q, t, a)) return 0;
  if (t.startsWith(q)) return 1;
  if (a === q) return 2;
  if (a.startsWith(q) || `${a} ${t}`.startsWith(q)) return 3;
  const words = `${t} ${a}`.split(' ').filter(Boolean);
  if (queryWords.every(token => words.some(word => word.startsWith(token)))) return 4;
  if (q.length >= 3 && (t.includes(q) || a.includes(q) || [t, a].some(text => compact(text).includes(compact(q))))) return 5;
  // Try one typo in a complete word, or in the typed prefix of a longer word.
  let edits = 0;
  for (const token of queryWords) {
    if (words.some(word => word.startsWith(token))) continue;
    if (token.length < 4 || ++edits > 1 ||
        !words.some(word => oneEdit(token, word) || oneEdit(token, word.slice(0, token.length)))) return -1;
  }
  return edits ? 6 : -1;
}

// Rank [title, artist, year?, seconds?, albumId?, trackId?, artistId?] for autocomplete.
export function suggest(query, songs, limit = 8) {
  const q = normalize(query);
  if (!q) return [];
  const queryWords = q.split(' ');
  const seen = new Set(), ranked = [];
  for (const [title, artist, year, seconds, albumId, trackId, artistId] of songs) {
    const t = normalize(title), a = normalize(artist), key = `${t}|${a}`;
    if (!t || seen.has(key)) continue;
    const score = suggestionScore(q, queryWords, t, a);
    if (score < 0) continue;
    seen.add(key);
    ranked.push({ title, artist, year, seconds, albumId, trackId, artistId, score });
  }
  return ranked.sort((x, y) => x.score - y.score).slice(0, limit); // stable: earlier (more popular) songs stay ahead
}

async function getJson(fetchImpl, path, signal) {
  const res = await fetchImpl(`${API}${path}`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || 'Deezer error');
  return data;
}

// pick: optional { track, year } to load a chosen Deezer track instead of the date's draw (used by the pin script).
export async function loadSong(key, { fetchImpl = fetch, signal, snapshot, pick: chosen } = {}) {
  if (snapshot) {
    // Metadata and answer stay fixed; the provider's preview URL can expire.
    const track = await getJson(fetchImpl, `/track/${snapshot.id}`, signal).catch(error => {
      if (signal?.aborted) throw error;
      return null;
    });
    return { ...snapshot, date: key, preview: track?.preview || null, playable: Boolean(track?.readable),
      artistId: snapshot.artistId ?? track?.artist?.id };
  }
  const pick = chosen ?? pickForDate(key);
  let id = pick.track;
  if (!id) {
    const list = await getJson(fetchImpl, `/playlist/${pick.playlist}/tracks?index=${pick.index}&limit=1`, signal);
    if (!list.data?.[0]) throw new Error('Empty playlist');
    id = list.data[0].id;
  }
  let track = await getJson(fetchImpl, `/track/${id}`, signal);
  if (!track.readable || !track.preview) {
    // Same song from another release that plays here, so everyone still gets the same title.
    const q = encodeURIComponent(`artist:"${track.artist.name}" track:"${bareTitle(track.title_short || track.title)}"`);
    const alternatives = await getJson(fetchImpl, `/search?q=${q}&limit=10`, signal).catch(error => {
      if (signal?.aborted) throw error;
      return null;
    });
    const found = alternatives?.data?.find(t => t.readable && (!track.readable || t.preview) &&
      normalize(bareTitle(t.title_short || t.title)) === normalize(bareTitle(track.title_short || track.title)) &&
      sameArtist({ artist: t.artist?.name, artistId: t.artist?.id }, { artist: track.artist.name, artistId: track.artist.id }));
    if (found) track = { ...track, id: found.id, readable: true, preview: found.preview };
  }
  const album = await getJson(fetchImpl, `/album/${track.album.id}`, signal).catch(() => null);
  const released = Number(String(track.release_date || album?.release_date || '').slice(0, 4)) || pick.year;
  return {
    date: key,
    id: track.id,
    title: track.title_short || track.title,
    artist: track.artist.name,
    ...(track.artist.id != null && { artistId: track.artist.id }),
    seconds: track.duration,
    // Compilations carry later dates than the original release, so take the earlier of album and chart year.
    year: Math.min(released, pick.year),
    genre: album?.genres?.data?.[0]?.name || null,
    link: track.link,
    preview: track.preview || null,
    cover: track.album.cover_big || track.album.cover_xl || null,
    album: track.album.title || null,
    playable: Boolean(track.readable),
  };
}

export const MAX_TRIES = 10; // wrong guesses and hints both use a try
export const FIRST_DATE = '2026-01-01';
const DAY_MS = 86400000;
const SHARE_URL = 'https://solvihrafn.is/lag-dagsins/';
const SHARE_SQUARES = { match: '🟩', close: '🟨', miss: '⬛', unknown: '⬜' };

export function isPlayableDate(date, today) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= FIRST_DATE && date <= today &&
    new Date(`${date}T00:00:00Z`).toJSON()?.slice(0, 10) === date;
}

export function shareRows({ guesses, shown, actions }) {
  // Legacy saves only kept totals, so the earlier placement of those hints is unknown.
  const order = actions ?? [
    ...guesses.map(() => 'guess'),
  ];
  let index = 0;
  return order.map(action => {
    if (action === 'hint') return '💡';
    if (action.startsWith('legacy:')) return `💡 ×${action.slice(7)}`;
    const guess = guesses[index++];
    if (guess?.correct) return SHARE_SQUARES.match.repeat(4);
    if (guess?.pending) return '⏳';
    const result = guess?.result;
    return [result?.artist, result?.year?.state, result?.seconds?.state, result?.genre]
      .map(state => SHARE_SQUARES[state] ?? SHARE_SQUARES.unknown).join('');
  }).concat(actions == null && shown ? [`💡 ×${shown}`] : []);
}

export function formatShareResult({ date, guesses, shown, actions, solved = true, endlessRound, en = false }) {
  const endless = endlessRound != null;
  const url = en ? 'https://solvihrafn.is/daily-song/' : SHARE_URL;
  const grid = shareRows({ guesses, shown, actions });
  if (endless) {
    // Reaching the next song means every previous song in this run was solved.
    const score = endlessRound - (solved ? 0 : 1);
    const label = en ? 'Daily Song Guess · Endless · ' + score + ' correct' : `Lag dagsins · Endalaust · ${score} ${score === 1 ? 'lag' : 'lög'} rétt`;
    return [label, ...(grid.length ? [`${en ? 'Song' : 'Lag'} ${endlessRound} · ${solved ? guesses.length : 'X'}/${ENDLESS_TRIES}`, ...grid] : []), '', url].join('\n');
  }
  const label = `${en ? 'Daily Song Guess' : 'Lag dagsins'} #${1 + (Date.parse(date) - Date.parse(FIRST_DATE)) / DAY_MS} · ${date.split('-').reverse().join('.')}`;
  const used = guesses.length + shown;
  return [`${label} · ${solved ? used : 'X'}/${MAX_TRIES}`, ...grid, '', `${url}?date=${date}`].join('\n');
}

// How a guessed song relates to the answer. 'up' means the answer is newer/longer than the guess.
export function compareGuess(guess, song) {
  const near = (a, b, same, close) => a == null || b == null ? { state: 'unknown' }
    : Math.abs(a - b) <= same ? { state: 'match' }
    : { state: Math.abs(a - b) <= close ? 'close' : 'miss', dir: b > a ? 'up' : 'down' };
  return {
    artist: !guess.artist || !song.artist ? 'unknown' : sameArtist(guess, song) ? 'match' : 'miss',
    year: near(guess.year, song.year, 0, 3),
    seconds: near(guess.seconds, song.seconds, 5, 20),
    genre: !guess.genre || !song.genre ? 'unknown' : normalize(guess.genre) === normalize(song.genre) ? 'match' : 'miss',
  };
}

// Earliest release year of a release group with exactly this title (usually the single). Null when unsure or offline.
export async function singleYear(title, artist, fetchImpl = fetch) {
  try {
    const q = encodeURIComponent(`releasegroup:"${title.replace(/"/g, '')}" AND artist:"${artist.replace(/"/g, '')}"`);
    const res = await fetchImpl(`https://musicbrainz.org/ws/2/release-group?fmt=json&limit=10&query=${q}`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const years = ((await res.json())['release-groups'] || [])
      .filter(g => g.score >= 90 && normalize(g.title) === normalize(title))
      .map(g => Number(String(g['first-release-date'] || '').slice(0, 4))).filter(y => y > 0);
    return years.length ? Math.min(...years) : null;
  } catch { return null; }
}

export function trackSuggestion(track) {
  return [cleanTitle(track.title_short || track.title), track.artist.name, null, track.duration, track.album?.id, track.id, track.artist.id];
}

export async function lookupGuess(text, pool, { fetchImpl = fetch, signal } = {}) {
  const n = normalize(text);
  if (!n) return { candidate: null, options: [] };
  const exact = songs => suggest(text, songs, Infinity).filter(s => exactSearch(n, normalize(s.title), normalize(s.artist)));
  const local = exact(pool);
  if (local.length) return { candidate: local.length === 1 ? local[0] : null, options: local };
  const remote = (await getJson(fetchImpl, `/search?q=${encodeURIComponent(text.slice(0, MAX_GUESS_LENGTH))}&limit=12`, signal)).data || [];
  const options = exact(remote.map(trackSuggestion));
  return { candidate: options.length === 1 ? options[0] : null, options };
}

export async function resolveGuess(text, pick, pool, { fetchImpl = fetch, mbFetch = fetch, signal } = {}) {
  const c = pick && normalize(pick.title) === normalize(text) ? pick : (await lookupGuess(text, pool, { fetchImpl, signal })).candidate;
  if (!c) return null;
  const [album, single] = await Promise.all([
    c.albumId ? getJson(fetchImpl, `/album/${c.albumId}`, signal).catch(() => null) : null,
    // Off-chart songs often only exist on Deezer as remasters, so also ask MusicBrainz when the single came out.
    c.year ? null : singleYear(c.title, c.artist, mbFetch),
  ]);
  const years = [Number(String(album?.release_date || '').slice(0, 4)), c.year, single].filter(y => y > 0);
  return {
    title: c.title,
    artist: c.artist,
    ...(c.artistId != null && { artistId: c.artistId }),
    ...(c.trackId != null && { trackId: c.trackId }),
    year: years.length ? Math.min(...years) : null,
    seconds: c.seconds ?? null,
    genre: album?.genres?.data?.[0]?.name || null,
  };
}
