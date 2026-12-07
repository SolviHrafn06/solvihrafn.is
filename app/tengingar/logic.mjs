import { englishBoards } from './english-boards.mjs';
import { boards } from './boards.mjs';
import { hardBoards } from './hard-boards.mjs';

const DAY = 86400000;
const FIRST_DAY = Date.UTC(2026, 11, 5);
const emoji = ['🟨', '🟩', '🟦', '🟪'];

export const dateKey = () => new Date().toISOString().slice(0, 10);
export const storageKey = (day, en = false) => 'daily-game:' + (en ? 'word-groups:' : 'tengingar:') + day;
export const fresh = () => ({ actions: [], solved: [], mistakes: 0, guesses: [], status: null });

const HARD_START = '2026-12-05';
const wrapIndex = (offset, length) => ((offset % length) + length) % length;

export function puzzleFor(day, savedValue = null, en = false) {
  const offset = Math.floor((Date.parse(day) - FIRST_DAY) / DAY);
  const seed = (offset * 87719 + 71591) >>> 0;
  const board = (groups, id) => ({ id, number: offset + 1, groups, words: groups.flatMap(group => group.words), seed });
  if (en) { const index = wrapIndex(offset, englishBoards.length); return board(englishBoards[index], 'en-' + index); }
  const legacy = board(boards[wrapIndex(offset, boards.length)], 'starter');
  if (day < HARD_START) return legacy;
  // Preserve games saved before the new set shipped, including today's in-progress game.
  if (savedValue) {
    try {
      const saved = JSON.parse(savedValue);
      if (saved?.boardId === 'starter' || (!saved?.boardId && restore(legacy, savedValue).actions.length)) return legacy;
    } catch { /* An unreadable record can't pin a board. */ }
  }
  const index = wrapIndex((Date.parse(day) - Date.parse(HARD_START)) / DAY, hardBoards.length);
  return board(hardBoards[index], 'hard-' + (index + 1));
}

export function shuffle(items, seed) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function apply(puzzle, state, action) {
  if (state.status === 'solved' || state.status === 'ended') return { state };
  if (action === 'give-up') {
    return { state: { ...state, actions: [...state.actions, action], status: 'ended' }, feedback: '' };
  }
  if (!Array.isArray(action) || action.length !== 4 || new Set(action).size !== 4) return { state };

  const previousWords = state.solved.flatMap(i => puzzle.groups[i].words);
  if (!action.every(word => puzzle.words.includes(word) && !previousWords.includes(word))) return { state };

  const colors = action.map(word => puzzle.groups.findIndex(group => group.words.includes(word)));
  const same = colors.every(color => color === colors[0]);
  const repeated = state.actions.some(old => Array.isArray(old) && action.every(word => old.includes(word)));
  if (repeated) return { state, feedback: 'Þú hefur þegar prófað þetta.' };

  let { solved, mistakes } = state;
  let feedback;
  if (same) {
    solved = [...solved, colors[0]];
    feedback = 'Rétt!';
  } else {
    mistakes += 1;
    feedback = colors.some(color => colors.filter(other => other === color).length === 3)
      ? 'Eitt orð er vitlaust.' : 'Þessi orð passa ekki saman.';
  }
  return {
    state: { actions: [...state.actions, action], guesses: [...state.guesses, colors], solved, mistakes,
      status: solved.length === 4 ? 'solved' : mistakes === 4 ? 'ended' : 'started' },
    feedback,
  };
}

export function restore(puzzle, value) {
  try {
    const saved = JSON.parse(value);
    if (saved?.boardId && saved.boardId !== puzzle.id) return fresh();
    const list = saved?.actions;
    return Array.isArray(list) ? list.slice(0, 9).reduce((state, action) => apply(puzzle, state, action).state, fresh()) : fresh();
  } catch {
    return fresh();
  }
}

export function shareText(puzzle, state, day, link, en = false) {
  const title = (en ? 'Daily Connections • ' : 'Tengingar • ') + day.split('-').reverse().join('.');
  const grid = state.guesses.map(row => row.map(group => emoji[group]).join(''));
  return [title, state.solved.length + '/4', ...grid, link].join('\n');
}
