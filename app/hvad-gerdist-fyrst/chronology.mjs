import { pools } from './events.mjs';

const DAY = 86400000;
const START = Date.UTC(2026, 11, 5);
export const dayKey = (now = Date.now()) => new Date(now).toISOString().slice(0, 10);
export const roundKey = date => 'fyrst:' + date;

function shuffle(list, seed) {
  const copy = list.slice();
  let n = seed >>> 0;
  for (let i = copy.length - 1; i > 0; i--) {
    n ^= n << 13; n ^= n >>> 17; n ^= n << 5;
    const j = (n >>> 0) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Permute complete cross-category combinations, not individual random draws. Each exact set
// appears once per cycle, and years cannot tie within a round.
let deck;
export function chronologyRound(date) {
  if (!deck) {
    const combos = pools.reduce((rows, pool) => rows.flatMap(row =>
      pool.filter(item => !row.some(other => item.year === other.year)).map(item => [...row, item])), [[]]);
    deck = shuffle(combos, 0x6083be91);
  }
  const day = Math.max(0, Math.round((Date.parse(date) - START) / DAY));
  const solution = [...deck[day % deck.length]].sort((a,b) => a.year - b.year);
  let cards = shuffle(solution, (day + 1) ^ 0x675473a1);
  if (cards.every((card,i) => card === solution[i])) cards = [...cards.slice(1), cards[0]];
  return { date, number: day + 1, cards, solution };
}

// Keep the bonus separate from the scored cards and their saved order.
export function timelineBonus({ solution, number }) {
  const candidates = pools.flat().filter(({year}) =>
    year > solution[0].year && year < solution.at(-1).year &&
    solution.every(event => event.year !== year));
  if (!candidates.length) return null;
  const event = candidates[(number - 1) % candidates.length];
  const index = solution.findIndex(card => card.year > event.year);
  return { event, before: solution[index - 1], after: solution[index] };
}

export function moveEvent(order, from, to) {
  if (from === to || from < 0 || to < 0 || from >= order.length || to >= order.length) return order;
  const next = order.slice();
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
}

export function readOrder(json, round) {
  try {
    const parsed = JSON.parse(json);
    const value = parsed?.order ?? parsed;
    if (Array.isArray(value) && value.length === round.cards.length &&
        new Set(value).size === value.length && value.every(id => round.cards.some(card => card.id === id))) return value;
  } catch {}
  return null;
}

export function grade(order, round) {
  const correct = round.solution.map((event,i) => event.id === order[i]);
  return { correct, score: correct.filter(Boolean).length };
}

export function shareLine(order, round, en = false) {
  const { correct, score } = grade(order, round);
  return (en ? 'What Came First? #' : 'Hvað gerðist fyrst? #') + round.number + ' · ' + score + '/5\n' +
    correct.map(ok => ok ? '🟩' : '⬜').join('') + '\n\nhttps://solvihrafn.is/' + (en ? 'what-came-first/' : 'hvad-gerdist-fyrst/');
}

