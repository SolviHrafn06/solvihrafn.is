'use client';

import {useEffect,useRef,useState} from 'react';
import {DailyShare,NextDaily} from '../daily-ui';
import {completed,conflicts,dayKey,freshRun,generateSudoku,move,noteBit,offsetCell,padNumbers,relatedTo,restore,shareText} from './logic.mjs';

function read(key){try{return localStorage.getItem(key)}catch{return null}}
function write(key,run,status){
 try{localStorage.setItem(key,JSON.stringify({...run,status}));}catch{}
}

export default function Sudoku(){
 const [date,setDate]=useState('');
 useEffect(()=>{
  const tick=()=>setDate(dayKey());
  tick();
  const interval=window.setInterval(tick,15000);
  window.addEventListener('focus',tick);
  return ()=>{window.clearInterval(interval);window.removeEventListener('focus',tick);};
 },[]);
 return <>
  <header className="sudoku-head">
   <h1>Sudoku dagsins</h1>
   <p>Fylltu inn 1–9, einu sinni í hverja röð, dálk og 3 × 3 reit.</p>
  </header>
  {date?<Board key={date} date={date}/>:<p role="status">Hleð þraut…</p>}
 </>;
}
function Board({date}){
 const storageKey='daily-game:sudoku:'+date;
 const [{givens,solution}]=useState(()=>generateSudoku(date));
 const [run,setRun]=useState(()=>restore(read(storageKey),givens));
 const [history,setHistory]=useState([]);
 const [selected,setSelected]=useState(()=>givens.indexOf(0));
 const [pencil,setPencil]=useState(false);
 const cells=useRef([]);
 const resetDialog=useRef(null);
 const [updated,setUpdated]=useState('');
 const solved=completed(run,solution);
 const bad=conflicts(run.values);
 const filled=run.values.filter(Boolean).length;
 const initial=freshRun(givens);
 const pristine=run.values.every((value,i)=>value===givens[i]&&!run.notes[i]);

 useEffect(()=>{
  const sync=e=>{
   if(e.key!==storageKey)return;
   setRun(restore(e.newValue,givens));
   setHistory([]);
  };
  window.addEventListener('storage',sync);
  return ()=>window.removeEventListener('storage',sync);
 },[storageKey,givens]);

 function save(value){
  setRun(value);
  write(storageKey,value,completed(value,solution)?'solved':value.values.every((n,i)=>n===givens[i]&&!value.notes[i])?'new':'started');
 }
 function enter(n){
  if(solved)return;
  const next=move(run,givens,selected,n,pencil);
  if(next===run){if(givens[selected])setUpdated('Þessari tölu er ekki hægt að breyta.');return;}
  setHistory([...history.slice(-99),run]);
  setUpdated(completed(next,solution)?'Leyst!':n===0?'Reitur hreinsaður.':'');
  save(next);
 }
 function undo(){
  if(solved||!history.length)return;
  save(history.at(-1));
  setHistory(history.slice(0,-1));
  setUpdated('Síðasti leikur afturkallaður.');
 }
 function reset(){
  save(initial);
  setHistory([]);
  setPencil(false);
  setUpdated('Þrautin er komin í upphafsstöðu.');
  resetDialog.current?.close();
  cells.current[givens.indexOf(0)]?.focus();
 }
 function handleKey(event){
  const {key}=event;
  if(key==='Tab')return;
  if(key.startsWith('Arrow')){
   event.preventDefault();
   cells.current[offsetCell(selected,key)]?.focus();
  }else if((event.ctrlKey||event.metaKey)&&key.toLowerCase()==='z'){
   event.preventDefault();undo();
  }else if(!event.altKey&&!event.ctrlKey&&!event.metaKey){
   if(/^[1-9]$/.test(key)){event.preventDefault();enter(Number(key));}
   else if(['Backspace','Delete','0'].includes(key)){event.preventDefault();enter(0);}
   else if(key.toLowerCase()==='n'&&!solved){event.preventDefault();setPencil(!pencil);}
  }
 }

 return <section className="sudoku-game" aria-label="Sudoku-borð dagsins">
  <div className="sudoku-meta"><time dateTime={date}>{date.split('-').reverse().join('.')}</time><span>{filled}/81 reitir fylltir</span></div>
  <div className="sudoku-grid" role="grid" aria-label="Sudoku-borð" onKeyDown={handleKey}>
   {padNumbers.map((r)=><div key={r} role="row" className="sudoku-row">
    {padNumbers.map(c=>{
     const i=(r-1)*9+c-1, value=run.values[i], notes=run.notes[i];
     const visibleNotes=padNumbers.filter(n=>notes&noteBit(n));
     return <button key={c} type="button" role="gridcell" tabIndex={i===selected?0:-1}
      ref={node=>{cells.current[i]=node}} onFocus={()=>{setSelected(i);setUpdated('')}} onClick={()=>setSelected(i)}
      aria-label={'Röð '+r+', dálkur '+c+(value?', '+value:visibleNotes.length?', glósur '+visibleNotes.join(', '):', auður')+(givens[i]?', gefin tala':'')+(bad.has(i)?', talan er endurtekin':'')}
      aria-selected={i===selected} aria-readonly={Boolean(givens[i])||solved}
      data-given={Boolean(givens[i])} data-related={relatedTo(i,selected)} data-match={value>0&&value===run.values[selected]} data-conflict={bad.has(i)}>
      {value||(!notes?null:<span className="sudoku-notes" aria-hidden="true">{padNumbers.map(n=><span key={n}>{notes&noteBit(n)?n:''}</span>)}</span>)}
     </button>;
    })}
   </div>)}
  </div>
  {solved?<div className="sudoku-win">
   <p><strong>Leyst!</strong> Ný þraut á miðnætti.</p>
   <div className="sudoku-actions"><DailyShare value={shareText(date)}/><NextDaily current="sudoku"/></div>
  </div>:<>
   <div className="sudoku-keypad" aria-label="Veldu tölu">{padNumbers.map(n=><button type="button" key={n} onClick={()=>enter(n)}>{n}</button>)}</div>
   <div className="sudoku-tools">
    <button type="button" aria-pressed={pencil} onClick={()=>setPencil(!pencil)}>Glósur</button>
    <button type="button" onClick={()=>enter(0)}>Eyða</button>
    <button type="button" disabled={!history.length} onClick={undo}>Afturkalla</button>
    <button type="button" disabled={pristine} onClick={()=>resetDialog.current?.showModal()}>Byrja upp á nýtt</button>
   </div>
   <details className="sudoku-help"><summary>Stýringar</summary><p>Veldu reit og sláðu inn tölu. Notaðu örvarnar til að færa þig milli reita. Ýttu á N til að kveikja eða slökkva á glósum fyrir auða reiti.</p></details>
   <dialog ref={resetDialog} className="sudoku-reset" aria-labelledby="sudoku-reset-title">
    <h2 id="sudoku-reset-title">Byrja upp á nýtt?</h2><p>Tölurnar og glósurnar þínar verða hreinsaðar.</p>
    <div className="sudoku-tools"><button autoFocus type="button" onClick={()=>resetDialog.current?.close()}>Hætta við</button><button type="button" onClick={reset}>Byrja upp á nýtt</button></div>
   </dialog>
  </>}
  <p className="sudoku-sr" role="status">{updated}</p>
 </section>;
}
