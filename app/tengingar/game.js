'use client';

import { useCopy } from '../site-locale';
import { useEffect, useState } from 'react';
import { DailyShare, NextDaily } from '../daily-ui';
import { apply, dateKey, fresh, puzzleFor, restore, shareText, shuffle, storageKey } from './logic.mjs';

const feedbackEn = {'Þú hefur þegar prófað þetta.':'You already tried that group.', 'Rétt!':'Correct!', 'Eitt orð er vitlaust.':'One word away.', 'Þessi orð passa ekki saman.':'Those words don’t go together.'};

function Round({ day, puzzle, preview }) {
  const t = useCopy(), en = t(false, true);
  const key = preview ? storageKey(day, en) + ':preview' : storageKey(day, en);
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
    setFeedback(en ? (feedbackEn[next.feedback] ?? '') : (next.feedback ?? ''));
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
    ? (state.status === 'solved' ? t('Þú fannst allar tengingarnar!', 'You found all four groups!') : t('Svona tengdust orðin.', 'Here’s how the words fit together.'))
    : feedback;

  return <>
    <p className="connections-date">{preview ? t('Prufuþraut · ', 'Preview · ') : ''}<time dateTime={day}>{day.split('-').reverse().join('.')}</time></p>
    <div className="connections-grid" aria-label={t('Orð og flokkar','Words and groups')}>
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
      <div className="connections-round-status">
        <span className="connections-selected" aria-live="polite">{chosen.length}/4 {t("valin", "selected")}</span>
        <div className="connections-mistakes" aria-label={t("Tilraunir eftir: ", "Guesses left: ") + (4 - state.mistakes)}>
          <span aria-hidden="true">{t("Tilraunir eftir:", "Guesses left:")}</span>
          {[0,1,2,3].map(i => <span key={i} className="connections-dot" data-used={i >= 4 - state.mistakes} aria-hidden="true" />)}
        </div>
      </div>
      <div className="connections-actions connections-play-actions">
        <button type="button" className="connections-submit" disabled={chosen.length !== 4} onClick={() => commit(chosen)}>{t("Giska", "Guess")}</button>
        <button type="button" onClick={() => setShuffles(n => n + 1)}>{t("Stokka", "Shuffle")}</button>
        <button type="button" disabled={!chosen.length} onClick={() => { setChosen([]); setFeedback(""); }}>{t("Hreinsa", "Clear")}</button>
      </div>
      <div className="connections-giveup">
        {!confirming ? <button type="button" onClick={() => setConfirming(true)}>{t('Gefast upp', 'Give up')}</button> : <>
          <p>{t('Viltu sjá svörin?', 'Show the answers?')}</p>
          <button type="button" onClick={() => commit('give-up')}>{t('Já, sýna svörin', 'Show answers')}</button>
          <button type="button" onClick={() => setConfirming(false)}>{t('Halda áfram', 'Keep playing')}</button>
        </>}
      </div>
    </> : <div className="connections-actions">
      {!preview && <DailyShare value={shareText(puzzle, state, day, t('https://solvihrafn.is/tengingar/', 'https://solvihrafn.is/daily-word-groups/'), en)} />}
      <NextDaily current="tengingar" />
    </div>}
  </>;
}

export default function ConnectionsGame() {
  const t = useCopy(), en = t(false, true);
  const [round, setRound] = useState(null);
  useEffect(() => {
    let currentDay;
    const preview = !en && new URLSearchParams(window.location.search).get('preview') === 'hard';
    function update() {
      const day = dateKey();
      if (day === currentDay) return;
      currentDay = day;
      let saved;
      if (!preview) {
        try { saved = window.localStorage.getItem(storageKey(day, en)); }
        catch { /* Storage may be disabled. */ }
      }
      setRound({ day, puzzle: puzzleFor(day, saved, en), preview });
    }
    update();
    const timer = window.setInterval(update, 10000);
    window.addEventListener('focus', update);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', update); };
  }, [en]);
  return <>
    <h1>{t('Tengingar', 'Daily Word Groups')}</h1>
    <p className="connections-intro">{t('Veldu fjögur orð sem eiga eitthvað sameiginlegt. Finndu alla fjóra flokkana.', 'Choose four words that have something in common. Find all four groups.')}</p>
    {round ? <Round key={round.day} {...round} /> : <p className="connections-date">{t('Sæki þraut dagsins…', 'Loading today’s puzzle…')}</p>}
  </>;
}
