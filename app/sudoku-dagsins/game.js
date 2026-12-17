'use client';

import {DailyResults, PostGameNote} from '../daily-results';

import { useCopy } from '../site-locale';

import {useEffect,useRef,useState} from 'react';
import {DailyShare,GiveUp,NextDaily,SolutionReveal} from '../daily-ui.js';
import {Result} from '../daily-logic/shared';
import {completed,conflicts,dayKey,freshRun,generateSudoku,move,noteBit,offsetCell,padNumbers,relatedTo,restore,shareText} from './logic.mjs';

function read(key){try{return localStorage.getItem(key)}catch{return null}}
function wasEnded(raw){try{return JSON.parse(raw)?.status==='ended'}catch{return false}}
function write(key,run,status){
 try{localStorage.setItem(key,JSON.stringify({...run,status}));}catch{}
}

export default function Sudoku(){
  const t = useCopy();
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
   <h1>{t("Sudoku dagsins", "Daily Sudoku")}</h1>
   <p>{t("Fylltu inn 1–9, einu sinni í hverja röð, dálk og 3 × 3 reit.", "Fill in 1–9, using each digit once per row, column and 3 × 3 box.")}</p>
  </header>
  {date?<Board key={date} date={date}/>:<p role="status">{t("Hleð þraut…", "Loading puzzle…")}</p>}
 </>;
}
function Board({date}){
  const t = useCopy();
 const storageKey='daily-game:sudoku:'+date;
 const [{givens,solution}]=useState(()=>generateSudoku(date));
 const [run,setRun]=useState(()=>restore(read(storageKey),givens));
 const [ended,setEnded]=useState(()=>wasEnded(read(storageKey)));
 const [history,setHistory]=useState([]);
 const [selected,setSelected]=useState(()=>givens.indexOf(0));
 const [pencil,setPencil]=useState(false);
 const cells=useRef([]);
 const resetDialog=useRef(null);
 const [updated,setUpdated]=useState('');
 const solved=!ended&&completed(run,solution);
 const done=solved||ended;
 const visible=ended?solution:run.values;
 const bad=conflicts(visible);
 const filled=visible.filter(Boolean).length;
 const initial=freshRun(givens);
 const pristine=run.values.every((value,i)=>value===givens[i]&&!run.notes[i]);

 useEffect(()=>{
  const sync=e=>{
   if(e.key!==storageKey)return;
   setRun(restore(e.newValue,givens));
   setEnded(wasEnded(e.newValue));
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
  if(done)return;
  const next=move(run,givens,selected,n,pencil);
  if(next===run){if(givens[selected])setUpdated(t("Þessari tölu er ekki hægt að breyta.", "You can’t change a given number."));return;}
  setHistory([...history.slice(-99),run]);
  setUpdated(completed(next,solution)?t("Leyst!", "Solved!"):n===0?t("Reitur hreinsaður.", "Square cleared."):'');
  save(next);
 }
 function undo(){
  if(done||!history.length)return;
  save(history.at(-1));
  setHistory(history.slice(0,-1));
  setUpdated(t("Síðasta breyting afturkölluð.", "Last move undone."));
 }
 function reset(){
  save(initial);
  setHistory([]);
  setPencil(false);
  setUpdated(t('Byrjað upp á nýtt.', 'Puzzle reset.'));
  resetDialog.current?.close();
  cells.current[givens.indexOf(0)]?.focus();
 }
 function giveUp(){
  setEnded(true);
  setHistory([]);
  setPencil(false);
  setUpdated('');
  write(storageKey,run,'ended');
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
   else if(key.toLowerCase()==='n'&&!done){event.preventDefault();setPencil(!pencil);}
  }
 }

 const board=<div className="sudoku-board-area">
  <div className="sudoku-meta"><time dateTime={date}>{date.split('-').reverse().join('.')}</time><span>{filled}{t("/81 reitir fylltir", "/81 squares filled")}</span></div>
  <div className="sudoku-grid" role="grid" aria-label={t("Sudoku-borð", "Sudoku board")} onKeyDown={handleKey}>
   {padNumbers.map((r)=><div key={r} role="row" className="sudoku-row">
    {padNumbers.map(c=>{
     const i=(r-1)*9+c-1, value=visible[i], notes=ended?0:run.notes[i];
     const visibleNotes=padNumbers.filter(n=>notes&noteBit(n));
     return <button key={c} type="button" role="gridcell" tabIndex={i===selected?0:-1}
      ref={node=>{cells.current[i]=node}} onFocus={()=>{setSelected(i);setUpdated('')}} onClick={()=>setSelected(i)}
      aria-label={t("Röð ", "Row ")+r+t(", dálkur ", ", column ")+c+(value?', '+value:visibleNotes.length?t(", glósur ", ", notes ")+visibleNotes.join(', '):t(", auður", ", empty"))+(givens[i]?t(", gefin tala", ", given number"):'')+(bad.has(i)?t(", talan er endurtekin", ", duplicate number"):'')}
      aria-selected={i===selected} aria-readonly={Boolean(givens[i])||done}
      data-given={Boolean(givens[i])} data-related={relatedTo(i,selected)} data-match={value>0&&value===visible[selected]} data-conflict={bad.has(i)}>
      {value?(givens[i]||done?value:<span key={value} className="daily-feedback">{value}</span>):(!notes?null:<span className="sudoku-notes" aria-hidden="true">{padNumbers.map(n=><span key={n}>{notes&noteBit(n)?n:''}</span>)}</span>)}
     </button>;
    })}
   </div>)}
  </div>
  </div>;
 return <section className="sudoku-game" aria-label={t("Sudoku-borð dagsins", "Daily Sudoku board")}>
  {ended?<SolutionReveal>{board}</SolutionReveal>:board}
  <div className="sudoku-side">
  {ended?<Result id="sudoku" day={date} title={t('Gafst upp','Gave up')} text={t('Svona er lausnin.','Here is the solution.')} share={t('◻️ Gafst upp','◻️ Gave up')}/>:solved?<div className="sudoku-win">
   <p><strong>{t("Leyst!", "Solved!")}</strong>{t(" Ný þraut á miðnætti.", " New puzzle at midnight UTC.")}</p>
   <div className="sudoku-actions"><DailyShare value={shareText(date,t(false,true))}/><NextDaily current="sudoku"/></div>
  </div>:<>
   <div className="sudoku-keypad" aria-label={t("Veldu tölu", "Choose a number")}>{padNumbers.map(n=><button type="button" key={n} onClick={()=>enter(n)}>{n}</button>)}</div>
   <div className="sudoku-tools">
    <button type="button" aria-pressed={pencil} onClick={()=>setPencil(!pencil)}>{t("Glósur", "Notes")}</button>
    <button type="button" onClick={()=>enter(0)}>{t("Eyða", "Erase")}</button>
    <button type="button" disabled={!history.length} onClick={undo}>{t("Afturkalla", "Undo")}</button>
    <button type="button" disabled={pristine} onClick={()=>resetDialog.current?.showModal()}>{t("Byrja upp á nýtt", "Start over")}</button>
   </div>
   <GiveUp className="sudoku-give-up" onConfirm={giveUp} />
   <details className="sudoku-help"><summary>{t("Reglur", "How to play")}</summary><p>{t("Veldu auðan reit og sláðu inn tölu. Notaðu glósur til að merkja tölur sem koma til greina. Örvatakkarnir færa þig milli reita og N kveikir eða slekkur á glósum.", "Choose an empty square and enter a number. Use Notes to pencil in possible answers. Arrow keys move between squares, and N toggles notes.")}</p></details>
   <dialog ref={resetDialog} className="sudoku-reset" aria-labelledby="sudoku-reset-title">
    <h2 id="sudoku-reset-title">{t("Byrja upp á nýtt?", "Start over?")}</h2><p>{t("Tölurnar og glósurnar þínar verða hreinsaðar.", "This will clear your numbers and notes.")}</p>
    <div className="sudoku-tools"><button autoFocus type="button" onClick={()=>resetDialog.current?.close()}>{t("Hætta við", "Cancel")}</button><button type="button" onClick={reset}>{t("Byrja upp á nýtt", "Start over")}</button></div>
   </dialog>
  </>}
  </div>
  <p className="sudoku-sr" role="status">{updated}</p>
  {done && <>
   <PostGameNote><p>{t(
    `Í efstu röð lausnarinnar standa ${solution.slice(0,9).join(', ')}. Prófaðu að fela einn reit í röðinni. Talan sem vantar hlýtur að fara þar. Í byrjun leiks virkar sama hugmynd í dálki eða 3 × 3 kassa með aðeins einum auðum reit.`,
    `The top row of this solution reads ${solution.slice(0,9).join(', ')}. Cover one cell. The missing digit has to go there. Early in a game, the same idea works in a column or 3 × 3 box with one empty cell.`)}</p></PostGameNote>
   <DailyResults id="sudoku" day={date} solved={solved}/>
  </>}
 </section>;
}
