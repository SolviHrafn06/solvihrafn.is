import test from 'node:test';
import assert from 'node:assert/strict';
import { readDailyProgress, saveDailyProgress } from './daily-save.mjs';
import { explainSolution, replayComment } from './review.mjs';
import { attempt, newProgress, takeHint, boardAt } from './puzzle.mjs';

const puzzle = { fen: '6k1/p4ppp/8/8/8/8/4Q3/1R4K1 b - - 0 1', moves: ['a7a6', 'e2e8'] };
const key = '2026-12-05';
const fresh = newProgress();
const solved = attempt(puzzle, fresh, puzzle.moves[1]);

test('replay commentary follows the displayed position and alternate mate', () => {
  const start = boardAt(puzzle, 1);
  const last = start.history({verbose:true}).at(-1);
  assert.match(replayComment(start, last, true), /from a7 to a6/);
  assert.match(replayComment(start, last, false), /frá a7 á a6/);
  const mate = boardAt(puzzle, 2, 'b1b8');
  assert.match(replayComment(mate, mate.history({verbose:true}).at(-1), true), /Checkmate/);
});

function memory() {
  const items = new Map();
  return { getItem: key => items.get(key) ?? null, setItem: (key, value) => items.set(key, value) };
}

test('older tabs cannot replace a completed daily, including a legacy result', () => {
  const store = memory();
  store.setItem(key, JSON.stringify(solved));
  assert.deepEqual(saveDailyProgress(store, key, puzzle, fresh, takeHint(fresh)), { applied: false, progress: solved });
  assert.deepEqual(readDailyProgress(store, key, puzzle), solved);
});

test('an in-flight unfinished write cannot overwrite a separate result', () => {
  const store = memory();
  const write = store.setItem;
  store.setItem = (k, v) => {
    if (k === key) write(key + ':result', JSON.stringify(solved));
    write(k, v);
  };
  saveDailyProgress(store, key, puzzle, fresh, takeHint(fresh));
  assert.deepEqual(readDailyProgress(store, key, puzzle), solved);
});

test('a tab with an older hint state adopts the stored hint instead of clobbering it', () => {
  const store = memory();
  const hinted = takeHint(fresh);
  assert.equal(saveDailyProgress(store, key, puzzle, fresh, hinted).applied, true);
  assert.deepEqual(saveDailyProgress(store, key, puzzle, fresh, solved), { applied: false, progress: hinted });
});

test('the solution explanation uses the verified move shown in replay', () => {
  assert.match(explainSolution(puzzle), /Drottningin fer á e8 og mátar/);
  assert.match(explainSolution(puzzle, 'b1b8'), /Hrókurinn fer á b8 og mátar/);
  const quiet = { fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', moves:['e2e4','e7e5'] };
  assert.equal(explainSolution(quiet), null);
});

