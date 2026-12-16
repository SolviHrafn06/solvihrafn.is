'use client';

import { useEffect, useRef, useState } from 'react';
import { useCopy } from '../site-locale';
import { GiveUp, NextDaily, SolutionReveal } from '../daily-ui';
import { useDailyRound } from './shared.js';
import VisualArt from './visual-art.js';
import { daysArt, differences, jigsawOrder, ordered, sequence } from './visual-engine.mjs';
import './visual.css';

export default function Visual({ id, day }) {
  if (id === 'jigsaw') return <Jigsaw id={id} day={day}/>;
  if (id === 'spot-difference') return <Spot id={id} day={day}/>;
  return <Memory id={id} day={day}/>;
}

function Result({ id, status, gaveUp, children }) {
  const t = useCopy();
  if (status !== 'ended' && status !== 'solved') return null;
  return <>
    {status === 'solved' ? <p className="fifty-feedback" role="status">{t('Þú náðir því!', 'You solved it!')}</p>
      : <SolutionReveal focus={gaveUp}>{children}</SolutionReveal>}
    <NextDaily current={id}/>
  </>;
}

function Jigsaw({ id, day }) {
  const t = useCopy(), art = daysArt(day, id);
  const { value, status, ready, save } = useDailyRound(id, day, { parts: jigsawOrder(day), moves: 0 });
  const [picked, select] = useState(null);
  const [gaveUp, setGaveUp] = useState(false);
  if (!ready) return null;
  const locked = status === 'solved' || status === 'ended';
  const parts = status === 'ended' ? ordered : value.parts;
  function swap(index) {
    if (locked) return;
    if (index === picked) { select(null); return; }
    if (picked === null) { select(index); return; }
    const next = [...parts];
    [next[index], next[picked]] = [next[picked], next[index]];
    select(null);
    save({parts: next, moves: value.moves + 1,lastSwap:[index,picked]}, next.every((part, i) => part === i) ? 'solved' : 'started');
  }
  function undoSwap(){
    const [a,b]=value.lastSwap,next=[...parts];
    [next[a],next[b]]=[next[b],next[a]];
    select(null);
    save({parts:next,moves:value.moves-1});
  }
  return <div className="fifty-panel visual-game">
    <div className="visual-board visual-jigsaw" aria-label={t('Myndpúsl', 'Jigsaw board')}>
      {parts.map((tile, index) => <button key={index} type="button" onClick={() => swap(index)}
        aria-label={t('Reitur ', 'Tile ') + (index + 1)} aria-pressed={picked === index} disabled={locked}>
        <VisualArt tile={tile} art={art}/>
      </button>)}
    </div>
    <p role="status">{picked !== null ? t('Veldu annan bút til að skipta á þeim.', 'Choose a second tile to swap them.')
      : value.moves + ' ' + t('skipti', value.moves === 1 ? 'swap' : 'swaps')}
      {!locked&&<> · {parts.filter((tile,i)=>tile===i).length}/{parts.length} {t('á réttum stað','in place')}</>}</p>
    {!locked && <div className="fifty-actions">
      <button type="button" className="fifty-btn" disabled={!value.lastSwap} onClick={undoSwap}>{t('Afturkalla síðustu skipti','Undo last swap')}</button>
      <GiveUp onConfirm={() => { select(null); setGaveUp(true); save(value, 'ended'); }}/>
    </div>}
    <Result id={id} status={status} gaveUp={gaveUp}>
      <p>{t('Svona lítur myndin út þegar allir bútarnir eru á réttum stað.', 'The board above shows every piece in its correct place.')}</p>
      <div className="visual-preview"><VisualArt art={art}/></div>
    </Result>
  </div>;
}

function Spot({ id, day }) {
  const t = useCopy(), art = daysArt(day, id), changed = differences(day);
  const { value, status, ready, save } = useDailyRound(id, day, { found: [], misses: 0 });
  const [miss, setMiss] = useState(null);
  const [gaveUp, setGaveUp] = useState(false);
  if (!ready) return null;
  const locked = status === 'solved' || status === 'ended';
  function guess(index) {
    if (locked || value.found.includes(index)) return;
    if (!changed.includes(index)) {
      setMiss(index);
      save({ ...value, misses: value.misses + 1 }, 'started');
      return;
    }
    setMiss(null);
    const found = [...value.found, index];
    save({ ...value, found }, found.length === changed.length ? 'solved' : 'started');
  }
  function panel(right) {
    return <section aria-label={right ? t('Seinni mynd', 'Second picture') : t('Fyrri mynd', 'First picture')}>
      <h2>{right ? t('Mynd B', 'Picture B') : t('Mynd A', 'Picture A')}</h2>
      <div className="visual-board visual-spot-board">
        {ordered.map(index => <button type="button" key={index} onClick={() => guess(index)}
          className={value.found.includes(index) ? 'is-found' : status === 'ended' && changed.includes(index) ? 'is-revealed' : miss === index ? 'is-miss' : undefined}
          aria-disabled={locked || value.found.includes(index)} aria-label={(right ? t('Mynd B, reitur ', 'Picture B, tile ') : t('Mynd A, reitur ', 'Picture A, tile ')) + (index + 1)}>
          <VisualArt tile={index} art={art} changed={right ? changed : []}/>
          {(value.found.includes(index) || (status === 'ended' && changed.includes(index))) &&
            <span className="visual-mark" aria-hidden="true">{value.found.includes(index) ? '✓' : changed.indexOf(index) + 1}</span>}
          {!locked && miss === index && <span className="visual-mark" aria-hidden="true">×</span>}
        </button>)}
      </div>
    </section>;
  }
  return <div className="fifty-panel visual-game">
    <div className="visual-spot">{panel(false)}{panel(true)}</div>
    <p role="status">{value.found.length}/{changed.length} {t('fundin', 'found')}{miss === null ? '' : t(' · Enginn munur þar.', ' · No difference there.')}</p>
    {!locked && <div className="fifty-actions"><GiveUp onConfirm={() => { setMiss(null); setGaveUp(true); save(value, 'ended'); }}/></div>}
    <Result id={id} status={status} gaveUp={gaveUp}>
      <p>{t('Allur munurinn er merktur á myndunum hér að ofan.', 'All five differences are marked on the pictures above.')}</p>
      <p>{t('Reitir, frá vinstri til hægri og ofan frá: ', 'Tiles, counted left to right, top to bottom: ')}
        {[...changed].sort((a,b) => a-b).map(i => i+1).join(', ')}.</p>
    </Result>
  </div>;
}

function Memory({ id, day }) {
  const t = useCopy(), pattern = sequence(day);
  const pad=useRef(null);
  const { value, status, ready, save } = useDailyRound(id, day, { reached: 2, mistakes: 0 });
  const [phase, setPhase] = useState('idle');
  const [cue, setCue] = useState(null);
  const [entered, setEntered] = useState([]);
  const [note, setNote] = useState('');
  const [gaveUp, setGaveUp] = useState(false);
  const length = Math.min(pattern.length, value.reached + 1);
  const locked = status === 'solved' || status === 'ended';

  useEffect(() => {
    if (phase !== 'watch') return;
    let step = 0;
    let timer;
    function pulse() {
      setCue(pattern[step]);
      step++;
      timer = setTimeout(() => {
        setCue(null);
        if (step < length) timer = setTimeout(pulse, 250);
        else timer = setTimeout(() => setPhase('repeat'), 250);
      }, 980);
    }
    timer = setTimeout(pulse, 320);
    return () => clearTimeout(timer);
  }, [id, day, length, phase]); // pattern is fixed by id/day

  if (!ready) return null;
  function watch() {
    if (locked || phase === 'watch') return;
    pad.current?.focus();
    if (status === 'new') save(value, 'started');
    setEntered([]);
    setNote('');
    setPhase('watch');
  }
  function guess(index) {
    if (phase !== 'repeat' || locked) return;
    if (pattern[entered.length] !== index) {
      save({ ...value, mistakes: value.mistakes + 1 }, 'started');
      setPhase('idle');
      setNote(t(`Skref ${entered.length+1} · Þú valdir ${index+1}. Rétt tala var ${pattern[entered.length]+1}.`,
        `Step ${entered.length+1} · You chose ${index+1}. The number was ${pattern[entered.length]+1}.`));
      return;
    }
    const next = [...entered, index];
    setEntered(next);
    if (next.length === length) {
      save({ ...value, reached: length }, length === pattern.length ? 'solved' : 'started');
      setPhase('idle');
      setNote('good');
    }
  }
  return <div className="fifty-panel visual-game">
    <p>{t('Lengd raðar: ', 'Sequence length: ')}<b>{length}/{pattern.length}</b></p>
    <div className="visual-memory" ref={pad} role="group" tabIndex={0} aria-label={t('Talnaborð', 'Number pad')}
      onKeyDown={e=>{
        if(!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&/^[1-9]$/.test(e.key))guess(Number(e.key)-1);
      }}>
      {Array.from({length:9},(_,i) => <button type="button" key={i} className={cue === i ? 'is-cue' : undefined}
        aria-disabled={phase !== 'repeat' || locked} onClick={() => guess(i)}>{i+1}</button>)}
    </div>
    <p role="status" className="visual-memory-status">{locked ? '' : phase === 'watch' ? (cue === null ? t('Fylgstu með…', 'Watch…') : t('Númer ', 'Number ') + (cue+1))
      : phase === 'repeat' ? t('Endurtaktu röðina: ', 'Repeat the sequence: ') + entered.length + '/' + length
      : note === 'good' ? t('Rétt! Nú bætist ein tala við.', 'Right! The next sequence adds one number.')
      : note||t('Sjáðu röðina og sláðu hana svo inn.', 'Watch the sequence, then enter it from memory.')}</p>
    {!locked && <div className="fifty-actions">
      <button type="button" className="fifty-btn" onClick={watch} disabled={phase === 'watch'}>{phase === 'repeat'
        ? t('Sjá aftur', 'Watch again') : t('Sýna röð', 'Show sequence')}</button>
      <GiveUp onConfirm={() => { setCue(null); setPhase('idle'); setGaveUp(true); save(value, 'ended'); }}/>
    </div>}
    <Result id={id} status={status} gaveUp={gaveUp}>
      <p>{t('Öll röðin, frá fyrstu tölu til þeirrar síðustu:', 'The full sequence, from first to last:')}</p>
      <ol className="visual-pattern">{pattern.map((n,i) => <li key={i}>{n+1}</li>)}</ol>
    </Result>
  </div>;
}

