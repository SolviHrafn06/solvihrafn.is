'use client';

import { useRef, useState } from 'react';
import { GiveUp, SolutionReveal, DailyShare, NextDaily } from '../daily-ui';
import { gamesFor } from '../daily-catalog';
import { useCopy, useLocale } from '../site-locale';
import { useDailyRound } from './shared.js';
import { alphabet, clean, crossword, cryptogram, cipherMove, wordHunt, near, rebus, letterBox, validBoxWord } from './word.mjs';
import './word.css';

export default function WordRound({id,day}){
  const Component={'mini-crossword':Crossword,cryptogram:Crypto,'word-hunt':Hunt,rebus:Rebus,'letter-box':Box}[id];
  return Component ? <Component id={id} day={day}/> : null;
}
const options={separateLanguage:true};
const finished=status=>status==='solved'||status==='ended';
function WordPanel({id,day,round,reveal,answer,children,summary}){
  const t=useCopy(), locale=useLocale();
  if(!round.ready)return <p role="status" className="fifty-panel">{t('Hleð þraut…','Loading puzzle…')}</p>;
  if(finished(round.status)){
    const won=round.status==='solved', game=gamesFor(locale).find(game=>game.id===id);
    return <section className="fifty-word-result">
      <SolutionReveal title={won?t('Rétt!','Solved!'):t('Lausnin','Solution')} focus={reveal.current}>
        {answer}
      </SolutionReveal>
      <div className="fifty-actions">
        <DailyShare value={(game?.name??id)+' · '+day+'\n'+(won?'🟩':'⬜')+(summary?' '+summary:'')+'\n\n'+'https://solvihrafn.is'+(game?.href??'/')}/>
        <NextDaily current={id}/>
      </div>
    </section>;
  }
  return <section className="fifty-panel fifty-word">
    {children}
    <div className="fifty-word-give"><GiveUp onConfirm={()=>{reveal.current=true;round.save(round.value,'ended');}}/></div>
  </section>;
}
function Feedback({message}){
  return <p className="fifty-feedback" role="status">{message&&<span className="daily-feedback" key={message}>{message}</span>}</p>;
}

function Crossword({id,day}){
  const locale=useLocale(),t=useCopy(),p=crossword(day,locale);
  const round=useDailyRound(id,day,[],options);
  const refs=useRef([]),reveal=useRef(false);
  const [which,setWhich]=useState('a0'),[message,setMessage]=useState('');
  const clue=[...p.rowClues,...p.colClues].find(clue=>clue.id===which);
  const letters=p.grid.map((_,i)=>typeof round.value[i]==='string'?round.value[i]:'');
  const done=letters.every((c,i)=>c===p.grid[i]);
  function focus(i){refs.current[i]?.focus();refs.current[i]?.select();}
  function entry(index,at){
    const orthogonal=which.startsWith('a')?p.rowClues:p.colClues;
    return clue.cells.includes(index)?clue:orthogonal.find(item=>item.cells.includes(index))??at;
  }
  function keyMove(event,i){
    const k=event.key;
    if(k==='Backspace'&&!letters[i]){
      const at=clue.cells.indexOf(i);
      if(at>0){event.preventDefault();focus(clue.cells[at-1]);}
    }
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))return;
    event.preventDefault();
    let target;
    if(k==='ArrowUp'&&i>=p.width)target=i-p.width;
    if(k==='ArrowDown'&&i<p.size-p.width)target=i+p.width;
    if(k==='ArrowLeft'&&i%p.width>0)target=i-1;
    if(k==='ArrowRight'&&i%p.width<p.width-1)target=i+1;
    if(target===undefined)return;
    const list=k==='ArrowUp'||k==='ArrowDown'?p.colClues:p.rowClues;
    const next=list.find(c=>c.cells.includes(target));
    focus(target);
    setWhich(next.id);
  }
  function write(value,i){
    const chars=[...clean(value)];
    if(chars.some(c=>!alphabet(locale).includes(c)))return;
    const {cells}=entry(i,clue);
    const at=chars.length===cells.length?0:cells.indexOf(i);
    if(chars.length>cells.length-at){
      setMessage(t('Svarið er of langt fyrir þessa reiti.','That answer is too long for these squares.'));return;
    }
    const next=letters.slice();
    if(!chars.length)next[i]='';
    chars.forEach((c,j)=>{next[cells[at+j]]=c;});
    round.save(next,'started');
    setMessage('');
    if(chars.length)focus(cells[Math.min(at+chars.length,cells.length-1)]);
  }
  return <WordPanel {...{id,day,round,reveal}} answer={<div className="fifty-cross" style={{'--word-width':p.width}}>
    {p.grid.map((letter,i)=><span className="fifty-cross-cell" key={i}>{letter}</span>)}
  </div>}>
    <div className="fifty-cross" style={{'--word-width':p.width}} aria-label={t('Krossgáta','Crossword grid')}>
      {letters.map((letter,i)=>{
        const start=[...p.rowClues,...p.colClues].find(c=>c.cells[0]===i);
        return <label className="fifty-cross-cell" data-selected={clue.cells.includes(i)||undefined} key={i}>
          {start&&<small aria-hidden="true">{start.number}</small>}
          <input ref={node=>{refs.current[i]=node;}} value={letter} aria-label={t('Reitur ','Square ')+(i+1)}
            autoCapitalize="characters" autoComplete="off" spellCheck={false}
            onFocus={event=>{event.target.select();setWhich(entry(i,clue).id);}}
            onPaste={event=>{event.preventDefault();write(event.clipboardData.getData('text'),i);}}
            onKeyDown={event=>keyMove(event,i)} onChange={event=>write(event.nativeEvent.data??event.target.value,i)}/>
        </label>;
      })}
    </div>
    <div className="fifty-cross-clues">
      {[p.rowClues,p.colClues].map((items,d)=><div key={d}>
        <h3>{d===0?t('Lárétt','Across'):t('Lóðrétt','Down')}</h3>
        {items.map(c=><button type="button" className="fifty-btn" key={c.id} aria-pressed={which===c.id}
          onClick={()=>{focus(c.cells.find(i=>!letters[i])??c.cells[0]);setWhich(c.id);}}><strong>{c.number}.</strong> {c.clue}</button>)}
      </div>)}
    </div>
    <Feedback message={message}/>
    <button className="fifty-btn" type="button" disabled={!letters.every(Boolean)} onClick={()=>{
      if(done){reveal.current=true;round.save(letters,'solved');}
      else setMessage(t('Ekki alveg. Skoðaðu vísbendingarnar aftur.','Not quite. Check the clues again.'));
    }}>{t('Athuga','Check grid')}</button>
  </WordPanel>;
}

function Crypto({id,day}){
  const locale=useLocale(),t=useCopy(),p=cryptogram(day,locale);
  const round=useDailyRound(id,day,{},options),reveal=useRef(false);
  const [selected,setSelected]=useState(Object.keys(p.solution).find(c=>c!==p.given));
  const [message,setMessage]=useState('');
  const mapping={...round.value,[p.given]:p.solution[p.given]};
  const full=Object.keys(p.solution).every(c=>mapping[c]);
  const groups=p.encoded.join('').split(' ');
  function write(c){
    setMessage('');
    const next=cipherMove(mapping,selected,c,p);
    if(next===mapping){
      const owner=Object.keys(mapping).find(key=>mapping[key]===c);
      if(owner&&owner!==selected)setMessage(t('Stafurinn er þegar notaður fyrir ','That letter is already assigned to ')+owner.toUpperCase()+'.');
      return;
    }
    round.save(next,'started');
    if(c){
      const nextTile=p.encoded.find(tile=>Object.hasOwn(p.solution,tile)&&!next[tile]);
      if(nextTile)setSelected(nextTile);
    }
  }
  return <WordPanel {...{id,day,round,reveal}} answer={<blockquote>{p.quote}</blockquote>}>
    <div className="fifty-cipher" aria-label={t('Dulmálið','Cipher')}>
      {groups.map((word,i)=><div key={i} className="fifty-cipher-word">
        {[...word].map((c,j)=><button className="fifty-btn fifty-cipher-cell" type="button" key={j} aria-pressed={selected===c}
          aria-label={c.toUpperCase()+' → '+(mapping[c]?.toUpperCase()??t('óútfyllt','blank'))} onClick={()=>{if(c!==p.given)setSelected(c);}} data-given={p.given===c||undefined}>
          <small>{c}</small><strong>{mapping[c]||'_'}</strong>
        </button>)}
      </div>)}
    </div>
    <p className="fifty-selected">{t('Valinn stafur: ','Selected letter: ')}<strong>{selected.toUpperCase()}</strong></p>
    <div className="fifty-letter-keyboard" aria-label={t('Veldu staf','Choose a letter')}>
      {alphabet(locale).map(c=><button className="fifty-btn" type="button" key={c} data-used={Object.values(mapping).includes(c)}
        disabled={c===p.solution[p.given]} onClick={()=>write(c)}>{c}</button>)}
      <button className="fifty-btn" type="button" aria-label={t('Eyða staf','Delete letter')} onClick={()=>write('')}>⌫</button>
    </div>
    <Feedback message={message}/>
    <button className="fifty-btn" type="button" disabled={!full} onClick={()=>{
      if(Object.entries(p.solution).every(([c,plain])=>mapping[c]===plain)){reveal.current=true;round.save(mapping,'solved');}
      else setMessage(t('Ekki alveg. Einhverjir stafir eru á röngum stað.','Not quite. Some of the letters are in the wrong place.'));
    }}>{t('Athuga','Check quote')}</button>
  </WordPanel>;
}
function Hunt({id,day}){
  const locale=useLocale(),t=useCopy(),p=wordHunt(day,locale);
  const round=useDailyRound(id,day,[],options),reveal=useRef(false);
  const [path,setPath]=useState([]),[message,setMessage]=useState('');
  const found=round.value;
  const current=path.map(i=>p.grid[i]).join('');
  function choose(i){
    setMessage('');
    if(path.includes(i)){
      setPath(path.slice(0,path.at(-1)===i?-1:path.indexOf(i)+1));return;
    }
    if(path.length&&!near(path.at(-1),i)){
      setMessage(t('Veldu næsta reit við hlið þess síðasta.','Choose a tile next to the last one.'));
      return;
    }
    setPath([...path,i]);
  }
  function submit(event){
    event.preventDefault();
    if(!p.solutions.includes(current))setMessage(t('Orðið er ekki á lista dagsins.','That’s not one of today’s hidden words.'));
    else if(found.includes(current))setMessage(t('Þú fannst þetta orð áður.','You’ve already found that word.'));
    else {
      const next=[...found,current];
      const won=next.length>=p.goal;
      if(won)reveal.current=true;
      round.save(next,won?'solved':'started');
      setMessage(t('Rétt: ','Found: ')+current.toUpperCase());
      setPath([]);
    }
  }
  return <WordPanel {...{id,day,round,reveal}} summary={found.length+'/'+p.goal} answer={
    <ul className="fifty-word-chips">{p.solutions.map(w=><li key={w}>{w}</li>)}</ul>}>
    <p className="fifty-selected">{found.length}/{p.goal} {t('orð fundin','words found')}</p>
    <div className="fifty-hunt-grid" role="group" aria-label={t('Stafir í boði','Letter grid')}>
      {p.grid.map((c,i)=><button className="fifty-btn" type="button" key={i} aria-pressed={path.includes(i)}
        aria-label={c.toUpperCase()+', '+t('reitur ','tile ')+(i+1)} onClick={()=>choose(i)}>{c}{path.includes(i)&&<small aria-hidden="true">{path.indexOf(i)+1}</small>}</button>)}
    </div>
    <form className="fifty-actions" onSubmit={submit}>
      <output className="fifty-hunt-word" aria-live="polite">{current || '—'}</output>
      <button className="fifty-btn" disabled={current.length<3} type="submit">{t('Skila orði','Submit word')}</button>
      <button className="fifty-btn" type="button" disabled={!path.length} onClick={()=>choose(path.at(-1))}>{t('Eyða staf','Delete letter')}</button>
      <button className="fifty-btn" type="button" disabled={!path.length} onClick={()=>{setPath([]);setMessage('');}}>{t('Hreinsa','Clear')}</button>
    </form>
    <ul className="fifty-word-chips">{found.map(w=><li key={w}>{w}</li>)}</ul>
    <Feedback message={message}/>
  </WordPanel>;
}

function Rebus({id,day}){
  const locale=useLocale(),t=useCopy(),p=rebus(day,locale);
  const round=useDailyRound(id,day,{tries:0},options),reveal=useRef(false);
  const [draft,setDraft]=useState(''),[message,setMessage]=useState('');
  const [hint,setHint]=useState(false);
  function check(event){
    event.preventDefault();
    const guess=clean(draft);
    if(!guess)return;
    const tried=round.value.tried??[];
    if(tried.includes(guess)){setMessage(t('Þú hefur þegar prófað þetta svar.','You already tried that answer.'));return;}
    const won=p.answers.some(answer=>clean(answer)===clean(draft));
    if(won)reveal.current=true;
    round.save({tries:round.value.tries+1,tried:[...tried,guess]},won?'solved':'started');
    setMessage(won?'':t('Ekki alveg. Prófaðu aðra lausn.','Not quite. Try another phrase.'));
  }
  return <WordPanel {...{id,day,round,reveal}} answer={<p className="fifty-answer">{p.answers[0]}</p>}>
    <div className="fifty-rebus" data-mode={p.mode} aria-label={{
      stack:t('Texti frá efstu línu til neðstu: ','Text from top to bottom: '),
      line:t('Texti frá vinstri til hægri: ','Text from left to right: '),
      inside:t('Texti innan í ramma: ','Text inside a box: '),
      small:t('Mjög lítill texti: ','Very small text: '),
    }[p.mode]+p.tokens.join(', ')}>
      {p.tokens.map((token,i)=><span aria-hidden="true" key={i}>{token}</span>)}
    </div>
    <form className="fifty-word-form" onSubmit={check}>
      <label htmlFor="fifty-rebus-entry">{t('Svarið þitt','Your answer')}</label>
      <div className="fifty-actions">
        <input id="fifty-rebus-entry" value={draft} onChange={e=>{setDraft(e.target.value);setMessage('');}}
          autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={80}/>
        <button className="fifty-btn" type="submit" disabled={!clean(draft)}>{t('Athuga','Check')}</button>
      </div>
    </form>
    <Feedback message={message}/>
    {round.value.tries>0&&(hint?<p role="status">{p.hint}</p>:
      <button type="button" className="fifty-btn" onClick={()=>setHint(true)}>{t('Vísbending','Hint')}</button>)}
  </WordPanel>;
}

function Box({id,day}){
  const locale=useLocale(),t=useCopy(),p=letterBox(day,locale);
  const round=useDailyRound(id,day,[],options),reveal=useRef(false);
  const [draft,setDraft]=useState(''),[message,setMessage]=useState('');
  const chain=round.value;
  const used=new Set(chain.join(''));
  const total=Object.keys(p.sideOf).length;
  const nextLetter=chain.at(-1)?.at(-1)||'';
  function letter(c){
    setMessage('');
    setDraft(value=>(value+c).slice(0,20));
  }
  function submit(event){
    event.preventDefault();
    const word=clean(draft);
    const error=validBoxWord(word,chain,p);
    if(error){
      const messages={
        word:t('Þetta orð er ekki á listanum.','That word isn’t on the word list.'),
        duplicate:t('Þú hefur þegar notað þetta orð.','You’ve already used that word.'),
        start:t('Næsta orð þarf að byrja á ','The next word has to start with ')+nextLetter.toUpperCase()+'.',
        letter:t('Notaðu bara stafina í kassanum.','Only use letters from the box.'),
        side:t('Tveir stafir í röð mega ekki vera á sömu hlið.','Consecutive letters can’t be on the same side.'),
      };
      setMessage(messages[error]);return;
    }
    const next=[...chain,word];
    const won=new Set(next.join('')).size===total;
    if(won)reveal.current=true;
    round.save(next,won?'solved':'started');
    setMessage(t('Rétt: ','Added: ')+word.toUpperCase());
    setDraft(word.at(-1));
  }
  const sides=[t('Efri hlið','Top side'),t('Hægri hlið','Right side'),t('Neðri hlið','Bottom side'),t('Vinstri hlið','Left side')];
  const suggestion=chain.length&&used.size===total?chain:p.solution;
  return <WordPanel {...{id,day,round,reveal}} summary={round.status==='solved'?chain.length+'/'+p.solution.length:undefined}
    answer={<ol className="fifty-word-chips">{suggestion.map(w=><li key={w}>{w}</li>)}</ol>}>
    <p className="fifty-selected">{used.size}/{total} {t('stafir notaðir','letters used')}</p>
    <div className="fifty-box">
      {p.side.map((group,i)=><div className={'fifty-box-side side-'+i} role="group" aria-label={sides[i]} key={i}>
        {group.map(c=><button className="fifty-btn" type="button" data-used={used.has(c)||undefined} key={c}
          disabled={draft?p.sideOf[draft.at(-1)]===i:Boolean(nextLetter&&c!==nextLetter)}
          aria-label={c.toUpperCase()+(used.has(c)?t(', notaður',', used'):'')} onClick={()=>letter(c)}>{c}</button>)}
      </div>)}
      <div className="fifty-box-centre" aria-hidden="true">{nextLetter ? t('Byrjaðu á ','Start with ')+nextLetter.toUpperCase() : null}</div>
    </div>
    <form className="fifty-word-form" onSubmit={submit}>
      <label htmlFor="fifty-box-entry">{t('Næsta orð','Next word')}</label>
      <div className="fifty-actions">
        <input id="fifty-box-entry" value={draft} onChange={e=>{setDraft(clean(e.target.value));setMessage('');}}
          autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={20}/>
        <button className="fifty-btn" type="submit" disabled={draft.length<3}>{t('Bæta við','Add word')}</button>
        <button className="fifty-btn" type="button" disabled={!draft} aria-label={t('Eyða staf','Delete letter')}
          onClick={()=>setDraft(draft.slice(0,-1))}>⌫</button>
      </div>
    </form>
    <ol className="fifty-word-chips">{chain.map(w=><li key={w}>{w}</li>)}</ol>
    <Feedback message={message}/>
    <button className="fifty-btn" type="button" disabled={!chain.length} onClick={()=>{
      const previous=chain.slice(0,-1);
      round.save(previous,'started');
      setDraft(previous.at(-1)?.at(-1)||'');
      setMessage('');
    }}>{t('Til baka','Undo')}</button>
  </WordPanel>;
}
