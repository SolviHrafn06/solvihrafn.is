import test from 'node:test';
import assert from 'node:assert/strict';
import {applyMoves, dailyCode, dailyLights, flip, gradeCode, lightsSolution, litCount, maxGuesses, restoreCode, restoreLights, validGuess} from './puzzles.mjs';

test('daily codes are deterministic, varied and contain four distinct digits', () => {
  const days = Array.from({length:90}, (_, i) => new Date(Date.UTC(2026,11,7+i)).toISOString().slice(0,10));
  const codes = days.map(dailyCode);
  assert.ok(codes.every(row => validGuess(row)));
  assert.ok(new Set(codes.map(row => row.join(''))).size > 65);
  assert.deepEqual(days.map(dailyCode), codes);
});
test('counts exact and misplaced digits separately', () => {
  assert.deepEqual(gradeCode([1,2,3,4], [1,3,5,6]), {exact:1,misplaced:1});
  assert.deepEqual(gradeCode([1,2,3,4], [4,3,2,1]), {exact:0,misplaced:4});
  assert.deepEqual(gradeCode([1,2,3,4], [1,2,3,4]), {exact:4,misplaced:0});
  assert.equal(validGuess([1,2,2,3]), false);
});
test('restored code results use the guesses, not a saved status, and stop on win', () => {
  const answer = [1,2,3,4];
  assert.equal(restoreCode({status:'solved',draft:[6,2]}, answer).status, 'started');
  assert.equal(restoreCode({guesses:[[1,2,3,4],[2,3,4,5]]}, answer).guesses.length, 1);
  const wrong = [[1,2,3,5],[1,2,3,6],[1,2,4,5],[1,2,4,6],[1,2,5,6],[1,2,6,5]];
  assert.equal(restoreCode({guesses:wrong}, answer).guesses.length, maxGuesses);
  assert.equal(restoreCode({guesses:wrong}, answer).status, 'ended');
});
test('corners, edges and interiors flip the right cells without wrapping', () => {
  assert.equal(flip(0,0), (1<<0)|(1<<1)|(1<<5));
  assert.equal(flip(0,4), (1<<3)|(1<<4)|(1<<9));
  assert.equal(litCount(flip(0,12)), 5);
  assert.equal(applyMoves(0,[12,12]), 0);
  assert.deepEqual(lightsSolution(flip(0,0)), [0]);
});
test('daily lights are deterministically solvable at the displayed minimum', () => {
  const boards = new Set();
  for (let i=0;i<366;i++) {
    const day = new Date(Date.UTC(2026,11,7+i)).toISOString().slice(0,10);
    const {board,par} = dailyLights(day);
    boards.add(board);
    assert.ok(par >= 7 && par <= 10, day);
    assert.deepEqual(dailyLights(day), {board,par});
    const moves = lightsSolution(board);
    assert.equal(moves.length,par);
    assert.equal(applyMoves(board,moves),0);
    assert.equal(restoreLights({moves},board).status,'solved');
    assert.equal(restoreLights({moves:[25,...moves]},board).board,board);
  }
  assert.ok(boards.size > 350);
});
