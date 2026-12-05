'use client';

import { useEffect, useState } from 'react';
import { DailyShare, NextDaily } from '../daily-ui';
import { combineTiles, dailyPuzzle, dateKey, replay, restore, shareText, storageKey } from './game-engine.mjs';

const choices = [
  ['+', '+', 'Plús'], ['-', '−', 'Mínus'], ['*', '×', 'Margfalda'], ['/', '÷', 'Deila'],
];

export default function NumbersGame() {
  const [date, setDate] = useState(null);

  useEffect(() => {
    const refresh = () => setDate(dateKey());
    refresh();
    const interval = window.setInterval(refresh, 10000);
    window.addEventListener('focus', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, []);

  return <>
    <h1>Náðu tölunni</h1>
    <p className="numbers-intro">Búðu til töluna með því að reikna með tölunum fyrir neðan. Þú mátt nota hverja þeirra einu sinni.</p>
    {date ? <DailyRound key={date} date={date} /> : <p role="status">Augnablik …</p>}
  </>;
}

function DailyRound({ date }) {
  const [puzzle] = useState(() => dailyPuzzle(date));
  const [record, setRecord] = useState(null);
  const [first, setFirst] = useState(null);
  const [op, setOp] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let saved;
    try { saved = JSON.parse(window.localStorage.getItem(storageKey(date))); }
    catch { saved = null; }
    setRecord(restore(puzzle, saved));
  }, [date, puzzle]);

  const moves = record?.moves ?? [];
  const { tiles, steps, best } = replay(puzzle, moves);
  const done = record?.status === 'solved' || record?.status === 'ended';
  const answer = done ? replay(puzzle, puzzle.solution).best : null;

  function save(status, updated) {
    const next = { status, moves: updated };
    setRecord(next);
    try {
      window.localStorage.setItem(storageKey(date), JSON.stringify(next));
      window.dispatchEvent(new Event('storage'));
    } catch { /* Playback still works without storage. */ }
  }

  function clear() {
    setFirst(null);
    setOp(null);
    setError('');
  }

  function chooseTile(id) {
    if (!record || done) return;
    if (first === id) { clear(); return; }
    setError('');
    if (first === null || op === null) {
      setFirst(id);
      return;
    }
    const move = { left: first, op, right: id };
    const result = combineTiles(tiles, move);
    if (!result) {
      setError(op === '/' ? 'Deilingin þarf að ganga upp.' : 'Svarið verður að vera stærra en núll.');
      return;
    }
    clear();
    save(result.tile.value === puzzle.target ? 'solved' : 'started', [...moves, move]);
  }

  const instruction = tiles.length === 1 ? 'Þú hefur notað allar tölurnar.' :
    first === null ? 'Veldu tölu.' : op === null ? 'Veldu reikniaðgerð.' : 'Veldu aðra tölu.';

  return <>
    <section className="numbers-play" aria-label="Talnaþraut dagsins" aria-busy={!record}>
      <div className="numbers-target"><span>Tala dagsins</span><strong>{puzzle.target}</strong></div>
      <div className="numbers-prompt" role="status">
        {done ? (record.status === 'solved' ? 'Þú náðir tölunni!' : 'Þraut lokið.') : error || instruction}
      </div>
      <div className="numbers-tiles" role="group" aria-label="Tölur í boði">
        {tiles.map(tile => <button key={tile.id} type="button" aria-pressed={first === tile.id}
          disabled={done || !record || tiles.length === 1} onClick={() => chooseTile(tile.id)}
          title={tile.original ? undefined : tile.expression}>{tile.value}</button>)}
      </div>
      {!done && <div className="numbers-ops" role="group" aria-label="Reikniaðgerðir">
        {choices.map(([key, label, name]) => <button key={key} type="button" aria-label={name}
          aria-pressed={op === key} disabled={first === null || tiles.length === 1}
          onClick={() => { setOp(op === key ? null : key); setError(''); }}>{label}</button>)}
      </div>}
      {best && <div className="numbers-best" aria-live="polite"><strong>{best.value}</strong> er næst hingað til
        {best.distance > 0 && <span> · munur: {best.distance}</span>}
      </div>}
      {steps.length > 0 && <details className="numbers-history">
        <summary>Útreikningar</summary>
        <ol>{steps.map(({ id, equation }) => <li key={id}>{equation}</li>)}</ol>
      </details>}
      {!done && <div className="numbers-actions">
        <button type="button" disabled={!moves.length} onClick={() => { clear(); save('started', moves.slice(0, -1)); }}>Til baka</button>
        <button type="button" disabled={!moves.length} onClick={() => { clear(); save('started', []); }}>Byrja aftur</button>
        <button className="numbers-primary" type="button" disabled={!best} onClick={() => { clear(); save('ended', moves); }}>Skila {best?.value ?? 'svari'}</button>
      </div>}
    </section>
    {done && <section className="numbers-result" aria-label="Niðurstaða">
      <h2>{record.status === 'solved' ? 'Nákvæmlega!' : 'Svarið þitt: ' + best.value}</h2>
      <p>{record.status === 'solved' ? 'Svona leystir þú þrautina:' : 'Munur: ' + best.distance + '. Svona má ná tölunni:'}</p>
      <p className="numbers-solution">{(record.status === 'solved' ? best : answer).expression} = {puzzle.target}</p>
      <div className="numbers-result-actions">
        <DailyShare value={shareText(date, record.status, best)} />
        <NextDaily current="tolur" />
      </div>
    </section>}
    <details className="numbers-rules">
      <summary>Reglur</summary>
      <p>Veldu tölu, reikniaðgerð og svo aðra tölu. Svarið kemur í stað talnanna tveggja og má nota aftur.</p>
      <p>Þú þarft ekki að nota allar tölurnar. Aðeins má reikna með heilum tölum stærri en núll. Ef þú nærð ekki tölunni geturðu skilað því svari sem komst næst.</p>
    </details>
  </>;
}
