'use client';

import {useState} from 'react';
import {useCopy} from '../site-locale';
import {useDailyRound} from '../daily-fifty/shared';
import {DAILY_INK,dailyField,dailySolution} from './battle-daily.mjs';
import LiveInk from './battle-live';

const EMPTY={};

function DailyInk({id,day,active}){
  const t=useCopy();
  const daily=useDailyRound(id,day,EMPTY);
  if(!daily.ready)return <p role="status">{t('Sæki þrautina.','Loading puzzle.')}</p>;
  const result=daily.status==='ended'?'given-up':daily.status==='solved'?'won':daily.value.result??null;
  const reset=()=>dailyField(day);
  const solution=()=>dailySolution(day);
  return <LiveInk active={active} match={{
    get initial(){return result==='given-up'?solution():daily.value.world??dailyField(day,daily.value.formation);},
    reset,solution,result,
    save(world,outcome=null){
      daily.save({world,result:outcome},outcome==='won'?'solved':outcome==='given-up'?'ended':world?.inkLeft===DAILY_INK?'new':'started');
    },
  }}/>;
}

export default function BattleRound({id,day}){
  const t=useCopy(),[daily,setDaily]=useState(true);
  return <>
    <div className="ink-mode-switch" aria-label={t('Leikhamur','Game mode')}>
      <button type="button" className="fifty-btn" aria-pressed={daily} onClick={()=>setDaily(true)}>{t('Þraut dagsins','Daily challenge')}</button>
      <button type="button" className="fifty-btn" aria-pressed={!daily} onClick={()=>setDaily(false)}>{t('Frjáls leikur','Sandbox')}</button>
    </div>
    <div hidden={!daily}><DailyInk key={day} id={id} day={day} active={daily}/></div>
    <div hidden={daily}><LiveInk active={!daily}/></div>
  </>;
}
