'use client';

import {useCallback, useEffect, useId, useRef, useState} from 'react';
import {useCopy, useLocale} from './site-locale';
import {gamesFor} from './daily-catalog.js';
import {gameProgressId} from './daily-progress.mjs';
import {personalStats, shiftDay} from './personal-stats.mjs';
import './personal-stats.css';

const currentDay = () => new Date().toISOString().slice(0, 10);

export function PersonalStatsButton() {
  const t = useCopy(), locale = useLocale();
  const titleId = useId();
  const dialog = useRef(null), button = useRef(null);
  const [preview, setPreview] = useState(null);
  const [selected, setSelected] = useState(null);

  const refresh = useCallback(() => {
    if (!dialog.current?.open) return;
    const today = currentDay();
    try { setPreview({today, stats:personalStats(window.localStorage, today)}); }
    catch { setPreview({today, stats:null}); }
  }, []);

  useEffect(() => {
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [refresh]);

  function open() {
    setSelected(null);
    dialog.current.showModal();
    refresh();
  }

  const {today, stats} = preview ?? {};
  const title = t('Mín tölfræði', 'My stats');
  const date = new Intl.DateTimeFormat(locale, {dateStyle:'full', timeZone:'UTC'});
  const number = new Intl.NumberFormat(locale);
  const percent = new Intl.NumberFormat(locale, {style:'percent'});
  const formatDay = day => date.format(new Date(day));
  const day = selected ?? today;
  const results = stats?.days.get(day);
  const otherLocale = locale === 'en' ? 'is' : 'en';
  const labels = results && new Map([otherLocale, locale].flatMap(language =>
    gamesFor(language).map(game => [gameProgressId(game.id, language), game.name])));
  const metrics = stats && [
    [t('Núverandi dagalota','Current streak'), number.format(stats.current)],
    [t('Lengsta dagalota','Longest streak'), number.format(stats.longest)],
    [t('Loknar þrautir','Puzzles finished'), number.format(stats.finished)],
    [t('Hlutfall leyst','Solve rate'), stats.finished ? percent.format(stats.solved / stats.finished) : '—'],
    [t('Flestar loknar á einum degi','Most finished in one day'), number.format(stats.record)],
  ];

  return <>
    <button ref={button} className="personal-stats-button" type="button" aria-label={title} aria-haspopup="dialog" onClick={open}>
      {t('Tölfræði','Stats')}
    </button>
    <dialog ref={dialog} className="personal-stats" aria-labelledby={titleId} onClose={()=>button.current?.focus()}>
      <header>
        <h2 id={titleId}>{title}</h2>
        <form method="dialog"><button type="submit" autoFocus>{t('Loka','Close')}</button></form>
      </header>
      <p>{t('Tölurnar byggja á vistuðum daglegum þrautum í þessum vafra. Dagalotan lengist þegar þú lýkur að minnsta kosti einni þraut hvern dag.', 'Your stats use daily puzzles saved in this browser. Finish at least one puzzle a day to keep your streak going.')}</p>
      {preview && !stats && <p role="status">{t('Vafrinn veitti ekki aðgang að vistuðum þrautum.','This browser didn’t allow access to saved puzzles.')}</p>}
      {stats && <>
        <dl className="personal-stats-metrics">{metrics.map(([label, value])=><div key={label}>
          <dt>{label}</dt><dd>{value}</dd>
        </div>)}</dl>
        {!stats.finished && <p>{t('Ljúktu þraut dagsins til að sjá fyrstu niðurstöðuna hér.','Finish a daily puzzle to see your first result here.')}</p>}
        <h3>{t('Síðustu 28 dagar','Last 28 days')}</h3>
        <ol className="personal-stats-calendar">
          {Array.from({length:28}, (_, i) => {
            const dateKey = shiftDay(today, i - 27);
            const count = stats.days.get(dateKey)?.size ?? 0;
            const summary = t(`${number.format(count)} loknar`, `${number.format(count)} finished`);
            return <li key={dateKey}><button type="button" aria-pressed={day === dateKey}
              aria-label={formatDay(dateKey) + ', ' + summary} data-active={count > 0} onClick={()=>setSelected(dateKey)}>
              <time dateTime={dateKey}>{number.format(Number(dateKey.slice(-2)))}</time>
              <small aria-hidden="true">{count ? number.format(count) : '·'}</small>
            </button></li>;
          })}
        </ol>
        <section className="personal-stats-day" aria-live="polite">
          <h3>{formatDay(day)}</h3>
          {results?.size ? <ul>{[...results].map(([id, status])=><li key={id}>
            <span>{labels.get(id)}</span><span>{status === 'solved' ? t('Leyst','Solved') : t('Lokið','Finished')}</span>
          </li>)}</ul> : <p>{t('Engri þraut lokið þennan dag.','No puzzles finished on this date.')}</p>}
        </section>
      </>}
    </dialog>
  </>;
}
