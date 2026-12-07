import { dailyRandom } from './puzzles.mjs';

export const pictureWidth = 5;
const mask = 31;

export function runs(bits) {
  const result = [];
  let run = 0;
  for (let i = 0; i < pictureWidth; i++) {
    if (bits & (1 << i)) run++;
    else if (run) { result.push(run); run = 0; }
  }
  if (run) result.push(run);
  return result;
}
const allRows = Array.from({length:32}, (_, i) => i);
const options = allRows.map(bits => runs(bits).join(','));
export const puzzleClues = rows => ({
  rows: rows.map(runs),
  cols: allRows.slice(0,5).map(i => runs(rows.reduce((bits, row, j) => bits | (((row >> i) & 1) << j), 0))),
});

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

export function dailyPicture(day) {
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

export function pictureMatches(marks, answer) {
  return marks.every((value, i) => (value === 1) === Boolean(answer[Math.floor(i / 5)] & (1 << (i % 5))));
}

export const slideGoal = [1,2,3,4,5,6,7,8,0];

export function slideOptions(blank) {
  const col = blank % 3;
  return [blank >= 3 ? blank-3 : -1, blank < 6 ? blank+3 : -1, col ? blank-1 : -1, col < 2 ? blank+1 : -1].filter(i => i >= 0);
}

export function slideTile(board, at) {
  const blank = board.indexOf(0);
  if (!slideOptions(blank).includes(at)) return board;
  const next = board.slice();
  [next[blank],next[at]] = [next[at],next[blank]];
  return next;
}

export const slideFinished = board => board.every((tile, i) => tile === slideGoal[i]);

function estimate(board) {
  return board.reduce((total, tile, i) => total + (tile ? Math.abs(Math.floor(i/3)-Math.floor((tile-1)/3)) + Math.abs(i%3-(tile-1)%3) : 0),0);
}

export function dailySlide(day) {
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

export function replayPicture(raw, answer) {
  const marks = Array(25).fill(0), moves = [];
  for (const entry of Array.isArray(raw?.moves) ? raw.moves.slice(0,4096) : []) {
    const [at, value] = Array.isArray(entry) ? entry : [];
    if (!Number.isInteger(at) || at < 0 || at >= 25 || ![0,1,2].includes(value) || marks[at] === value) break;
    marks[at] = value; moves.push([at,value]);
    if (pictureMatches(marks,answer)) break;
  }
  return {marks,moves,won:pictureMatches(marks,answer)};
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
