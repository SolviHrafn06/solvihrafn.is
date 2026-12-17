'use client';

import { useEffect, useRef, useState } from 'react';
import { GiveUp, SolutionReveal } from '../daily-ui.js';
import { LogicResults, read, record, Result } from './shared';
import { PictureRound, SlideRound } from './grid-games';
import { MazeRound, PegRound } from './extra-games';
import { gamesFor } from '../daily-catalog';
import { useCopy, useLocale } from '../site-locale';
import { applyMoves, cells, codeSize, dailyCode, dailyLights, digits, gradeCode, litCount, lightsSolution, maxGuesses, restoreCode, restoreLights } from './puzzles.mjs';

const today = () => new Date().toISOString().slice(0, 10);
const lightName = i => 'ABCDE'[i % 5] + (Math.floor(i / 5) + 1);

function CodeRound({day}) {
  const t = useCopy();
  const answer = dailyCode(day);
  const [state, setState] = useState(() => restoreCode(read('code', day), answer));
  const [revealed, setRevealed] = useState(() => read('code', day)?.revealed === true ? 'saved' : false);
  const [message, setMessage] = useState('');
  const { guesses, draft, status } = state;
  const done = revealed || status !== 'started';
  const remaining = maxGuesses - guesses.length;

  function change(guesses, draft) {
    const next = restoreCode({ guesses, draft }, answer);
    setState(next);
    setMessage('');
    record('code', day, next.guesses.length || next.draft.length ? next : null);
  }
  function giveUp() {
    record('code', day, {...state, status:'ended', revealed:true});
    setRevealed(true);
  }
  function submit(event) {
    event.preventDefault();
    if (done || draft.length !== codeSize) return;
    if (guesses.some(row => row.join('') === draft.join(''))) {
      setMessage(t('Þú hefur þegar prófað þessa tölu.', 'You’ve already tried that code.'));
      return;
    }
    const {exact, misplaced} = gradeCode(answer, draft);
    change([...guesses, draft], []);
    if (exact !== codeSize && remaining > 1) {
      setMessage(t('Rétt sæti: ', 'Right place: ') + exact + ' · ' + t('Rangt sæti: ', 'Wrong place: ') + misplaced);
    }
  }

  return <>
    {!done && <form className="logic-panel logic-code" onSubmit={submit} onKeyDown={e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat) return;
      const value = Number(e.key);
      if (digits.includes(value)) {
        e.preventDefault();
        if (draft.length < codeSize && !draft.includes(value)) change(guesses, [...draft, value]);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        change(guesses, draft.slice(0, -1));
      }
    }}>
      <div className="logic-topline"><strong>{t('Næsta ágiskun', 'Your guess')}</strong><span>{remaining}/{maxGuesses} {t('tilraunir eftir', 'tries left')}</span></div>
      <div className="logic-slots" aria-label={t('Tölurnar sem þú hefur valið', 'Digits you’ve selected')}>
        {Array.from({length:codeSize}, (_, i) => <span className={i === draft.length ? 'logic-slot next' : 'logic-slot'} key={i}>{draft[i] ?? '·'}</span>)}
      </div>
      <div className="logic-digits">{digits.map(n => <button key={n} type="button" aria-disabled={draft.includes(n) || draft.length === codeSize}
        onClick={() => { if (draft.length < codeSize && !draft.includes(n)) change(guesses, [...draft, n]); }}>{n}</button>)}</div>
      <div className="logic-actions">
        <button className="logic-primary" type="submit" disabled={draft.length !== codeSize}>{t('Giska', 'Guess')}</button>
        <button type="button" disabled={!draft.length} onClick={() => change(guesses, draft.slice(0, -1))}>{t('Eyða síðasta', 'Backspace')}</button>
        <GiveUp onConfirm={giveUp} />
      </div>
      <p key={message} className="logic-feedback daily-feedback" role="status">{message}</p>
    </form>}
    {done && <Result id="code" day={day} title={revealed ? t('Þú gafst upp', 'You gave up') : status === 'solved' ? t('Kóðinn er réttur!', 'Code cracked!') : t('Engar tilraunir eftir', 'Out of tries')}
      text={status === 'solved' ? t('Tilraunir: ', 'Guesses: ') + guesses.length : t('Svarið er hér fyrir neðan.', 'See the answer below.')}
      share={status === 'solved' ? '🔓 ' + guesses.length + '/' + maxGuesses : '🔒 X/' + maxGuesses} />}
    {done && status !== 'solved' && <SolutionReveal focus={revealed === true}><p>{t('Rétti kóðinn:', 'The code:')}</p><div className="logic-slots" aria-label={answer.join(' ')}>{answer.map(n => <span className="logic-slot" key={n}>{n}</span>)}</div></SolutionReveal>}
    {guesses.length > 0 && <section className="logic-history" aria-label={t('Fyrri ágiskanir', 'Previous guesses')}>
      <h2>{t('Fyrri ágiskanir', 'Previous guesses')}</h2>
      <ol reversed>{guesses.slice().reverse().map(row => {
        const { exact, misplaced } = gradeCode(answer, row);
        return <li key={row.join('')}><strong>{row.join(' ')}</strong><div>
          <span>{t('Rétt sæti', 'Right place')}: <b>{exact}</b></span>
          <span>{t('Rangt sæti', 'Wrong place')}: <b>{misplaced}</b></span>
        </div></li>;
      })}</ol>
    </section>}
    <details className="daily-game-guide"><summary>{t('Reglur', 'Rules')}</summary><p>{t(
      'Kóðinn er fjórar mismunandi tölur frá 1 til 6. „Rétt sæti“ þýðir að talan sé á réttum stað. „Rangt sæti“ þýðir að talan sé í kóðanum en á öðrum stað. Þú færð sex tilraunir.',
      'The code uses four different digits from 1 to 6. “Right place” means a digit is in the correct position. “Wrong place” means the digit is in the code but in a different position. You get six guesses.'
    )}</p></details>
  </>;
}

function LightsRound({day}) {
  const t = useCopy();
  const {board:initial, par} = dailyLights(day);
  const [state, setState] = useState(() => restoreLights(read('lights', day), initial));
  const [revealed, setRevealed] = useState(() => read('lights', day)?.revealed === true ? 'saved' : false);
  const [focus, setFocus] = useState(0);
  const {board, moves} = state;
  const done = revealed || board === 0;
  const presses = revealed ? lightsSolution(board) : null;
  function giveUp() {
    record('lights', day, {moves, status:'ended', revealed:true});
    setRevealed(true);
  }
  const refs = useRef([]);
  function change(list) {
    const next = {moves:list, board:applyMoves(initial, list)};
    const status = next.board ? 'started' : 'solved';
    setState({...next, status});
    record('lights', day, list.length ? {moves:list,status} : null);
  }
  return <>
    {revealed && <SolutionReveal focus={revealed === true}><p>{t('Ýttu einu sinni á hvern merktan reit til að slökkva á öllum ljósunum. Röðin skiptir ekki máli.', 'Press each marked tile once to turn off all the lights. The order doesn’t matter.')}</p><p><strong>{presses?.map(lightName).join(' · ')}</strong></p></SolutionReveal>}
    {done && !revealed && <Result id="lights" day={day} title={t('Slökkt á öllum!', 'Lights out!')}
      text={t('Skref: ', 'Moves: ') + moves.length + ' · ' + (moves.length === par ? t('Fæstu mögulegu!', 'Best possible!') : t('Fæst möguleg skref: ', 'Fewest possible: ') + par)}
      share={'💡 ' + moves.length + ' · ' + t('Fæst: ', 'Best: ') + par} />}
    <section className="logic-panel logic-lights">
      <div className="logic-topline"><strong>{moves.length} {t('skref', 'moves')}</strong><span>{t('Fæst möguleg skref: ', 'Fewest possible: ')}{par}</span></div>
      <div className="logic-board" role="group" aria-label={t('Ljósaborð', 'Light board')}>
        {Array.from({length:cells}, (_, i) => {
          const on = Boolean(board & (1 << i));
          const row = Math.floor(i / 5), col = i % 5;
          const label = lightName(i);
          const partOfSolution = presses?.includes(i) ?? false;
          return <button key={i} type="button" className="logic-light" data-solution={partOfSolution}
            ref={node => { refs.current[i] = node; }} aria-label={label + ': ' + (on ? t('Kveikt', 'Lit') : t('Slökkt', 'Off')) + (partOfSolution ? t(', ýttu hér', ', press here') : '')}
            aria-pressed={on} disabled={done} tabIndex={!done && focus === i ? 0 : -1}
            onFocus={() => setFocus(i)}
            onClick={() => change([...moves, i])} onKeyDown={e => {
              const delta = {ArrowLeft:col ? -1 : 0, ArrowRight:col < 4 ? 1 : 0,
                ArrowUp:row ? -5 : 0, ArrowDown:row < 4 ? 5 : 0}[e.key];
              if (delta === undefined) return;
              e.preventDefault();
              refs.current[i + delta]?.focus();
            }}><span aria-hidden="true">{partOfSolution ? '×' : on ? '✦' : '·'}</span></button>;
        })}
      </div>
      {!done && <div className="logic-actions">
        <button type="button" disabled={!moves.length} onClick={() => change(moves.slice(0, -1))}>{t('Afturkalla', 'Undo')}</button>
        <button type="button" disabled={!moves.length} onClick={() => change([])}>{t('Byrja upp á nýtt', 'Restart')}</button>
        <GiveUp onConfirm={giveUp} />
      </div>}
      <p className="logic-feedback" role="status">{litCount(board)} {t('ljós loga', 'lights on')}</p>
    </section>
    <details className="daily-game-guide"><summary>{t('Reglur', 'Rules')}</summary><p>{t(
      'Ýttu á reit til að kveikja eða slökkva á honum og reitunum beint fyrir ofan, neðan og til hliðanna. Reitir á ská breytast ekki. Markmiðið er að slökkva á öllum ljósunum í sem fæstum skrefum.',
      'Press a tile to flip it and its neighbours above, below, left and right. Diagonals don’t change. Turn every light off in as few moves as you can.'
    )}</p></details>
  </>;
}

export default function LogicGame({id}) {
  const t = useCopy(), locale = useLocale();
  const [day, setDay] = useState('');
  useEffect(() => {
    const sync = () => setDay(today());
    sync();
    const timer = setInterval(sync, 10000);
    window.addEventListener('focus', sync);
    return () => { clearInterval(timer); window.removeEventListener('focus', sync); };
  }, []);
  const game = gamesFor(locale).find(g => g.id === id);
  const Round = {code:CodeRound,lights:LightsRound,picture:PictureRound,slide:SlideRound,maze:MazeRound,pegs:PegRound}[id];
  return <main className={'wrap logic-main logic-' + id} id="main">
    <header className="logic-intro"><h1>{game.name}</h1><p>{id === "code" ? t("Finndu kóðann í sex tilraunum. Engin tala kemur tvisvar fyrir.", "Crack the code in six guesses. No digit repeats.") : id === "lights" ? t("Ýttu á reit til að breyta honum og reitunum í kring. Slökktu á öllum ljósunum.", "Each tap flips a tile and its neighbours. Turn them all off.") : game.description}</p>
      {day && <time dateTime={day}>{locale === 'is' ? day.split('-').reverse().join('.') : new Intl.DateTimeFormat('en-GB', {
        timeZone:'UTC', day:'numeric', month:'long', year:'numeric'
      }).format(new Date(day + 'T00:00:00Z'))}</time>}
    </header>
    {day ? <><Round day={day} key={day} /><LogicResults id={id} day={day} /></>
      : <p role="status">{t('Sæki þrautina…', 'Loading today’s puzzle…')}</p>}
  </main>;
}
