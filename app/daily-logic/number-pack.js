'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale } from '../site-locale';
import { Result, read, record } from './shared';
import { GiveUp, SolutionReveal } from '../daily-ui.js';
import { balancePuzzle, balanceWon, binaryPuzzle, binaryWon, crossWon, totalsPuzzle } from './number-pack.mjs';
import './number-pack.css';

const ids = ['totals', 'balance', 'binary'];
const generators = { totals: totalsPuzzle, balance: balancePuzzle, binary: binaryPuzzle };
// Only Balance has a v2 board; saves without v:2 keep the v1 board.
const balanceVersion = day => { const saved = read('balance', day); return saved && saved.v !== 2 ? 1 : 2; };
const validators = { totals: crossWon, balance: balanceWon, binary: binaryWon };
const en = {
  totals: 'Use each digit from 1 to 9 once. The numbers at the edges are the sums of the rows and columns.',
  balance: 'Pick four numbers for the left side. The other four go on the right. Both sides must add up to the same number.',
  balance2: 'Move numbers to the left side until both sides add up to the same total. Each side can hold any number of tiles.',
  binary: 'Fill every square with 0 or 1. Each row and column needs three of each, with no three alike in a row. No two rows or two columns may be identical.',
  check: 'Check', reset: 'Start over', wrong: 'Not quite. Try again!', solved: 'Solved!', share: '✅ Solved',
  answer: 'Your completed puzzle.', reveal: 'Here is the solution.', ended: 'Gave up', endedShare: '◻️ Gave up', cycle: 'Tap a square to cycle through blank, 0 and 1.', bank: 'Available digits', cross: 'Number cross', binaryBoard: 'Binary grid',
  rowSum: 'Row sum', columnSum: 'Column sum', row: 'Row', column: 'column', empty: 'empty', fixed: 'given',
  balanceBoard: 'Move numbers left or right', onLeft: 'Move to right', onRight: 'Move to left',
  target: 'Each side needs', left: 'Left', right: 'Right', remove: 'Clear square', zero: 'Place 0', one: 'Place 1',
};
const is = {
  totals: 'Notaðu hvern tölustaf frá 1 til 9 einu sinni. Tölurnar við borðið segja til um summu hverrar raðar og hvers dálks.',
  balance: 'Veldu fjórar tölur vinstra megin. Hinar fjórar fara hægra megin. Summan þarf að vera sú sama báðum megin.',
  balance2: 'Færðu tölur yfir til vinstri þar til summan er sú sama báðum megin. Hvor hlið má hafa hversu margar tölur sem er.',
  binary: 'Settu 0 eða 1 í hvern reit. Í hverri röð og dálki eiga 0 og 1 að koma þrisvar fyrir, en aldrei þrír eins í röð. Engar tvær raðir eða tveir dálkar mega vera eins.',
  check: 'Athuga svar', reset: 'Byrja aftur', wrong: 'Ekki alveg. Prófaðu aftur!', solved: 'Rétt!', share: '✅ Leyst',
  answer: 'Svona leystir þú þrautina.', reveal: 'Svona er lausnin.', ended: 'Gafst upp', endedShare: '◻️ Gafst upp', cycle: 'Ýttu á reit til að skipta á milli 0, 1 og auðs reits.', bank: 'Tölustafir í boði', cross: 'Talnakross', binaryBoard: 'Tvíundarþraut',
  rowSum: 'Summa raðar', columnSum: 'Summa dálks', row: 'Röð', column: 'dálkur', empty: 'auður reitur', fixed: 'gefinn',
  balanceBoard: 'Færa tölur til vinstri eða hægri', onLeft: 'Færa til hægri', onRight: 'Færa til vinstri',
  target: 'Hvor hlið þarf að gefa', left: 'Vinstri', right: 'Hægri', remove: 'Tæma reit', zero: 'Setja 0', one: 'Setja 1',
};

function clean(id, puzzle, data) {
  if (!Array.isArray(data)) return id === 'balance' ? [] : puzzle.clues;
  if (id === 'balance') { const n = puzzle.values.length; return [...new Set(data.filter(v => Number.isInteger(v) && v >= 0 && v < n))].slice(0, puzzle.size ? n - 1 : 4); }
  const seen = new Set(puzzle.clues.filter(v => v !== null));
  return puzzle.clues.map((clue, i) => {
    if (clue !== null) return clue;
    if (id === 'binary') return data[i] === 0 || data[i] === 1 ? data[i] : null;
    const v = data[i];
    if (!puzzle.bank.includes(v) || seen.has(v)) return null;
    seen.add(v);
    return v;
  });
}

export function TotalsRound({ day }) { return <NumberRound key={day} day={day} id="totals" />; }
export function BalanceRound({ day }) { return <NumberRound key={day} day={day} id="balance" />; }
export function BinaryRound({ day }) { return <NumberRound key={day} day={day} id="binary" />; }

function NumberRound({ day, id }) {
  const l = useLocale() === 'en' ? en : is;
  const puzzle = useMemo(() => id === 'balance' ? balancePuzzle(day, balanceVersion(day)) : generators[id](day), [day, id]);
  const tag = id === 'balance' ? { v: puzzle.size ? 2 : 1 } : {};
  const [board, setBoard] = useState(null);
  const [result, setResult] = useState(null);
  const done = Boolean(result);
  const gaveUp = result === 'ended';
  const [active, setActive] = useState(null);
  const [wrong, setWrong] = useState(0);

  useEffect(() => {
    const previous = read(id, day);
    const restored = clean(id, puzzle, previous?.board);
    setBoard(restored);
    setResult(previous?.status === 'ended' ? 'ended' : previous?.status === 'solved' && validators[id](puzzle, restored) ? 'solved' : null);
  }, [day, id, puzzle]);
  if (!ids.includes(id) || !board) return null;
  const changed = id === 'balance' ? board.length > 0 : board.some((v, i) => puzzle.clues[i] === null && v !== null);
  const ready = id === 'balance' ? (puzzle.size ? board.length > 0 : board.length === 4) : board.every(v => v !== null);
  function update(newBoard) {
    setBoard(newBoard);
    setWrong(0);
    record(id, day, { ...tag, status: 'started', board: newBoard });
  }
  function enter(value) {
    if (done || active === null) return;
    if (id === 'totals' && value !== null && board.includes(value)) return;
    update(board.map((v, i) => i === active ? value : v));
    if (value !== null) {
      const empty = board.findIndex((v, i) => i > active && v === null);
      const earlier = board.findIndex((v, i) => i !== active && v === null);
      setActive(empty >= 0 ? empty : earlier >= 0 ? earlier : active);
    }
  }
  function chooseDigit(value) {
    if (active !== null) enter(value);
    else {
      const start = board.indexOf(null);
      if (start < 0 || board.includes(value)) return;
      update(board.map((v,i) => i === start ? value : v));
      const next = board.findIndex((v, i) => i > start && v === null);
      setActive(next >= 0 ? next : start);
    }
  }
  function check() {
    if (!validators[id](puzzle, board)) { setWrong(attempt => attempt + 1); return; }
    setResult('solved');
    record(id, day, { ...tag, status: 'solved', board });
  }
  function giveUp() {
    setWrong(0);
    setResult('ended');
    record(id, day, { ...tag, status: 'ended', board });
  }
  function keyCell(event, i) {
    if (['Backspace', 'Delete'].includes(event.key)) {
      event.preventDefault(); update(board.map((v, at) => at === i ? null : v)); setActive(i);
    } else if (id === 'binary' ? /^[01]$/.test(event.key) : /^[1-9]$/.test(event.key)) {
      const digit = Number(event.key);
      event.preventDefault();
      if (id === 'totals' && board.includes(digit)) return;
      update(board.map((v, at) => at === i ? digit : v)); setActive(i);
    }
  }
  const visible = gaveUp ? puzzle.solution : board;
  const cell = (i, width) => {
    const given = puzzle.clues[i] !== null;
    const value = visible[i];
    const label = l.row + ' ' + (Math.floor(i / width) + 1) + ', ' + l.column + ' ' + (i % width + 1)
      + ': ' + (value ?? l.empty) + (given ? ' (' + l.fixed + ')' : '');
    if (given) return <span key={i} className="number-cell number-given" aria-label={label}>{value}</span>;
    return <button type="button" className="number-cell" data-cell={i} key={i} disabled={done} aria-label={label} aria-pressed={i === active && !done}
      onClick={() => {
        setActive(i);
        if (id === 'binary') update(board.map((v, at) => at === i ? v === null ? 0 : v === 0 ? 1 : null : v));
      }} onKeyDown={event => keyCell(event, i)}>{value ?? ''}</button>;
  };
  const selectedSum = id === 'balance' ? visible.reduce((total, i) => total + puzzle.values[i], 0) : 0;
  const content = <>
    {id === 'totals' && <>
      <div className="number-grid number-cross" role="group" aria-label={l.cross}>
        {[0, 1, 2].map(row => <div className="number-row" key={row}>
          {[0, 1, 2].map(col => cell(row * 3 + col, 3))}
          <span className="number-clue" aria-label={l.rowSum + ' ' + puzzle.sums[row]}>{puzzle.sums[row]}</span>
        </div>)}
        <div className="number-row">
          {[0, 1, 2].map(i => <span className="number-clue" key={i} aria-label={l.columnSum + ' ' + puzzle.sums[3 + i]}>{puzzle.sums[3 + i]}</span>)}
        </div>
      </div>
      {!done && <div className="number-bank" aria-label={l.bank} role="group">
        {puzzle.bank.map(v => <button type="button" key={v} disabled={board.includes(v)} onClick={() => chooseDigit(v)}>{v}</button>)}
        <button type="button" aria-label={l.remove} disabled={active === null || board[active] === null} onClick={() => enter(null)}>×</button>
      </div>}
    </>}
    {id === 'binary' && <>
      <div className="number-grid number-binary" role="group" aria-label={l.binaryBoard}>{board.map((_, i) => cell(i, 6))}</div>
      {!done && <p className="number-cycle">{l.cycle}</p>}
      {!done && <div className="number-bank">
        <button type="button" aria-label={l.zero} disabled={active === null} onClick={() => enter(0)}>0</button>
        <button type="button" aria-label={l.one} disabled={active === null} onClick={() => enter(1)}>1</button>
        <button type="button" aria-label={l.remove} disabled={active === null || board[active] === null} onClick={() => enter(null)}>×</button>
      </div>}
    </>}
    {id === 'balance' && <>
      <p className="number-target">{l.target} <strong>{puzzle.target}</strong></p>
      <div className="number-balance" role="group" aria-label={l.balanceBoard}>
        {[true, false].map(left => {
          const total = left ? selectedSum : 2 * puzzle.target - selectedSum;
          return <section className="number-pan" key={String(left)}>
            <h3>{left ? l.left : l.right}</h3>
            <strong data-matched={total === puzzle.target}>{total}</strong>
            <div>{puzzle.values.map((v, i) => left === visible.includes(i) ?
              <button type="button" key={i} data-number={i} disabled={done || (!left && board.length === (puzzle.size ? puzzle.size - 1 : 4))}
                aria-label={(left ? l.onLeft : l.onRight) + ': ' + v}
                onClick={() => update(left ? board.filter(x => x !== i) : [...board, i])}>{v}</button> : null)}</div>
          </section>;
        })}
      </div>
    </>}
  </>;
  return <section className="number-pack" data-number-game={id}>
    {!done && <p className="number-instructions">{l[id === 'balance' && puzzle.size ? 'balance2' : id]}</p>}
    {gaveUp ? <SolutionReveal>{content}</SolutionReveal> : content}
    {!done ? <>
      <div className="number-actions">
        <button type="button" disabled={!changed} onClick={() => { update(clean(id, puzzle)); setActive(null); }}>{l.reset}</button>
        <button type="button" className="number-check" disabled={!ready} onClick={check}>{l.check}</button>
        <GiveUp onConfirm={giveUp} />
      </div>
      <p className="number-feedback" role="status">{wrong > 0 && <span key={wrong} className="daily-feedback">{l.wrong}</span>}</p>
    </> : <Result id={id} day={day} title={gaveUp ? l.ended : l.solved} text={gaveUp ? l.reveal : l.answer} share={gaveUp ? l.endedShare : l.share} />}
  </section>;
}
