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

export function DailyResults({id, day, scope = 'shared', solved}) {
  const t = useCopy(), locale = useLocale();
  const [state, setState] = useState({phase: 'idle'});
  const [retryToken, setRetryToken] = useState(null);
  const enabled = process.env.NEXT_PUBLIC_CLOUDFLARE_PREVIEW === '1';
  const endpoint = '/api/game-settings/daily-results?' + new URLSearchParams({game:id, day, scope});
  useEffect(() => {
    setState({phase:'idle'});
    setRetryToken(null);
    if (!enabled || day !== new Date().toISOString().slice(0, 10)) return;
    let saved;
    try { saved = JSON.parse(localStorage.getItem(submissionKey(id, day, scope))); } catch {}
    if (!saved?.sent) return;
    const controller = new AbortController();
    setState({phase:'loading'});
    fetch(endpoint, {signal:controller.signal})
      .then(response => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(data => setState({phase:'sent', ...data}))
      .catch(() => { if (!controller.signal.aborted) setState({phase:'refresh'}); });
    return () => controller.abort();
  }, [day, enabled, endpoint, id, scope]);

  if (!enabled || day !== new Date().toISOString().slice(0, 10)) return null;

  async function contribute() {
    setState({phase:'loading'});
    try {
      let token = retryToken, key;
      const reserve = () => {
        key = submissionKey(id, day, scope);
        const saved = JSON.parse(localStorage.getItem(key));
        token = saved?.token ?? token ?? crypto.randomUUID();
        if (!saved) localStorage.setItem(key, JSON.stringify({token}));
      };
      try {
        if (navigator.locks) await navigator.locks.request('daily-result:' + id + ':' + scope, reserve);
        else reserve();
      } catch { token ??= crypto.randomUUID(); }
      setRetryToken(token);
      const response = await fetch(endpoint, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({token, solved}),
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      try { if (key) localStorage.setItem(key, JSON.stringify({token, sent:true})); } catch {}
      setState({phase:'sent', ...data});
    } catch { setState({phase:'error'}); }
  }

  const formatter = new Intl.NumberFormat(locale);
  const {phase, total, solved: solvedCount} = state;
  const goalRate = total && new Intl.NumberFormat(locale, {style:'percent'}).format(solvedCount / total);
  return <section className="daily-result-panel" aria-label={t('Heildarniðurstöður dagsins','Community results')}>
    <h2>{t('Heildarniðurstöður dagsins','Community results')}</h2>
    {phase !== 'sent' && <p>{t('Þú getur deilt niðurstöðunni nafnlaust.','You can add your result anonymously.')}</p>}
    {phase !== 'sent' && <button type="button" disabled={phase === 'loading'} onClick={contribute}>
      {phase === 'loading' ? t('Sæki niðurstöður…','Loading results…') : t('Bæta minni niðurstöðu við','Add my result')}
    </button>}
    <div role="status">
      {phase === 'sent' && (total === null
        ? <p>{t('Niðurstaðan þín er skráð. Tölurnar birtast þegar fimm niðurstöður hafa borist.','Your result is included. Totals appear once five results have been submitted.')}</p>
        : <p>{t(`${formatter.format(total)} innsendar niðurstöður. ${goalRate} náðu markmiðinu.`,
          `${formatter.format(total)} submitted results. ${goalRate} reached the goal.`)}</p>)}
      {(phase === 'error' || phase === 'refresh') && <p>{t('Niðurstöður náðust ekki. Reyndu aftur.','Couldn’t load results. Try again.')}</p>}
    </div>
  </section>;
}

export function PostGameNote({children}) {
  const t = useCopy();
  return <details className="daily-result-panel post-game-note">
    <summary>{t('Úr þraut dagsins','From today’s puzzle')}</summary>
    {children}
  </details>;
}
