import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boards } from './boards.mjs';
import { hardBoards, nearMisses } from './hard-boards.mjs';
import { apply, fresh, puzzleFor, restore, shareText, shuffle, storageKey } from './logic.mjs';

const day = '2026-12-05';
const puzzle = puzzleFor(day);
const dateFrom = i => new Date(Date.parse(day) + i * 86400000).toISOString().slice(0, 10);
test('new daily boards are unique before the full rotation, each with 16 distinct tiles', () => {
  const seen = new Set();
  for (let i = 0; i < hardBoards.length; i++) {
    const board = puzzleFor(dateFrom(i));
    assert.equal(board.number, i + 1);
    assert.equal(board.id, 'hard-' + (i + 1));
    assert.equal(board.groups.length, 4);
    assert.equal(new Set(board.words.map(word => word.toLocaleLowerCase('is'))).size, 16);
    assert.ok(board.groups.every(group => group.words.length === 4 && group.name && group.words.every(Boolean)));
    assert.ok(!seen.has(board.words.join('|')));
    seen.add(board.words.join('|'));
    assert.deepEqual(board.groups, puzzleFor(dateFrom(i), JSON.stringify({ boardId: board.id })).groups);
    const solved = board.groups.reduce((state, group) => apply(board, state, group.words).state, fresh());
    assert.equal(solved.status, 'solved');
  }
  assert.equal(puzzleFor(dateFrom(hardBoards.length)).id, 'hard-1');
});
test('functional decoys really are one word away, and wordplay is not just compounds', () => {
  assert.ok(nearMisses.filter(Boolean).length >= 5);
  for (const [index, guess] of nearMisses.entries()) {
    if (!guess) continue;
    const result = apply(puzzleFor(dateFrom(index)), fresh(), guess);
    assert.equal(result.state.mistakes, 1);
    assert.equal(result.feedback, 'Eitt orð er vitlaust.');
  }
  const reversals = hardBoards[3][3];
  assert.deepEqual(reversals.words.map(word => [...word.toLowerCase()].reverse().join('')), ['sár','fíl','sál','las']);
  assert.ok(hardBoards[0][3].words.every(word => word.toLowerCase() === [...word.toLowerCase()].reverse().join('')));
});
test('valid old saves keep their original board and newer or invalid saves do not affect it', () => {
  const recorded = apply({ groups: boards[0], words: boards[0].flatMap(group => group.words) }, fresh(), boards[0][0].words).state;
  const saved = JSON.stringify(recorded);
  const legacy = puzzleFor(day, saved);
  assert.equal(legacy.id, 'starter');
  assert.deepEqual(restore(legacy, saved), recorded);
  assert.equal(puzzleFor(day, JSON.stringify({ ...recorded, boardId: legacy.id })).id, 'starter');
  assert.equal(puzzleFor(day, '<bad').id, 'hard-1');
  assert.equal(puzzleFor(day, JSON.stringify({ actions: [['bad', 'tiles', 'are', 'ignored']] })).id, 'hard-1');
  assert.equal(puzzleFor(dateFrom(-1)).id, 'starter');
  assert.equal(puzzleFor(dateFrom(1)).id, 'hard-2');
});
test('daily shuffle is shared, does not remove any items and can reshuffle', () => {
  const first = shuffle(puzzle.words, puzzle.seed);
  assert.deepEqual(first, shuffle(puzzle.words, puzzle.seed));
  assert.notDeepEqual(first, shuffle(puzzle.words, puzzle.seed + 71));
  assert.deepEqual([...first].sort(), [...puzzle.words].sort());
});
test('four correct groups solve the puzzle; action log restores the same win', () => {
  const win = puzzle.groups.reduce((state, group) => apply(puzzle, state, group.words).state, fresh());
  assert.equal(win.status, 'solved');
  assert.deepEqual(restore(puzzle, JSON.stringify(win)), win);
  assert.equal(apply(puzzle, win, 'give-up').state, win);
});
test('one-away and repeated checks; four unique mistakes end the game', () => {
  const wrong = puzzle.groups[0].words.slice(0, 3);
  const rounds = puzzle.groups[1].words.map(word => [...wrong, word]);
  const first = apply(puzzle, fresh(), rounds[0]);
  assert.equal(first.feedback, 'Eitt orð er vitlaust.');
  assert.equal(first.state.status, 'started');
  assert.equal(apply(puzzle, first.state, [...rounds[0]].reverse()).state, first.state);
  const loss = rounds.slice(1).reduce((state, guess) => apply(puzzle, state, guess).state, first.state);
  assert.equal(loss.mistakes, 4);
  assert.equal(loss.status, 'ended');
});
test('give up shows a share without puzzle words, preserving storage status', () => {
  const end = apply(puzzle, fresh(), 'give-up').state;
  assert.equal(end.status, 'ended');
  assert.equal(storageKey(day), 'daily-game:tengingar:2026-12-05');
  assert.deepEqual(restore(puzzle, JSON.stringify(end)), end);
  assert.deepEqual(restore(puzzle, '<bad'), fresh());
  const result = shareText(puzzle, end, day, 'https://solvihrafn.is/tengingar/');
  assert.match(result, /0\/4/);
  assert.ok(!puzzle.words.some(word => result.includes(word)));
});