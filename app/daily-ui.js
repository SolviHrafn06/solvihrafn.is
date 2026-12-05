'use client';

import Link from 'next/link';
import { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import { dailyGames } from './daily-catalog.js';
import { nextDailyGame, readDailyStatuses, statusLabels } from './daily-progress.mjs';

function useDailyStatuses() {
  const [status, setStatus] = useState(null);
  useEffect(() => {
    let last = '';
    function update() {
      let next;
      const date = new Date().toISOString().slice(0, 10);
      try { next = readDailyStatuses(window.localStorage, date); }
      catch { next = readDailyStatuses(null, date); }
      const json = JSON.stringify(next);
      if (json !== last) { last = json; setStatus(next); }
    }
    update();
    const timer = window.setInterval(update, 15000);
    window.addEventListener('storage', update);
    window.addEventListener('pageshow', update);
    window.addEventListener('focus', update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('storage', update);
      window.removeEventListener('pageshow', update);
      window.removeEventListener('focus', update);
    };
  }, []);
  return status;
}

const DailyProgress = createContext(null);

export function DailyProgressProvider({ children }) {
  const status = useDailyStatuses();
  return <DailyProgress.Provider value={status}>{children}</DailyProgress.Provider>;
}

export function DailyStatus({ game }) {
  const status = useContext(DailyProgress)?.[game];
  return <span className="daily-card-status" data-status={status} aria-hidden={!status}>{status ? statusLabels[status] : ''}</span>;
}

export function NextDaily({ current }) {
  const status = useDailyStatuses();
  const next = dailyGames.find(game => game.id === nextDailyGame(current, status ?? {}));
  return <Link className="daily-next" href={next?.href ?? '/'} prefetch={false}>
    {next ? <>Næst: {next.name} <span aria-hidden="true">→</span></> : <>Allir daglegir leikir <span aria-hidden="true">→</span></>}
  </Link>;
}

export function DailyShare({ value }) {
  const dialog = useRef(null), field = useRef(null);
  const title = useId();
  const [status, setStatus] = useState('');
  async function copy() {
    try { await navigator.clipboard.writeText(value); setStatus('Afritað!'); }
    catch { field.current?.focus(); field.current?.select(); setStatus('Veldu „Afrita“ til að afrita textann.'); }
  }
  return <>
    <button className="daily-share" type="button" aria-haspopup="dialog" onClick={() => { setStatus(''); dialog.current?.showModal(); }}>Deila</button>
    <dialog className="daily-share-dialog" ref={dialog} aria-labelledby={title}>
      <h2 id={title}>Deila</h2>
      <textarea ref={field} value={value} readOnly rows={5} aria-label="Texti til að deila" />
      <div className="daily-share-actions">
        <button type="button" onClick={copy} autoFocus>Afrita texta</button>
        <button type="button" onClick={() => dialog.current?.close()}>Loka</button>
      </div>
      <p role="status">{status}</p>
    </dialog>
  </>;
}

