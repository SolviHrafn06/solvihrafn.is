'use client';
import {useEffect,useState} from 'react';
import {gamesFor} from '../daily-catalog';
import {useCopy,useLocale} from '../site-locale';
import {LogicResults} from './shared';

export default function DailyPuzzleFrame({id, Round}) {
  const locale=useLocale(), t=useCopy();
  const [day,setDay]=useState('');
  useEffect(()=>{
    const sync=()=>setDay(new Date().toISOString().slice(0,10));
    sync();
    const timer=setInterval(sync,10000);
    window.addEventListener('focus',sync);
    return ()=>{clearInterval(timer);window.removeEventListener('focus',sync);};
  },[]);
  const game=gamesFor(locale).find(entry=>entry.id===id);
  return <main id="main" className={'wrap logic-main logic-'+id}>
    <header className="logic-intro"><h1>{game.name}</h1><p>{game.description}</p>
      {day && <time dateTime={day}>{locale==='is' ? day.split('-').reverse().join('.') : new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'}).format(new Date(day+'T00:00:00Z'))}</time>}
    </header>
    {day ? <><Round day={day} key={day}/><LogicResults id={id} day={day}/></> : <p role="status">{t('Sæki þrautina…','Loading today’s puzzle…')}</p>}
  </main>;
}
