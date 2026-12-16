import { dailyRandom } from './puzzles.mjs';

export const pictureWidth = 5;
const mask = 31;

export function runs(bits, width = pictureWidth) {
  const result = [];
  let run = 0;
  for (let i = 0; i < width; i++) {
    if (bits & (1 << i)) run++;
    else if (run) { result.push(run); run = 0; }
  }
  if (run) result.push(run);
  return result;
}
const allRows = Array.from({length:32}, (_, i) => i);
const options = allRows.map(bits => runs(bits).join(','));
export const puzzleClues = (rows, width = pictureWidth) => ({
  rows: rows.map(row => runs(row, width)),
  cols: Array.from({length:width}, (_, i) => runs(rows.reduce((bits, row, j) => bits | (((row >> i) & 1) << j), 0), rows.length)),
});

// Every arrangement of `clue` in a line of `cells` (-1 unknown, 0 blank, 1 filled) that fits what is known.
function placements(clue, cells) {
  const out = [], line = Array(cells.length).fill(0);
  function place(k, start) {
    if (k === clue.length) {
      if (!cells.slice(start).includes(1)) out.push(line.slice());
      return;
    }
    const rest = clue.slice(k + 1).reduce((a, b) => a + b + 1, 0);
    for (let s = start; s + clue[k] + rest <= cells.length; s++) {
      if (cells.slice(start, s).includes(1)) break;
      if (cells.slice(s, s + clue[k]).includes(0) || cells[s + clue[k]] === 1) continue;
      line.fill(1, s, s + clue[k]);
      place(k + 1, s + clue[k] + 1);
      line.fill(0, s, s + clue[k]);
    }
  }
  place(0, 0);
  return out;
}

// Solves with row/column logic alone; returns the grid only when every square is forced.
export function lineSolve(clues) {
  const h = clues.rows.length, w = clues.cols.length, grid = Array.from({length:h}, () => Array(w).fill(-1));
  for (let changed = true; changed;) {
    changed = false;
    const lines = [...clues.rows.map((clue, y) => [clue, Array.from({length:w}, (_, x) => [y, x])]),
      ...clues.cols.map((clue, x) => [clue, Array.from({length:h}, (_, y) => [y, x])])];
    for (const [clue, at] of lines) {
      const cells = at.map(([y, x]) => grid[y][x]);
      if (!cells.includes(-1)) continue;
      const options = placements(clue, cells);
      if (!options.length) return null;
      at.forEach(([y, x], i) => {
        if (cells[i] === -1 && options.every(o => o[i] === options[0][i])) { grid[y][x] = options[0][i]; changed = true; }
      });
    }
  }
  return grid.every(row => !row.includes(-1)) ? grid : null;
}

export const bigPictureWidth = 10;
function dailyPictureV2(day) {
  const random = dailyRandom(day, 'picture-v2'), W = bigPictureWidth;
  for (let i = 0; i < 400; i++) {
    const mirror = random(3) > 0;
    let cells = Array.from({length:W*W}, () => random(100) < 50 ? 1 : 0);
    if (mirror) cells = cells.map((v, at) => at % W < W / 2 ? v : cells[Math.floor(at / W) * W + W - 1 - at % W]);
    // One smoothing pass turns noise into blocky shapes.
    cells = cells.map((v, at) => {
      const x = at % W, y = Math.floor(at / W);
      let sum = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < W && ny < W) sum += cells[ny * W + nx];
      }
      return sum >= 5 || (sum === 4 && v) ? 1 : 0;
    });
    const filled = cells.reduce((a, b) => a + b, 0);
    if (filled < 40 || filled > 68) continue;
    const answer = Array.from({length:W}, (_, y) => cells.slice(y * W, y * W + W).reduce((bits, v, x) => bits | (v << x), 0));
    const clues = puzzleClues(answer, W);
    if (clues.rows.concat(clues.cols).filter(c => c.length > 1).length < 6) continue;
    if (lineSolve(clues)) return {size:W, answer, ...clues};
  }
  const answer = [258, 510, 510, 1023, 819, 903, 975, 975, 462, 0];
  return {size:W, answer, ...puzzleClues(answer, W)};
}

export function countPictures(clues) {
  const rowChoices = clues.rows.map(run => allRows.filter(row => options[row] === run.join(',')));
  const colChoices = clues.cols.map(run => allRows.filter(col => options[col] === run.join(',')));
  // Only keep columns that can match the prefix assembled so far.
  function visit(y, possible) {
    if (y === pictureWidth) return 1;
    let found = 0;
    for (const row of rowChoices[y]) {
      const next = possible.map((choices, x) => choices.filter(col => ((col >> y) & 1) === ((row >> x) & 1)));
      if (next.every(choices => choices.length)) found += visit(y + 1, next);
      if (found > 1) return 2;
    }
    return found;
  }
  return visit(0, colChoices);
}

// v2 boards are 10x10; saves made before v2 keep their 5x5 board.
export function dailyPicture(day, version = 2) {
  if (version === 2) return dailyPictureV2(day);
  const random = dailyRandom(day, 'picture-v1');
  for (let i = 0; i < 180; i++) {
    const answer = Array.from({length:5}, () => 1 + random(mask));
    const clues = puzzleClues(answer);
    const filled = clues.rows.flat().reduce((a,b) => a+b,0);
    if (filled >= 10 && filled <= 17 && clues.cols.every(c => c.length) &&
        clues.rows.concat(clues.cols).some(c => c.length > 1) && countPictures(clues) === 1) {
      return {answer, ...clues};
    }
  }
  const answer = [4,14,31,4,4];
  return {answer, ...puzzleClues(answer)};
}

export function pictureMatches(marks, answer, width = pictureWidth) {
  return marks.every((value, i) => (value === 1) === Boolean(answer[Math.floor(i / width)] & (1 << (i % width))));
}

export const slideGoal = [1,2,3,4,5,6,7,8,0];

export const slideGoalFor = n => Array.from({length:n*n}, (_, i) => (i + 1) % (n*n));

export function slideOptions(blank, n = 3) {
  const col = blank % n;
  return [blank >= n ? blank-n : -1, blank < n*n-n ? blank+n : -1, col ? blank-1 : -1, col < n-1 ? blank+1 : -1].filter(i => i >= 0);
}

export function slideTile(board, at) {
  const blank = board.indexOf(0);
  if (!slideOptions(blank, Math.sqrt(board.length)).includes(at)) return board;
  const next = board.slice();
  [next[blank],next[at]] = [next[at],next[blank]];
  return next;
}

export const slideFinished = board => board.every((tile, i) => tile === (i + 1) % board.length);

function estimate(board, n = 3) {
  return board.reduce((total, tile, i) => total + (tile ? Math.abs(Math.floor(i/n)-Math.floor((tile-1)/n)) + Math.abs(i%n-(tile-1)%n) : 0),0);
}

export const bigSlideSize = 4;
// v2 is the 4x4 fifteen puzzle; saves made before v2 keep the 3x3 board.
function dailySlideV2(day) {
  const random = dailyRandom(day, 'slide-v2'), n = bigSlideSize;
  for (let attempt = 0; ; attempt++) {
    let board = slideGoalFor(n), previous = -1;
    const states = [board.join()], blanks = [n*n-1];
    for (let i = 0, length = 50 + random(20); i < length; i++) {
      const blank = board.indexOf(0), choices = slideOptions(blank, n).filter(cell => cell !== previous);
      previous = blank;
      board = slideTile(board, choices[random(choices.length)]);
      // Cut out loops so the stored answer never revisits a board.
      const seen = states.indexOf(board.join());
      if (seen >= 0) { states.length = blanks.length = seen + 1; continue; }
      states.push(board.join()); blanks.push(board.indexOf(0));
    }
    if (estimate(board, n) >= 20 || attempt > 40) return {size:n, board, solution:blanks.slice(0, -1).reverse()};
  }
}

export function dailySlide(day, version = 2) {
  if (version === 2) return dailySlideV2(day);
  const random = dailyRandom(day, 'slide-v1');
  for (let attempt=0; attempt<50; attempt++) {
    let board = slideGoal, previous = -1;
    const reverse = [];
    const length = 26 + random(7);
    for(let i=0;i<length;i++) {
      const blank = board.indexOf(0);
      const choices = slideOptions(blank).filter(cell => cell !== previous);
      previous = blank;
      board = slideTile(board, choices[random(choices.length)]);
      reverse.push(blank);
    }
    if (estimate(board) >= 10) return { board, solution:reverse.reverse() };
  }
  const solution = [0,1,2,5,8,7,6,3,0,1,2,5,8];
  // This fixed fallback traces a legal walk in reverse from the goal.
  return {board:solution.slice(0,-1).reverse().reduce(slideTile,slideGoal), solution:solution.slice(1)};
}

export function replayPicture(raw, answer, width = pictureWidth) {
  const marks = Array(width * width).fill(0), moves = [];
  for (const entry of Array.isArray(raw?.moves) ? raw.moves.slice(0,8192) : []) {
    const [at, value] = Array.isArray(entry) ? entry : [];
    if (!Number.isInteger(at) || at < 0 || at >= marks.length || ![0,1,2].includes(value) || marks[at] === value) break;
    marks[at] = value; moves.push([at,value]);
    if (pictureMatches(marks,answer,width)) break;
  }
  return {marks,moves,won:pictureMatches(marks,answer,width)};
}

export function replaySlide(raw, initial) {
  let board = initial;
  const moves = [];
  for (const at of Array.isArray(raw?.moves) ? raw.moves.slice(0,4096) : []) {
    const changed = slideTile(board, at);
    if (changed === board) break;
    board = changed; moves.push(at);
    if (slideFinished(board)) break;
  }
  return {board,moves,won:slideFinished(board)};
}
