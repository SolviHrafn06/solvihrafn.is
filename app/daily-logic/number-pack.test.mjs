import test from 'node:test';
import assert from 'node:assert/strict';
import { binaryPuzzle, binarySolve, binaryWon, balancePuzzle, balanceSolutions, balanceSplits, balanceWon,
  totalsPuzzle, crossCount, crossWon, validBinaryLine } from './number-pack.mjs';

const day = '2026-12-07';
const days = Array.from({length: 366}, (_, i) => new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10));
test('Number Cross uses each digit once and has one solution across a year', () => {
  const distinct = new Set();
  for (const date of days) {
    const p = totalsPuzzle(date);
    assert.equal(crossCount(p), 1, date);
    assert.ok(crossWon(p, p.solution), date);
    assert.ok(!crossWon(p, p.clues));
    assert.ok(!crossWon(p, Array(9).fill(5)));
    distinct.add(JSON.stringify(p.clues));
  }
  assert.ok(distinct.size > 350);
  assert.deepEqual(totalsPuzzle(day), totalsPuzzle(day));
});
test('Balance has exactly one partition, mirrored, and requires four distinct tiles', () => {
  const distinct = new Set();
  for (const date of days) {
    const p = balancePuzzle(date, 1);
    const answers = balanceSolutions(p.values, p.target);
    assert.equal(answers.length, 2, date);
    assert.equal(p.values.reduce((a,b)=>a+b,0), 2 * p.target);
    assert.equal(new Set(p.values).size, 8);
    assert.ok(answers.every(answer => balanceWon(p, answer)));
    assert.ok(!balanceWon(p, [0,0,0,0]));
    assert.ok(!balanceWon(p, [0,1,2]));
    distinct.add(p.values.join(','));
  }
  assert.ok(distinct.size > 350);
  assert.deepEqual(balancePuzzle(day), balancePuzzle(day));
});
test('v2 Balance splits ten numbers one way, with sides of any size', () => {
  const distinct = new Set();
  for (const date of days) {
    const p = balancePuzzle(date);
    assert.equal(p.size, 10, date);
    assert.equal(new Set(p.values).size, 10);
    assert.ok(p.values.every(v => v >= 11 && v <= 99));
    assert.equal(balanceSplits(p.values, p.target).length, 2, date);
    assert.ok(balanceWon(p, p.solution));
    const other = p.values.map((_, i) => i).filter(i => !p.solution.includes(i));
    assert.ok(balanceWon(p, other));
    assert.ok(!balanceWon(p, []));
    assert.ok(!balanceWon(p, p.values.map((_, i) => i)));
    distinct.add(p.values.join(','));
  }
  assert.ok(distinct.size > 350);
});
test('Binary Grid has a single solution and enough empty cells throughout a year', () => {
  const distinct = new Set();
  for (const date of days) {
    const p = binaryPuzzle(date);
    assert.ok(binaryWon(p,p.solution), date);
    assert.deepEqual(binarySolve(p.clues), [p.solution], date);
    assert.ok(!binaryWon(p,p.clues));
    assert.ok(p.clues.filter(v=>v===null).length >= 17, date);
    distinct.add(JSON.stringify(p.clues));
  }
  assert.ok(distinct.size > 350);
  assert.deepEqual(binaryPuzzle(day), binaryPuzzle(day));
});
test('binary line validator rejects three in a row and unequal counts', () => {
  assert.ok(validBinaryLine([0,1,0,1,0,1]));
  assert.ok(!validBinaryLine([1,1,1,0,0,0]));
  assert.ok(!validBinaryLine([0,1,0,0,1,0]));
  assert.ok(!validBinaryLine([0,1,0,1,null,1]));
});
