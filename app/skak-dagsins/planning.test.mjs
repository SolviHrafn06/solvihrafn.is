import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { branchMove, branchPath, markColor, point, startLine, toggleMark } from './planning.mjs';

test('marks toggle and recolor, with Chess.com modifier colors', () => {
  const mark = { from: 'b1', to: 'c3', color: 'yellow' };
  assert.deepEqual(toggleMark([], mark), [mark]);
  assert.deepEqual(toggleMark([mark], mark), []);
  assert.deepEqual(toggleMark([mark], { ...mark, color: 'red' }), [{ ...mark, color: 'red' }]);
  assert.equal(markColor({}, false), 'red');
  assert.equal(markColor({}, true), 'yellow');
  assert.equal(markColor({ ctrlKey: true }, true), 'red');
  assert.equal(markColor({ altKey: true }, true), 'blue');
  assert.equal(markColor({ shiftKey: true }, false), 'green');
  assert.deepEqual(point('a1', false), [.5, 7.5]);
  assert.deepEqual(point('a1', true), [7.5, .5]);
});

test('try both sides, branch from a previous move and return to a stored line', () => {
  const root = startLine(new Chess().fen());
  const line = branchMove(branchMove(root, 'e2e4'), 'e7e5');
  const branch = branchMove({ ...line, at: 1 }, 'c7c5');
  assert.deepEqual(branchPath(line), [1, 2]);
  assert.deepEqual(branchPath(branch), [1, 3]);
  assert.deepEqual(branch.nodes[1].children, [2, 3]);
  assert.equal(branch.nodes[3].san, 'c5');
  assert.equal(branchMove({ ...branch, at: 1 }, 'c7c5').at, 3);
  assert.equal(root.nodes[0].children.length, 0);
  assert.equal(branchMove(branch, 'a1a8'), branch);
});

test('analysis understands castling and underpromotion without touching the daily state', () => {
  const castle = startLine('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  const position = branchMove(castle, 'e1g1');
  assert.equal(position.nodes[position.at].san, 'O-O');
  assert.equal(new Chess(position.nodes[position.at].fen).get('f1').type, 'r');
  const pawn = startLine('7k/P7/8/8/8/8/8/4K3 w - - 0 1');
  const promoted = branchMove(pawn, 'a7a8n');
  assert.equal(new Chess(promoted.nodes[promoted.at].fen).get('a8').type, 'n');
});

