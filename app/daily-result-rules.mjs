import {hundredWordIds} from './daily-hundred/catalog.mjs';

const translatedPuzzles = new Set([
  'ord', 'tengingar', 'scrambles', 'missing', 'ladder', 'wordsearch',
  'cryptogram', 'letter-box', 'mini-crossword', 'rebus', 'word-hunt',
  ...hundredWordIds.filter(id => id !== 'password-puzzle'),
]);
const dominoLevels = new Set(['easy', 'medium', 'hard']);

export function resultScope(id, locale) {
  return translatedPuzzles.has(id) ? locale : 'shared';
}

export function validResultScope(id, scope) {
  if (id === 'domino') return dominoLevels.has(scope);
  return scope === resultScope(id, 'en') || scope === resultScope(id, 'is');
}

export const attemptLimits = {
  ord: [1, 6],
  lag: [1, 10],
  tengingar: [0, 3],
  putt: [1, 99],
};
