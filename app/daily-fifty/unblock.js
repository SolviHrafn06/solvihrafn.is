'use client';

import {useMemo,useRef,useState} from 'react';
import {gamesFor} from '../daily-catalog';
import {useCopy,useLocale} from '../site-locale';
import {DailyShare,GiveUp,NextDaily,SolutionReveal} from '../daily-ui';
import {useDailyRound} from './shared';
import {applySlide,blockBounds,blockCell,dailyUnblock,side,won} from './unblock.mjs';
import './unblock.css';

const squareName=cell=>'ABCDEF'[cell%side]+(Math.floor(cell/side)+1);
const labels=['','A','B','C','D','E','F','G','H','I'];
const squareStyle=at=>({'--x':at%side,'--y':Math.floor(at/side)});

export default function Unblock({id,day}) {
  const t=useCopy(),locale=useLocale();
  const puzzle=useMemo(()=>dailyUnblock(day),[day]);
  const {pieces,initial,solution}=puzzle;
  const {value,status,ready,save}=useDailyRound(id,day,[]);
  const [selected,setSelected]=useState(null),[offset,setOffset]=useState(null),[step,setStep]=useState(0),[revealFocus,setRevealFocus]=useState(false);
  const board=useRef(null),gesture=useRef(null);
  const ended=status==='ended',done=ended||status==='solved';
  const positions=(ended?solution.slice(0,step):value).reduce((state,[i,to])=>applySlide(pieces,state,i,to),initial);
  const next=ended?solution[step]:null;
  const game=gamesFor(locale).find(item=>item.id===id);
  const targetLabel=t('Rauði kubburinn','Red block');
  const pieceName=i=>i===0?targetLabel:t('Kubbur ','Block ')+labels[i];

  function move(i,to) {
    if(!ready||done)return;
    const moved=applySlide(pieces,positions,i,to);
    if(moved===positions)return;
    save([...value,[i,to]],won(moved)?'solved':'started');
    setSelected(i);
  }
  function startDrag(e,i) {
    if(!ready||done||e.button!==0||!e.isPrimary||gesture.current||!board.current)return;
    const piece=pieces[i],at=positions[i],{min,max}=blockBounds(pieces,positions,i);
    const size=board.current.clientWidth/side;
    gesture.current={id:e.pointerId,i,at,min,max,size,vertical:piece.vertical,origin:piece.vertical?e.clientY:e.clientX};
    e.currentTarget.setPointerCapture(e.pointerId);
    setSelected(i);
    setOffset({i,delta:0});
  }
  function getDelta(e,g) {
    const distance=(g.vertical?e.clientY:e.clientX)-g.origin;
    return Math.max((g.min-g.at)*g.size,Math.min((g.max-g.at)*g.size,distance));
  }
  function drag(e) {
    const g=gesture.current;
    if(g?.id!==e.pointerId)return;
    setOffset({i:g.i,delta:getDelta(e,g)});
  }
  function finishDrag(e,cancel=false) {
    const g=gesture.current;
    if(g?.id!==e.pointerId)return;
    gesture.current=null;setOffset(null);
    if(!cancel)move(g.i,g.at+Math.round(getDelta(e,g)/g.size));
  }
  function keyMove(e,i) {
    if(!ready||done)return;
    const steps=pieces[i].vertical?{ArrowUp:-1,ArrowDown:1}:{ArrowLeft:-1,ArrowRight:1};
    if(!Object.hasOwn(steps,e.key))return;
    e.preventDefault();
    setSelected(i);
    move(i,positions[i]+steps[e.key]);
  }
  function reset() {
    setSelected(null);
    save([],'new');
  }

  const destinations=[];
  if(selected!==null&&!done&&ready){
    const piece=pieces[selected],at=positions[selected],{min,max}=blockBounds(pieces,positions,selected);
    for(let to=min;to<=max;to++){
      if(to===at)continue;
      // Highlight the tile that the far end of the block would reach.
      destinations.push({to,cell:blockCell(piece,to+(to>at?piece.length-1:0))});
    }
  }
  const feedback=status==='solved'
    ? t('Þú losaðir kubbinn!', 'You freed the block!')
    : selected===null
      ? t('Dragðu kubb eða veldu hann og ýttu á merktan reit.', 'Drag a block, or select it and tap a marked tile.')
      : destinations.length
        ? t('Veldu merktan reit eða dragðu kubbinn.', 'Tap a marked tile or drag the block.')
        : t('Þessi kubbur er fastur.', 'This block can’t move.');
  const moveText=value.length+' '+t(value.length===1?'færsla':'færslur',value.length===1?'move':'moves');
  const nextText=next
    ? pieceName(next[0])+' '+(pieces[next[0]].vertical?(next[1]>positions[next[0]]?'↓':'↑'):(next[1]>positions[next[0]]?'→':'←'))+' '+Math.abs(next[1]-positions[next[0]])
    : t('Rauði kubburinn er kominn að opinu.', 'The red block is at the exit.');

  return <div className="unblock-game">
    {ended&&<SolutionReveal focus={revealFocus}>
      <p>{t('Stysta leið frá byrjun: ', 'Shortest solution from the start: ')}{solution.length} {t('færslur','moves')}.</p>
      <div className="fifty-actions">
        <button className="fifty-btn" type="button" disabled={step===0} onClick={()=>setStep(step-1)}>{t('Til baka','Previous')}</button>
        <button className="fifty-btn" type="button" disabled={step===solution.length} onClick={()=>setStep(step+1)}>{t('Næsta færsla','Next move')}</button>
        <span role="status">{step}/{solution.length} · {nextText}</span>
      </div>
    </SolutionReveal>}
    <section className="fifty-panel unblock-panel">
      <div className="unblock-topline"><strong>{ended?t('Lausnin','Solution'):moveText}</strong><span>{t('Útgangur →','Exit →')}</span></div>
      <div className="unblock-board" ref={board} role="group" aria-label={t('Renniborð. Útgangurinn er hægra megin í þriðju röð.','Sliding board. The exit is at the right of the third row.')} data-board-drag={offset!==null} data-solved={won(positions)}>
        {Array.from({length:side*side},(_,i)=><span key={i} className="unblock-tile" aria-hidden="true" data-exit={i===17}/>)}
        {pieces.map((piece,i)=>{
          const cell=blockCell(piece,positions[i]),moving=offset?.i===i;
          return <button type="button" key={i} className="unblock-piece" data-target={i===0} data-vertical={piece.vertical}
            data-dragging={moving} data-next={next?.[0]===i} aria-pressed={selected===i}
            disabled={!ready||done}
            aria-label={pieceName(i)+', '+(piece.vertical?t('lóðrétt','vertical'):t('lárétt','horizontal'))+', '+squareName(cell)}
            style={{...squareStyle(cell),'--len':piece.length,'--dx':moving&&!piece.vertical?offset.delta+'px':'0px','--dy':moving&&piece.vertical?offset.delta+'px':'0px'}}
            onPointerDown={e=>startDrag(e,i)} onPointerMove={drag} onPointerUp={finishDrag}
            onLostPointerCapture={e=>finishDrag(e,true)} onPointerCancel={e=>finishDrag(e,true)}
            onClick={e=>{if(e.detail===0)setSelected(i);}} onKeyDown={e=>keyMove(e,i)}>
            <span aria-hidden="true">{i===0?'→':labels[i]}</span>
          </button>;
        })}
        {offset===null&&destinations.map(({to,cell})=><button type="button" key={cell} className="unblock-stop"
          aria-label={t('Færa til ','Move to ')+squareName(cell)} style={squareStyle(cell)} onClick={()=>move(selected,to)}><span aria-hidden="true"/></button>)}
      </div>
      {!done&&<div className="fifty-actions">
        <button className="fifty-btn" type="button" disabled={!value.length} onClick={()=>save(value.slice(0,-1))}>{t('Afturkalla','Undo')}</button>
        <button className="fifty-btn" type="button" disabled={!value.length} onClick={reset}>{t('Byrja upp á nýtt','Restart')}</button>
        <GiveUp disabled={!ready} onConfirm={()=>{setSelected(null);setRevealFocus(true);save(value,'ended');}}/>
      </div>}
      {!ended&&<p className="fifty-feedback unblock-feedback" role="status">{feedback}</p>}
    </section>
    {done&&game&&<section className="fifty-panel unblock-result">
      <strong>{status==='solved'?t('Leyst!','Solved!')+' '+moveText:t('Þú gafst upp.','You gave up.')}</strong>
      <div className="fifty-actions"><DailyShare value={game.name+' · '+day+'\n'+(status==='solved'?'🟥 '+moveText:'⬜ '+t('Gafst upp','Gave up'))+'\n\nhttps://solvihrafn.is'+game.href}/><NextDaily current={id}/></div>
    </section>}
  </div>;
}
