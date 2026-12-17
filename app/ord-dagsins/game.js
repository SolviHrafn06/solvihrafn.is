'use client';

import {useCallback,useEffect,useRef,useState} from 'react';
import {DailyShare,GiveUp,NextDaily,SolutionReveal} from '../daily-ui';
import {DailyResults} from '../daily-results';
import data from './words.json';
import {useCopy, useLocale} from '../site-locale';
import guessesEn from './english-guesses.json';
import wiktionary from './wiktionary-slang-guesses.json';
import { slangClues, slangAnswer } from './slang.mjs';
import dictionary from './ino-headwords.json';
import {dayKey,word,validLetter,dailyAnswer,grade,status,restoreRound,share,tries,length} from './logic.mjs';

const lex=new Set([...data.guesses,...Object.keys(dictionary.headwords)]);
const englishLex = new Set([...guessesEn, ...wiktionary.words, ...Object.keys(slangClues)]);
const source='https://islenskordabok.arnastofnun.is/';
const keyboard=['aábdðeéfgh','iíjklmnoóp','rstuúvxyý','þæö'];
const descriptions={exact:'réttur stafur á réttum stað',present:'réttur stafur á röngum stað',absent:'stafurinn passar ekki hér'};
const rank={absent:1,present:2,exact:3};

export default function OrdDagsins(){
 const locale = useLocale();
 const t = useCopy();
 const [date,setDate]=useState('');
 useEffect(()=>{
  const refresh=()=>setDate(dayKey());
  refresh();
  const ticking=setInterval(refresh,10000);
  window.addEventListener('focus',refresh);
  return ()=>{clearInterval(ticking);window.removeEventListener('focus',refresh);};
 },[]);
 return <>
  <h1>{t('Orð dagsins','Daily Slang')}</h1>
  <p className="ord-intro">{t('Finndu fimm stafa orðið. Þú færð sex tilraunir.','Guess a five-letter English slang word. You get six tries.')}</p>
  {date?<Board date={date} key={date + locale}/>:<p role="status">{t('Hleð orðinu…','Loading puzzle…')}</p>}
  {locale === 'en' ? <details className="ord-help"><summary>Rules</summary>
    <p>Green means the letter is in the right spot. Yellow means it’s in the word but somewhere else. Grey means it isn’t in the word.</p>
    <p>Normal English words and slang count as guesses. The daily answer is picked from a separate, reviewed list.</p>
    <p>Extra guesses are adapted from <a href="https://en.wiktionary.org/wiki/Category:English_slang">English Wiktionary</a> and related categories. We kept only unique, five-letter headwords. This list is shared under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>
  </details> : <details className="ord-help"><summary>Reglur</summary>
    <p><strong>Grænt:</strong> Réttur stafur á réttum stað. <strong>Gult:</strong> Stafurinn er í orðinu en er á röngum stað. <strong>Grátt:</strong> Stafurinn passar ekki. A og Á eru tveir ólíkir stafir.</p>
    <p>Leikurinn tekur við fimm stafa uppflettiorðum úr <a href={source} target="_blank" rel="noreferrer">Íslenskri nútímamálsorðabók</a> (desember 2023) og orðmyndum úr <a href="https://bin.arnastofnun.is/" target="_blank" rel="noreferrer">BÍN</a>. Hægt er að giska án nettengingar eftir að leikurinn hefur hlaðist.</p>
    <p>Orðalistar: © Stofnun Árna Magnússonar í íslenskum fræðum. Breytt gögn, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. Stofnunin ber ekki ábyrgð á birtingu orðanna hér.</p>
  </details>}
 </>;
}

function Board({date}){
 const t = useCopy(), en = useLocale() === 'en';
 const dictionaryLex = en ? englishLex : lex;
 const letterOk = en ? value => /^[a-z]$/.test(value) : validLetter;
 const rows = en ? ['qwertyuiop','asdfghjkl','zxcvbnm'] : keyboard;
 const meaning = en ? { exact:'correct letter and spot', present:'correct letter, wrong spot', absent:'not in the word' } : descriptions;
 const answer = en ? slangAnswer(date) : dailyAnswer(date,data.answers);
 const storage = 'daily-game:' + (en ? 'slang' : 'ord') + ':' + date;
 const read=useCallback(()=>{try{return restoreRound(localStorage.getItem(storage),answer,dictionaryLex);}catch{return {guesses:[],gaveUp:false};}},[storage,answer,dictionaryLex]);
 const [{guesses,gaveUp},setProgress]=useState(read);
 const revealedHere=useRef(false), success=useRef(null);
 const [draft,setDraft]=useState('');
 const hintDialog=useRef(null);
 const [message,setMessage]=useState('');
 const state=status(guesses,answer,gaveUp), over=state==='solved'||state==='ended';
 const input=useCallback((action)=>{
  if(over)return;
  setMessage('');
  if(action==='Backspace'){setDraft(x=>x.slice(0,-1));return;}
  if(action==='Enter'){
   const current=read();
   if(current.gaveUp||current.guesses.length>guesses.length){setProgress(current);setDraft('');return;}
   if(draft.length!==length){setMessage(t('Vantar fleiri stafi.','Enter five letters.'));return;}
   if(!dictionaryLex.has(draft)){setMessage(t('Orðið er ekki á listanum.','That word isn’t on the list.'));return;}
   if(guesses.includes(draft)){setMessage(t('Þú prófaðir þetta orð áður.','You’ve already tried that word.'));return;}
   const next=[...guesses,draft];
   try{localStorage.setItem(storage,JSON.stringify({guesses:next,status:status(next,answer)}));}catch{}
   const outcome=status(next,answer);
   if(outcome==='ended')revealedHere.current=true;
   setProgress({guesses:next,gaveUp:false});setDraft('');
   if(outcome==='solved')window.requestAnimationFrame(()=>success.current?.focus());
   const marks=grade(draft,answer);
   setMessage(marks.filter(m=>m==='exact').length + t(' á réttum stað, ', ' in the right spot, ') + marks.filter(m=>m==='present').length + t(' á röngum stað.', ' in the wrong spot.'));
   return;
  }
  const letter=word(action);
  if(letterOk(letter))setDraft(x=>x.length<length?x+letter:x);
 },[answer,dictionaryLex,draft,guesses,letterOk,over,read,storage,t]);
 useEffect(()=>{
  const keydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.defaultPrevented||document.querySelector('dialog[open]'))return;
   if(e.target instanceof HTMLElement&&(e.target.isContentEditable||e.target.closest('input,textarea,select')||
      e.key==='Enter'&&e.target.closest('button,a,summary')))return;
   if(e.key==='Enter'||e.key==='Backspace'||letterOk(word(e.key))){
    if(over)return;
    e.preventDefault();input(e.key);
   }
  };
  const sync=e=>{if(e.key===storage){setProgress(read());setDraft('');}};
  window.addEventListener('keydown',keydown);
  window.addEventListener('storage',sync);
  return ()=>{window.removeEventListener('keydown',keydown);window.removeEventListener('storage',sync);};
 },[input,letterOk,over,read,storage]);
 function giveUp(){
  const current=read();
  if(current.gaveUp||status(current.guesses,answer)==='solved'){
   setProgress(current);
  }else{
   const progress={guesses:current.guesses.length>=guesses.length?current.guesses:guesses,gaveUp:true};
   revealedHere.current=true;
   setProgress(progress);
   try{localStorage.setItem(storage,JSON.stringify({...progress,status:'ended'}));}catch{}
  }
  setDraft('');
 }
 const seenWords=[...new Set(state==='ended'?[...guesses,answer]:guesses)];
 const dictionaryLinks=seenWords.flatMap(item=>(dictionary.headwords[item]??[]).map((id,i)=>({label:item+(i?' ('+(i+1)+')':''),id})));
 const grades=guesses.map(guess=>grade(guess,answer)), keys={};
 guesses.forEach((guess,i)=>[...guess].forEach((letter,j)=>{
  const mark=grades[i][j];
  if(rank[mark]>(rank[keys[letter]]??0))keys[letter]=mark;
 }));
 return <section className="ord-board" aria-label={t('Orð dagsins','Daily Slang')}>
   {en && !over && <div className="ord-hint-bar">
    <button type="button" className="ord-hint-button" aria-haspopup="dialog" onClick={()=>hintDialog.current?.showModal()}>Hint</button>
    <dialog ref={hintDialog} className="ord-hint-dialog" aria-labelledby="ord-hint-title">
      <h2 id="ord-hint-title">Hint</h2><p>{slangClues[answer]}</p>
      <button type="button" autoFocus onClick={()=>hintDialog.current?.close()}>Back to puzzle</button>
    </dialog>
   </div>}
   {state==='ended'&&<SolutionReveal title={t('Orðið var ', 'The word was ') + answer.toUpperCase()} focus={revealedHere.current}>
    {en && <p>{slangClues[answer]} <a href={'https://en.wiktionary.org/wiki/' + encodeURIComponent(answer) + '#English'} target="_blank" rel="noreferrer">Wiktionary ↗</a></p>}
   </SolutionReveal>}
   {state==='solved'&&<p className="ord-status" ref={success} tabIndex={-1}>{t('Rétt!', 'Correct!')}</p>}
   {over&&<div className="ord-results"><DailyShare value={share(date,guesses,answer,en,gaveUp)}/><NextDaily current="ord"/></div>}
   {/* English Slang and Icelandic Orð dagsins use different words. */}
   {over&&<DailyResults id="ord" day={date} scope={en?'en':'is'} solved={state==='solved'} attempts={guesses.length} measure="guesses"/>}
   {(!over || guesses.length>0)&&<div className="ord-grid" role="grid" aria-label={t('Tilraunir','Guesses')}>
   {Array.from({length:over?guesses.length:tries},(_,i)=>{
    const shown=guesses[i]??(i===guesses.length?draft:'');
    return <div className="ord-row" role="row" key={i}>
      {Array.from({length},(_,j)=>{
       const mark=grades[i]?.[j], letter=shown[j]??'';
       return <span className="ord-cell" data-mark={mark} data-current={!over&&i===guesses.length&&j===draft.length}
          role="gridcell" aria-label={(letter.toUpperCase()||t('Autt','Empty'))+(mark?', '+meaning[mark]:'')} key={j}>{letter.toUpperCase()}</span>;
      })}
    </div>;
   })}
   </div>}
   {!over&&<p className="ord-status" role="status">{message
    ? <span className="daily-feedback" key={guesses.length + ':' + message}>{message}</span>
    : (tries - guesses.length) + t(' tilraunir eftir', ' guesses left')}</p>}
   {en && state==='solved' && <p className="ord-status">{slangClues[answer]} <a href={'https://en.wiktionary.org/wiki/' + encodeURIComponent(answer) + '#English'} target="_blank" rel="noreferrer">Wiktionary ↗</a></p>}
   {!over&&<>    <div className="ord-keys" aria-label={t('Lyklaborð','Keyboard')}>
    {rows.map((row,index)=><div className="ord-key-row" key={row}>
      {[...row].map(letter=><button type="button" data-mark={keys[letter]} key={letter}
       aria-label={letter.toUpperCase()+(keys[letter]?', '+meaning[keys[letter]]:'')} onClick={()=>input(letter)}>{letter.toUpperCase()}</button>)}
      {index===rows.length-1&&<><button type="button" className="ord-control" aria-label={t('Eyða staf','Delete letter')} onClick={()=>input('Backspace')}>⌫</button><button type="button" className="ord-control ord-submit" onClick={()=>input('Enter')}>{t('Giska','Guess')}</button></>}
    </div>)}
    </div>
    <GiveUp onConfirm={giveUp} />
   </>}
   {!en&&dictionaryLinks.length>0&&<details className="ord-help ord-entry-links"><summary>Sjá orðin í orðabókinni</summary>
    <ul>{dictionaryLinks.map(({id,label})=><li key={id}><a href={source+'ord/'+id} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>
   </details>}
 </section>;
}
