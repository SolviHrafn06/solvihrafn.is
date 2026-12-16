'use client';

import {useMemo,useState} from 'react';
import {useCopy} from '../site-locale';
import {GiveUp,SolutionReveal} from '../daily-ui.js';
import {read,record,Result} from './shared';
import {dailyMines,replayMines,dailyQueens,replayQueens,qSize,dailyBridges,replayBridges} from './spatial-pack.mjs';
import './spatial-pack.css';

const spot=(i,size=6)=>'ABCDEFGH'[i%size]+(1+Math.floor(i/size));
const queenCells=Array.from({length:qSize*qSize},(_,i)=>i);
function Controls({active,undo,reset,giveup}) {
 const t=useCopy();
 return <div className="logic-actions">
  {undo&&<button type="button" disabled={!active} onClick={undo}>{t('Afturkalla','Undo')}</button>}
  {reset&&<button type="button" disabled={!active} onClick={reset}>{t('Byrja upp á nýtt','Restart')}</button>}
  {giveup&&<GiveUp onConfirm={giveup}/>}
 </div>;
}
function Rules({children}){
 const t=useCopy();return <details className="daily-game-guide"><summary>{t('Reglur','Rules')}</summary><p>{children}</p></details>;
}
function useRevealed(id,day,v) {
 const [revealed,setRevealed]=useState(()=>read(id,day)?.revealed===true);
 return [revealed,moves=>{record(id,day,{v,moves,status:'ended',revealed:true});setRevealed(true);}];
}
export function MinesRound({day}){
 const version=useMemo(()=>{const saved=read('mines',day);return saved&&saved.v!==2?1:2;},[day]);
 const t=useCopy(), puzzle=useMemo(()=>dailyMines(day,version),[day,version]);
 const size=puzzle.size??6, squares=Array.from({length:size*size},(_,i)=>i), safe=squares.length-puzzle.mines.length;
 const [state,setState]=useState(()=>replayMines(puzzle,read('mines',day)?.moves));
 const [mode,setMode]=useState('open');
 const [revealed,reveal]=useRevealed('mines',day,version);
 const {open,flags,won,lost,history}=state;
 function update(moves){
  const next=replayMines(puzzle,moves);
  setState(next);record('mines',day,next.history.length?{v:version,moves:next.history,status:next.won?'solved':next.lost?'ended':'started'}:null);
 }
 function act(i,tool){update([...history,[i,tool]]);}
 return <>
  {!revealed&&won&&<Result id="mines" day={day} title={t('Allt öruggt!','All clear!')} text={t('Þú fannst alla reitina án mínu.','You revealed every safe square.')} share={'✅ '+t('Leyst','Solved')}/>}
  {!revealed&&lost&&<Result id="mines" day={day} title={t('Þarna var mína!','That was a mine!')} text={t('Þú getur reynt aftur á sama borði.','You can try again on the same board.')} share={'⬜ '+t('Mína','Hit a mine')}/>}
  {revealed&&<SolutionReveal focus><p>{t('Mínurnar eru merktar á borðinu.','The mines are marked on the board.')}</p></SolutionReveal>}
  <section className="logic-panel spatial-panel">
   <div className="logic-topline"><b>{revealed?safe:open.length}/{safe} {t('opnir','revealed')}</b><span>⚑ {flags.length}/{puzzle.mines.length}</span></div>
   {!won&&!lost&&!revealed&&<div className="logic-actions spatial-tools" role="group" aria-label={t('Verkfæri','Tools')}>
    <button type="button" aria-pressed={mode==='open'} onClick={()=>setMode('open')}>{t('Opna','Reveal')}</button>
    <button type="button" aria-pressed={mode==='flag'} onClick={()=>setMode('flag')}>⚑ {t('Merkja','Flag')}</button>
   </div>}
   <div className="spatial-grid mines-grid" data-size={size} aria-label={t('Mínuborð','Mines board')}>
    {squares.map(i=>{
     const start=!open.length&&puzzle.start===i, mine=(lost||revealed)&&puzzle.mines.includes(i), shown=(revealed&&!mine)||open.includes(i), flag=!revealed&&flags.includes(i);
     const label=mine?t('mína','mine'):shown?(puzzle.clues[i]||0)+' '+t('mínur í kring','adjacent mines'):flag?t('merkt','flagged'):start?t('öruggur byrjunarreitur','safe starting square'):t('lokað','covered');
     return <button key={i} type="button" className="mine-square" data-cell={i} data-start={start} data-shown={shown} data-mine={mine} data-flag={flag}
      aria-label={spot(i,size)+': '+label} disabled={won||lost||revealed}
      onContextMenu={e=>{e.preventDefault();act(i,'flag');}} onClick={()=>act(i,mode)}>
      {mine?'✹':flag?'⚑':shown?puzzle.clues[i]||'':start?'○':''}
     </button>;
    })}
   </div>
   {!open.length&&!lost&&!revealed&&<p className="logic-feedback">{t('Byrjaðu á reitnum með hringnum.','Start on the square with the circle.')}</p>}
   {!revealed&&lost&&<Controls active reset={()=>{setMode('open');update([])}} giveup={()=>reveal(history)}/>}
   {!revealed&&!lost&&!won&&<div className="logic-actions spatial-giveup"><GiveUp onConfirm={()=>reveal(history)}/></div>}
  </section>
  <Rules>{t('Talan í reit segir hvað margar mínur eru í reitunum átta í kringum hann. Merktu mínur með flaggi og opnaðu alla öruggu reitina. Hægrismellur setur eða tekur af flagg.','A number counts the mines in the eight surrounding squares. Flag mines and reveal all safe squares. Right-click to toggle a flag.')}</Rules>
 </>;
}

export function QueensRound({day}){
 const t=useCopy(), puzzle=useMemo(()=>dailyQueens(day),[day]);
 const [state,setState]=useState(()=>replayQueens(puzzle,read('queens',day)?.moves));
 const {chosen,clashes,history,won}=state;
 const [revealed,reveal]=useRevealed('queens',day);
 const displayed=revealed?puzzle.answer:chosen;
 function update(moves){
  const next=replayQueens(puzzle,moves);
  setState(next);record('queens',day,next.history.length?{moves:next.history,status:next.won?'solved':'started'}:null);
 }
 return <>
  {!revealed&&won&&<Result id="queens" day={day} title={t('Sjö drottningar!','Seven queens!')} text={t('Engin drottning ógnar annarri.','No queen attacks another.')} share={'✅ '+t('Leyst','Solved')}/>}
  {revealed&&<SolutionReveal focus><p>{t('Svona passa allar sjö drottningarnar á borðið.','Here is an arrangement for all seven queens.')}</p></SolutionReveal>}
  <section className="logic-panel spatial-panel">
   <div className="logic-topline"><b>{displayed.length}/{qSize} {t('drottningar','queens')}</b><span role="status">{!revealed&&clashes.length?t('Drottningar í sömu línu','Queens attacking each other'):''}</span></div>
   <div className="spatial-grid queens-grid" aria-label={t('Drottningarborð','Queens board')}>
    {queenCells.map(i=>{
     const block=puzzle.blocks.includes(i),queen=displayed.includes(i),clash=!revealed&&clashes.includes(i);
     return <button key={i} type="button" className="queen-square" data-cell={i} data-block={block} data-dark={(i%qSize+Math.floor(i/qSize))%2===1} data-clash={clash}
      aria-label={spot(i,qSize)+': '+(block?t('lokaður','blocked'):clash?t('drottning í hættu','attacked queen'):queen?t('drottning','queen'):t('auður','empty'))}
      disabled={block||won||revealed} aria-pressed={queen} onClick={()=>update([...history,i])}>{block?'×':queen?'♛':''}</button>;
    })}
   </div>
   {!revealed&&!won&&<Controls active={history.length>0} undo={()=>update(history.slice(0,-1))} reset={()=>update([])} giveup={()=>reveal(history)}/>}
  </section>
  <Rules>{t('Settu sjö drottningar á borðið. Engar tvær mega vera í sömu röð, sama dálki eða á sömu skálínu. Reitir merktir með krossi eru lokaðir. Ýttu aftur á drottningu til að taka hana af borðinu.','Place seven queens. No two may share a row, column or diagonal. Crossed-out squares are blocked. Tap a queen again to remove it.')}</Rules>
 </>;
}

export function BridgesRound({day}){
 const version=useMemo(()=>{const saved=read('bridges',day);return saved&&saved.v!==2?1:2;},[day]);
 const t=useCopy(), puzzle=useMemo(()=>dailyBridges(day,version),[day,version]);
 const size=puzzle.size??5, pad=size>5?7:10, coord=x=>pad+(100-2*pad)/(size-1)*x;
 const [state,setState]=useState(()=>replayBridges(puzzle,read('bridges',day)?.moves));
 const [first,setFirst]=useState(null),[message,setMessage]=useState('');
 const [revealed,reveal]=useRevealed('bridges',day,version);
 const {values,history,placed,connected,matched,won}=revealed?replayBridges(puzzle,puzzle.answer.flatMap((v,i)=>Array(v).fill(i))):state;
 function update(moves){
  const next=replayBridges(puzzle,moves);
  setState(next);record('bridges',day,next.history.length?{v:version,moves:next.history,status:next.won?'solved':'started'}:null);
  setMessage('');
 }
 function pick(i){
  if(won)return;
  if(first===null){setFirst(i);setMessage('');return;}
  if(first===i){setFirst(null);setMessage('');return;}
  const edge=puzzle.edges.findIndex(({a,b})=>(a===i&&b===first)||(a===first&&b===i));
  if(edge===-1){setFirst(i);return setMessage(t('Veldu næstu eyju beint upp, niður eða til hliðar.','Choose the next island straight up, down, left or right.'));}
  if(values[edge]!==2&&puzzle.edges[edge].cross.some(j=>values[j]))return setMessage(t('Brýr mega ekki skerast.','Bridges can’t cross.'));
  update([...history,edge]);setFirst(i);
 }
 return <>
  {!revealed&&won&&<Result id="bridges" day={day} title={t('Allar eyjarnar tengdar!','All islands connected!')} text={t('Brúarfjöldinn passar á hverri eyju.','Every island has the right number of bridges.')} share={'✅ '+t('Leyst','Solved')}/>}
  {revealed&&<SolutionReveal focus><p>{t('Svona tengjast allar eyjarnar.','Here is how all the islands connect.')}</p></SolutionReveal>}
  <section className="logic-panel spatial-panel">
   <div className="logic-topline"><b>{matched}/{puzzle.points.length} {t('eyjur með réttan fjölda','islands matched')}</b></div>
   <div className="bridges-board" data-size={size} aria-label={t('Eyjar og brýr','Islands and bridges')}>
    <svg viewBox="0 0 100 100" aria-hidden="true">
     {puzzle.edges.map((e,i)=>{
      const count=values[i],possible=!revealed&&(first===e.a||first===e.b),horizontal=e.y===e.v;
      const offsets=count===2?[-1,1]:[0];
      return count||possible?offsets.map(o=><line key={i+':'+o} data-guide={!count}
        x1={coord(e.x)+(horizontal?0:o)} y1={coord(e.y)+(horizontal?o:0)}
        x2={coord(e.u)+(horizontal?0:o)} y2={coord(e.v)+(horizontal?o:0)}/>):null;
     })}
    </svg>
    {puzzle.points.map(({x,y,need},i)=><button key={i} type="button" className="bridges-island" data-island={i}
     data-count={placed[i]===need?'matched':placed[i]>need?'over':'under'} aria-pressed={!revealed&&i===first} disabled={won||revealed}
     style={{left:coord(x)+'%',top:coord(y)+'%'}}
     aria-label={t('Eyja ','Island ')+(i+1)+': '+placed[i]+'/'+need+' '+t('brýr','bridges')}
     onClick={()=>pick(i)}>{need}</button>)}
   </div>
   {!revealed&&!won&&<p className="logic-feedback" role="status">{message||(matched===puzzle.points.length&&!connected?t('Brúarfjöldinn passar en allar eyjarnar þurfa að tengjast.','The counts match, but all islands must be connected.'):first===null?t('Veldu eyju til að byrja.','Choose an island to start.'):t('Veldu aðra eyju til að bæta við brú.','Choose another island to add a bridge.'))}</p>}
   {!revealed&&!won&&<Controls active={history.length>0} undo={()=>{setFirst(null);update(history.slice(0,-1));}} reset={()=>{setFirst(null);update([]);}} giveup={()=>reveal(history)}/>}
  </section>
  <Rules>{t('Veldu tvær nágrannaeyjar til að setja brú á milli þeirra. Endurtaktu til að fá tvær brýr, svo enga. Tölurnar segja hvað margar brýr eiga að liggja að hverri eyju. Brýr liggja beint, mega ekki skerast og eiga að tengja allar eyjarnar saman.','Choose two neighbouring islands to place a bridge. Repeat for two bridges, then none. Each number tells you how many bridges touch that island. Bridges run straight, cannot cross, and must connect every island.')}</Rules>
 </>;
}
