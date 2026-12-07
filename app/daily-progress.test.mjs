import test from 'node:test';
import assert from 'node:assert/strict';
import { chessShareText, nextDailyGame, readDailyStatuses, prioritizeGames, gameProgressId } from './daily-progress.mjs';

const date = '2026-12-05';
const store = entries => {
  const map = new Map(Object.entries(entries));
  return { length:map.size, key:i=>[...map.keys()][i], getItem:k=>map.get(k)??null };
};
test('homepage reads real daily progress and ignores earlier days and endless play', () => {
  const statuses = readDailyStatuses(store({
    'lag-dagsins:2026-12-05': JSON.stringify({guesses:[{correct:false}],shown:0}),
    'wiki-hlaup:started:2026-12-05': '1',
    'wiki-hlaup:2026-12-05:14-18': JSON.stringify({clicks:2,ms:900}),
    'daily-game:sudoku:2026-12-05': '{"status":"solved"}',
    'daily-game:ord:2026-12-05': '{"status":"started"}',
    'daily-game:domino:2026-12-04': '{"status":"solved"}',
    'daily-game:sjaldsed:2026-12-05': '{"status":"ended"}',
    'daily-game:meira:2026-12-05:trends': '{"status":"ended"}',
    'wiki-hlaup:endless-history': '["x"]',
    'skak-dagsins:2026-12-04:abcdef:result': '{"result":"solved"}',
    'skak-dagsins:2026-12-05:abcdef:result': '{"result":"revealed"}',
    'skak-dagsins:2026-12-05:abcdef': '{"result":"playing","cursor":3}',
  }), date);
  assert.deepEqual(statuses,{sudoku:'solved',ord:'started',domino:'new',lag:'started',wiki:'solved',skak:'ended',fyrst:'new',tengingar:'new',tolur:'new',putt:'new',slang:'new','word-groups':'new'});
  assert.deepEqual(readDailyStatuses(store({}),date),{sudoku:'new',ord:'new',domino:'new',lag:'new',wiki:'new',skak:'new',fyrst:'new',tengingar:'new',tolur:'new',putt:'new',slang:'new','word-groups':'new'});
});
test('next game skips completed dailies and never links back to the current game', () => {
  assert.equal(nextDailyGame('lag',{wiki:'ended',skak:'started'}),'skak');
  assert.equal(nextDailyGame('skak',{lag:'solved',wiki:'started',fyrst:'ended',tengingar:'ended',tolur:'ended',putt:'ended',sudoku:'ended',ord:'ended',domino:'ended'}),'wiki');
  assert.equal(nextDailyGame('wiki',{lag:'solved',skak:'ended',fyrst:'solved',tengingar:'ended',tolur:'solved',putt:'ended',sudoku:'ended',ord:'ended',domino:'ended'}),null);
});
test('chess share includes outcome and counts but no position, moves, or answer', () => {
  const value = chessShareText(date,{result:'solved',mistakes:1,hints:2,alternate:'e2e4'});
  assert.match(value,/05\.12\.2026\n✅ Leyst\nMistök: 1 · Vísbendingar: 2/);
  assert.doesNotMatch(value,/e2e4|lichess/);
  assert.match(value,/https:\/\/solvihrafn\.is\/skak-dagsins\/$/);
  assert.equal(chessShareText(date,{result:'playing'}),'');
});


test('homepage surfaces started games without changing the order of the rest', () => {
  const keys = ['sudoku','slang','wiki','word-groups','putt'];
  const ordered = prioritizeGames(keys.map(id=>({id})),{wiki:'started',putt:'started',slang:'solved',sudoku:'new'});
  assert.deepEqual(ordered.map(entry=>entry.id), ['wiki','putt','sudoku','slang','word-groups']);
  assert.equal(gameProgressId('ord','en'),'slang');
  assert.equal(gameProgressId('ord','is'),'ord');
  assert.equal(gameProgressId('tengingar','en'),'word-groups');
});
