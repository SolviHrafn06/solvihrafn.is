'use client';

import {createContext, useContext, useEffect, useState} from 'react';
import {useCopy, useLocale} from './site-locale';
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

// Share of finishers who did worse than you: unsolved, or solved with a higher count.
export function standing({total, solved, attempts}, mine) {
  const worse = total - solved + attempts.filter(([value]) => value > mine).reduce((sum, [, n]) => sum + n, 0);
  return worse / total;
}

export function DailyResults({id, day, scope = 'shared', solved, attempts = null, measure = null}) {
  const t = useCopy(), locale = useLocale();
  const [state, setState] = useState({phase: 'idle'});
  const [attempt, setAttempt] = useState(0);
  const enabled = process.env.NEXT_PUBLIC_CLOUDFLARE_PREVIEW === '1';
  const today = day === new Date().toISOString().slice(0, 10);
  const endpoint = '/api/game-settings/daily-results?' + new URLSearchParams({game:id, day, scope});
  const count = solved && measure && Number.isInteger(attempts) ? attempts : null;
  useEffect(() => {
    if (!enabled || !today) return;
    const controller = new AbortController();
    let cancelled = false;
    async function run() {
      setState({phase:'loading'});
      let key, saved;
      try { key = submissionKey(id, day, scope); saved = JSON.parse(localStorage.getItem(key)); } catch {}
      let response;
      if (saved?.sent) response = await fetch(endpoint, {signal:controller.signal});
      else {
        // A finished game counts once per browser. The token is reserved before sending so a reload reuses it.
        let token = saved?.token;
        const reserve = () => {
          const current = JSON.parse(localStorage.getItem(key) ?? 'null');
          token = current?.token ?? token ?? crypto.randomUUID();
          if (!current) localStorage.setItem(key, JSON.stringify({token}));
        };
        try { if (navigator.locks) await navigator.locks.request('daily-result:' + id + ':' + scope, reserve); else reserve(); }
        catch { token ??= crypto.randomUUID(); }
        response = await fetch(endpoint, {method:'POST', signal:controller.signal, headers:{'Content-Type':'application/json'},
          body:JSON.stringify({token, solved, attempts:count})});
        if (response.ok) try { localStorage.setItem(key, JSON.stringify({token, sent:true})); } catch {}
      }
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!cancelled) setState({phase:'ready', ...data});
    }
    run().catch(() => { if (!cancelled && !controller.signal.aborted) setState({phase:'error'}); });
    return () => { cancelled = true; controller.abort(); };
  }, [attempt, count, day, enabled, endpoint, id, scope, solved, today]);

  if (!enabled || !today) return null;
  const number = new Intl.NumberFormat(locale), percent = new Intl.NumberFormat(locale, {style:'percent'});
  const {phase, total, solved: solvedCount, attempts: spread = []} = state;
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
        you: count !== null && (value === m.last ? count >= value : count === value)});
    }
    if (count !== null) mine = standing({total, solved:solvedCount, attempts:spread}, count);
  }
  return <section className="daily-result-panel" aria-label={t('Heildarniðurstöður dagsins','Community results')}>
    <h2>{t('Heildarniðurstöður dagsins','Community results')}</h2>
    <div role="status">
      {phase === 'loading' && <p>{t('Sæki niðurstöður…','Loading results…')}</p>}
      {phase === 'ready' && total === null && <p>{t('Niðurstaðan þín er talin með. Tölurnar birtast þegar fimm hafa lokið leiknum í dag.','Your result is counted. Totals appear once five players have finished today.')}</p>}
      {ready && <p>{t(`${number.format(total)} hafa lokið leiknum í dag og ${percent.format(solvedCount / total)} leystu hann.`,
        `${number.format(total)} players finished today and ${percent.format(solvedCount / total)} solved it.`)}</p>}
      {mine !== null && <p className="daily-result-standing">{t(`Þú gerðir betur en ${percent.format(mine)} leikmanna.`,`You did better than ${percent.format(mine)} of players.`)}</p>}
      {phase === 'error' && <p>{t('Niðurstöður náðust ekki.','Couldn’t load results.')} <button type="button" onClick={() => setAttempt(n => n + 1)}>{t('Reyna aftur','Try again')}</button></p>}
    </div>
    {bars && <figure className="daily-result-bars">
      <figcaption>{t('Meðaltal: ','Average: ')}{number.format(Math.round(average * 10) / 10)} {unitFor(measure, 2, locale)}</figcaption>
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
