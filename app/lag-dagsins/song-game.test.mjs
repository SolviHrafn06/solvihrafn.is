import test from 'node:test';
import assert from 'node:assert/strict';
import { pickForDate, todayKey, normalize, isCorrect, cleanTitle, hintSteps, maskTitle, suggest, duration, compareGuess, resolveGuess, MAX_TRIES, hintGroups, ENDLESS_HINTS, ENDLESS_TRIES, loadSong, charts, TOP_PER_LIST, MAX_GUESS_LENGTH, formatShareResult, isPlayableDate, lookupGuess } from './song-game.mjs';

test('share result uses comparison squares and counts hints without revealing songs', () => {
  const result = formatShareResult({ date: '2026-01-02', shown: 2, guesses: [
    { text: 'Hidden wrong song', result: { artist: 'match', year: { state: 'close' }, seconds: { state: 'miss' }, genre: 'unknown' } },
    { text: 'Unknown guess' },
    { text: 'Hidden answer', correct: true },
  ] });
  assert.equal(result, 'Lag dagsins #2 · 02.01.2026 · 5/10\n🟩🟨⬛⬜\n⬜⬜⬜⬜\n🟩🟩🟩🟩\n💡 ×2\n\nhttps://solvihrafn.is/lag-dagsins/?date=2026-01-02');
});

test('endless sharing reports the round without treating hints as guesses or leaking its seed', () => {
  assert.equal(formatShareResult({ date: '2078-10-19', shown: 1, endlessRound: 3, guesses: [{ correct: true }] }),
    'Lag dagsins · Endalaust · 3 lög rétt\nLag 3 · 1/6\n🟩🟩🟩🟩\n💡 ×1\n\nhttps://solvihrafn.is/lag-dagsins/');
});

test('share grid keeps paid actions in order, distinguishes pending and marks losses', () => {
  const text = formatShareResult({ date: '2026-12-03', guesses: [{ pending: true }, {}], shown: 1,
    actions: ['guess', 'hint', 'guess'], solved: false });
  assert.match(text, /X\/10\n⏳\n💡\n⬜⬜⬜⬜/);
});

test('Endless sharing leads with the run score even when the last round has no guesses', () => {
  assert.equal(formatShareResult({ date: '2078-10-19', shown: 0, endlessRound: 2, solved: false, guesses: [] }),
    'Lag dagsins · Endalaust · 1 lag rétt\n\nhttps://solvihrafn.is/lag-dagsins/');
  assert.match(formatShareResult({ date: '2078-10-19', shown: 0, endlessRound: 1, solved: false, guesses: [] }), /0 lög rétt/);
});

test('Endless hint labels reflect missing media', () => {
  const song = { title: 'A Song', artist: 'An Artist' };
  assert.deepEqual(hintGroups(song, true).map(h => h.label), ['Sjá flytjanda', 'Sjá fyrstu stafi', 'Sjá fleiri stafi']);
  const withCover = hintGroups({ ...song, cover: 'cover.jpg' }, true);
  assert.match(withCover[1].label, /plötuumslag/);
  assert.doesNotMatch(withCover[0].label, /hljóð/);
  const withAudio = hintGroups({ ...song, preview: 'clip.mp3' }, true);
  assert.match(withAudio[0].label, /hljóðbrot/);
  assert.doesNotMatch(withAudio[1].label, /plötuumslag/);
});

test('shared dates accept only playable calendar days', () => {
  const today = '2026-02-28';
  for (const date of [null, '', '2025-12-31', '2026-02-29', '2026-03-01', '2026-2-01']) assert.ok(!isPlayableDate(date, today));
  assert.ok(isPlayableDate('2026-01-01', today));
  assert.ok(isPlayableDate(today, today));
});

test('daily pick is stable, varies by day and stays in range', () => {
  assert.deepEqual(pickForDate('2026-12-03'), pickForDate('2026-12-03'));
  const picks = new Set();
  for (let d = 1; d <= 60; d++) {
    const key = new Date(Date.UTC(2027, 0, d)).toISOString().slice(0, 10);
    const p = pickForDate(key);
    assert.equal(charts[p.year], p.playlist);
    assert.ok(p.index >= 0 && p.index < TOP_PER_LIST);
    picks.add(`${p.playlist}:${p.index}`);
  }
  assert.ok(picks.size > 50, 'two months should rarely repeat');
});

test('2026-12-02 is SexyBack', () => assert.deepEqual(pickForDate('2026-12-02'), { track: 565127, year: 2006 }));

test('bad dates are rejected', () => {
  for (const bad of ['', '2026-13-01', '2026-1-1', 'tomorrow', '2026-12-02T00:00']) assert.throws(() => pickForDate(bad));
});

test('date rolls over at UTC (Icelandic) midnight', () => {
  assert.equal(todayKey(new Date('2026-12-02T23:59:59Z')), '2026-12-02');
  assert.equal(todayKey(new Date('2026-12-03T00:00:00Z')), '2026-12-03');
});

test('guess normalization: case, accents, punctuation, Icelandic letters', () => {
  assert.equal(normalize("  Don't  Stop—Believin'! "), 'dont stop believin');
  assert.equal(normalize('Hoppípolla'), 'hoppipolla');
  assert.equal(normalize('Þú og ég'), 'thu og eg');
  assert.equal(normalize('x'.repeat(500)).length, MAX_GUESS_LENGTH);
});

test('right and wrong guesses', () => {
  const song = { title: 'SexyBack (feat. Timbaland)', artist: 'Justin Timberlake' };
  assert.ok(isCorrect('sexyback', song));
  assert.ok(isCorrect('SexyBack!', song));
  assert.ok(!isCorrect('sexy back', song));
  assert.ok(!isCorrect('', song));
  assert.ok(!isCorrect('   ', song));
  assert.ok(!isCorrect('Justin Timberlake', song));
  const brackets = { title: "Don't You (Forget About Me)" };
  assert.ok(isCorrect("don't you (forget about me)", brackets));
  assert.ok(isCorrect('dont you', brackets));
  assert.equal(cleanTitle('Live Is Life (Digitally Remastered) - Single Version'), 'Live Is Life (Digitally Remastered)');
});

test('hint ladder goes from vague to specific and skips audio without a preview', () => {
  const song = { title: 'SexyBack (feat. Timbaland)', artist: 'Justin Timberlake', preview: 'x.mp3', cover: 'c.jpg' };
  const steps = hintSteps(song);
  assert.deepEqual(steps.map(s => s.kind), ['audio', 'board', 'cover', 'text', 'audio', 'board', 'cover', 'text', 'audio', 'board']);
  assert.deepEqual(steps.filter(s => s.kind === 'audio').map(s => s.seconds), [2, 5, 10]);
  assert.deepEqual(steps.filter(s => s.kind === 'cover').map(s => s.blur), [28, 10]);
  assert.equal(steps[3].value, 'J. T.');
  assert.equal(steps[7].value, 'Justin Timberlake');
  assert.ok(!hintSteps({ ...song, preview: null }).some(s => s.kind === 'audio'));
  assert.ok(!hintSteps({ ...song, cover: null }).some(s => s.kind === 'cover'));
});

test('title board hides letters progressively, keeps punctuation', () => {
  assert.equal(maskTitle('SexyBack (feat. Timbaland)', 0), '________');
  assert.equal(maskTitle('SexyBack (feat. Timbaland)', 1), 'S_______');
  assert.equal(maskTitle('SexyBack (feat. Timbaland)', 2), 'S_x_B_c_');
  assert.equal(maskTitle("Don't You (Forget About Me)", 0), "___'_ ___ (______ _____ __)");
  assert.equal(maskTitle("Don't You (Forget About Me)", 1), "D__'_ Y__ (F_____ A____ M_)");
});

test('suggestions: title prefix first, then artist, popularity order kept, deduped', () => {
  const pool = [['Starboy', 'The Weeknd'], ['Love Yourself', 'Justin Bieber'], ['Sorry', 'Justin Bieber'], ['Sorry', 'Justin Bieber'], ['Mr. Brightside', 'The Killers'], ['Stay', 'The Kid LAROI']];
  assert.deepEqual(suggest('s', pool).map(s => s.title), ['Starboy', 'Sorry', 'Stay']);
  assert.deepEqual(suggest('justin bieber', pool).map(s => s.title), ['Love Yourself', 'Sorry']);
  assert.deepEqual(suggest('bright', pool).map(s => s.title), ['Mr. Brightside']);
  assert.deepEqual(suggest('', pool), []);
  assert.equal(suggest('s', Array.from({ length: 20 }, (_, i) => ['S' + i, 'x'])).length, 8);
});

test('autocomplete ranks exact titles first and finds combined title/artist, accents and typos', () => {
  const songs = [
    ['All the Small Things (Live)', 'blink-182'],
    ['All the Small Things', 'blink-182'],
    ['Hoppípolla', 'Sigur Rós'],
    ['First Date', 'blink-182'],
    ['Small World', 'Nas'],
  ];
  assert.equal(suggest('all the small things', songs)[0].title, 'All the Small Things');
  assert.equal(suggest('blink 182 all the small things', songs)[0].title, 'All the Small Things');
  assert.equal(suggest('small things blink', songs)[0].title, 'All the Small Things (Live)');
  assert.equal(suggest('hoppipolla sigur ros', songs)[0].title, 'Hoppípolla');
  assert.equal(suggest('saml thigns', songs).length, 0, 'only one typo is tolerated');
  assert.ok(suggest('small thigns', songs).some(s => s.title === 'All the Small Things'));
  assert.equal(suggest('blink182', songs)[0].artist, 'blink-182');
});

test('only exact combined searches can resolve without selecting a suggestion', async () => {
  const songs = [['All the Small Things', 'blink-182'], ['Small World', 'Nas']];
  const missing = async () => ({ ok: true, json: async () => ({ data: [] }) });
  assert.equal((await lookupGuess('All the Small Things - Blink-182', songs)).candidate.title, 'All the Small Things');
  assert.equal((await lookupGuess('all the small thigns', songs, { fetchImpl: missing })).candidate, null);
});

test('duration', () => { assert.equal(duration(242), '4:02'); assert.equal(duration(65), '1:05'); });

const respond = data => ({ ok: true, json: async () => data });
function fixture(routes) {
  const calls = [];
  const fetchImpl = async url => { calls.push(url); const hit = Object.entries(routes).find(([k]) => url.includes(k)); if (!hit) throw new Error(`unexpected ${url}`); return respond(hit[1]); };
  return { fetchImpl, calls };
}
const track = { id: 565127, title: 'SexyBack (feat. Timbaland)', title_short: 'SexyBack (feat. Timbaland)', artist: { name: 'Justin Timberlake' }, duration: 242, release_date: '2006-09-08', album: { id: 73561, title: 'FutureSex/LoveSounds', cover_xl: 'https://cdn.example/cover.jpg' }, link: 'https://www.deezer.com/track/565127', readable: true };

test('loadSong builds the puzzle from Deezer data', async () => {
  const { fetchImpl } = fixture({ '/track/565127': track, '/album/73561': { release_date: '2006-09-08', genres: { data: [{ name: 'Pop' }] } } });
  const song = await loadSong('2026-12-02', { fetchImpl });
  assert.deepEqual(song, { date: '2026-12-02', id: 565127, title: 'SexyBack (feat. Timbaland)', artist: 'Justin Timberlake', seconds: 242, year: 2006, genre: 'Pop', link: 'https://www.deezer.com/track/565127', preview: null, cover: 'https://cdn.example/cover.jpg', album: 'FutureSex/LoveSounds', playable: true });
});

test('loadSong: compilation date does not override chart year, missing album is tolerated', async () => {
  const { fetchImpl } = fixture({ '/track/565127': { ...track, release_date: '2016-01-01' }, '/album/': { error: { message: 'no data' } } });
  const song = await loadSong('2026-12-02', { fetchImpl });
  assert.equal(song.year, 2006);
  assert.equal(song.genre, null);
});

test('loadSong swaps an unplayable release for a playable one of the same song', async () => {
  const { fetchImpl, calls } = fixture({ '/track/565127': { ...track, readable: false }, '/search?': { data: [{ id: 1, readable: true, title: 'Unrelated', artist: track.artist }, { ...track, id: 2, readable: true, preview: 'alt.mp3' }] }, '/album/': {} });
  const song = await loadSong('2026-12-02', { fetchImpl });
  assert.equal(song.id, 2);
  assert.ok(song.playable);
  assert.match(decodeURIComponent(calls.find(c => c.includes('/search?'))), /track:"SexyBack"/);
});

test('loadSong loads a chosen track instead of the date draw', async () => {
  const { fetchImpl, calls } = fixture({ '/track/565127': track, '/album/': {} });
  const song = await loadSong('2027-01-05', { fetchImpl, pick: { track: 565127, year: 2006 } });
  assert.equal(song.id, 565127);
  assert.equal(song.year, 2006);
  assert.ok(!calls.some(c => c.includes('/playlist/')));
});

test('loadSong reads a drawn playlist slot and surfaces HTTP errors', async () => {
  const key = '2027-01-05';
  const { playlist, index } = pickForDate(key);
  const { fetchImpl, calls } = fixture({ [`/playlist/${playlist}/tracks?index=${index}&limit=1`]: { data: [{ id: 565127 }] }, '/track/565127': track, '/album/': {} });
  await loadSong(key, { fetchImpl });
  assert.ok(calls[0].includes(`/playlist/${playlist}/`));
  await assert.rejects(loadSong(key, { fetchImpl: async () => ({ ok: false, status: 503 }) }), /HTTP 503/);
});

test('guess comparison: artist, year, length and genre with direction', () => {
  const answer = { artist: 'Justin Timberlake', year: 2006, seconds: 242, genre: 'Pop' };
  assert.deepEqual(compareGuess({ artist: 'Justin Timberlake', year: 2006, seconds: 245, genre: 'Pop' }, answer),
    { artist: 'match', year: { state: 'match' }, seconds: { state: 'match' }, genre: 'match' });
  assert.deepEqual(compareGuess({ artist: 'Nirvana', year: 1991, seconds: 301, genre: 'Rock' }, answer),
    { artist: 'miss', year: { state: 'miss', dir: 'up' }, seconds: { state: 'miss', dir: 'down' }, genre: 'miss' });
  assert.deepEqual(compareGuess({ artist: 'Justin Timberlake & Timbaland', year: 2008, seconds: 230, genre: null }, answer),
    { artist: 'miss', year: { state: 'close', dir: 'down' }, seconds: { state: 'close', dir: 'up' }, genre: 'unknown' });
  assert.equal(compareGuess({ artist: '', year: null, seconds: null }, answer).year.state, 'unknown');
  assert.equal(MAX_TRIES, 10);
});

test('resolveGuess prefers the picked suggestion, then the chart pool, then Deezer search', async () => {
  const album = { release_date: '1991-09-24', genres: { data: [{ name: 'Rock' }] } };
  const pool = [['Smells Like Teen Spirit', 'Nirvana', 1992, 301, 77]];
  const a = fixture({ '/album/77': album });
  assert.deepEqual(await resolveGuess('smells like teen spirit', null, pool, { fetchImpl: a.fetchImpl, mbFetch: async () => { throw new Error('should not be called for chart songs'); } }),
    { title: 'Smells Like Teen Spirit', artist: 'Nirvana', year: 1991, seconds: 301, genre: 'Rock' });
  assert.equal(a.calls.length, 1, 'pool hit needs only the album lookup');

  const pick = { title: 'Smells Like Teen Spirit', artist: 'Cover Band', year: null, seconds: 200, albumId: 9 };
  const b = fixture({ '/album/9': {} });
  assert.equal((await resolveGuess('Smells like teen spirit', pick, pool, { fetchImpl: b.fetchImpl, mbFetch: async () => ({ ok: false }) })).artist, 'Cover Band');

  const c = fixture({ '/search?': { data: [{ title_short: 'Other', artist: { name: 'X' }, duration: 1, album: { id: 1 } }, { title_short: 'Obscure Song (feat. Y)', artist: { name: 'Z' }, duration: 180, album: { id: 5 } }] }, '/album/5': { release_date: '2019-01-01', genres: { data: [] } } });
  const mb = fixture({ 'musicbrainz.org': { 'release-groups': [{ score: 100, title: 'Obscure Song', 'first-release-date': '1994-03-01' }, { score: 100, title: 'Obscure Song (live)', 'first-release-date': '1990' }, { score: 50, title: 'Obscure Song', 'first-release-date': '1980' }] } });
  assert.deepEqual(await resolveGuess('obscure song', null, pool, { fetchImpl: c.fetchImpl, mbFetch: mb.fetchImpl }),
    { title: 'Obscure Song', artist: 'Z', year: 1994, seconds: 180, genre: null }, 'remaster year is beaten by the earlier single');
  const offline = async () => { throw new Error('offline'); };
  assert.equal((await resolveGuess('obscure song', null, pool, { fetchImpl: c.fetchImpl, mbFetch: offline })).year, 2019);
  assert.equal(mb.calls.length, 1);

  const d = fixture({ '/search?': { data: [] } });
  assert.equal(await resolveGuess('nothing at all', null, [], { fetchImpl: d.fetchImpl, mbFetch: offline }), null);
});

test('artist comparison rejects substring matches and prefers artist IDs', () => {
  const song = { artist: 'Queen', artistId: 2, title: 'Song' };
  assert.equal(compareGuess({ artist: 'Queens of the Stone Age' }, song).artist, 'miss');
  assert.equal(compareGuess({ artist: 'Different display name', artistId: 2 }, song).artist, 'match');
  assert.ok(!isCorrect('Song', song, { artist: 'Queen', artistId: 3 }));
  assert.ok(isCorrect('Song', song));
});

test('lookup rejects unrelated search hits and asks players to disambiguate same-title tracks', async () => {
  const stub = fixture({ '/search?': { data: [{ title: 'Close enough', artist: { name: 'Artist' } }] } });
  assert.equal((await lookupGuess('Definitely another song', [], { fetchImpl: stub.fetchImpl })).candidate, null);
  const ambiguous = await lookupGuess('One', [['One', 'U2'], ['One', 'Metallica']]);
  assert.equal(ambiguous.candidate, null);
  assert.deepEqual(ambiguous.options.map(x => x.artist), ['U2', 'Metallica']);
});

test('pinned answer keeps its metadata if Deezer is down', async () => {
  const cached = { id: 321, artist: 'Artist', title: 'Old choice', year: 2002 };
  const fail = async () => { throw new Error('offline'); };
  const result = await loadSong('2026-12-03', { snapshot: cached, fetchImpl: fail });
  assert.equal(result.title, 'Old choice');
  assert.equal(result.preview, null);
  const fresh = fixture({ '/track/321': { title: 'New title', readable: true, preview: 'new.mp3', artist: { id: 55 } } });
  const updated = await loadSong('2026-12-03', { snapshot: cached, fetchImpl: fresh.fetchImpl });
  assert.equal(updated.title, 'Old choice');
  assert.equal(updated.preview, 'new.mp3');
  assert.equal(updated.artistId, 55);
  assert.equal(fresh.calls.length, 1);
});

test('hint groups: daily is one step per press, endless is three strong groups', () => {
  const song = { title: 'SexyBack', artist: 'Justin Timberlake', preview: 'x.mp3', cover: 'c.jpg' };
  assert.equal(hintGroups(song).length, hintSteps(song).length);
  const groups = hintGroups(song, true);
  assert.equal(groups.length, 3);
  assert.deepEqual(groups.map(g => g.items.map(i => i.kind)), [['text', 'audio'], ['board', 'cover'], ['board', 'audio']]);
  assert.equal(groups[0].items[0].value, 'Justin Timberlake');
  assert.deepEqual(hintGroups({ ...song, preview: null, cover: null }, true).map(g => g.items.map(i => i.kind)), [['text'], ['board'], ['board']]);
  assert.equal(ENDLESS_HINTS, 10);
  assert.equal(ENDLESS_TRIES, 6);
});
