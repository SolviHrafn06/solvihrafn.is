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
function loopFeedback(t,p,check){
 if(check.branches.size){
  const dot=atLabel(check.branches.values().next().value,p.n+1);
  return t(`Of margar línur mætast í ${dot}. Aðeins tvær mega mætast í hverjum punkti.`,`Too many edges meet at ${dot}. Only two can meet at a dot.`);
 }
 if(check.impossible.size){
  const i=check.impossible.values().next().value,cell=atLabel(i,p.n);
  return check.counts[i]>p.clues[i]?t(`Of margar línur umlykja ${cell}.`,`Too many edges around ${cell}.`):
   t(`Fjarlægðu kross við ${cell} svo nægar hliðar séu lausar.`,`Remove a cross at ${cell} to leave enough edges for the clue.`);
 }
 if(check.multipleLoops)return t('Þú ert með fleiri en eina lykkju. Tengdu þær í eina.','There are separate loops. Join them into one.');
 if(check.ends.size)return t('Merktu endarnir þurfa að tengjast í eina lykkju.','Connect the marked ends to form a single loop.');
 if(check.loop)return t('Lykkjan er lokuð en passar ekki við allar tölurnar.','The loop is closed but some clues still need more edges.');
 return t('Teiknaðu línur milli punkta.','Draw edges between the dots.');
}

function islandFeedback(t,check){
 if(check.poolCells.size)return {cells:check.poolCells,text:t('Sjórinn má ekki mynda 2 × 2 ferning.','The sea cannot contain a solid 2 × 2 square.')};
 if(check.seaCount>check.seaTarget)return {text:t(`Of mikið haf. Merktu aðeins ${check.seaTarget} reiti sem sjó.`,`Too much sea. Only ${check.seaTarget} squares should be sea.`)};
 if(check.merged.size)return {cells:check.merged,text:t('Aðskildu eyjarnar. Hver eyja á að hafa eina tölu.','Separate the islands. Each island needs exactly one number.')};
 if(check.oversized.size)return {cells:check.oversized,text:t('Merkta eyjan er stærri en talan segir til um.','The highlighted island is larger than its number allows.')};
 if(check.stray.size)return {cells:check.stray,text:t('Merkt landsvæði vantar tölu.','The highlighted land has no number.')};
 if(check.undersized.size)return {cells:check.undersized,text:t('Merkta eyjan er of lítil.','The highlighted island is too small.')};
 if(check.disconnected)return {text:t('Allir sjóreitir þurfa að tengjast um hliðar.','All sea squares must connect along edges.')};
 return {text:t('Sjór','Sea')+' '+check.seaCount+'/'+check.seaTarget};
}

function tentFeedback(t,p,check,view){
 if(check.competing.size)return {cells:check.competing,text:t('Merktu tjöldin hafa of fá tré við hlið sér. Hvert tjald þarf sitt eigið tré.','The highlighted tents share too few trees. Each tent needs its own tree.')};
 if(check.conflicts.size)return {cells:check.conflicts,text:t('Tjöld mega ekki snertast og hvert tjald þarf að vera við tré.','Tents cannot touch and each one needs to be next to a tree.')};
 if(check.overRows.size||check.overCols.size){
  const cells=new Set(p.cells.filter(i=>view[i]===1&&(check.overRows.has(Math.floor(i/p.n))||check.overCols.has(i%p.n))));
  return {cells,text:t('Of mörg tjöld í merktri röð eða dálki.','Too many tents in the highlighted row or column.')};
 }
 return {text:t('Engir árekstrar enn. Haltu áfram að para tjöld og tré.','No conflicts so far. Keep pairing tents with trees.')};
}

function starFeedback(t,p,check,view){
 if(check.touching.size)return {cells:check.touching,text:t('Stjörnur mega ekki snertast, ekki heldur á ská.','Stars cannot touch, even diagonally.')};
 const limits=[
  [check.regions,i=>p.zones[i],t('Of margar stjörnur á merkta svæðinu.','Too many stars in the highlighted region.')],
  [check.rows,i=>Math.floor(i/p.n),t('Of margar stjörnur í merktu röðinni.','Too many stars in the highlighted row.')],
  [check.cols,i=>i%p.n,t('Of margar stjörnur í merkta dálkinum.','Too many stars in the highlighted column.')],
 ];
 for(const [counts,group,text] of limits){
  const index=counts.findIndex(n=>n>2);
  if(index>=0)return {cells:new Set(p.cells.filter(i=>view[i]===1&&group(i)===index)),text};
 }
 return {text:t('Svæði með tvær stjörnur','Regions with two stars')+' '+check.regions.filter(n=>n===2).length+'/'+p.n};
}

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
 let stateText,issue;
 if(id==='slitherlink')stateText=checking?loopFeedback(t,puzzle,check):t('Réttar vísbendingar: ','Clues matched: ')+check.satisfied+'/'+puzzle.clues.filter(v=>v!==null).length;
 if(id==='nurikabe'){
  if(checking)issue=islandFeedback(t,check);
  stateText=issue?.text??t('Fullgerðar eyjar: ','Completed islands: ')+check.correct+'/'+Object.keys(puzzle.clues).length;
 }
 if(id==='hitori'){
  if(checking){
   if(check.touching.size)issue={cells:check.touching,text:t('Skyggðir reitir mega ekki liggja hlið við hlið.','Shaded squares cannot share an edge.')};
   else if(check.isolated.size)issue={cells:check.isolated,text:t('Merktu reitirnir eru einangraðir. Tengdu alla ljósu reitina um hliðar.','The outlined squares are cut off. Connect all unshaded squares along edges.')};
   else if(check.repeats.size)issue={cells:check.repeats,text:t('Sama tala má ekki sjást tvisvar í sömu röð eða dálki.','A number cannot appear twice in a row or column.')};
  }
  stateText=issue?.text??t('Skyggðir reitir: ','Shaded squares: ')+view.filter(v=>v===1).length;
 }
 if(id==='tents'){
  if(checking)issue=tentFeedback(t,puzzle,check,view);
  stateText=issue?.text??t('Tjöld: ','Tents: ')+view.filter(v=>v===1).length+'/'+puzzle.trees.length;
 }
 if(id==='starbattle'){
  if(checking)issue=starFeedback(t,puzzle,check,view);
  const region=puzzle.zones[history.at(-1)?.[0]];
  const count=region===undefined?'':' · '+t('Síðasta svæði','Last region')+' '+check.regions[region]+'/2';
  stateText=issue?.text??t('Stjörnur: ','Stars: ')+view.filter(v=>v===1).length+'/'+puzzle.n*2+count;
 }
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
    <Squares id={id} puzzle={puzzle} check={check} view={view} mark={mark} closed={closed} issue={issue}/>}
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
   data-state={v!==null&&checking?(check.impossible.has(i)||check.loop&&check.counts[i]!==v?'wrong':check.counts[i]===v?'match':undefined):undefined}
   aria-label={atLabel(i,n)+': '+(v===null?t('engin vísbending','no clue'):v)}>{v}</span>)}
  {Array.from({length:size*size},(_,i)=><i key={i} style={{gridColumn:2*(i%size)+1,gridRow:2*Math.floor(i/size)+1}}
   data-state={checking?(check.branches.has(i)?'branch':check.ends.has(i)?'end':undefined):undefined} aria-hidden="true"/>)}
  {edges.map(([a,b],i)=>{const h=b-a===1,x=a%size,y=Math.floor(a/size);
   return <button key={i} type="button" data-edge={i} data-axis={h?'h':'v'} data-mark={view[i]} disabled={closed}
    style={{gridColumn:2*x+(h?2:1),gridRow:2*y+(h?1:2)}} onClick={()=>mark(i)} onContextMenu={e=>{e.preventDefault();mark(i,2);}}
    aria-label={(h?t('Lárétt lína','Horizontal edge'):t('Lóðrétt lína','Vertical edge'))+' '+atLabel(a,size)+': '+[t('auð','empty'),t('dregin','drawn'),t('krossuð','crossed')][view[i]]}>{view[i]===2?'×':''}</button>;
  })}
 </div>;
}
function Squares({id,puzzle,check,view,mark,closed,issue}){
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
   const bad=issue?.cells?.has(i);
   const label=tree?t('tré','tree'):clue?t('eyja, ','island, ')+clue:
    (puzzle.values?.[i]!==undefined?puzzle.values[i]+', ':'')+(zone!==undefined?t('svæði ','region ')+(zone+1)+', ':'')+
    (marker?({hitori:t('skyggt','shaded'),nurikabe:t('sjór','sea'),tents:t('tjald','tent'),starbattle:t('stjarna','star')})[id]:view[i]===2?t('merkt','marked'):t('ómerkt','unmarked'));
   const glyph=tree?'♠':clue??(marker&&type==='star'?'★':marker&&type==='tent'?'▲':type==='hitori'?(marker?'':puzzle.values[i]):view[i]===2?'·':'');
   return <button key={i} type="button" data-square={i} data-type={type} data-mark={view[i]} data-bad={Boolean(bad)} data-zone={zone}
    data-top={zone!==undefined&&y>0&&zones[i-n]!==zone} data-left={zone!==undefined&&x>0&&zones[i-1]!==zone}
    aria-label={atLabel(i,n)+': '+label} aria-invalid={issue&&bad?true:undefined} disabled={closed||blocked} aria-pressed={marker}
    style={{gridColumn:x+2,gridRow:y+(counts?2:1)}} onClick={()=>mark(i)} onContextMenu={e=>{e.preventDefault();if(!blocked)mark(i,2);}}>{glyph}</button>;
  })}
 </div>;
}
