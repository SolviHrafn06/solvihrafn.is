'use client';

import { useEffect, useState } from 'react';
import { DailyShare, NextDaily } from '../daily-ui';
import { apply, dateKey, fresh, puzzleFor, restore, shareText, shuffle, storageKey } from './logic.mjs';

function Round({ day, puzzle, preview }) {
  const key = preview ? storageKey(day) + ':preview' : storageKey(day);
  const [state, setState] = useState(fresh);
  const [chosen, setChosen] = useState([]);
  const [shuffles, setShuffles] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    function load() {
      try { setState(restore(puzzle, window.localStorage.getItem(key))); }
      catch { /* Storage may be disabled. */ }
    }
    function sync(event) {
      if (event.key === key) { load(); setChosen([]); setConfirming(false); }
    }
    load();
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [key, puzzle]);

  function commit(action) {
    let current = state;
    try {
      const saved = restore(puzzle, window.localStorage.getItem(key));
      if (saved.actions.length > state.actions.length) current = saved;
    } catch { /* Continue in memory. */ }
    const next = apply(puzzle, current, action);
    setState(next.state);
    setFeedback(next.feedback ?? '');
    setConfirming(false);
    if (next.state !== state) {
      try { window.localStorage.setItem(key, JSON.stringify({ ...next.state, boardId: puzzle.id })); }
      catch { /* Continue in memory. */ }
    }
    if (next.state.solved.length > current.solved.length || next.state.status === 'ended' || next.state.status === 'solved') setChosen([]);
  }

  const done = state.status === 'solved' || state.status === 'ended';
  const revealed = done
    ? [...state.solved, ...puzzle.groups.map((_, i) => i).filter(i => !state.solved.includes(i))]
    : state.solved;
  const visibleWords = shuffle(puzzle.words, puzzle.seed + shuffles * 71).filter(word =>
    !revealed.some(i => puzzle.groups[i].words.includes(word)));
  const note = done
    ? (state.status === 'solved' ? 'Þú fannst allar tengingarnar!' : 'Svona tengdust orðin.')
    : feedback;

  return <>
    <p className="connections-date">{preview ? 'Prufuþraut · ' : ''}<time dateTime={day}>{day.split('-').reverse().join('.')}</time></p>
    <div className="connections-grid" aria-label="Orð og flokkar">
      {revealed.map(i => <article key={i} className="connections-group" data-group={i}>
        <h2>{puzzle.groups[i].name}</h2>
        <p>{puzzle.groups[i].words.join(', ')}</p>
        {puzzle.groups[i].note && <p className="connections-group-note">{puzzle.groups[i].note}</p>}
      </article>)}
      {visibleWords.map(word => <button type="button" key={word} className="connections-tile"
        aria-pressed={chosen.includes(word)} onClick={() => {
          setFeedback('');
          setChosen(old => old.includes(word) ? old.filter(item => item !== word) : old.length < 4 ? [...old, word] : old);
        }}>{word}</button>)}
    </div>
    <p className="connections-feedback" role="status">{note}</p>
    {!done ? <>
      <div className="connections-mistakes" aria-label={`Tilraunir eftir: ${4 - state.mistakes}`}>
        <span aria-hidden="true">Tilraunir eftir:</span>
        {[0,1,2,3].map(i => <span key={i} className="connections-dot" data-used={i >= 4 - state.mistakes} aria-hidden="true" />)}
      </div>
      <div className="connections-actions">
        <button type="button" onClick={() => setShuffles(n => n + 1)}>Stokka</button>
        <button type="button" disabled={!chosen.length} onClick={() => { setChosen([]); setFeedback(''); }}>Hreinsa val</button>
        <button type="button" className="connections-submit" disabled={chosen.length !== 4} onClick={() => commit(chosen)}>Giska</button>
      </div>
      <div className="connections-giveup">
        {!confirming ? <button type="button" onClick={() => setConfirming(true)}>Gefast upp</button> : <>
          <p>Viltu sjá svörin?</p>
          <button type="button" onClick={() => commit('give-up')}>Já, sýna svörin</button>
          <button type="button" onClick={() => setConfirming(false)}>Halda áfram</button>
        </>}
      </div>
    </> : <div className="connections-actions">
      {!preview && <DailyShare value={shareText(puzzle, state, day, 'https://solvihrafn.is/tengingar/')} />}
      <NextDaily current="tengingar" />
    </div>}
  </>;
}

export default function ConnectionsGame() {
  const [round, setRound] = useState(null);
  useEffect(() => {
    let currentDay;
    const preview = new URLSearchParams(window.location.search).get('preview') === 'hard';
    function update() {
      const day = dateKey();
      if (day === currentDay) return;
      currentDay = day;
      let saved;
      if (!preview) {
        try { saved = window.localStorage.getItem(storageKey(day)); }
        catch { /* Storage may be disabled. */ }
      }
      setRound({ day, puzzle: puzzleFor(day, saved), preview });
    }
    update();
    const timer = window.setInterval(update, 10000);
    window.addEventListener('focus', update);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', update); };
  }, []);
  return <>
    <h1>Tengingar</h1>
    <p className="connections-intro">Veldu fjögur orð sem eiga eitthvað sameiginlegt. Finndu alla fjóra flokkana.</p>
    {round ? <Round key={round.day} {...round} /> : <p className="connections-date">Sæki þraut dagsins…</p>}
  </>;
}
