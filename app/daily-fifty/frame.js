'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useCopy,useLocale} from '../site-locale';
import {gamesFor,localeHome} from '../daily-catalog';
import {newGameById} from './catalog.mjs';
import {DailyResultRound} from '../daily-results';
import '../daily-hundred/board-presentation.css';

const featuredBoards = new Set(['knight-route','rook-route','bishop-route','ice-slide','arrow-trail','color-hop','portal-route','ridge-walk','laser-lab','parcel-run','hidden-fleet','black-box','corner-tactics','last-edge','signal-range','mirror-grid']);

export default function FiftyGame({id,Round}) {
  const locale = useLocale(), t = useCopy();
  const [day,setDay] = useState('');
  useEffect(() => {
    const sync = () => setDay(new Date().toISOString().slice(0,10));
    sync();
    const timer = setInterval(sync,10000);
    window.addEventListener('focus',sync);
    return () => {clearInterval(timer);window.removeEventListener('focus',sync);};
  }, []);
  const game = gamesFor(locale).find(item=>item.id===id);
  const details = newGameById[id];
  const rules = details.rules[locale];
  return <main id="main" className={'wrap fifty-main fifty-'+id+(featuredBoards.has(id)?' board-presentation':'')}>
    <header className="fifty-intro">
      <Link href={localeHome(locale)}>{t('← Allir leikir','← All games')}</Link>
      <h1>{game.name}</h1>
      <p>{game.description}</p>
      {day && <time dateTime={day}>{locale==='is' ? day.split('-').reverse().join('.') : new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',dateStyle:'long'}).format(new Date(day+'T00:00:00Z'))}</time>}
    </header>
    {day ? <DailyResultRound id={id} day={day} Round={Round} key={id+':'+day+':'+locale} /> : <p role="status">{t('Sæki þrautina…','Loading today’s puzzle…')}</p>}
    {rules !== game.description && <details className="fifty-rules"><summary>{t('Reglur','How to play')}</summary><p>{rules}</p></details>}
  </main>;
}
