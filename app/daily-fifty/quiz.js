'use client';
import { useId, useMemo, useRef, useState } from 'react';
import { DailyShare, GiveUp, NextDaily, SolutionReveal } from '../daily-ui';
import { useLocale, useCopy } from '../site-locale';
import { newDailies } from './catalog.mjs';
import { useDailyRound } from './shared';
import { addGuess, GUESS_LIMIT, movieHint, normalGuess, puzzleFor, quizKinds, quizShare, readTries, suggest, triedGuess } from './quiz.mjs';
import { PostGameNote } from '../daily-results';
import { countryNotes } from './country-notes.mjs';
import './quiz.css';

export default function QuizGame({ id, day }) {
  const locale = useLocale(), t = useCopy();
  const puzzle = puzzleFor(id, day), game = newDailies.find(entry => entry.id === id);
  const { value, status, ready, save } = useDailyRound(id, day, null);
  const field = useRef(null);
  const comboId = useId(), helpId = useId();
  const [typed, setTyped] = useState('');
  const [focus, setFocus] = useState(false);
  const [active, setActive] = useState(-1);
  const [notice, setNotice] = useState('');
  const [focusAnswer, setFocusAnswer] = useState(false);
  const kind = quizKinds[id];
  const suggestions = useMemo(() => !kind ? [] : suggest(typed, kind.entries, locale), [typed, kind, locale]);
  if (!puzzle || !game) return null;
  if (!ready) return <p role="status">{t('Hleð þraut…', 'Loading puzzle…')}</p>;

  const guesses = readTries(value, puzzle);
  const done = value?.answer === puzzle.id && (status === 'solved' || status === 'ended');
  const solved = done && status === 'solved';
  const showHints = !done && guesses.length >= 2;
  const showSuggestions = focus && suggestions.length > 0;
  const answer = puzzle[locale];
  const title = game.name[locale];
  function record(input) {
    const next = addGuess(guesses, input, puzzle);
    if (!next) {
      setNotice(triedGuess(guesses,input,puzzle)
        ? t('Þú hefur þegar prófað þetta svar. Tilraunirnar eru jafn margar og áður.', 'You already tried that answer. No guess used.')
        : t('Skrifaðu inn nafn fyrst.', 'Type a name first.'));
      return;
    }
    setNotice(next.status === 'started' ? t('Ekki rétt. Prófaðu aftur.', 'Not quite. Try again.') : '');
    save({ answer:puzzle.id, guesses:next.guesses, hint:!!value?.hint }, next.status);
    setTyped('');
    setActive(-1);
    if (next.status !== 'started') setFocusAnswer(true);
    else field.current?.focus();
  }
  function choose(label) {
    setTyped(label);
    setActive(-1);
    setFocus(false);
    field.current?.focus();
  }
  return <>
    <div className={'fifty-panel quiz-panel ' + (kind.country ? 'quiz-map' : 'quiz-film')}>
      <div className="quiz-clue">
        {kind.country
          ? <svg viewBox="0 0 320 200" role="img" aria-label={done ? answer : t('Útlínur landsins sem á að giska á', 'Outline of the mystery country')}><path d={puzzle.clue}/></svg>
          : <p>{puzzle.clue}</p>}
      </div>
      {kind.country && <small className="quiz-credit">
        <a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noreferrer">Natural Earth</a>
        <span> · {t('Smáeyjar og afskekkt svæði geta vantað.', 'Small islands and outlying territories may be omitted.')}</span>
      </small>}
      {!done && <div className="quiz-play">
        <form onSubmit={e => {
          e.preventDefault();
          if (showSuggestions && active >= 0) { choose(suggestions[active].label); return; }
          record(typed);
        }}>
          <label htmlFor={comboId+'-input'}>{kind.country ? t('Hvaða land er þetta?', 'Which country is it?') : t('Hvaða mynd er þetta?', 'Which movie is it?')}</label>
          <div className="quiz-submit">
            <div className="quiz-search">
              <input id={comboId+'-input'} ref={field} value={typed} onChange={e => {setTyped(e.target.value);setActive(-1);setFocus(true);setNotice('');}}
                onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
                placeholder={kind.country ? t('Sláðu inn land…', 'Type a country…') : t('Sláðu inn titil…', 'Type a movie title…')}
                role="combobox" aria-expanded={showSuggestions} aria-autocomplete="list" aria-controls={comboId}
                aria-describedby={helpId} aria-activedescendant={showSuggestions && active >= 0 ? comboId+'-'+active : undefined}
                autoComplete="off" autoCorrect="off" spellCheck="false" enterKeyHint="done" maxLength={130}
                onKeyDown={e => {
                  if(e.key==='Escape'){ setFocus(false); setActive(-1); }
                  else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&suggestions.length){
                    e.preventDefault(); setFocus(true); setActive(a=>e.key==='ArrowUp' ? (a<=0 ? suggestions.length-1 : a-1) : (a+1)%suggestions.length);
                  }
                }}/>
              <ul id={comboId} role="listbox" aria-label={t('Tillögur', 'Suggestions')} hidden={!showSuggestions}>
                {suggestions.map(({label},i)=><li key={label} id={comboId+'-'+i} role="option" aria-selected={i===active}
                  onPointerDown={e=>e.preventDefault()} onClick={()=>choose(label)}>{label}</li>)}
              </ul>
            </div>
            <button className="fifty-btn" type="submit" data-primary="true" disabled={normalGuess(typed).length < 2}>{t('Giska', 'Guess')}</button>
          </div>
          <p className="quiz-count" id={helpId}>{guesses.length} / {GUESS_LIMIT} {t('tilraunir notaðar', 'guesses used')}</p>
        </form>
        <p role="status" className="quiz-notice">{notice}</p>
      </div>}
      {guesses.length>0 && <ol className="quiz-history" aria-label={t('Ágiskanir', 'Your guesses')}>
        {guesses.map((entry,i)=><li key={i} data-correct={solved && i===guesses.length-1}>
          <span aria-hidden="true">{solved && i===guesses.length-1?'✓':'×'}</span><span>{entry}</span>
        </li>)}
      </ol>}
      {!done && <div className="fifty-actions quiz-actions">
        {showHints && !value?.hint && <button className="fifty-btn" type="button" onClick={()=>save({answer:puzzle.id,guesses,hint:true})}>{t('Vísbending', 'Hint')}</button>}
        {showHints && value?.hint && (kind.country?
          <p role="status">{t('Fyrsti stafurinn er', 'The first letter is')} <strong>{[...answer][0]}</strong>.</p>:
          <p role="status">{t('Titill á ensku','English title')} · <strong>{movieHint(answer)}</strong></p>)}
        <GiveUp onConfirm={() => {setFocusAnswer(true);save({ answer:puzzle.id, guesses, hint:!!value?.hint }, 'ended');}} />
      </div>}
    </div>
    {done && <>
      <div className="fifty-feedback quiz-result"><SolutionReveal title={solved ? t('Rétt!', 'Correct!') : t('Svarið', 'The answer')} focus={focusAnswer}><strong>{answer}</strong></SolutionReveal></div>
      {kind.country && countryNotes[puzzle.id] && <PostGameNote><p>{countryNotes[puzzle.id][locale]}</p></PostGameNote>}
      <div className="fifty-actions"><DailyShare value={quizShare(title, day, guesses.length, status, game.routes[locale])}/><NextDaily current={id}/></div>
    </>}
  </>;
}


