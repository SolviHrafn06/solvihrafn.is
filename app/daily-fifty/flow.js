'use client';

import {useMemo,useRef,useState} from 'react';
import {useCopy,useLocale} from '../site-locale';
import {gamesFor} from '../daily-catalog';
import {DailyShare,GiveUp,NextDaily,SolutionReveal} from '../daily-ui';
import {useDailyRound} from './shared.js';
import {xy,size,dailyFlow,owners,beginFlow,extendFlow,flowState} from './flow-puzzles.mjs';
import './flow-board.css';

const hues=['#a53e38','#28614d','#345e92','#996018','#724b86'];
const letters='ABCDE';
const empty=()=>({paths:hues.map(()=>[]),history:[]});
const tag=at=>letters[at%size]+(1+Math.floor(at/size));
const drawing=at=>xy(at).map(v=>v+.5).join(',');
export default function FlowRound({id,day}){
 const t=useCopy(),locale=useLocale(),p=useMemo(()=>dailyFlow(day),[day]),anchor=useMemo(()=>owners(p),[p]);
 const initial=useMemo(empty,[]);
 const {value,status,ready,save}=useDailyRound(id,day,initial);
 const [active,setActive]=useState(null),[cursor,setCursor]=useState(0),[notice,setNotice]=useState('');
 const arena=useRef(null),cells=useRef({}),drag=useRef(null),current=useRef(null);
 const won=status==='solved',revealed=status==='ended',closed=!ready||won||revealed;
 const valid=flowState(p,value?.paths).valid;
 const history=valid&&Array.isArray(value.history)?value.history:[];
 const paths=valid?value.paths:initial.paths;
 const shown=revealed?p.solution:paths, check=flowState(p,shown);
 const score=check.complete.filter(Boolean).length;
 const game=gamesFor(locale).find(g=>g.id===id);
 current.current={paths,history,active,closed};
 function update(next){
  const before=current.current;
  if(before.closed||!flowState(p,next.paths).valid)return;
  const changed=before.paths!==next.paths&&JSON.stringify(before.paths)!==JSON.stringify(next.paths);
  const after=changed?{paths:next.paths,history:[...before.history,before.paths].slice(-100)}:before;
  const win=changed&&flowState(p,next.paths).won;
  current.current={...after,active:win?null:next.active,closed:before.closed||win};
  if(changed)save(after,win?'solved':'started');
  setActive(win?null:next.active);if(changed)setNotice('');
 }
 function choose(at){
  const before=current.current;
  if(before.closed)return;
  const next=beginFlow(p,before.paths,before.active,at);
  if(next.paths===before.paths&&next.active===null)setNotice(t('Veldu fyrst tölumerktan endapunkt.','Start at a numbered endpoint.'));
  else if(next.paths===before.paths)setNotice(t('Veldu auðan reit við enda línunnar.','Choose an open square next to the end of the line.'));
  update(next);
 }
 function amend(nextValue){
  drag.current=null;setActive(null);setNotice('');
  save(nextValue,flowState(p,nextValue.paths).won?'solved':'started');
 }
 function undo(){
  const before=current.current;
  if(!before.closed&&before.history.length&&flowState(p,before.history.at(-1)).valid)
   amend({paths:before.history.at(-1),history:before.history.slice(0,-1)});
 }
 function keyboard(e){
  if(e.key==='Escape'){setActive(null);setNotice('');return;}
  const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},vec=directions[e.key];
  if(!vec)return;
  e.preventDefault();
  const at=Number(e.target.dataset.flowCell),[x,y]=xy(Number.isInteger(at)?at:cursor),u=x+vec[0],v=y+vec[1];
  if(u>=0&&v>=0&&u<size&&v<size){const i=v*size+u;setCursor(i);cells.current[i]?.focus();}
 }
 function pointerDown(e){
  if(current.current.closed||drag.current||e.button!==0)return;
  const square=e.target.closest('[data-flow-cell]');
  if(!square)return;
  const at=Number(square.dataset.flowCell);
  drag.current={id:e.pointerId,x:e.clientX,y:e.clientY};
  setCursor(at);choose(at);
  e.currentTarget.setPointerCapture?.(e.pointerId);
 }
 function pointerMove(e){
  const stroke=drag.current;
  if(!stroke||stroke.id!==e.pointerId||current.current.closed)return;
  const r=arena.current.getBoundingClientRect(), width=r.width/size,height=r.height/size;
  const x=Math.max(r.left-1,Math.min(r.right+1,e.clientX)),y=Math.max(r.top-1,Math.min(r.bottom+1,e.clientY));
  const steps=Math.min(30,Math.ceil(Math.hypot(x-stroke.x,y-stroke.y)/(Math.min(width,height)*.28)));
  for(let step=1;step<=steps;step++){
   const u=Math.floor((stroke.x+(x-stroke.x)*step/steps-r.left)/width),v=Math.floor((stroke.y+(y-stroke.y)*step/steps-r.top)/height);
   if(u<0||v<0||u>=size||v>=size)continue;
   const at=v*size+u, before=current.current;
   if(before.closed||before.active===null)break;
   update(extendFlow(p,before.paths,before.active,at));
  }
  stroke.x=x;stroke.y=y;
 }
 function lift(e){if(drag.current?.id===e.pointerId)drag.current=null;}
 return <>
  {won&&<section className="fifty-panel logic-result daily-feedback"><h2>{t('Leyst!','Solved!')}</h2><div className="fifty-actions">
    <DailyShare value={(game?.name??'Color Flow')+' · '+day+'\n✅ '+t('Leyst','Solved')+'\n\nhttps://solvihrafn.is'+(game?.href??'/')} />
    <NextDaily current={id}/>
  </div></section>}
  {revealed&&<SolutionReveal focus><p>{t('Svona tengjast öll pörin án þess að línurnar skerist.','Here’s how the pairs connect without crossing.')}</p></SolutionReveal>}
  <section className="fifty-panel flow-panel">
   <div className="flow-counts"><strong>{t('Tengd pör','Pairs connected')}: {score}/{p.pairs.length}</strong><span>{t('Reitir í notkun','Squares used')}: {check.filled}/{size*size}</span></div>
   <div ref={arena} className="flow-arena" aria-label={t('Litaslóðarborð','Color Flow board')} onKeyDown={keyboard} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={lift} onPointerCancel={lift} onLostPointerCapture={lift}>
    <svg viewBox="0 0 5 5" aria-hidden="true" className="flow-drawing">
     {shown.map((v,i)=>v.length>1&&<polyline key={i} data-active={i===active&&!closed} points={v.map(drawing).join(' ')} fill="none" stroke={hues[i]}/>)}
     {p.pairs.flatMap((pair,i)=>pair.map(at=>{const[x,y]=xy(at);return <g key={at} data-active={i===active&&!closed}>
      <circle cx={x+.5} cy={y+.5} r=".31" fill={hues[i]}/><text x={x+.5} y={y+.505} dominantBaseline="middle" textAnchor="middle">{i+1}</text>
     </g>}))}
    </svg>
    {Array.from({length:size*size},(_,i)=>{
     const origin=anchor.get(i), owner=shown.findIndex(v=>v.includes(i));
     const state=origin!==undefined?t('endapunktur ','endpoint ')+(origin+1):owner>=0?t('lína ','path ')+(owner+1):t('auður reitur','empty square');
     return <button key={i} type="button" ref={el=>{cells.current[i]=el;}} className="flow-square" data-flow-cell={i}
       data-endpoint={origin===undefined?undefined:origin+1} data-selected={!closed&&origin!==undefined&&origin===active}
       tabIndex={i===cursor?0:-1} aria-disabled={closed} aria-label={tag(i)+': '+state} onFocus={()=>setCursor(i)}
       onClick={e=>{if(e.detail===0)choose(i);}}/>;
    })}
   </div>
   {!closed&&<>
    <p className="fifty-feedback flow-status" role="status">{notice||(score===p.pairs.length&&check.filled<size*size?t('Öll pörin eru tengd en það á eftir að fylla borðið.','All pairs are connected, but the board isn’t full yet.'):active===null?t('Veldu tölumerktan endapunkt til að byrja.','Pick a numbered endpoint to begin.'):t('Dragðu eða ýttu á næsta reit til að lengja línu ','Drag or tap the next square to extend path ')+(active+1)+'.')}</p>
    <div className="fifty-actions">
     <button type="button" className="fifty-btn" disabled={!history.length} onClick={undo}>{t('Afturkalla','Undo')}</button>
     <button type="button" className="fifty-btn" disabled={!history.length} onClick={()=>amend(initial)}>{t('Byrja aftur','Restart')}</button>
     <GiveUp onConfirm={()=>{drag.current=null;setActive(null);save({paths,history},'ended');}}/>
    </div>
   </>}
  </section>
 </>;
}
