const signs = { '+': '+', '-': '−', '*': '×', '/': '÷' };
export const operations = Object.keys(signs);
export const dateKey = (now = new Date()) => now.toISOString().slice(0, 10);
export const storageKey = date => 'daily-game:tolur:' + date;

export function calculate(left, op, right) {
  if (!operations.includes(op) || !Number.isSafeInteger(left) || !Number.isSafeInteger(right) || left < 1 || right < 1) return null;
  const value = op === '+' ? left + right : op === '-' ? left - right : op === '*' ? left * right : left / right;
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

export function startingTiles(numbers) {
  return numbers.map((value, i) => ({ id: 1 << i, value, expression: String(value), original: true }));
}

export function combineTiles(tiles, { left, op, right } = {}) {
  const a = tiles.find(tile => tile.id === left), b = tiles.find(tile => tile.id === right);
  if (!a || !b || (a.id & b.id) !== 0) return null;
  const value = calculate(a.value, op, b.value);
  if (value === null) return null;
  const operand = tile => tile.original ? tile.expression : '(' + tile.expression + ')';
  const tile = { id: a.id | b.id, value, expression: operand(a) + ' ' + signs[op] + ' ' + operand(b), original: false };
  return { tiles: [...tiles.filter(item => item !== a && item !== b), tile], tile, equation: a.value + ' ' + signs[op] + ' ' + b.value + ' = ' + value };
}

function rng(date) {
  let state = 2166136261;
  for (const char of 'nadu-tolunni/1/' + date) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return n => {
    state = (state + 0x6d2b79f5) | 0;
    let x = Math.imul(state ^ (state >>> 15), 1 | state);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) % n;
  };
}

function shuffle(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Sample a solvable 3-digit target from a randomly constructed legal chain.
export function dailyPuzzle(date) {
  const random = rng(date);
  for (let i = 0; i < 160; i++) {
    const largeCount = 1 + random(3);
    const small = shuffle(Array.from({ length: 20 }, (_, j) => 1 + (j % 10)), random);
    const numbers = shuffle([...shuffle([25, 50, 75, 100], random).slice(0, largeCount), ...small.slice(0, 6 - largeCount)], random);
    let tiles = startingTiles(numbers), result;
    const solution = [];
    const length = 3 + random(3);
    for (let j = 0; j < length; j++) {
      const a = result?.tile ?? tiles[random(tiles.length)];
      const others = tiles.filter(tile => tile !== a);
      const b = others[random(others.length)];
      const op = operations[random(operations.length)];
      const flipped = random(2) === 1;
      const move = flipped ? { left: b.id, op, right: a.id } : { left: a.id, op, right: b.id };
      result = combineTiles(tiles, move);
      if (!result) break;
      solution.push(move);
      tiles = result.tiles;
    }
    if (solution.length !== length || result.tile.value < 101 || result.tile.value > 999 || result.tile.value % 5 === 0) continue;
    const target = result.tile.value;
    const trivial = numbers.some((a, x) => numbers.some((b, y) => x !== y &&
      operations.some(op => calculate(a, op, b) === target)));
    if (!trivial) return { date, numbers, target, solution };
  }
  return {
    date, numbers: [25, 50, 2, 9, 5, 7], target: 661,
    solution: [{ left: 1, op: '+', right: 2 }, { left: 3, op: '*', right: 8 },
      { left: 11, op: '-', right: 32 }, { left: 43, op: '-', right: 16 },
      { left: 59, op: '-', right: 4 }],
  };
}

export function replay(puzzle, moves) {
  let tiles = startingTiles(puzzle.numbers);
  let best = null;
  const steps = [];
  for (const move of moves) {
    const result = combineTiles(tiles, move);
    if (!result) return null;
    tiles = result.tiles;
    const distance = Math.abs(result.tile.value - puzzle.target);
    const step = { ...result.tile, equation: result.equation, distance };
    steps.push(step);
    if (best === null || distance < best.distance) best = step;
  }
  return { tiles, steps, best };
}

export function restore(puzzle, data) {
  const blank = { status: null, moves: [] };
  if (!data || !['started', 'solved', 'ended'].includes(data.status) || !Array.isArray(data.moves) || data.moves.length > 5 ||
    data.moves.some(move => !move || typeof move !== 'object')) return blank;
  const board = replay(puzzle, data.moves);
  if (data.status === 'ended' && data.gaveUp === true && board && board.best?.distance !== 0) {
    return { status: 'ended', moves: data.moves, gaveUp: true };
  }
  if (!board || (data.status === 'solved' && board.best?.distance !== 0) ||
    (data.status === 'ended' && (!board.best || board.best.distance === 0))) return blank;
  return { status: board.best?.distance === 0 ? 'solved' : data.status, moves: data.moves };
}

export function shareText(date, status, best, en = false, gaveUp = false) {
  if (status === 'ended' && gaveUp) {
    const header = en ? 'Daily Number Puzzle · ' + date : 'Náðu tölunni · ' + date.split('-').reverse().join('.');
    const result = en ? 'Gave up' : 'Gafst upp';
    const route = en ? 'daily-number-puzzle' : 'nadu-tolunni';
    return header + '\n◻️ ' + result + '\n\nhttps://solvihrafn.is/' + route + '/';
  }
  if (!best || (status !== 'solved' && status !== 'ended')) return '';
  if (en) return 'Daily Number Puzzle · ' + date + '\n' + (status === 'solved' ? '🎯 Hit the target!' : '🟨 Difference: ' + best.distance) + '\n\nhttps://solvihrafn.is/daily-number-puzzle/';
  const score = status === 'solved' ? '🎯 Hitti á töluna!' : '🟨 Munur: ' + best.distance;
  return 'Náðu tölunni · ' + date.split('-').reverse().join('.') + '\n' + score + '\n\nhttps://solvihrafn.is/nadu-tolunni/';
}
