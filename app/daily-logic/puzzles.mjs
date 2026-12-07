export const digits = [1, 2, 3, 4, 5, 6];
export const codeSize = 4;
export const maxGuesses = 6;
export const cells = 25;
const width = 5;
const allLights = (1 << cells) - 1;

export function dailyRandom(day, game) {
  let s = 2166136261;
  for (const c of day + ':' + game) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  return limit => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return (s >>> 0) % limit;
  };
}

function draw(size, total, next) {
  const pool = Array.from({length:total}, (_, i) => i);
  return Array.from({length:size}, () => pool.splice(next(pool.length), 1)[0]);
}

export function dailyCode(day) {
  return draw(codeSize, digits.length, dailyRandom(day, 'code-v1')).map(i => digits[i]);
}

export function validGuess(guess, length = codeSize) {
  return Array.isArray(guess) && guess.length === length &&
    new Set(guess).size === length && guess.every(n => digits.includes(n));
}

export function gradeCode(code, guess) {
  const exact = guess.filter((n, i) => n === code[i]).length;
  return { exact, misplaced: guess.filter(n => code.includes(n)).length - exact };
}

function neighbours(cell) {
  const col = cell % width;
  return [cell, cell >= width ? cell - width : -1, cell + width < cells ? cell + width : -1,
    col > 0 ? cell - 1 : -1, col < width - 1 ? cell + 1 : -1].filter(i => i >= 0);
}
const masks = Array.from({length:cells}, (_, i) => neighbours(i).reduce((mask, square) => mask | (1 << square), 0));

export const flip = (board, at) => board ^ masks[at];
export const applyMoves = (board, moves) => moves.reduce(flip, board);
export const litCount = board => {
  let count = 0;
  for (let bits = board & allLights; bits; bits &= bits - 1) count++;
  return count;
};

export function lightsSolution(board) {
  let best = null;
  // Once the first row is chosen, each following row is forced by lights above it.
  for (let top = 0; top < (1 << width); top++) {
    let state = board;
    const moves = [];
    const press = i => { state = flip(state, i); moves.push(i); };
    for (let i = 0; i < width; i++) if (top & (1 << i)) press(i);
    for (let i = width; i < cells; i++) if (state & (1 << (i - width))) press(i);
    if (state === 0 && (!best || moves.length < best.length)) best = moves;
  }
  return best;
}

export function dailyLights(day) {
  const random = dailyRandom(day, 'lights-v1');
  for (let i = 0; i < 32; i++) {
    const moves = draw(7 + random(4), cells, random);
    const board = applyMoves(0, moves);
    const par = lightsSolution(board).length;
    if (par >= 7 && litCount(board) >= 8) return { board, par };
  }
  const board = applyMoves(0, [0, 2, 7, 8, 12, 15, 19, 22, 24]);
  return { board, par: lightsSolution(board).length };
}

export function restoreCode(raw, code) {
  const guesses = [];
  for (const row of Array.isArray(raw?.guesses) ? raw.guesses.slice(0, maxGuesses) : []) {
    if (!validGuess(row) || guesses.some(g => g.join('') === row.join(''))) break;
    guesses.push(row);
    if (gradeCode(code, row).exact === codeSize) break;
  }
  const last = guesses.at(-1);
  const won = last?.every((n, i) => n === code[i]) ?? false;
  const status = won ? 'solved' : guesses.length >= maxGuesses ? 'ended' : 'started';
  const draft = status === 'started' && Array.isArray(raw?.draft) && raw.draft.length <= codeSize &&
    validGuess(raw.draft, raw.draft.length) ? raw.draft : [];
  return { guesses, draft, status };
}

export function restoreLights(raw, initial) {
  const moves = [];
  let board = initial;
  for (const at of Array.isArray(raw?.moves) ? raw.moves.slice(0, 4096) : []) {
    if (!board || !Number.isInteger(at) || at < 0 || at >= cells) break;
    moves.push(at);
    board = flip(board, at);
  }
  return { moves, board, status: board ? 'started' : 'solved' };
}
