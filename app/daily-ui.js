'use client';

import Link from 'next/link';
import { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import { gamesFor, localeHome } from './daily-catalog.js';
import { useLocale, useCopy } from './site-locale';
import { readDailyStatuses, statusLabels, prioritizeGames, gameProgressId, dailyOverview } from './daily-progress.mjs';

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
const HomeSettings = createContext({});

export function DailyProgressProvider({ children }) {
  const status = useDailyStatuses();
  const [settings, setSettings] = useState({});
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_CLOUDFLARE_PREVIEW !== '1') return;
    const controller = new AbortController();
    fetch('/api/game-settings/home', {signal: controller.signal})
      .then(r => r.ok ? r.json() : {}).then(setSettings).catch(() => {});
    return () => controller.abort();
  }, []);
  return <HomeSettings.Provider value={settings}><DailyProgress.Provider value={status}>{children}</DailyProgress.Provider></HomeSettings.Provider>;
}

export function DailyGameList({ label, entries }) {
  const status = useContext(DailyProgress), t=useCopy();
  const [category,setCategory] = useState("all");
  const [query,setQuery] = useState("");
  const searchId = useId();
  const filters = [["all",t("Allir","All")],["words",t("Orð","Words")],["numbers",t("Tölur","Numbers")],
    ["logic",t("Rökþrautir","Logic")],["quiz",t("Spurningar","Quizzes")],["other",t("Annað","Other")]];
  const normalize = (value) => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ð','d').replaceAll('þ','th').replaceAll('æ','ae');
  const term = normalize(query.trim());
  const hidden = useContext(HomeSettings).hidden ?? [];
  const available = entries.filter(game => !hidden.includes(game.gameId));
  if (available.length !== entries.length) label = t('Allir ' + available.length + ' leikirnir', 'All ' + available.length + ' games');
  const shown = available.filter(game=>(category==='all'||game.category===category) &&
    (!term || normalize([game.name,game.description,game.alternate,game.href?.replaceAll('-',' ')].filter(Boolean).join(' ')).includes(term)));
  return <>
    <div className="daily-library-head" id="all-games">
      <h2>{label}</h2>
      <div className="daily-library-search">
        <label htmlFor={searchId}>{t('Leita að leik','Find a game')}</label>
        <input id={searchId} type="search" value={query} onChange={event=>setQuery(event.target.value)} />
      </div>
    </div>
    <div className="daily-filters" role="group" aria-label={t("Flokkar","Game categories")}>
      {filters.map(([id,name])=><button key={id} type="button" aria-pressed={category===id} onClick={()=>setCategory(id)}>{name}</button>)}
    </div>
    {!shown.length && <p role="status" className="daily-library-empty">{t('Enginn leikur fannst.','No games found.')}</p>}
    <ul className="daily-grid" aria-label={label}>
      {prioritizeGames(shown, status ?? {}).map(({id,card})=><li key={id}>{card}</li>)}
    </ul>
  </>;
}


const playToday=['lag','iceland-uncovered','tengingar','putt','wiki','skak','sudoku','ord','domino','tolur','water-lab','knight-route','rare-answers','color-flow','unblock','market-rush'];

export function DailyPicks() {
  const locale=useLocale(), t=useCopy();
  const titleId=useId();
  const {hidden = [], featured} = useContext(HomeSettings);
  const games=gamesFor(locale).filter(game => !hidden.includes(game.id));
  const picks=[...new Set([featured,...playToday])].map(id=>games.find(game=>game.id===id)).filter(Boolean);
  if(!picks.length)return null;
  const tiles=items=><ul>{items.map(game=><li key={game.id}><Link href={game.href} prefetch={false}>
    <div><strong>{game.name}</strong><small>{game.description}</small></div><span aria-hidden="true">→</span>
  </Link></li>)}</ul>;
  return <section className="daily-picks" aria-labelledby={titleId}>
    <div className="daily-picks-head">
      <h2 id={titleId}>{t('Spilaðu í dag','Play today')}</h2>
      <a href="#all-games">{t('Sjá alla leikina','Browse all games')} <span aria-hidden="true">↓</span></a>
    </div>
    {tiles(picks.slice(0,6))}
    {picks.length>6&&<details><summary>{t('Fleiri góðir leikir','More picks')}</summary>{tiles(picks.slice(6))}</details>}
  </section>;
}

export function DailyOverview() {
  const statuses = useContext(DailyProgress);
  const locale = useLocale(), t = useCopy();
  const {hidden = []} = useContext(HomeSettings);
  const games = gamesFor(locale).filter(game => !hidden.includes(game.id));
  const {finished, total, resume, next} = dailyOverview(games, locale, statuses ?? {});
  const suggested = resume ?? (finished > 0 ? next : null);
  return <section className="daily-overview" aria-label={t("Staðan í dag", "Today’s progress")}>
    <div className="daily-overview-score">
      <span>{t("Í dag", "Today")}</span>
      {statuses && <strong>{finished}/{total} {t("lokið", "finished")}</strong>}
      <div className="daily-overview-meter" aria-hidden="true">
        <span style={{width: (total ? (finished*100/total) : 0) + '%'}} />
      </div>
    </div>
    {suggested && <Link className="daily-overview-action" href={suggested.href}>
      <span>{resume ? t("Halda áfram:", "Continue:") : t("Næst:", "Next:")}</span>
      <strong>{suggested.name}</strong><span className="daily-overview-arrow" aria-hidden="true">→</span>
    </Link>}
  </section>;
}

export function DailyStatus({ game }) {
  const locale = useLocale();
  const status = useContext(DailyProgress)?.[game];
  if (!status || status === 'new') return null;
  const labels = locale === 'en' ? {started:'In progress', solved:'Finished', ended:'Finished'} : statusLabels;
  return <span className="daily-card-status" data-status={status}>{labels[status]}</span>;
}

export function NextDaily({ current }) {
  const status = useDailyStatuses();
  const locale = useLocale(), t = useCopy();
  const games = gamesFor(locale), at = games.findIndex(game => game.id === current);
  const rest = [...games.slice(at + 1), ...games.slice(0, Math.max(0, at))];
  const next = rest.find(game => !['solved','ended'].includes(status?.[gameProgressId(game.id, locale)]));
  return <Link className="daily-next" href={next?.href ?? localeHome(locale)} prefetch={false}>
    {next ? <>{t('Næst:', 'Next:')} {next.name} <span aria-hidden="true">→</span></> : <>{t('Allir daglegir leikir', 'All daily games')} <span aria-hidden="true">→</span></>}
  </Link>;
}

export function DailyShare({ value }) {
  const t = useCopy();
  const dialog = useRef(null), field = useRef(null);
  const title = useId();
  const [status, setStatus] = useState('');
  async function copy() {
    try { await navigator.clipboard.writeText(value); setStatus(t('Afritað!', 'Copied!')); }
    catch { field.current?.focus(); field.current?.select(); setStatus(t('Veldu „Afrita“ til að afrita textann.', 'Copy the selected text.')); }
  }
  return <>
    <button className="daily-share" type="button" aria-haspopup="dialog" onClick={() => { setStatus(''); dialog.current?.showModal(); }}>{t('Deila','Share')}</button>
    <dialog className="daily-share-dialog" ref={dialog} aria-labelledby={title}>
      <h2 id={title}>{t('Deila','Share')}</h2>
      <textarea ref={field} value={value} readOnly rows={5} aria-label={t('Texti til að deila','Text to share')} />
      <div className="daily-share-actions">
        <button type="button" onClick={copy} autoFocus>{t('Afrita texta','Copy text')}</button>
        <button type="button" onClick={() => dialog.current?.close()}>{t('Loka','Close')}</button>
      </div>
      <p role="status">{status}</p>
    </dialog>
  </>;
}


export function GiveUp({ onConfirm, disabled, className = '', description }) {
  const t = useCopy();
  const dialog = useRef(null), opener = useRef(null), cancel = useRef(null);
  const titleId = useId(), noteId = useId();
  return <>
    <button ref={opener} type="button" className={'daily-give-up ' + className} disabled={disabled} aria-haspopup="dialog"
      onClick={() => { dialog.current?.showModal(); cancel.current?.focus(); }}>{t('Gefast upp', 'Give up')}</button>
    <dialog ref={dialog} className="daily-reveal-dialog" aria-labelledby={titleId} aria-describedby={noteId}
      onClose={() => opener.current?.focus({ preventScroll: true })}>
      <h2 id={titleId}>{t('Gefast upp?', 'Give up?')}</h2>
      <p id={noteId}>{description ?? t('Þú sérð lausnina en færð ekki skráð að þú hafir leyst þrautina.', 'You’ll see the solution, but it won’t count as a win.')}</p>
      <div className="daily-reveal-actions">
        <button ref={cancel} type="button" onClick={() => dialog.current?.close()}>{t('Spila áfram', 'Keep playing')}</button>
        <button type="button" onClick={() => { dialog.current?.close(); onConfirm(); }}>{t('Sýna lausn', 'Show solution')}</button>
      </div>
    </dialog>
  </>;
}

export function SolutionReveal({ children, title, focus = false }) {
  const t = useCopy();
  const id = useId(), heading = useRef(null);
  useEffect(() => {
    if (focus) heading.current?.focus();
  }, [focus]);
  return <section className="daily-reveal daily-feedback" aria-labelledby={id}>
    <h2 id={id} tabIndex={-1} ref={heading}>{title ?? t('Lausnin', 'Solution')}</h2>
    {children}
  </section>;
}
