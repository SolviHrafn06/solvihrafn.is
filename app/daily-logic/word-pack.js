'use client';

import { useEffect, useRef, useState } from 'react';
import { GiveUp, NextDaily, SolutionReveal } from '../daily-ui';
import { useCopy, useLocale } from '../site-locale';
import { read, record, Result } from './shared';
import { dailyLadder, dailyWords, normalizeWord, oneLetterApart, restorePath, shortestLadder } from './word-pack.mjs';
import './word-pack.css';

const saveId = (id, locale) => locale === 'en' ? id + '-en' : id;

export function ScramblesRound({day}) {
  return <LetterRound day={day} id="scrambles" />;
}
export function MissingRound({day}) {
  return <LetterRound day={day} id="missing" />;
}

function LetterRound({day, id}) {
  const locale = useLocale();
  return <LetterPlay key={day + locale} day={day} id={id} locale={locale} />;
}

function LetterPlay({day, id, locale}) {
  const t = useCopy();
  const store = saveId(id, locale);
  const puzzles = dailyWords(day, locale, id);
  const [state, setState] = useState({ solved: 0, misses: 0 });
  const [ready, setReady] = useState(false);
  const [gaveUp, setGaveUp] = useState(false);
  const reveal = useRef(false);
  const [draft, setDraft] = useState('');
  const [message, setMessage] = useState('');
  const input = useRef(null);

  useEffect(() => {
    const saved = read(store, day);
    if (Number.isInteger(saved?.solved) && saved.solved >= 0 && saved.solved <= 3) {
      setState({solved: saved.solved, misses: Number.isInteger(saved.misses) && saved.misses > 0 ? saved.misses : 0});
    }
    setGaveUp(saved?.gaveUp === true && saved.solved < 3);
    setReady(true);
  }, [store, day]);

  const puzzle = puzzles[state.solved];
  const missing = id === 'missing';
  const label = missing ? t('Stafirnir sem vantar', 'Missing letters') : t('Orðið þitt', 'Your word');
  function giveUp() {
    if (!ready || !puzzle) return;
    reveal.current = true;
    record(store, day, {...state, gaveUp:true, status:'ended'});
    setGaveUp(true);
  }
  function check(event) {
    event.preventDefault();
    if (!ready || !puzzle || gaveUp) return;
    const guess = normalizeWord(draft);
    if (guess.length !== puzzle.entry.length || !/^\p{L}+$/u.test(guess)) {
      setMessage(t('Sláðu inn ', 'Enter ') + puzzle.entry.length + t(' stafi.', ' letters.'));
      input.current?.focus();
      return;
    }
    const correct = guess === puzzle.entry;
    const next = {solved: state.solved + Number(correct), misses: state.misses + Number(!correct)};
    setState(next);
    record(store, day, {...next, status: next.solved === 3 ? 'solved' : 'started'});
    setMessage(correct ? t('Rétt!', 'Correct!') : t('Ekki alveg. Prófaðu aftur.', 'Not quite. Try again.'));
    if (correct) setDraft('');
    else input.current?.select();
    if (next.solved < 3) input.current?.focus();
  }

  if (gaveUp) return <SolutionReveal title={t('Réttu orðin', 'The answers')} focus={reveal.current}>
    <ol className="word-pack-review">{puzzles.map(p => <li key={p.answer}><strong>{p.answer}</strong> · {p.clue}</li>)}</ol>
    <NextDaily current={id} />
  </SolutionReveal>;

  if (!puzzle) return <Result id={id} day={day} title={t('Öll orðin rétt!', 'All three words found!')}
    text={state.misses === 0 ? t('Engar rangar ágiskanir.', 'No wrong guesses.') : t('Rangar ágiskanir: ', 'Wrong guesses: ') + state.misses}
    share={'🟩🟩🟩 3/3' + (state.misses === 0 ? ' ✨' : '')} />;
  return <section className="logic-panel word-pack" aria-busy={!ready}>
    <div className="logic-topline"><strong>{t('Orð ', 'Word ')}{state.solved + 1}/3</strong></div>
    <p className="word-pack-clue">{puzzle.clue}</p>
    <div className="word-pack-letters" role="img" aria-label={puzzle.shown.map(letter => letter || t('vantar staf', 'missing letter')).join(', ')}>
      {puzzle.shown.map((letter, at) => <span key={at} data-hole={!letter || undefined} aria-hidden="true">{letter || '＿'}</span>)}
    </div>
    <form className="word-pack-form" onSubmit={check}>
      <label htmlFor={id + '-entry'}>{label}</label>
      <div className="logic-actions">
        <input id={id + '-entry'} ref={input} disabled={!ready} value={draft} onChange={e => setDraft(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} />
        <button type="submit" disabled={!ready || !draft.trim()}>{t('Athuga', 'Check')}</button>
      </div>
    </form>
    <p role="status" className="word-pack-status">{message && <span key={state.solved + ':' + state.misses + ':' + message} className="daily-feedback">{message}</span>}</p>
    <GiveUp onConfirm={giveUp} disabled={!ready} />
  </section>;
}

export function LadderRound({day}) {
  const locale = useLocale();
  return <LadderPlay key={day + locale} day={day} locale={locale} />;
}

function LadderPlay({day, locale}) {
  const t = useCopy();
  const puzzle = dailyLadder(day, locale);
  const store = saveId('ladder', locale);
  const [saved, setSaved] = useState(null);
  const [gaveUp, setGaveUp] = useState(false);
  const reveal = useRef(false);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');
  const path = restorePath(saved, puzzle);
  const current = path.at(-1);
  const won = current === puzzle.goal;
  const steps = path.length - 1;
  useEffect(() => {
    const saved = read(store, day);
    setSaved(saved?.path ?? null);
    setGaveUp(saved?.gaveUp === true);
    setReady(true);
  }, [store, day]);

  function update(nextPath, notice) {
    setSaved(nextPath);
    setMessage(notice);
    record(store, day, nextPath.length === 1 ? null : {path:nextPath, status:nextPath.at(-1) === puzzle.goal ? 'solved' : 'started'});
  }

  if (gaveUp && !won) return <SolutionReveal title={t('Stysta leiðin', 'A shortest route')} focus={reveal.current}>
    <ol className="word-pack-trail">{shortestLadder(puzzle.start, puzzle.goal, puzzle.words)
      .map(word => <li key={word}>{word}</li>)}</ol>
    <NextDaily current="ladder" />
  </SolutionReveal>;
  if (won) return <>
    <Result id="ladder" day={day} title={t('Þú komst alla leið!', 'You made it!')}
      text={t('Skref: ', 'Steps: ') + steps + ' · ' + t('Stysta leið: ', 'Shortest route: ') + puzzle.best}
      share={'🪜 ' + steps + '/' + puzzle.best + ' ' + t('skref', 'steps')} />
    <details className="logic-panel word-pack"><summary>{t('Leiðin þín', 'Your route')}</summary>
      <ol className="word-pack-trail">{path.map(word => <li key={word}>{word}</li>)}</ol>
    </details>
  </>;
  return <section className="logic-panel word-pack" aria-busy={!ready}>
    <div className="logic-topline"><strong>{t('Markorð: ', 'Goal: ')}<span className="word-pack-goal">{puzzle.goal}</span></strong>
      <span>{t('Fæst skref: ', 'Fewest steps: ')}{puzzle.best}</span></div>
    <ol className="word-pack-trail" aria-label={t('Leiðin þín', 'Your route')}>
      {path.map(word => <li key={word} aria-current={word === current ? 'step' : undefined}>{word}</li>)}
    </ol>
    <div className="word-pack-bank" role="group" aria-label={t('Orð í boði', 'Word bank')}>
      {puzzle.words.map(word => {
        const seen = path.includes(word);
        const legal = !seen && oneLetterApart(current, word);
        return <button key={word} type="button" data-legal={legal || undefined} disabled={!ready || seen} onClick={() => {
          if (!legal) { setMessage(t('Þú mátt bara breyta einum staf.', 'Change exactly one letter.')); return; }
          update([...path, word], t('Núverandi orð: ', 'Current word: ') + word);
        }}>{word}</button>;
      })}
    </div>
    <p role="status" className="word-pack-status">{message && <span key={message} className="daily-feedback">{message}</span>}</p>
    <div className="logic-actions">
      <button type="button" disabled={!steps} onClick={() => update(path.slice(0,-1), t('Núverandi orð: ', 'Current word: ') + path.at(-2))}>{t('Til baka', 'Undo')}</button>
      <button type="button" disabled={!steps} onClick={() => update([puzzle.start], t('Byrjað upp á nýtt.', 'Restarted.'))}>{t('Byrja upp á nýtt', 'Restart')}</button>
    </div>
    <GiveUp disabled={!ready} onConfirm={() => {
      reveal.current = true;
      record(store, day, {path, gaveUp:true, status:'ended'});
      setGaveUp(true);
    }} />
  </section>;
}
