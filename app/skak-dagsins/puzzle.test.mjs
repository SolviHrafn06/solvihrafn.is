import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { attempt, boardAt, dailyPuzzle, newProgress, restoreProgress, takeHint } from './puzzle.mjs';

test('hints unlock in two steps, persist, and reset after a correct move', () => {
  const stepOne = takeHint(newProgress());
  const stepTwo = takeHint(stepOne);
  assert.deepEqual([stepOne.hint, stepTwo.hint, stepTwo.hints], [1, 2, 2]);
  assert.equal(takeHint(stepTwo), stepTwo);
  assert.deepEqual(restoreProgress(puzzle, stepTwo), stepTwo);
  const next = attempt(puzzle, stepTwo, puzzle.moves[1]);
  assert.equal(next.hint, 0);
  assert.equal(next.hints, 2);
  const revealed = { ...stepTwo, result: 'revealed' };
  assert.equal(takeHint(revealed), revealed);
});

const deck = JSON.parse(readFileSync(new URL('./puzzles.json', import.meta.url)));
const puzzle = deck.find(p => p.moves.length > 2);
const toUci = move => move.from + move.to + (move.promotion ?? '');

test('everyone gets the same puzzle until UTC midnight, with no repeats in a full cycle', () => {
  const start = Date.UTC(2026, 11, 4);
  assert.deepEqual(dailyPuzzle(deck, start), dailyPuzzle(deck, start + 86_399_999));
  assert.notEqual(dailyPuzzle(deck, start).id, dailyPuzzle(deck, start - 1).id);
  assert.equal(new Set(deck.map((_, i) => dailyPuzzle(deck, start + i * 86_400_000).id)).size, 800);
});

test('all bundled puzzle lines play legally and solve for either color', () => {
  const colors = new Set();
  for (const p of deck) {
    let progress = newProgress();
    const side = boardAt(p, 1).turn();
    colors.add(side);
    for (let i = 1; i < p.moves.length; i += 2) {
      assert.equal(boardAt(p, progress.cursor).turn(), side, p.id);
      progress = attempt(p, progress, p.moves[i]);
      assert.equal(progress.cursor, Math.min(i + 2, p.moves.length), p.id);
    }
    assert.equal(progress.result, 'solved');
    assert.equal(progress.mistakes, 0);
  }
  assert.deepEqual(colors, new Set(['w', 'b']));
});

test('an illegal move does not count; a legal wrong move keeps the same position', () => {
  const progress = newProgress();
  const board = boardAt(puzzle, 1);
  assert.equal(attempt(puzzle, progress, 'a1a1'), progress);
  const wrong = board.moves({ verbose: true }).map(toUci).find(uci => uci !== puzzle.moves[1]);
  assert.deepEqual(attempt(puzzle, progress, wrong), { ...progress, mistakes: 1 });
});

test('promotion requires choosing a piece and accepts the specified promotion', () => {
  const position = { fen: '1k6/4P3/8/8/8/8/8/4K3 b - - 0 1', moves: ['b8a8', 'e7e8q'] };
  const progress = newProgress();
  assert.equal(attempt(position, progress, 'e7e8'), progress);
  assert.equal(attempt(position, progress, 'e7e8n').mistakes, 1);
  assert.equal(attempt(position, progress, 'e7e8q').result, 'solved');
});

test('alternative checkmates count and replay shows the move actually played', () => {
  const position = { fen: '6k1/8/5KQ1/8/8/8/8/8 b - - 0 1', moves: ['g8h8', 'g6g7'] };
  const result = attempt(position, newProgress(), 'g6g7');
  assert.equal(result.result, 'solved');
  // Both the rook and queen have a back-rank mate after ...a6.
  const multiple = { fen: '6k1/p4ppp/8/8/8/8/4Q3/1R4K1 b - - 0 1', moves: ['a7a6', 'e2e8'] };
  const board = boardAt(multiple, 1);
  const alternatives = board.moves({ verbose: true }).filter(m => m.san.endsWith('#')).map(toUci);
  assert.ok(alternatives.includes(multiple.moves[1]));
  const other = alternatives.find(uci => uci !== multiple.moves[1]);
  assert.ok(other);
  const played = attempt(multiple, newProgress(), other);
  assert.equal(played.result, 'solved');
  assert.equal(restoreProgress(multiple, played).alternate, other);
  assert.equal(boardAt(multiple, 2, played.alternate).history({ verbose: true }).at(-1).to, other.slice(2, 4));
});

test('saved progress restores only valid positions and preserves solve versus reveal', () => {
  const progress = { ...attempt(puzzle, newProgress(), puzzle.moves[1]), hints: 1, hint: 1 };
  assert.deepEqual(restoreProgress(puzzle, progress), progress);
  assert.deepEqual(restoreProgress(puzzle, { ...progress, hint: true }), progress);
  assert.deepEqual(restoreProgress(puzzle, { ...progress, cursor: 2 }), newProgress());
  const revealed = { ...newProgress(), cursor: puzzle.moves.length, result: 'revealed' };
  assert.deepEqual(restoreProgress(puzzle, revealed), revealed);
  assert.equal(attempt(puzzle, revealed, puzzle.moves[1]), revealed);
});

