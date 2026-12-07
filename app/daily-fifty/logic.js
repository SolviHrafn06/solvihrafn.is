'use client';

import {useMemo,useState} from 'react';
import {useCopy,useLocale} from '../site-locale';
import {gamesFor} from '../daily-catalog';
import {DailyShare,GiveUp,NextDaily,SolutionReveal} from '../daily-ui';
import {useDailyRound} from './shared.js';
import {puzzleFor,checkFor} from './logic-puzzles.mjs';
import './logic-games.css';

const letters='ABCDEFGH';
const atLabel=(i,n)=>letters[i%n]+(Math.floor(i/n)+1);
export default function LogicGames({id,day}){
 const t=useCopy(), puzzle=useMemo(()=>puzzleFor[id](day),[id,day]);
 const size=puzzle.answer.length, initial=useMemo(()=>({marks:Array(size).fill(0),history:[]}),[size]);
 const {value,status,ready,save}=useDailyRound(id,day,initial);
 const [mode,setMode]=useState(1),[checking,setChecking]=useState(false);
 const won=status==='solved', revealed=status==='ended', closed=won||revealed||!ready;
 const curr=Array.isArray(value?.marks)&&value.marks.length===size?value.marks:initial.marks;
 const history=Array.isArray(value?.history)?value.history:initial.history;
 const view=revealed?puzzle.answer:curr;
 const check=checkFor[id](puzzle,view);
 function saveMarks(marks,actions){
  save({marks,history:actions},checkFor[id](puzzle,marks).won?'solved':'started');
 }
 function mark(i,tool=mode){
  if(closed)return;
  const next=[...curr];next[i]=next[i]===tool?0:tool;
  setChecking(false);
  saveMarks(next,[...history,[i,curr[i]]].slice(-250));
 }
 function undo(){
  if(closed||!history.length)return;
  const [i,previous]=history.at(-1),marks=[...curr];marks[i]=previous;
  setChecking(false);saveMarks(marks,history.slice(0,-1));
 }
 function reset(){if(!closed){setChecking(false);saveMarks(initial.marks,[]);}}
 const locale=useLocale();
 const game=gamesFor(locale).find(g=>g.id===id);
 const share=(game?.name??id)+' · '+day+'\n✅ '+t('Leyst','Solved')+'\n\nhttps://solvihrafn.is'+(game?.href??'/');
 let stateText;
 if(id==='slitherlink')stateText=checking&&!check.loop?t('Línan þarf að vera ein lokuð lykkja.','The edges must make one closed loop.'):t('Réttar vísbendingar: ','Clues matched: ')+check.satisfied+'/'+puzzle.clues.filter(v=>v!==null).length;
 if(id==='nurikabe')stateText=checking&&check.pools?t('Sjórinn má ekki mynda 2 × 2 ferning.','The sea cannot contain a solid 2 × 2 square.'):t('Fullgerðar eyjar: ','Completed islands: ')+check.correct+'/'+Object.keys(puzzle.clues).length;
 if(id==='hitori')stateText=checking&&check.touching.size?t('Skyggðir reitir mega ekki liggja hlið við hlið.','Shaded squares cannot share an edge.'):checking&&check.repeats.size?t('Sama tala má ekki sjást tvisvar í sömu röð eða dálki.','A number cannot appear twice in a row or column.'):checking?t('Ljósu reitirnir þurfa allir að tengjast.','All unshaded squares must stay connected.'):t('Skyggðir reitir: ','Shaded squares: ')+view.filter(v=>v===1).length;
 if(id==='tents')stateText=checking&&check.conflicts.size?t('Tjöld mega ekki snertast og hvert tjald þarf að vera við tré.','Tents cannot touch and each one needs to be next to a tree.'):checking&&view.filter(v=>v===1).length===puzzle.trees.length?t('Athugaðu tölurnar og að hvert tré eigi sitt tjald.','Check the counts and make sure each tree gets its own tent.'):t('Tjöld: ','Tents: ')+view.filter(v=>v===1).length+'/'+puzzle.trees.length;
 if(id==='starbattle')stateText=checking&&check.conflicts.size?t('Athugaðu hvort stjörnur snertist eða séu fleiri en tvær saman.','Check for touching stars or groups with more than two.'):t('Stjörnur: ','Stars: ')+view.filter(v=>v===1).length+'/'+puzzle.n*2;
 const tools={
  slitherlink:[t('Lína','Edge'),t('Kross','Cross')],nurikabe:[t('Sjór','Sea'),t('Merkja land','Mark land')],
  hitori:[t('Skyggja','Shade'),t('Merkja óskyggt','Mark unshaded')],tents:[t('Tjald','Tent'),t('Merkja autt','Mark empty')],
  starbattle:[t('Stjarna','Star'),t('Merkja autt','Mark empty')]
 }[id];
 return <>
  {won&&<section className="logic-result fifty-panel daily-feedback" aria-label={t('Þrautin er leyst','Puzzle solved')}>
   <h2>{t('Leyst!','Solved!')}</h2><div className="fifty-actions"><DailyShare value={share}/><NextDaily current={id}/></div>
  </section>}
  {revealed&&<SolutionReveal focus><p>{t('Hér er ein gild lausn.','Here is one valid solution.')}</p></SolutionReveal>}
  <section className="fifty-panel fifty-spatial" aria-label={t('Spilaborð','Puzzle board')}>
   {!closed&&<div className="fifty-actions fifty-spatial-modes" role="group" aria-label={t('Verkfæri','Tools')}>
    {tools.map((title,i)=><button type="button" key={i} className="fifty-btn" aria-pressed={mode===i+1} onClick={()=>setMode(i+1)}>{title}</button>)}
   </div>}
   {id==='slitherlink'?<Loop puzzle={puzzle} check={check} view={view} mark={mark} closed={closed} checking={checking}/>:
    <Squares id={id} puzzle={puzzle} check={check} view={view} mark={mark} closed={closed} checking={checking}/>}
   {!closed&&<>
    <p role="status" className="fifty-feedback" key={stateText}>{stateText}</p>
    <div className="fifty-actions fifty-spatial-controls">
     <button className="fifty-btn" type="button" onClick={()=>setChecking(true)} disabled={!history.length}>{t('Athuga','Check')}</button>
     <button className="fifty-btn" type="button" onClick={undo} disabled={!history.length}>{t('Afturkalla','Undo')}</button>
     <button className="fifty-btn" type="button" onClick={reset} disabled={!history.length}>{t('Byrja aftur','Restart')}</button>
     <GiveUp onConfirm={()=>save({marks:curr,history},'ended')}/>
    </div>
   </>}
  </section>
 </>;
}
function Loop({puzzle,check,view,mark,closed,checking}){
 const t=useCopy(), {edges,clues,n}=puzzle, size=n+1;
 return <div className="fifty-loop" style={{'--n':n}} aria-label={t('Lykkjuborð','Loop board')}>
  {clues.map((v,i)=><span key={i} style={{gridColumn:2*(i%n)+2,gridRow:2*Math.floor(i/n)+2}} className="fifty-loop-clue"
   data-state={v!==null&&checking?(check.counts[i]===v?'match':check.counts[i]>v?'wrong':undefined):undefined}
   aria-label={atLabel(i,n)+': '+(v===null?t('engin vísbending','no clue'):v)}>{v}</span>)}
  {Array.from({length:size*size},(_,i)=><i key={i} style={{gridColumn:2*(i%size)+1,gridRow:2*Math.floor(i/size)+1}} aria-hidden="true"/>)}
  {edges.map(([a,b],i)=>{const h=b-a===1,x=a%size,y=Math.floor(a/size);
   return <button key={i} type="button" data-edge={i} data-axis={h?'h':'v'} data-mark={view[i]} disabled={closed}
    style={{gridColumn:2*x+(h?2:1),gridRow:2*y+(h?1:2)}} onClick={()=>mark(i)} onContextMenu={e=>{e.preventDefault();mark(i,2);}}
    aria-label={(h?t('Lárétt lína','Horizontal edge'):t('Lóðrétt lína','Vertical edge'))+' '+atLabel(a,size)+': '+[t('auð','empty'),t('dregin','drawn'),t('krossuð','crossed')][view[i]]}>{view[i]===2?'×':''}</button>;
  })}
 </div>;
}
function Squares({id,puzzle,check,view,mark,closed,checking}){
 const t=useCopy(), {n,cells}=puzzle, counts=id==='tents'||id==='starbattle', zones=puzzle.zones;
 return <div className="fifty-spatial-grid" style={{'--n':n,'--first':counts?'28px':'0px'}} aria-label={t('Reitir','Squares')}>
  {counts&&check.cols.map((v,i)=><b className="fifty-spatial-clue" key={'c'+i} style={{gridColumn:i+2,gridRow:1}}
   data-state={v>(puzzle.cols?.[i]??2)?'wrong':v===(puzzle.cols?.[i]??2)?'match':undefined}>{puzzle.cols?.[i]??2}</b>)}
  {counts&&check.rows.map((v,i)=><b className="fifty-spatial-clue" key={'r'+i} style={{gridColumn:1,gridRow:i+2}}
   data-state={v>(puzzle.rows?.[i]??2)?'wrong':v===(puzzle.rows?.[i]??2)?'match':undefined}>{puzzle.rows?.[i]??2}</b>)}
  {cells.map(i=>{
   const x=i%n,y=Math.floor(i/n), marker=view[i]===1;
   const tree=puzzle.trees?.includes(i), clue=puzzle.clues?.[i], blocked=Boolean(tree||clue), zone=zones?.[i];
   const type=tree?'tree':clue?'island':id==='hitori'?'hitori':id==='nurikabe'?'sea':id==='tents'?'tent':'star';
   const bad=checking&&(check.conflicts?.has(i)||check.repeats?.has(i)||check.touching?.has(i));
   const label=tree?t('tré','tree'):clue?t('eyja, ','island, ')+clue:
    (puzzle.values?.[i]!==undefined?puzzle.values[i]+', ':'')+(zone!==undefined?t('svæði ','region ')+(zone+1)+', ':'')+
    (marker?({hitori:t('skyggt','shaded'),nurikabe:t('sjór','sea'),tents:t('tjald','tent'),starbattle:t('stjarna','star')})[id]:view[i]===2?t('merkt','marked'):t('ómerkt','unmarked'));
   const glyph=tree?'♠':clue??(marker&&type==='star'?'★':marker&&type==='tent'?'▲':type==='hitori'?(marker?'':puzzle.values[i]):view[i]===2?'·':'');
   return <button key={i} type="button" data-square={i} data-type={type} data-mark={view[i]} data-bad={Boolean(bad)} data-zone={zone}
    data-top={zone!==undefined&&y>0&&zones[i-n]!==zone} data-left={zone!==undefined&&x>0&&zones[i-1]!==zone}
    aria-label={atLabel(i,n)+': '+label} disabled={closed||blocked} aria-pressed={marker}
    style={{gridColumn:x+2,gridRow:y+(counts?2:1)}} onClick={()=>mark(i)} onContextMenu={e=>{e.preventDefault();if(!blocked)mark(i,2);}}>{glyph}</button>;
  })}
 </div>;
}
