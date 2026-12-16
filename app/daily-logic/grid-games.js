'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GiveUp, SolutionReveal } from '../daily-ui.js';
import { useCopy } from '../site-locale';
import { read, record, Result } from './shared';
import { dailyPicture, dailySlide, replayPicture, replaySlide, runs, slideOptions, slideGoalFor } from './grid-puzzles.mjs';

export function SolutionSteps({step,total,setStep}) {
  const t = useCopy();
  return <div className="logic-actions logic-solution-actions">
    <button type="button" disabled={step===0} onClick={() => setStep(step - 1)}>{t('Til baka', 'Previous')}</button>
    <button type="button" disabled={step===total} onClick={() => setStep(step + 1)}>{t('Næsta skref', 'Next step')}</button>
    <span role="status">{t('Skref:', 'Step:')} {step}/{total}</span>
  </div>;
}

function Controls({active, undo, reset, giveUp}) {
  const t = useCopy();
  return <div className="logic-actions">
    <button type="button" disabled={!active} onClick={undo}>{t('Afturkalla', 'Undo')}</button>
    <button type="button" disabled={!active} onClick={reset}>{t('Byrja upp á nýtt', 'Restart')}</button>
    <GiveUp onConfirm={giveUp} />
  </div>;
}

export function PictureRound({day}) {
  const t = useCopy();
  const [version] = useState(() => { const saved = read('picture',day); return saved && saved.v !== 2 ? 1 : 2; });
  const [puzzle] = useState(() => dailyPicture(day, version));
  const size = puzzle.size ?? 5;
  const [state,setState] = useState(() => replayPicture(read('picture',day),puzzle.answer,size));
  const [tool,setTool] = useState(1);
  const [revealed,setRevealed] = useState(() => read('picture',day)?.revealed === true ? 'saved' : false);
  const {moves,won} = state;
  const done = won || revealed;
  const marks = revealed ? state.marks.map((_,i) => Number(Boolean(puzzle.answer[Math.floor(i/size)] & (1 << (i%size))))) : state.marks;
  const latest = useRef(state), paint = useRef(null);
  const lineDone = (clue, cells) => runs(cells.reduce((bits, v, i) => bits | ((v === 1) << i), 0), cells.length).join() === clue.join();
  latest.current = state;
  function giveUp() {
    record('picture',day,{v:version,moves,status:'ended',revealed:true});
    setRevealed(true);
  }
  function update(list) {
    const next = replayPicture({moves:list},puzzle.answer,size);
    latest.current = next;
    setState(next);
    record('picture',day,list.length ? {v:version,moves:list,status:next.won ? 'solved' : 'started'} : null);
  }
  function square(at, value = latest.current.marks[at] === tool ? 0 : tool) {
    const now = latest.current;
    if (now.won || now.marks[at] === value) return;
    update([...now.moves,[at,value]]);
  }
  // Dragging paints a straight line from the first square, in that square's new value.
  function startPaint(event, at) {
    if (event.button > 0) return;
    event.preventDefault();
    paint.current = {from:at, value:latest.current.marks[at] === tool ? 0 : tool};
    square(at, paint.current.value);
  }
  function movePaint(event) {
    if (!paint.current) return;
    const at = Number(document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-at]')?.dataset.at);
    if (!Number.isInteger(at)) return;
    const {from, value} = paint.current, fx = from % size, fy = Math.floor(from / size), tx = at % size, ty = Math.floor(at / size);
    const across = Math.abs(tx - fx) >= Math.abs(ty - fy), end = across ? tx : ty, start = across ? fx : fy;
    for (let k = Math.min(start, end); k <= Math.max(start, end); k++) square(across ? fy * size + k : k * size + fx, value);
  }
  useEffect(() => {
    const stop = () => { paint.current = null; };
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => { window.removeEventListener('pointerup', stop); window.removeEventListener('pointercancel', stop); };
  }, []);
  return <>
    {won && <Result id="picture" day={day} title={t('Myndin er komin!', 'Picture complete!')}
      text={t('Allar vísbendingarnar passa.', 'You matched every clue.')} share={'🟪 ' + t('Leyst', 'Solved')} />}
    {revealed && <SolutionReveal focus={revealed === true}><p>{t('Svona á að fylla út myndina.', 'Here’s the completed picture.')}</p></SolutionReveal>}
    <section className="logic-panel">
      {!done && <div className="logic-actions grid-tools" role="group" aria-label={t('Verkfæri', 'Tools')}>
        <button type="button" aria-pressed={tool===1} onClick={() => setTool(1)}>{t('■ Fylla', '■ Fill')}</button>
        <button type="button" aria-pressed={tool===2} onClick={() => setTool(2)}>{t('× Merkja autt', '× Mark empty')}</button>
      </div>}
      <table className="picture-grid" data-size={size} aria-label={t('Myndagáta', 'Nonogram board')} onPointerMove={movePaint}>
        <thead><tr><td></td>{puzzle.cols.map((clue,i) => <th key={i} scope="col" className="picture-col" data-done={!done && lineDone(clue, marks.filter((_,at) => at % size === i))}>{(clue.length ? clue : [0]).map((n,j) => <span key={j}>{n}</span>)}</th>)}</tr></thead>
        <tbody>{puzzle.rows.map((clue,y) => <tr key={y}>
          <th scope="row" data-done={!done && lineDone(clue, marks.slice(y*size,y*size+size))}>{clue.join(' ') || '0'}</th>
          {marks.slice(y*size,y*size+size).map((value,x) => <td key={x}><button type="button" disabled={done} className="picture-cell" data-mark={value} data-at={y*size+x}
            aria-label={t('Reitur ', 'Cell ') + 'ABCDEFGHIJ'[x] + (y+1) + ': ' + [t('ómerktur','unmarked'),t('fylltur','filled'),t('merktur auður','marked empty')][value]}
            onPointerDown={e => startPaint(e, y*size+x)} onClick={e => { if (e.detail === 0) square(y*size+x); }}>{value===2 ? '×' : ''}</button></td>)}
        </tr>)}</tbody>
      </table>
      {!done && <Controls active={moves.length>0} undo={() => update(moves.slice(0,-1))} reset={() => update([])} giveUp={giveUp} />}
    </section>
    <details className="daily-game-guide"><summary>{t('Reglur', 'Rules')}</summary><p>{t(
      'Tölurnar segja hversu margir samliggjandi reitir eru fylltir. „2 1“ þýðir tveir saman, að minnsta kosti einn auður reitur og svo einn fylltur. Þú þarft ekki að merkja alla auða reiti.',
      'Each number is the length of a run of filled squares. “2 1” means two together, at least one blank, then one filled square. Marking blanks is optional.'
    )}</p></details>
  </>;
}

export function SlideRound({day}) {
  const t = useCopy();
  const [version] = useState(() => { const saved = read('slide',day); return saved && saved.v !== 2 ? 1 : 2; });
  const [puzzle] = useState(() => dailySlide(day, version));
  const {board:initial,solution} = puzzle, size = puzzle.size ?? 3, goal = slideGoalFor(size);
  const [state,setState] = useState(() => replaySlide(read('slide',day),initial));
  const [revealed,setRevealed] = useState(() => read('slide',day)?.revealed === true ? 'saved' : false);
  const [step,setStep] = useState(0);
  const {moves,won}=state;
  const done = won || revealed;
  const board = revealed ? replaySlide({moves:solution.slice(0,step)},initial).board : state.board;
  const available = slideOptions(board.indexOf(0), size);
  const boardRef = useRef(null), pending = useRef(null);
  const allowedMotion = () => document.documentElement.dataset.motion !== "off" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useLayoutEffect(() => {
    const move = pending.current, element = boardRef.current;
    pending.current = null;
    if (!move || !element?.contains(move.tile) || !allowedMotion()) return;
    // Move the real, keyed button. Positions are relative to the board so
    // inserting the result above it does not change the slide distance.
    move.tile.getAnimations().forEach(animation => animation.cancel());
    const frame = element.getBoundingClientRect(), rect = move.tile.getBoundingClientRect();
    const dx = move.x - (rect.left-frame.left), dy = move.y - (rect.top-frame.top);
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    move.tile.animate([
      { transform:"translate(" + dx + "px," + dy + "px)" },
      { transform:"translate(0,0)" }
    ], {duration:175,easing:"cubic-bezier(.22,.7,.26,1)"});
  }, [board]);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const disable = () => { if (!allowedMotion()) boardRef.current?.getAnimations({subtree:true}).forEach(animation => animation.cancel()); };
    const observer = new MutationObserver(disable);
    observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-motion"]});
    preference.addEventListener("change",disable);
    return () => { observer.disconnect(); preference.removeEventListener("change",disable); };
  }, []);
  function prepMove(at,motion) {
    const element = boardRef.current;
    const tile = element?.children[at];
    pending.current = null;
    if (motion && tile?.matches(".slide-tile") && allowedMotion()) {
      const frame = element.getBoundingClientRect(), rect = tile.getBoundingClientRect();
      pending.current = { tile, x:rect.left-frame.left, y:rect.top-frame.top };
    } else if (!motion) {
      element?.getAnimations({subtree:true}).forEach(animation => animation.cancel());
    }
  }
  function giveUp() {
    prepMove(-1,false);
    record('slide',day,{v:version,moves,status:'ended',revealed:true});
    setRevealed(true);
  }
  function showStep(nextStep) {
    const next = replaySlide({moves:solution.slice(0,nextStep)},initial);
    prepMove(next.board.indexOf(0),true);
    setStep(nextStep);
  }
  function update(list, motion = true) {
    const next = replaySlide({moves:list},initial);
    prepMove(next.board.indexOf(0),motion);
    setState(next);
    record('slide',day,list.length ? {v:version,moves:list,status:next.won ? 'solved' : 'started'} : null);
  }
  return <>
    {won && <Result id="slide" day={day} title={t('Allar tölurnar í röð!', 'All tiles in order!')}
      text={t('Skref: ', 'Moves: ') + moves.length} share={'🧩 ' + moves.length + ' ' + t('skref', 'moves')} />}
    {revealed && <SolutionReveal focus={revealed === true}><p>{t('Hér er ein leið frá upphafsstöðu.', 'Here’s one solution from the starting board.')}</p><SolutionSteps step={step} total={solution.length} setStep={showStep} /></SolutionReveal>}
    <section className="logic-panel">
      <div className="logic-topline"><strong role="status">{moves.length} {t('skref', 'moves')}</strong>
        <span>{t('Markmið', 'Goal')}: <span className="slide-target" data-size={size} aria-label={t('1 til '+(size*size-1)+', auður reitur neðst til hægri','1 to '+(size*size-1)+', blank at bottom right')}>
          {goal.map(n=><span key={n} aria-hidden="true">{n || '·'}</span>)}
        </span></span>
      </div>
      <div className="slide-board" data-size={size} ref={boardRef} role="group" aria-label={t('Renniborð', 'Sliding board')}>
        {board.map((tile,at)=>tile ? <button key={tile} type="button" className="slide-tile" data-movable={!done && available.includes(at)} data-next={revealed && solution[step]===at}
          disabled={done} aria-disabled={!available.includes(at)} onClick={() => { if(available.includes(at)) update([...moves,at]); }}>{tile}</button>
          : <span key={0} className="slide-blank" aria-label={t('Auður reitur', 'Blank space')}/>)}
      </div>
      {!done && <Controls active={moves.length>0} undo={() => update(moves.slice(0,-1))} reset={() => update([], false)} giveUp={giveUp} />}
    </section>
    <details className="daily-game-guide"><summary>{t('Reglur', 'Rules')}</summary><p>{t(
      'Ýttu á tölu við auða reitinn til að færa hana yfir. Raðaðu tölunum í röð frá vinstri til hægri, línu fyrir línu, með auða reitinn neðst til hægri.',
      'Tap a tile next to the blank to slide it in. Put the numbers in order, reading left to right, row by row, with the blank in the bottom-right corner.'
    )}</p></details>
  </>;
}
