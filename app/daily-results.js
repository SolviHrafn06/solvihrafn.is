'use client';

import {createContext, useEffect, useState} from 'react';
import {useCopy, useLocale} from './site-locale';
import {attemptLimits} from './daily-result-rules.mjs';
import './daily-results.css';

export const DailyResultContext = createContext(null);

export function DailyResultRound({id, day, Round}) {
  const [result, setResult] = useState(null);
  return <DailyResultContext.Provider value={setResult}>
    <Round id={id} day={day}/>
    {result?.done && <DailyResults id={id} day={day} scope={result.scope} solved={result.solved}/>}
  </DailyResultContext.Provider>;
}

function submissionKey(id, day, scope) {
  const prefix = 'daily-result:';
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(prefix) && key.slice(prefix.length, prefix.length + 10) < day) {
      localStorage.removeItem(key);
    }
  }
  return prefix + day + ':' + id + ':' + scope;
}

// How each game counts a solve. Values are stored as-is; bars group the tail.
const measures = {
  guesses: {first:1, last:6, is:['ágiskun','ágiskanir'], en:['guess','guesses']},
  tries: {first:1, last:6, is:['tilraun','tilraunir'], en:['try','tries']},
  mistakes: {first:0, last:3, is:['villa','villur'], en:['mistake','mistakes']},
  strokes: {first:1, last:6, is:['högg','högg'], en:['stroke','strokes']},
};
const unitFor = (measure, n, locale) => measures[measure][locale === 'is' ? 'is' : 'en'][n === 1 ? 0 : 1];

// Ties and solves without a recorded score don't count as worse.
export function standing({total, solved, attempts}, mine) {
  const worse = total - solved + attempts.filter(([value]) => value > mine).reduce((sum, [, n]) => sum + n, 0);
  return worse / (total - 1);
}

export function DailyResults({id, day, scope = 'shared', solved, attempts = null, measure = null}) {
  const t = useCopy(), locale = useLocale();
  const [state, setState] = useState({phase: 'idle'});
  const [attempt, setAttempt] = useState(0);
  const enabled = process.env.NEXT_PUBLIC_CLOUDFLARE_PREVIEW === '1';
  const today = day === new Date().toISOString().slice(0, 10);
  const endpoint = '/api/game-settings/daily-results?' + new URLSearchParams({game:id, day, scope});
  const bounds = measure && attemptLimits[id];
  const count = solved && bounds && Number.isInteger(attempts) && attempts >= bounds[0] && attempts <= bounds[1] ? attempts : null;
  useEffect(() => {
    if (!enabled || !today) return;
    const controller = new AbortController();
    let cancelled = false;
    async function run() {
      setState({phase:'loading'});
      const key = submissionKey(id, day, scope);
      const reserve = () => {
        const raw = localStorage.getItem(key);
        let saved;
        try { saved = JSON.parse(raw); } catch {}
        if (saved?.token && (saved.sent || saved.result)) return saved;
        const submission = {token:saved?.token ?? crypto.randomUUID(), result:{solved, attempts:count}};
        localStorage.setItem(key, JSON.stringify(submission));
        return submission;
      };
      const saved = navigator.locks
        ? await navigator.locks.request('daily-result:' + id + ':' + scope, reserve)
        : reserve();
      let response;
      if (saved?.sent) response = await fetch(endpoint, {signal:controller.signal});
      else {
        response = await fetch(endpoint, {method:'POST', signal:controller.signal, headers:{'Content-Type':'application/json'},
          body:JSON.stringify({token:saved.token, ...saved.result})});
        if (response.ok) try { localStorage.setItem(key, JSON.stringify({...saved, sent:true})); } catch {}
      }
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!cancelled) setState({phase:'ready', ...data, submittedCount:saved.result?.attempts ?? null});
    }
    run().catch(() => { if (!cancelled && !controller.signal.aborted) setState({phase:'error'}); });
    return () => { cancelled = true; controller.abort(); };
  }, [attempt, count, day, enabled, endpoint, id, scope, solved, today]);

  if (!enabled || !today) return null;
  const number = new Intl.NumberFormat(locale), percent = new Intl.NumberFormat(locale, {style:'percent'});
  const {phase, total, solved: solvedCount, attempts: spread = [], submittedCount} = state;
  const ready = phase === 'ready' && total !== null;
  const m = measure && measures[measure];
  let bars = null, average = null, mine = null;
  if (ready && m && spread.length) {
    const solves = spread.reduce((sum, [, n]) => sum + n, 0);
    average = spread.reduce((sum, [value, n]) => sum + value * n, 0) / solves;
    bars = [];
    for (let value = m.first; value <= m.last; value++) {
      const n = spread.filter(([v]) => value === m.last ? v >= value : v === value).reduce((sum, [, k]) => sum + k, 0);
      bars.push({label: value === m.last ? value + '+' : String(value), share: n / solves,
        you: submittedCount !== null && (value === m.last ? submittedCount >= value : submittedCount === value)});
    }
    if (submittedCount !== null) mine = standing({total, solved:solvedCount, attempts:spread}, submittedCount);
  }
  return <section className="daily-result-panel" aria-label={t('Heildarniðurstöður dagsins','Community results')}>
    <h2>{t('Heildarniðurstöður dagsins','Community results')}</h2>
    <div role="status">
      {phase === 'loading' && <p>{t('Sæki niðurstöður…','Loading results…')}</p>}
      {phase === 'ready' && total === null && <p>{t('Niðurstaðan þín er talin með. Tölurnar birtast þegar fimm niðurstöður hafa borist í dag.','Your result is counted. Totals appear once five results have been recorded today.')}</p>}
      {ready && <p>{t(`${number.format(total)} skráðar niðurstöður í dag. ${percent.format(solvedCount / total)} náðu markmiði leiksins.`,
        `${number.format(total)} recorded results today. ${percent.format(solvedCount / total)} reached the game’s goal.`)}</p>}
      {mine !== null && <p className="daily-result-standing">{t(`Skráð niðurstaða þín var betri en ${percent.format(mine)} annarra niðurstaðna.`,`Your recorded result was better than ${percent.format(mine)} of other results.`)}</p>}
      {phase === 'error' && <p>{t('Niðurstöður náðust ekki.','Couldn’t load results.')} <button type="button" onClick={() => setAttempt(n => n + 1)}>{t('Reyna aftur','Try again')}</button></p>}
    </div>
    {bars && <figure className="daily-result-bars">
      <figcaption>{t('Meðaltal þeirra sem leystu leikinn: ','Average among recorded solves: ')}{number.format(Math.round(average * 10) / 10)} {unitFor(measure, average, locale)}</figcaption>
      <ol>{bars.map(bar => <li key={bar.label} data-you={bar.you}>
        <span>{bar.label}</span>
        <i style={{'--share': bar.share}} aria-hidden="true"/>
        <b>{percent.format(bar.share)}</b>
        {bar.you && <small>{t('Þú','You')}</small>}
      </li>)}</ol>
    </figure>}
    <p className="daily-result-privacy">{t('Leikir sem er lokið eru taldir nafnlaust. ','Finished games are counted anonymously. ')}
      <a href={locale === 'is' ? '/is/personuvernd/' : '/privacy/'}>{t('Persónuvernd','Privacy')}</a></p>
  </section>;
}

export function PostGameNote({children}) {
  const t = useCopy();
  return <details className="daily-result-panel post-game-note">
    <summary>{t('Úr þraut dagsins','From today’s puzzle')}</summary>
    {children}
  </details>;
}
