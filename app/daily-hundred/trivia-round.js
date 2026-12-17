'use client';

import {useEffect,useMemo,useState} from 'react';
import {useCopy,useLocale} from '../site-locale';
import {GiveUp,SolutionReveal} from '../daily-ui';
import {useDailyRound} from '../daily-fifty/shared';
import {latestDeck,topics,triviaFor,triviaPoints} from './trivia-puzzles.mjs';
import {PostGameNote} from '../daily-results';
import './trivia.css';

const initial={answers:[],hint:false,deck:latestDeck};
export default function TriviaRound({id,day}){
  const locale=useLocale(), t=useCopy(), topic=topics[id];
  const {value,status,save:storeRound,ready}=useDailyRound(id,day,initial);
  // Notes and map pins only appear after the quiz, so they load then instead of with the page.
  const [extras,setExtras]=useState(null);
  const over=status==='solved'||status==='ended';
  useEffect(()=>{
    if(!over||id!=='iceland-uncovered'||extras)return;
    Promise.all([import('./iceland-notes.mjs'),import('./iceland-map.mjs')])
      .then(([n,m])=>setExtras({notes:n.icelandNotes,map:m.icelandMap,link:m.mapLink}),()=>{});
  },[over,id,extras]);
  // Existing saves store option indices, so keep them on the deck they started with.
  const deck=[2,3].includes(value.deck)?value.deck:1;
  const cards=useMemo(()=>triviaFor(id,day,deck),[id,day,deck]);
  const save=(next,result)=>storeRound({...next,deck},result);
  const txt=pair=>pair[locale];
  if(!ready) return <p role="status">{t('Hleð spurningum…','Loading questions…')}</p>;
  const answers=Array.isArray(value.answers)?value.answers:[];
  const complete=status==='solved', quit=status==='ended', finish=complete||quit;
  const current=Math.min(answers.length,cards.length-1);
  const showing=Boolean(value.feedback)&&!finish, index=showing?Math.max(0,answers.length-1):current;
  const card=cards[index], bluff=Boolean(card.prompt), selected=showing?answers[index]:null;
  const total=answers.reduce((sum,pick,i)=>sum+triviaPoints(cards[i]?.correct===pick.choice,pick.hint),0);
  const correct=answers.filter((pick,i)=>cards[i]?.correct===pick.choice).length;
  const opened=showing?selected.hint:Boolean(value.hint);
  const notes=extras ? cards.filter(q=>Object.hasOwn(extras.notes,q.answer.en)) : [];
  return <section className="trivia-board" style={{'--trivia-tone':topic.color}}>
    <div className="trivia-head">
      <span className="trivia-tag"><b aria-hidden="true">{topic.symbol}</b> {txt(topic.label)}</span>
      <strong>{total} / {cards.length*3} {t('stig','points')}</strong>
    </div>
    <ol className="trivia-track" aria-label={t('Framvinda','Progress')}>
      {cards.map((q,i)=>{const a=answers[i];return <li key={i} data-result={a?(q.correct===a.choice?'right':'wrong'):i===index&&!finish?'now':'later'} aria-label={a?(q.correct===a.choice?t('Rétt','Correct'):t('Rangt','Incorrect')):undefined}>{a?(q.correct===a.choice?'✓':'×'):i+1}</li>;})}
    </ol>
    {!finish&&<div className="trivia-body" key={index}>
      <p className="trivia-eyebrow">{t('Spurning','Question')} {index+1} / {cards.length}{bluff?' · '+t('Ein lygi','One bluff'):''}</p>
      <h2>{txt(card.prompt??card.first)}</h2>
      {!bluff&&(opened||showing)&&<p className="trivia-clue">{txt(card.second)}</p>}
      <div className={'trivia-options'+(bluff?' trivia-claims':'')}>
        {card.options.map((answer,i)=><button key={i} className="fifty-btn" type="button"
          data-result={showing?(i===card.correct?'right':i===selected.choice?'wrong':null):null}
          disabled={showing} onClick={()=>save({answers:[...answers,{choice:i,hint:opened}],hint:opened,feedback:true})}>
          <span aria-hidden="true">{showing&&i===card.correct?'✓':showing&&i===selected.choice?'×':String.fromCharCode(65+i)}</span>
          {txt(answer)}
        </button>)}
      </div>
      {showing&&<div className="trivia-feedback" role="status">
        <strong>{selected.choice===card.correct?t('Rétt!','Correct!'):t('Ekki í þetta sinn.','Not this time.')}</strong>
        {bluff&&<p>{txt(card.explanation)}</p>}
      </div>}
    </div>}
    {!finish&&<div className="trivia-actions">
      {showing?<button className="fifty-btn" data-primary="true" type="button"
        onClick={()=>save({answers,hint:false,feedback:false},answers.length===cards.length?'solved':'started')}>
        {answers.length===cards.length?t('Sjá stig','See score'):t('Næsta spurning','Next question')}</button>:
        !bluff&&!opened&&<button className="fifty-btn" type="button" onClick={()=>save({answers,hint:true})}>{t('Önnur vísbending (−1 stig)','Another clue (−1 point)')}</button>}
      <GiveUp onConfirm={()=>save({answers,hint:opened},'ended')}/>
    </div>}
    {finish&&<div className="trivia-result"><h2>{complete?t('Dagskammturinn búinn','That’s today’s quiz'):t('Þú gafst upp','You gave up')}</h2><p>{correct} / {cards.length} {t('rétt','correct')} · {total} / {cards.length*3} {t('stig','points')}</p>
      <SolutionReveal>
        <ol className="trivia-answers">{cards.map((q,i)=><li key={i}>
          <strong>{txt(q.answer)}</strong><p>{txt(q.explanation??q.second)}</p>
          {extras?.map[q.answer.en]&&<a className="trivia-map" href={extras.link(extras.map[q.answer.en])} target="_blank" rel="noopener noreferrer">{t('Sjá á korti','See on map')} <span aria-hidden="true">↗</span></a>}
        </li>)}</ol>
      </SolutionReveal>
      {notes.length > 0 && <PostGameNote><dl className="trivia-answers">
        {notes.map(q=><div key={q.answer.en}>
          <dt><strong>{txt(q.answer)}</strong></dt>
          <dd>{t(extras.notes[q.answer.en][1],extras.notes[q.answer.en][0])}</dd>
        </div>)}
      </dl></PostGameNote>}
      {topic.source&&<p className="trivia-source">{t('Nánar:','More to explore:')} <a href={topic.source[1]}>{topic.source[0]}</a></p>}
    </div>}
  </section>;
}

