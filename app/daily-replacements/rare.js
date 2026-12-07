
'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {useCopy,useLocale} from '../site-locale';
import {GiveUp} from '../daily-ui';
import {useDailyRound} from '../daily-fifty/shared';
import {TURNS,ROUND_MS,READ_MS,dailyDive,unlimitedDive,findAnswer,secondsLeft} from './rare-dive.mjs';
import './rare.css';

const empty={version:2,results:[],round:null};
const label=(e,is)=>is?e.is:e.en;
const load=v=>v?.version===2?v:empty;
const scoreOf=results=>results.reduce((n,result)=>n+(result?.score??0),0);
const TIERS=[10,15,30,60,85,100];

function Shell(){return <svg className="rare-shell" viewBox="0 0 100 92" fill="none" aria-hidden="true">
 <path d="M80 58c-4 17-22 28-40 24C19 78 7 60 12 39c5-21 26-33 47-28 23 6 37 27 33 50l-24-4c2-11-4-21-14-23-10-3-20 3-22 13-2 8 3 16 11 18 6 2 12-3 14-7" fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"/>
 <path d="M24 24l17 14M44 12l3 21m20-17-9 19m26 6L65 42m26 7-23 1m-57 2 21 0m-7 22 13-12m4 20 4-17m19 12-10-14" stroke="currentColor" strokeOpacity=".65" strokeWidth="1.5" strokeLinecap="round"/>
 </svg>;}

function DiveChart({depth,previous,stage,t}){
 const [shown,setShown]=useState(depth);
 useEffect(()=>{
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.motion==='off';
  if(stage!=='reveal'||reduced||previous===depth){setShown(depth);return;}
  let frame,start;
  const travel=time=>{
   start??=time;
   const f=Math.min(1,(time-start)/1550);
   setShown(Math.round(previous+(depth-previous)*(1-(1-f)**3)));
   if(f<1)frame=requestAnimationFrame(travel);
  };
  frame=requestAnimationFrame(travel);
  return ()=>cancelAnimationFrame(frame);
 },[depth,previous,stage]);
 const zones=[t('Við yfirborðið','Surface'),t('Rökkurbeltið','Twilight'),t('Miðnæturbeltið','Midnight'),t('Djúpsævið','Abyss'),t('Djúpsjávarrennan','Trench')];
 const zone=shown<200?0:shown<1000?1:shown<4000?2:shown<6000?3:4;
 return <aside className="rare-chart" aria-label={t('Köfunardýpt','Dive depth')} style={{'--depth':(shown/7000)*100+'%'}}>
  <div className="rare-chart-readout"><span>{zones[zone]}</span><strong>{shown} <small>m</small></strong></div>
  <div className="rare-chart-water" aria-hidden="true">
   <svg viewBox="0 0 150 250" preserveAspectRatio="none"><path d="M0 24q24 7 48 0t48 0 54 0M0 31q24 7 48 0t48 0 54 0M0 40q24 7 48 0t48 0 54 0M0 224l31-15 27 13 28-15 34 15 30-18M0 242l32-18 21 11 39-11 27 13 31-18" fill="none" stroke="currentColor" strokeWidth="1"/></svg>
   <i className="rare-chart-line"/>
   {[0,1000,4000,6000,7000].map(mark=><span key={mark} className="rare-chart-tick" style={{top:(mark/70)+'%'}}>{mark} m</span>)}
   <span className="rare-chart-diver"><Shell/></span>
  </div>
 </aside>;
}

function RarityLadder({score,tier,t}){
 return <ol className="rare-ladder" aria-label={t('Fágæti svara','Rarity tiers')}>
  {TIERS.map(value=><li key={value} data-hit={score===value} aria-current={score===value?'true':undefined}><span>{tier(value)}</span><b>{value}</b></li>)}
 </ol>;
}

export default function RareRound({id,day}){
 const t=useCopy(),ice=useLocale()==='is';
 const daily=useDailyRound(id,day,empty);
 const [practice,setPractice]=useState(null),[timed,setTimed]=useState(true),[value,setValue]=useState('');
 const [feedback,setFeedback]=useState(''),[now,setNow]=useState(0),[copied,setCopied]=useState('');
 const input=useRef(null),heading=useRef(null),handling=useRef(false),focusNext=useRef(false);
 const dailySet=useMemo(()=>dailyDive(day),[day]);
 const practiceSet=useMemo(()=>practice?unlimitedDive(day,practice.seed):null,[day,practice?.seed]);
 const puzzle=practiceSet??dailySet;
 const state=practice?.state??load(daily.value);
 const {results,round}=state;
 const legacyDone=!practice&&daily.value.version!==2&&['solved','ended'].includes(daily.status);
 const givenUp=!practice&&daily.value.version===2&&daily.status==='ended';
 const done=givenUp||legacyDone||(results.length===TURNS&&state.surfaced!==false);
 const index=results.length,status=done?'done':round?(round.opensAt>now?'preview':'playing'):index?'reveal':'start';
 const score=scoreOf(results), question=puzzle[index];
 const latest=results.at(-1);
 const deadline=round?.deadline;
 const left=deadline!=null?secondsLeft(deadline,now):null;
 const reading=status==='preview'?Math.min(READ_MS/1000,Math.max(1,Math.ceil((round.opensAt-now)/1000))):0;
 const boardPrompt=q=>ice?q.icePrompt:q.prompt;
 const scoreLabel=s=>s===100?t('Perlan','The gem'):s===85?t('Fágætt','Deep cut'):s===60?t('Sjaldgæft','Rare'):s===30?t('Óvenjulegt','Uncommon'):s===15?t('Nokkuð algengt','Fairly common'):t('Algengt','Common');
 const save=(next,nextStatus='started')=>practice?setPractice(p=>({...p,state:next})):daily.save(next,nextStatus);
 function begin(){
  if(index===TURNS){save({...state,surfaced:true},'solved');return;}
  const time=Date.now(),opensAt=time+READ_MS;
  setNow(time);setValue('');setFeedback('');setCopied('');
  handling.current=false;focusNext.current=true;
  save({...state,round:{opensAt,deadline:practice&&!timed?null:opensAt+ROUND_MS}});
 }
 useEffect(()=>{
  if(focusNext.current&&status==='playing'){input.current?.focus();focusNext.current=false;}
 },[status]);
 function finish(match,reason){
  if(handling.current||!round||done)return;
  handling.current=true;
  const entry=match?.entry;
  const result={answer:entry?label(entry,ice):null,en:entry?.en??null,is:entry?.is??null,score:entry?.score??0,reason:entry?'answer':reason,adjusted:match?.adjusted??false};
  const next=[...results,result];
  save({version:2,results:next,round:null,surfaced:false},next.length===TURNS?'solved':'started');
  setValue('');setFeedback('');
  requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}));
 }
 const expire=useRef(null);
 expire.current=()=>finish(value.trim()?findAnswer(question,value):null,'timeout');
 useEffect(()=>{
  if(!round||(deadline==null&&status!=='preview'))return;
  const tick=()=>{
   const time=Date.now();setNow(time);if(deadline!=null&&time>=deadline)expire.current();
  };
  tick();
  const timer=setInterval(tick,85);
  const onWake=()=>{if(document.visibilityState==='visible')tick();};
  document.addEventListener('visibilitychange',onWake);
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',onWake);};
 },[deadline,status,round?.opensAt]);
 useEffect(()=>{handling.current=false;},[practice?.seed,day]);
 function guess(e){
  e.preventDefault();
  if(!value.trim()||!round||status!=='playing'||handling.current||done)return;
  if(deadline!=null&&Date.now()>=deadline){expire.current();return;}
  const match=findAnswer(question,value);
  if(match){finish(match,'answer');return;}
  setValue('');
  setFeedback(t('Svarið er ekki á listanum. Prófaðu annað.','Not on the list. Try another.'));
  input.current?.focus();
 }
 function switchTo(next){
  handling.current=false;
  setValue('');setFeedback('');setCopied('');setNow(Date.now());
  setPractice(next?{seed:globalThis.crypto?.randomUUID?.()??String(Math.random()),state:empty}:null);
 }
 function abandon(){
  setValue('');setFeedback('');handling.current=true;
  if(!practice)save({...state,round:null},'ended');
 }
 async function share(){
  const bars=results.map(r=>({0:'⬜',10:'🟫',15:'🟨',30:'🟩',60:'🟦',85:'🟪',100:'💎'}[r.score])).join('');
  const txt='Skrillion'+' · '+day+' · '+score+'/700 · '+score*10+' m\n'+bars+'\n'+window.location.origin+window.location.pathname;
  try{await navigator.clipboard.writeText(txt);setCopied(t('Afritað','Copied'));}
  catch{setCopied(txt);}
 }
 const current=puzzle[status==='reveal'?index-1:index];

 return <section className="rare-round rare-dive" aria-label="Skrillion">
  <div className="rare-modes" aria-label={t('Leikhamur','Game mode')}>
   <button type="button" className="rare-mode" aria-pressed={!practice} onClick={()=>practice&&switchTo(false)}>{t('Dagsins','Daily')}</button>
   <button type="button" className="rare-mode" aria-pressed={!!practice} onClick={()=>!practice&&switchTo(true)}>{t('Endalaust spil','Unlimited')}</button>
  </div>
  <div className="rare-stage-shell" data-stage={status}>
   <DiveChart depth={score*10} previous={(score-(latest?.score??0))*10} stage={status} t={t}/>
   <div className="rare-dive-main">
  <div className="rare-dive-hud">
   <div><span>{t('Stig','Score')}</span><strong>{score} <small>/ 700</small></strong></div>
   <ol className="rare-dive-steps" aria-label={t('Sjö spurningar','Seven questions')}>
    {puzzle.map((q,i)=><li key={q.id} data-grade={results[i]?.score===100?'gem':results[i]?.score>0?'hit':results[i]?'miss':undefined} aria-current={!done&&i===index?'step':undefined}>{i+1}</li>)}
   </ol>
  </div>
  {!daily.ready?<p role="status">{t('Sæki þrautina…','Loading the dive…')}</p>:<>
   <div className="rare-question" key={status+index}>
    <div><p className="rare-kicker">{status==='start'?t('Sjö spurningar · 25 sekúndur á hverja','Seven prompts · 25 seconds each'):status==='done'?t('Köfun lokið','Dive complete'):t('Spurning','Prompt')+' '+(status==='reveal'?index:index+1)+' / '+TURNS}</p>
    <h2 ref={heading} tabIndex={-1}>{status==='start'?t('Hversu djúpt kemstu?','How deep can you go?'):status==='done'?legacyDone?t('Þú kláraðir eldri þrautina','You finished the previous-format puzzle'):score+' / 700 '+t('stig','points'):boardPrompt(current)}</h2></div>
    <Shell/>
   </div>
   {status==='start'&&<div className="rare-dive-panel">
    <p>{t('Nefndu eitt sem passar við hverja spurningu. Óvenjuleg svör koma þér dýpra.','Give one valid answer per prompt. The less obvious it is, the deeper you go.')}</p>
    {practice&&<label className="rare-timed"><input type="checkbox" checked={timed} onChange={e=>setTimed(e.target.checked)}/>{t('Spila með tíma','Play with a timer')}</label>}
    <button type="button" className="rare-submit" onClick={begin}>{t('Hefja köfun','Begin descent')}</button>
   </div>}
   {status==='preview'&&<div className="rare-dive-panel rare-preview" role="status"><i aria-hidden="true"/><p>{t('Tíminn byrjar eftir','Clock starts in')} <strong>{reading}</strong></p></div>}
   {status==='playing'&&<div className="rare-dive-panel">
    {left!==null&&<div className="rare-air" data-low={left<=5}><progress max="25" value={left} aria-label={t('Tími eftir','Time left')}/><span>{left} s</span></div>}
    <form className="rare-form" onSubmit={guess}>
     <label htmlFor="rare-answer">{t('Þitt svar','Your answer')}</label>
     <div><input ref={input} id="rare-answer" value={value} onChange={e=>setValue(e.target.value)} maxLength={100} autoComplete="off" autoCapitalize="off" spellCheck={false}/><button type="submit" className="rare-submit" disabled={!value.trim()}>{t('Svara','Dive')}</button></div>
     <p className="rare-notice" role="status" data-error={!!feedback}>{feedback||t('Eitt rétt svar dugar. Reyndu að finna óvenjulegt svar.','One valid answer is enough. Think beyond the obvious.')}</p>
    </form>
    <button className="rare-text-btn" type="button" onClick={()=>finish(null,'skip')}>{t('Sleppa','Skip')}</button>
   </div>}
   {status==='reveal'&&<div className="rare-dive-panel rare-reveal" data-score={latest.score}>
    <div className="rare-result" role="status"><strong>{latest.score?label(latest,ice):latest.reason==='timeout'?t('Tíminn rann út','Time ran out'):t('Sleppt','Skipped')}</strong>
    <span>{latest.score?'+'+latest.score+' · '+scoreLabel(latest.score):'0 '+t('stig','points')}</span></div>
    {latest.adjusted&&<small>{t('Stafsetning leiðrétt.','Spelling corrected.')}</small>}
    {latest.score>0&&<p className="rare-descent-note">{t('Þú sekkur um','You descend')} <strong>{latest.score*10} m</strong></p>}
    <RarityLadder score={latest.score} tier={scoreLabel} t={t}/>
    <button type="button" className="rare-submit" onClick={begin}>{index===TURNS?t('Sjá úrslit','See results'):t('Kafa dýpra','Descend')}</button>
   </div>}
   {done&&<div className="rare-dive-panel">
    {!legacyDone&&<ol className="rare-dive-results">{puzzle.map((q,i)=>{
     const r=results[i];
     return <li key={q.id}><div><strong>{boardPrompt(q)}</strong><small>{r?.score?label(r,ice):t('Ekkert svar','No answer')} · {t('Perlan','Gem')}: {label(q.gem,ice)}</small>
      <details className="rare-answer-list"><summary>{t('Fleiri svör','More answers')}</summary>
       {TIERS.slice().reverse().map(s=>{const group=q.entries.filter(e=>e.score===s);return group.length>0&&<p key={s}><strong>{scoreLabel(s)} ({s}):</strong> {group.map(e=>label(e,ice)).join(' · ')}</p>;})}
      </details>
     </div><b>{r?.score??0}</b></li>;
    })}</ol>}
    {!legacyDone&&!practice&&!givenUp&&<button type="button" className="rare-submit" onClick={share}>{t('Afrita úrslit','Copy result')}</button>}
    <button type="button" className={practice?'rare-submit':'rare-text-btn'} onClick={()=>switchTo(true)}>{t('Ný köfun','New unlimited dive')}</button>
    {copied&&<p className="rare-notice" role="status">{copied}</p>}
   </div>}
   {!done&&<div className="rare-footer"><small>{t('Stigin byggjast á því hversu þekkt svarið er, ekki svörum annarra spilara.','Rarity is estimated from familiarity, not live player answers.')}</small>
    {!practice&&index<TURNS&&<GiveUp onConfirm={abandon}/>}
    {practice&&<button className="rare-next" type="button" onClick={()=>switchTo(true)}>{t('Ný köfun','New dive')}</button>}
   </div>}
  </>}
   </div>
  </div>
 </section>;
}
