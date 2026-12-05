import { Chess } from 'chess.js';

const DAY_MS = 86_400_000;
const EPOCH = Date.UTC(2026, 11, 4);

export function dailyPuzzle(deck, timestamp = Date.now()) {
  const day = Math.floor(timestamp / DAY_MS) - Math.floor(EPOCH / DAY_MS);
  const index = ((day % deck.length) + deck.length) % deck.length;
  return { ...deck[index], date: new Date(timestamp).toISOString().slice(0, 10) };
}

export function playUci(board, uci) {
  return board.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
}

export function boardAt(puzzle, cursor, alternate = null) {
  const board = new Chess(puzzle.fen);
  for (let i = 0; i < cursor; i++) {
    playUci(board, i === puzzle.moves.length - 1 && alternate ? alternate : puzzle.moves[i]);
  }
  return board;
}

export const newProgress = () => ({ cursor: 1, mistakes: 0, hints: 0, hint: 0, result: 'playing', alternate: null });

export function takeHint(progress) {
  if (progress.result !== 'playing' || progress.hint >= 2) return progress;
  return { ...progress, hint: progress.hint + 1, hints: progress.hints + 1 };
}

export function attempt(puzzle, progress, uci) {
  if (progress.result !== 'playing') return progress;
  const board = boardAt(puzzle, progress.cursor);
  try { playUci(board, uci); } catch { return progress; }
  const expected = puzzle.moves[progress.cursor];
  const last = progress.cursor === puzzle.moves.length - 1;
  // Equivalent one-move mates at the end of the line should also count.
  const equivalent = last && board.isCheckmate() && boardAt(puzzle, puzzle.moves.length).isCheckmate();
  if (uci !== expected && !equivalent) return { ...progress, mistakes: progress.mistakes + 1 };
  return {
    ...progress,
    cursor: last ? puzzle.moves.length : progress.cursor + 2,
    hint: 0,
    result: last ? 'solved' : 'playing',
    alternate: uci !== expected ? uci : null,
  };
}

export function restoreProgress(puzzle, data) {
  const hint = data?.hint === true ? 1 : data?.hint === false ? 0 : data?.hint;
  if (!data || !Number.isInteger(data.cursor) || !Number.isInteger(data.mistakes) || data.mistakes < 0 ||
      !Number.isInteger(data.hints) || data.hints < 0 || ![0, 1, 2].includes(hint)) return newProgress();
  if (data.result === 'playing' && data.cursor >= 1 && data.cursor < puzzle.moves.length && data.cursor % 2 === 1) {
    return { ...newProgress(), cursor: data.cursor, mistakes: data.mistakes, hints: data.hints, hint };
  }
  if ((data.result === 'solved' || data.result === 'revealed') && data.cursor === puzzle.moves.length) {
    let alternate = null;
    if (data.result === 'solved' && typeof data.alternate === 'string') {
      const prior = { ...newProgress(), cursor: puzzle.moves.length - 1 };
      alternate = attempt(puzzle, prior, data.alternate).alternate;
    }
    return { ...newProgress(), cursor: data.cursor, mistakes: data.mistakes, hints: data.hints, result: data.result, alternate };
  }
  return newProgress();
}

