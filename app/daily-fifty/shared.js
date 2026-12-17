'use client';

import {useContext,useEffect,useState} from 'react';
import {useLocale} from '../site-locale';
import {DailyResultContext} from '../daily-results';
import {resultScope} from '../daily-result-rules.mjs';

const statuses = ['new','started','solved','ended'];
export function useDailyRound(id, day, initial, { separateLanguage = false } = {}) {
  const locale = useLocale();
  const key = 'daily-game:' + id + (separateLanguage && locale === 'en' ? '-en' : '') + ':' + day;
  const [entry,setEntry] = useState(null);
  const report = useContext(DailyResultContext);
  const status = entry?.status ?? 'new';
  const scope = resultScope(id, locale);
  useEffect(() => {
    report?.({done:status === 'solved' || status === 'ended', solved:status === 'solved', scope});
  }, [report, scope, status]);
  useEffect(() => {
    let saved;
    try { saved = JSON.parse(window.localStorage.getItem(key)); } catch {}
    setEntry(saved && statuses.includes(saved.status) && Object.hasOwn(saved,'value') ? saved : { value: initial, status:'new' });
  }, [key]); // Each round is keyed by date, locale and game.
  function save(value, status = 'started') {
    const next = {value,status};
    setEntry(next);
    try { window.localStorage.setItem(key, JSON.stringify(next)); } catch {}
  }
  return { ready: entry !== null, value: entry?.value ?? initial, status, save };
}
