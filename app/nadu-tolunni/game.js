'use client';

import { useCopy } from '../site-locale';

import { useEffect, useRef, useState } from 'react';
import { DailyShare, GiveUp, NextDaily, SolutionReveal } from '../daily-ui.js';
import { DailyResults } from '../daily-results';
import { combineTiles, dailyPuzzle, dateKey, replay, restore, shareText, storageKey } from './game-engine.mjs';

const choices = [
  ['+', '+', 'Plús'], ['-', '−', 'Mínus'], ['*', '×', 'Margfalda'], ['/', '÷', 'Deila'],
];

export default function NumbersGame() {
  const t = useCopy();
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
    <h1>{t("Náðu tölunni", "Daily Number Puzzle")}</h1>
    <p className="numbers-intro">{t("Náðu markinu með samlagningu, frádrætti, margföldun og deilingu. Hverja tölu má nota einu sinni og öll milliskref þurfa að gefa jákvæðar heilar tölur.", "Reach the target with addition, subtraction, multiplication and division. Use each tile at most once. Every step must give a positive whole number.")}</p>
    {date ? <DailyRound key={date} date={date} /> : <p role="status">{t("Augnablik …", "Loading…")}</p>}
  </>;
}

function DailyRound({ date }) {
  const t = useCopy();
  const [puzzle] = useState(() => dailyPuzzle(date));
  const [record, setRecord] = useState(null);
  const [first, setFirst] = useState(null);
  const [op, setOp] = useState(null);
  const [error, setError] = useState('');
  const resultHeading = useRef(null);
  const [revealFocus, setRevealFocus] = useState(false);

  useEffect(() => {
    let saved;
    try { saved = JSON.parse(window.localStorage.getItem(storageKey(date))); }
    catch { saved = null; }
    setRecord(restore(puzzle, saved));
  }, [date, puzzle]);

  const moves = record?.moves ?? [];
  const { tiles, steps, best } = replay(puzzle, moves);
  const done = record?.status === 'solved' || record?.status === 'ended';
  const gaveUp = record?.gaveUp === true;
  const solution = done ? replay(puzzle, puzzle.solution) : null;
  const answer = solution?.best;

  function save(status, updated, gaveUp = false) {
    const next = { status, moves: updated, ...(gaveUp ? { gaveUp } : {}) };
    setRecord(next);
    if (status !== 'started' && !gaveUp) window.requestAnimationFrame(() => resultHeading.current?.focus());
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
      setError(op === '/' ? t("Deilingin þarf að ganga upp.", "Division must give a whole number.") : t("Svarið verður að vera stærra en núll.", "The result must be greater than zero."));
      return;
    }
    clear();
    save(result.tile.value === puzzle.target ? 'solved' : 'started', [...moves, move]);
  }

  const instruction = tiles.length === 1 ? t("Þú hefur notað allar tölurnar.", "You’ve used all the numbers.") :
    first === null ? t("Veldu tölu.", "Pick a number.") : op === null ? t("Veldu reikniaðgerð.", "Pick an operation.") : t("Veldu aðra tölu.", "Pick another number.");

  if (done) return <section className="numbers-result" aria-labelledby="numbers-result-title">
    <h2 id="numbers-result-title" ref={resultHeading} tabIndex={-1}>{gaveUp ? t('Gafst upp', 'Gave up') : record.status === 'solved' ? t("Nákvæmlega!", "Exactly right!") : t("Svarið þitt: ", "Your answer: ") + best?.value}</h2>
    <p>{t("Tala dagsins: ", "Today’s target: ")}{puzzle.target}{best?.distance > 0 && <>{t(" · Munur: ", " · Difference: ")}{best.distance}</>}</p>
    <div className="numbers-result-actions">
      <DailyShare value={shareText(date, record.status, best, t(false, true), gaveUp)} />
      <NextDaily current="tolur" />
    </div>
    {gaveUp && <SolutionReveal focus={revealFocus}>
      <p className="numbers-solution">{answer.expression} = {puzzle.target}</p>
      <ol className="numbers-solution-steps">{solution.steps.map(({id,equation}) => <li key={id}>{equation}</li>)}</ol>
    </SolutionReveal>}
    {!gaveUp && <details className="numbers-history">
      <summary>{t("Útreikningar", "Calculations")}</summary>
      {steps.length > 0 && <ol>{steps.map(({ id, equation }) => <li key={id}>{equation}</li>)}</ol>}
        <p>{record.status === 'solved' ? t("Þín lausn", "Your solution") : t("Þín næsta tala", "Your closest result")}</p>
        <p className="numbers-solution">{best.expression} = {best.value}</p>
    </details>}
      {!gaveUp && best.expression !== answer.expression && <details className="numbers-history">
        <summary>{record.status === 'solved' ? t('Önnur leið að markinu', 'Another way to reach the target') : t('Svona nærðu markinu', 'How to reach the target')}</summary>
        <ol>{solution.steps.map(step => <li key={step.id}>{step.equation}</li>)}</ol>
        <p className="numbers-solution">{answer.expression} = {puzzle.target}</p>
      </details>}
    <DailyResults id="tolur" day={date} solved={record.status === 'solved'} />
  </section>;

  return <>
    <section className="numbers-play" aria-label={t("Talnaþraut dagsins", "Daily number puzzle")} aria-busy={!record}>
      <div className="numbers-target"><span>{t("Tala dagsins", "Today’s target")}</span><strong>{puzzle.target}</strong></div>
      <div className="numbers-prompt" role="status">
        {error ? <span className="daily-feedback">{error}</span> : instruction}
      </div>
      <div className="numbers-tiles" role="group" aria-label={t("Tölur í boði", "Available numbers")}>
        {tiles.map(tile => <button key={tile.id} type="button" className={tile.original ? undefined : 'daily-feedback'} aria-pressed={first === tile.id}
          disabled={!record || tiles.length === 1} onClick={() => chooseTile(tile.id)}
          title={tile.original ? undefined : tile.expression}>{tile.value}</button>)}
      </div>
      <div className="numbers-ops" role="group" aria-label={t("Reikniaðgerðir", "Operations")}>
        {choices.map(([key, label, name]) => <button key={key} type="button" aria-label={t(name, ({'+':'Add','-':'Subtract','*':'Multiply','/':'Divide'})[key])}
          aria-pressed={op === key} disabled={first === null || tiles.length === 1}
          onClick={() => { setOp(op === key ? null : key); setError(''); }}>{label}</button>)}
      </div>
      {best && <div className="numbers-best" aria-live="polite"><strong>{best.value}</strong>{t(" er næst hingað til\n        ", " is your closest so far\n        ")}{best.distance > 0 && <span>{t(" · munur: ", " · difference: ")}{best.distance}</span>}
      </div>}
      {steps.length > 0 && <details className="numbers-history">
        <summary>{t("Útreikningar", "Calculations")}</summary>
        <ol>{steps.map(({ id, equation }) => <li key={id}>{equation}</li>)}</ol>
      </details>}
      <div className="numbers-actions">
        <button type="button" disabled={!moves.length} onClick={() => { clear(); save('started', moves.slice(0, -1)); }}>{t("Til baka", "Undo")}</button>
        <button type="button" disabled={!moves.length} onClick={() => { clear(); save('started', []); }}>{t("Byrja aftur", "Start over")}</button>
        <button className="numbers-primary" type="button" disabled={!best} onClick={() => { clear(); save('ended', moves); }}>{best ? t('Skila ', 'Submit ') + best.value : t('Skila svari', 'Submit answer')}</button>
      </div>
      <GiveUp disabled={!record} onConfirm={() => { clear(); setRevealFocus(true); save('ended', moves, true); }} />
    </section>
    <details className="numbers-rules">
      <summary>{t("Reglur", "Rules")}</summary>
      <p>{t("Veldu tölu, reikniaðgerð og svo aðra tölu. Svarið kemur í stað talnanna tveggja og má nota aftur.", "Choose a number, an operation, then another number. The result replaces those two numbers and can be used again.")}</p>
      <p>{t("Þú þarft ekki að nota allar tölurnar. Aðeins má reikna með heilum tölum stærri en núll. Ef þú nærð ekki tölunni geturðu skilað því svari sem komst næst.", "You don’t need to use every number. Only positive whole numbers are allowed. If you can’t hit the target, submit the closest result you found.")}</p>
    </details>
  </>;
}
