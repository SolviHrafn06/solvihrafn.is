function randomFor(id, day) {
  let s = 2166136261;
  for (const c of id + '/1/' + day) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  return max => {
    s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) % max;
  };
}
function shuffle(values, random) {
  const out = [...values];
  for (let i = out.length - 1; i > 0; --i) {
    const j = random(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
const range = n => Array.from({ length: n }, (_, i) => i);
const digitList = range(9).map(i => i + 1);
const sum = digits => digits.reduce((a, b) => a + b, 0);
const crossLines = indices => [0, 1, 2].map(index => sum(indices.slice(index * 3, index * 3 + 3)))
  .concat([0, 1, 2].map(index => sum([indices[index], indices[index + 3], indices[index + 6]])));
export function crossWon(puzzle, board) {
  return Array.isArray(board) && board.length === 9 && board.every(v => digitList.includes(v)) &&
    new Set(board).size === 9 && puzzle.clues.every((v, i) => v === null || board[i] === v) &&
    crossLines(board).every((v, i) => v === puzzle.sums[i]);
}
export function crossCount(puzzle) {
  let count = 0;
  const board = [...puzzle.clues];
  const empty = range(9).filter(i => board[i] === null);
  function walk(i, bank) {
    if (count === 2) return;
    if (i === empty.length) { if (crossWon(puzzle, board)) ++count; return; }
    for (const digit of bank) { board[empty[i]] = digit; walk(i + 1, bank.filter(v => v !== digit)); }
  }
  walk(0, puzzle.bank);
  return count;
}
export function totalsPuzzle(day) {
  const random = randomFor('totals', day);
  for (let tries = 0; ; tries++) {
    const solution = shuffle(digitList, random);
    const fixed = new Set(shuffle(range(9), random).slice(0, tries < 50 ? 3 : tries < 100 ? 4 : 7));
    const clues = solution.map((digit, i) => fixed.has(i) ? digit : null);
    const puzzle = { clues, sums: crossLines(solution), bank: digitList.filter(v => !clues.includes(v)) };
    if (crossCount(puzzle) === 1) return { ...puzzle, solution };
  }
}

const group = n => range(8).filter(i => (n >>> i) & 1);
export function balanceSolutions(values, target) {
  const sets = [];
  for (let n = 0; n < 256; n++) {
    const seats = group(n);
    if (seats.length === 4 && sum(seats.map(i => values[i])) === target) sets.push(seats);
  }
  return sets;
}
export function balanceWon(puzzle, selected) {
  const n = puzzle.values.length, size = puzzle.size ? selected?.length : 4;
  return Array.isArray(selected) && selected.length === size && size > 0 && size < n && new Set(selected).size === size &&
    selected.every(i => Number.isInteger(i) && i >= 0 && i < n) &&
    sum(selected.map(i => puzzle.values[i])) === puzzle.target;
}
// Every subset of values adding to target (an answer and its mirror both count).
export function balanceSplits(values, target, limit = Infinity) {
  const sets = [];
  for (let m = 1; m < (1 << values.length) - 1 && sets.length < limit; m++) {
    let total = 0;
    for (let i = 0; i < values.length; i++) if ((m >>> i) & 1) total += values[i];
    if (total === target) sets.push(range(values.length).filter(i => (m >>> i) & 1));
  }
  return sets;
}
// v2: ten numbers from 11 to 99, sides of any size, one split. Saves from before v2 keep v1.
export function balancePuzzle(day, version = 2) {
  if (version !== 2) return balancePuzzleV1(day);
  const random = randomFor('balance-v2', day), pool = range(89).map(i => i + 11);
  for (let tries = 0; tries < 2000; tries++) {
    const values = shuffle(pool, random).slice(0, 10), total = sum(values);
    if (total % 2) continue;
    const splits = balanceSplits(values, total / 2, 3);
    if (splits.length === 2) return { size: 10, values, target: total / 2, solution: splits[0] };
  }
  return balancePuzzleV1(day);
}
function balancePuzzleV1(day) {
  const random = randomFor('balance', day);
  for (let tries = 0; tries < 400; tries++) {
    const first = shuffle(range(26).map(i => i + 2), random).slice(0, 4);
    const available = range(26).map(i => i + 2).filter(v => !first.includes(v));
    const second = shuffle(available, random).slice(0, 3);
    const target = sum(first);
    const last = target - sum(second);
    if (!available.includes(last) || second.includes(last)) continue;
    const values = shuffle([...first, ...second, last], random);
    const solutions = balanceSolutions(values, target);
    if (solutions.length === 2) return { values, target, solution: solutions[0] };
  }
  const values = shuffle([20, 22, 9, 23, 4, 8, 15, 27], random);
  return { values, target: 64, solution: balanceSolutions(values, 64)[0] };
}

export const binarySize = 6;
const rows = range(64).map(n => range(6).map(i => (n >>> i) & 1))
  .filter(row => validBinaryLine(row));
export function validBinaryLine(line) {
  return line.length === 6 && line.every(v => v === 0 || v === 1) && sum(line) === 3 &&
    !line.some((v, i) => i >= 2 && v === line[i - 1] && v === line[i - 2]);
}
function lineSets(board) {
  return range(6).map(i => board.slice(i * 6, i * 6 + 6))
    .concat(range(6).map(i => range(6).map(r => board[i + r * 6])));
}
export function binaryWon(puzzle, board) {
  if (!Array.isArray(board) || board.length !== 36 ||
    !puzzle.clues.every((v, i) => v === null || board[i] === v)) return false;
  const lines = lineSets(board);
  return lines.every(validBinaryLine) &&
    new Set(lines.slice(0, 6).map(v => v.join(''))).size === 6 &&
    new Set(lines.slice(6).map(v => v.join(''))).size === 6;
}
export function binarySolve(clues, choices = rows, limit = 2) {
  const candidates = range(6).map(r => choices.filter(row =>
    row.every((v, c) => clues[r * 6 + c] === null || clues[r * 6 + c] === v)));
  const stack = [], found = [];
  function step(r) {
    if (r === 6) {
      const board = stack.flat();
      if (binaryWon({ clues }, board)) found.push(board);
      return;
    }
    for (const row of candidates[r]) {
      if (found.length >= limit) break;
      if (stack.includes(row) || row.some((v, c) =>
        (r >= 2 && v === stack[r-1][c] && v === stack[r-2][c]) ||
          stack.reduce((n, previous) => n + Number(previous[c] === v), 1) > 3)) continue;
      stack.push(row);
      step(r + 1);
      stack.pop();
    }
  }
  step(0);
  return found;
}
export function binaryPuzzle(day) {
  const random = randomFor('binary', day);
  const [solution] = binarySolve(Array(36).fill(null), shuffle(rows, random), 1);
  const clues = [...solution];
  let hidden = 0;
  for (const i of shuffle(range(36), random)) {
    clues[i] = null;
    if (binarySolve(clues).length !== 1) clues[i] = solution[i];
    else if (++hidden === 21) break;
  }
  return { clues, solution };
}
