import { restoreProgress } from './puzzle.mjs';

const finished = progress => progress && progress.result !== 'playing';
const resultKey = key => key + ':result';

export function sameProgress(a, b) {
  return a === b || !!a && !!b &&
    ['cursor', 'mistakes', 'hints', 'hint', 'result', 'alternate'].every(key => a[key] === b[key]);
}

function readProgress(storage, key, puzzle) {
  const raw = storage.getItem(key);
  if (!raw) return null;
  try { return restoreProgress(puzzle, JSON.parse(raw)); } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
}

export function readDailyProgress(storage, key, puzzle) {
  const result = readProgress(storage, resultKey(key), puzzle);
  return finished(result) ? result : readProgress(storage, key, puzzle);
}

export function saveDailyProgress(storage, key, puzzle, base, next) {
  const saved = readDailyProgress(storage, key, puzzle);
  if (saved && (finished(saved) || !sameProgress(saved, base))) return { applied: false, progress: saved };
  // A non-final write cannot replace a result, even if another tab finishes between our read and write.
  storage.setItem(finished(next) ? resultKey(key) : key, JSON.stringify(next));
  return { applied: true, progress: next };
}

