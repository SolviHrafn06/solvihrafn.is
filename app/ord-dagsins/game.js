'use client';

import {useCallback,useEffect,useState} from 'react';
import {DailyShare,NextDaily} from '../daily-ui';
import data from './words.json';
import dictionary from './ino-headwords.json';
import {dayKey,word,validLetter,dailyAnswer,grade,status,restore,share,tries,length} from './logic.mjs';

const lex=new Set([...data.guesses,...Object.keys(dictionary.headwords)]);
const source='https://islenskordabok.arnastofnun.is/';
const keyboard=['aábdðeéfgh','iíjklmnoóp','rstuúvxyý','þæö'];
const descriptions={exact:'réttur stafur á réttum stað',present:'réttur stafur á röngum stað',absent:'stafurinn passar ekki hér'};
const rank={absent:1,present:2,exact:3};

export default function OrdDagsins(){
 const [date,setDate]=useState('');
 useEffect(()=>{
  const refresh=()=>setDate(dayKey());
  refresh();
  const ticking=setInterval(refresh,10000);
  window.addEventListener('focus',refresh);
  return ()=>{clearInterval(ticking);window.removeEventListener('focus',refresh);};
 },[]);
 return <>
  <h1>Orð dagsins</h1>
  <p className="ord-intro">Finndu fimm stafa orðið. Þú færð sex tilraunir.</p>
  {date?<Board date={date} key={date}/>:<p role="status">Hleð orðinu…</p>}
  <details className="ord-help"><summary>Reglur</summary>
    <p><strong>Grænt:</strong> Réttur stafur á réttum stað. <strong>Gult:</strong> Stafurinn er í orðinu en er á röngum stað. <strong>Grátt:</strong> Stafurinn passar ekki. A og Á eru tveir ólíkir stafir.</p>
    <p>Leikurinn tekur við fimm stafa uppflettiorðum úr <a href={source} target="_blank" rel="noreferrer">Íslenskri nútímamálsorðabók</a> (desember 2023) og orðmyndum úr <a href="https://bin.arnastofnun.is/" target="_blank" rel="noreferrer">BÍN</a>. Hægt er að giska án nettengingar eftir að leikurinn hefur hlaðist.</p>
    <p>Orðalistar: © Stofnun Árna Magnússonar í íslenskum fræðum. Breytt gögn, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. Stofnunin ber ekki ábyrgð á birtingu orðanna hér.</p>
  </details>
 </>;
}

function Board({date}){
 const answer=dailyAnswer(date,data.answers), storage='daily-game:ord:'+date;
 const read=useCallback(()=>{try{return restore(localStorage.getItem(storage),answer,lex);}catch{return [];}},[storage,answer]);
 const [guesses,setGuesses]=useState(read);
 const [draft,setDraft]=useState('');
 const [message,setMessage]=useState('');
 const state=status(guesses,answer), over=state==='solved'||state==='ended';
 const input=useCallback((action)=>{
  if(over)return;
  setMessage('');
  if(action==='Backspace'){setDraft(x=>x.slice(0,-1));return;}
  if(action==='Enter'){
   const current=read();
   if(current.length>guesses.length){setGuesses(current);setDraft('');return;}
   if(draft.length!==length){setMessage('Vantar fleiri stafi.');return;}
   if(!lex.has(draft)){setMessage('Orðið er ekki á listanum.');return;}
   if(guesses.includes(draft)){setMessage('Þú prófaðir þetta orð áður.');return;}
   const next=[...guesses,draft];
   try{localStorage.setItem(storage,JSON.stringify({guesses:next,status:status(next,answer)}));}catch{}
   setGuesses(next);setDraft('');
   const marks=grade(draft,answer);
   setMessage(marks.filter(m=>m==='exact').length+' á réttum stað, '+marks.filter(m=>m==='present').length+' á röngum stað.');
   return;
  }
  const letter=word(action);
  if(validLetter(letter))setDraft(x=>x.length<length?x+letter:x);
 },[answer,draft,guesses,over,read,storage]);
 useEffect(()=>{
  const keydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.defaultPrevented||document.querySelector('dialog[open]'))return;
   if(e.target instanceof HTMLElement&&(e.target.isContentEditable||e.target.closest('input,textarea,select')||
      e.key==='Enter'&&e.target.closest('button,a,summary')))return;
   if(e.key==='Enter'||e.key==='Backspace'||validLetter(word(e.key))){
    if(over)return;
    e.preventDefault();input(e.key);
   }
  };
  const sync=e=>{if(e.key===storage){setGuesses(read());setDraft('');}};
  window.addEventListener('keydown',keydown);
  window.addEventListener('storage',sync);
  return ()=>{window.removeEventListener('keydown',keydown);window.removeEventListener('storage',sync);};
 },[input,over,read,storage]);
 const seenWords=[...new Set(state==='ended'?[...guesses,answer]:guesses)];
 const dictionaryLinks=seenWords.flatMap(item=>(dictionary.headwords[item]??[]).map((id,i)=>({label:item+(i?' ('+(i+1)+')':''),id})));
 const grades=guesses.map(guess=>grade(guess,answer)), keys={};
 guesses.forEach((guess,i)=>[...guess].forEach((letter,j)=>{
  const mark=grades[i][j];
  if(rank[mark]>(rank[keys[letter]]??0))keys[letter]=mark;
 }));
 return <section className="ord-board" aria-label="Orð dagsins">
   <div className="ord-grid" role="grid" aria-label="Tilraunir">
   {Array.from({length:tries},(_,i)=>{
    const shown=guesses[i]??(i===guesses.length?draft:'');
    return <div className="ord-row" role="row" key={i}>
      {Array.from({length},(_,j)=>{
       const mark=grades[i]?.[j], letter=shown[j]??'';
       return <span className="ord-cell" data-mark={mark} data-current={!over&&i===guesses.length&&j===draft.length}
          role="gridcell" aria-label={(letter.toUpperCase()||'Autt')+(mark?', '+descriptions[mark]:'')} key={j}>{letter.toUpperCase()}</span>;
      })}
    </div>;
   })}
   </div>
   <p className="ord-status" role="status">{state==='solved'?'Rétt!':state==='ended'?'Orðið var '+answer.toUpperCase()+'.':message}</p>
   {over?<div className="ord-results"><DailyShare value={share(date,guesses,answer)}/><NextDaily current="ord"/></div>:
    <div className="ord-keys" aria-label="Lyklaborð">
    {keyboard.map((row,index)=><div className="ord-key-row" key={row}>
      {[...row].map(letter=><button type="button" data-mark={keys[letter]} key={letter}
       aria-label={letter.toUpperCase()+(keys[letter]?', '+descriptions[keys[letter]]:'')} onClick={()=>input(letter)}>{letter.toUpperCase()}</button>)}
      {index===keyboard.length-1&&<><button type="button" className="ord-control" aria-label="Eyða staf" onClick={()=>input('Backspace')}>⌫</button><button type="button" className="ord-control ord-submit" onClick={()=>input('Enter')}>Giska</button></>}
    </div>)}
    </div>}
   {dictionaryLinks.length>0&&<details className="ord-help ord-entry-links"><summary>Sjá orðin í orðabókinni</summary>
    <ul>{dictionaryLinks.map(({id,label})=><li key={id}><a href={source+'ord/'+id} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>
   </details>}
 </section>;
}
