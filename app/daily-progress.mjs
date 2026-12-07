import {newSeparateEnglish} from './daily-fifty/catalog.mjs';
import {readWikiRun, wikiResumeKey} from './wiki-hlaup/resume.mjs';
import { MAX_TRIES } from './lag-dagsins/song-game.mjs';
import { dailyGames } from './daily-catalog.js';

export const dailyOrder = dailyGames.map(game => game.id);
const separateWordGames = ['scrambles','missing','ladder',...newSeparateEnglish];
const progressIds = [...dailyOrder, 'slang', 'word-groups', ...separateWordGames.map(id => id + '-en')];
export const statusLabels = { new: 'Óspilað', started: 'Í gangi', solved: 'Leyst', ended: 'Lokið' };
const parse = value => { try { return JSON.parse(value); } catch { return null; } };

export function readDailyStatuses(storage, date) {
  const status = Object.fromEntries(progressIds.map(id => [id, 'new']));
  if (!storage) return status;
  const rank = { new: 0, started: 1, ended: 2, solved: 3 };
  const record = (id, value) => { if (rank[value] > rank[status[id]]) status[id] = value; };
  const lag = parse(storage.getItem('lag-dagsins:' + date));
  const guesses = Array.isArray(lag?.guesses) ? lag.guesses.length : 0;
  const shown = Number.isFinite(lag?.shown) ? lag.shown : 0;
  if (lag?.solved) record('lag', 'solved');
  else if (lag?.gaveUp || guesses + shown >= MAX_TRIES) record('lag', 'ended');
  else if (guesses || shown) record('lag', 'started');

  const wikiRun = readWikiRun(storage.getItem(wikiResumeKey), date);
  if (wikiRun && !wikiRun.practice) record('wiki', 'started');
  const timeline = 'fyrst:' + date;
  const timelineResult = parse(storage.getItem(timeline + ':result'));
  if (timelineResult?.gaveUp === true && Array.isArray(timelineResult.order) && timelineResult.order.length === 5) record('fyrst', 'ended');
  else if (Array.isArray(timelineResult?.order) && timelineResult.order.length === 5 &&
      Number.isInteger(timelineResult.score) && timelineResult.score >= 0 && timelineResult.score <= 5) {
    record('fyrst', timelineResult.score === 5 ? 'solved' : 'ended');
  } else if (Array.isArray(parse(storage.getItem(timeline)))) record('fyrst', 'started');
  const wiki = 'wiki-hlaup:' + date + ':';
  const skak = 'skak-dagsins:' + date + ':';
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith(wiki)) {
      const raw = storage.getItem(key);
      if (/^\d+-\d+:revealed$/.test(key.slice(wiki.length)) && raw === '1') record('wiki', 'ended');
      else if (/^\d+-\d+$/.test(key.slice(wiki.length))) {
        const v = parse(raw);
        if (Number.isInteger(v?.clicks) && v.clicks > 0 && Number.isFinite(v.ms) && v.ms >= 0) record('wiki', 'solved');
      }
    } else if (key?.startsWith(skak)) {
      const v = parse(storage.getItem(key));
      if (v?.result === 'solved') record('skak', 'solved');
      else if (v?.result === 'revealed') record('skak', 'ended');
      else if (v?.result === 'playing' && (v.cursor > 1 || v.mistakes > 0 || v.hints > 0)) record('skak', 'started');
    }
  }
  for (const id of progressIds) {
    const entry = parse(storage.getItem('daily-game:' + id + ':' + date));
    if (['started', 'solved', 'ended'].includes(entry?.status)) record(id, entry.status);
  }
  return status;
}

export function nextDailyGame(current, status) {
  const index = dailyOrder.indexOf(current);
  const order = [...dailyOrder.slice(index + 1), ...dailyOrder.slice(0, Math.max(index, 0))];
  return order.find(id => status[id] !== 'solved' && status[id] !== 'ended') ?? null;
}

export function chessShareText(date, progress, en = false) {
  if (progress.result !== 'solved' && progress.result !== 'revealed') return '';
  if (en) {
    const score = progress.result === 'solved' ? '✅ Solved\nMistakes: ' + progress.mistakes + ' · Hints: ' + progress.hints : '⬜ Gave up';
    return 'Daily Chess Puzzle · ' + date + '\n' + score + '\n\nhttps://solvihrafn.is/daily-chess-puzzle/';
  }
  const result = progress.result === 'solved' ? '✅ Leyst' : '⬜ Gafst upp';
  const counts = progress.result === 'solved' ? '\nMistök: ' + progress.mistakes + ' · Vísbendingar: ' + progress.hints : '';
  return 'Skák dagsins · ' + date.split('-').reverse().join('.') + '\n' + result + counts +
    '\n\nhttps://solvihrafn.is/skak-dagsins/';
}


export function gameProgressId(id, locale) {
  if (locale === 'en' && id === 'ord') return 'slang';
  if (locale === 'en' && id === 'tengingar') return 'word-groups';
  if (locale === 'en' && separateWordGames.includes(id)) return id + '-en';
  return id;
}

export function prioritizeGames(entries, status) {
  const next = [], rest = [];
  for (const entry of entries) (status[entry.id] === 'started' ? next : rest).push(entry);
  return [...next, ...rest];
}

export function dailyOverview(games, locale, statuses) {
  const entries = games.map(game => ({ game, state: statuses[gameProgressId(game.id, locale)] }));
  const finished = entries.filter(({state}) => state === "solved" || state === "ended").length;
  const resume = entries.find(({state}) => state === "started")?.game ?? null;
  const next = entries.find(({state}) => !state || state === "new")?.game ?? null;
  return { finished, total: entries.length, resume, next };
}
