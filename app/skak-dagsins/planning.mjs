import { Chess } from 'chess.js';

export const files = 'abcdefgh';
export function point(square, flipped) {
  const x = files.indexOf(square[0]) + .5, y = 8.5 - Number(square[1]);
  return flipped ? [8 - x, 8 - y] : [x, y];
}

export function markColor({ ctrlKey, altKey, shiftKey }, arrow) {
  return shiftKey ? 'green' : altKey ? 'blue' : ctrlKey ? (arrow ? 'red' : 'yellow') : (arrow ? 'yellow' : 'red');
}

export function toggleMark(marks, mark) {
  const match = marks.findIndex(item => item.from === mark.from && item.to === mark.to);
  if (match < 0) return [...marks, mark];
  return marks[match].color === mark.color ? marks.filter((_, i) => i !== match) :
    marks.map((item, i) => i === match ? mark : item);
}

export function startLine(fen) {
  return { at: 0, nodes: [{ fen, parent: null, children: [] }] };
}

export function branchMove(line, uci) {
  const node = line.nodes[line.at];
  const chess = new Chess(node.fen);
  let move;
  try { move = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }); }
  catch { return line; }
  const existing = node.children.find(index => line.nodes[index].uci === uci);
  if (existing !== undefined) return { ...line, at: existing };
  const index = line.nodes.length;
  const nodes = line.nodes.map((entry, i) => i === line.at ? { ...entry, children: [...entry.children, index] } : entry);
  nodes.push({ fen: chess.fen(), parent: line.at, children: [], uci, san: move.san, from: move.from, to: move.to, side: move.color });
  return { nodes, at: index };
}

export function branchPath(line) {
  const result = [];
  for (let i = line.at; i !== 0; i = line.nodes[i].parent) result.unshift(i);
  return result;
}

