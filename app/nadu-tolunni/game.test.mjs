import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate, combineTiles, dailyPuzzle, dateKey, replay, restore, shareText, startingTiles, storageKey } from './game-engine.mjs';

test('supports four operations with positive integer results only', () => {
  assert.equal(calculate(7, '+', 3), 10);
  assert.equal(calculate(7, '-', 3), 4);
  assert.equal(calculate(7, '*', 3), 21);
  assert.equal(calculate(9, '/', 3), 3);
  for (const move of [[2,'-',3], [4,'-',4], [5,'/',2], [9,'/',0], [9,'?',1], [2.5,'+',2]]) assert.equal(calculate(...move), null);
});

test('equal numbered tiles remain separate, and merging never reuses a consumed tile', () => {
  const tiles = startingTiles([2, 2, 5, 6, 25, 50]);
  assert.equal(combineTiles(tiles, {left: 1, op: '+', right: 1}), null);
  const merged = combineTiles(tiles, {left: 1, op: '+', right: 2});
  assert.equal(merged.tile.value, 4);
  assert.equal(combineTiles(merged.tiles, {left: 3, op: '+', right: 2}), null);
  assert.equal(combineTiles(merged.tiles, {left: 3, op: '*', right: 4}).tile.expression, '(2 + 2) × 5');
});

test('daily dates are UTC and share the same storage convention as the hub', () => {
  const date = dateKey(new Date('2026-12-06T00:30:00+02:00'));
  assert.equal(date, '2026-12-05');
  assert.equal(storageKey(date), 'daily-game:tolur:2026-12-05');
  assert.deepEqual(dailyPuzzle(date), dailyPuzzle('2026-12-05'));
});

test('five years of dailies have six numbers, vary, and all have a legal exact solution', () => {
  const unique = new Set();
  for (let i = 0; i < 1826; i++) {
    const puzzle = dailyPuzzle(dateKey(new Date(Date.UTC(2026, 0, i + 1))));
    assert.equal(puzzle.numbers.length, 6);
    assert.ok(puzzle.target >= 101 && puzzle.target <= 999);
    const board = replay(puzzle, puzzle.solution);
    assert.equal(board.best.distance, 0, puzzle.date);
    assert.equal(board.steps.at(-1).value, puzzle.target);
    unique.add(puzzle.numbers.slice().sort((a,b) => a-b).join(',') + ':' + puzzle.target);
  }
  assert.ok(unique.size > 1800);
});

test('undo recalculates the personal best; a useful intermediate survives subsequent steps', () => {
  const puzzle = { numbers: [2, 5, 3, 4, 25, 50], target: 20 };
  const moves = [{ left: 1, op: '+', right: 2 }, { left: 3, op: '*', right: 4 }, { left: 7, op: '+', right: 32 }];
  assert.equal(replay(puzzle, moves).best.value, 21);
  assert.equal(replay(puzzle, moves.slice(0, 1)).best.value, 7);
  assert.equal(replay(puzzle, []).best, null);
});

test('only legal and consistent saved records are restored', () => {
  const puzzle = dailyPuzzle('2026-12-05');
  const moves = puzzle.solution.slice(0, 1);
  assert.deepEqual(restore(puzzle, { status: 'ended', moves }), { status: 'ended', moves });
  assert.deepEqual(restore(puzzle, { status: 'solved', moves }), { status: null, moves: [] });
  assert.deepEqual(restore(puzzle, { status: 'started', moves: [null] }), { status: null, moves: [] });
  assert.deepEqual(restore(puzzle, { status: 'started', moves: puzzle.solution }), { status: 'solved', moves: puzzle.solution });
});

test('giving up before the first move persists without counting as a win', () => {
  const puzzle = dailyPuzzle('2026-12-07');
  const state = { status: 'ended', moves: [], gaveUp: true };
  assert.deepEqual(restore(puzzle, state), state);
  assert.deepEqual(restore(puzzle, { status: 'ended', moves: [] }), { status: null, moves: [] });
  assert.match(shareText(puzzle.date, 'ended', null, false, true), /Gafst upp/);
  assert.match(shareText(puzzle.date, 'ended', null, true, true), /Gave up/);
});

test('sharing never includes target, best value or expression', () => {
  const result = shareText('2026-12-05', 'ended', { value: 301, distance: 2, expression: '300 + 1' });
  assert.match(result, /05\.12\.2026/);
  assert.match(result, /Munur: 2/);
  assert.doesNotMatch(result, /300|301|303/);
  assert.match(result, /https:\/\/solvihrafn.is\/nadu-tolunni\//);
  assert.equal(shareText('2026-12-05', 'started', { distance: 2 }), '');
});
