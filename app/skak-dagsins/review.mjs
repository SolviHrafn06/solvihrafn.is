import { boardAt, playUci } from './puzzle.mjs';

const definite = { p: 'Peðið', n: 'Riddarinn', b: 'Biskupinn', r: 'Hrókurinn', q: 'Drottningin', k: 'Kóngurinn' };
const captures = { p: 'peð', n: 'riddara', b: 'biskup', r: 'hrók', q: 'drottningu' };
const promotedTo = { n: 'riddara', b: 'biskupi', r: 'hróki', q: 'drottningu' };
const material = { p: 1, n: 3, b: 3, r: 5, q: 9 };

export function explainSolution(puzzle, alternate = null, en = false) {
  const board = boardAt(puzzle, 1);
  const side = board.turn();
  const taken = [], lost = [];
  let forced = null, last = null;
  for (let i = 1; i < puzzle.moves.length; i++) {
    const uci = i === puzzle.moves.length - 1 && alternate ? alternate : puzzle.moves[i];
    const move = playUci(board, uci);
    if (move.captured) (move.color === side ? taken : lost).push(move.captured);
    if (move.color === side && board.isCheck() && board.moves().length === 1) {
      forced ??= move.san;
    }
    last = move;
  }

  if (en) {
    const piece = {p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
    const color = side === 'w' ? 'White' : 'Black';
    if (board.isCheckmate() && last?.color === side)
      return last.promotion ? 'The pawn promotes to a ' + piece[last.promotion] + ' on ' + last.to + ' and gives checkmate.' :
        'The ' + piece[last.piece] + ' moves to ' + last.to + ' and gives checkmate.';
    if (taken.length === 1 && lost.length === 1 && material[taken[0]] > material[lost[0]])
      return color + ' wins a ' + piece[taken[0]] + ' for a ' + piece[lost[0]] + '.';
    if (taken.length === 1 && !lost.length && taken[0] !== 'p')
      return color + ' wins a ' + piece[taken[0]] + ' without giving up any material.';
    return forced ? 'After ' + forced + ', the opponent has only one legal move.' : null;
  }

  if (board.isCheckmate() && last?.color === side) {
    const move = last.promotion ? 'Peðið verður að ' + promotedTo[last.promotion] + ' á ' + last.to :
      definite[last.piece] + ' fer á ' + last.to;
    return move + ' og mátar. Andstæðingurinn á ekkert svar við skákinni.';
  }
  const color = side === 'w' ? 'hvítt' : 'svart';
  if (taken.length === 1 && lost.length === 1 && material[taken[0]] > material[lost[0]]) {
    return 'Í þessari leikjaröð fær ' + color + ' ' + captures[taken[0]] + ' fyrir ' + captures[lost[0]] + '.';
  }
  if (taken.length === 1 && !lost.length && taken[0] !== 'p') {
    return 'Í þessari leikjaröð tekur ' + color + ' ' + captures[taken[0]] + ' án þess að missa mann.';
  }
  if (forced) return 'Eftir ' + forced + ' á andstæðingurinn bara einn löglegan leik.';
  return null;
}

