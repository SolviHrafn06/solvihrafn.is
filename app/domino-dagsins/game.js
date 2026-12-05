'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {DailyShare,NextDaily} from '../daily-ui';
import {LEVELS,dayKey,dailyPuzzle,xy,neighbor,makeBoard,clueText,badge} from './logic.mjs';

import {opposite,contactAngle,turnStep} from './gesture.mjs';

const dots=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
const arrows=['→','↓','←','↑'],direction=['hægri','niður','vinstri','upp'];
const empty=p=>p.tiles.map(()=>null);
function Pip({value}){return <span className="pips-dots" aria-hidden="true">{Array.from({length:9},(_,n)=><i key={n} data-fill={dots[value].includes(n)}/>)}</span>}
function TileFace({values,dir=0}){
 const faces=dir>=2?[values[1],values[0]]:values;
 return <><span><Pip value={faces[0]}/></span><span><Pip value={faces[1]}/></span></>;
}
function read(date){
 try{const data=JSON.parse(localStorage.getItem('daily-game:domino:'+date));return data?.levels??{};}
 catch{return {};}
}
function write(date,level,places,solved){
 try{
  const levels={...read(date),[level]:{places,status:solved?'solved':'started'}};
  localStorage.setItem('daily-game:domino:'+date,JSON.stringify({levels,status:Object.values(levels).some(v=>v.status==='solved')?'solved':'started'}));
 }catch{}
}
export default function Game(){
 const [date,setDate]=useState('');
 const [level,setLevel]=useState('medium');
 useEffect(()=>{
  function tick(){setDate(dayKey());}tick();
  const id=setInterval(tick,10000);window.addEventListener('focus',tick);
  return()=>{clearInterval(id);window.removeEventListener('focus',tick);};
 },[]);
 return <main id="main" className="wrap pips-page">
  <header className="pips-title"><h1>Dómínó dagsins</h1><p>Fylltu borðið þannig að allar reglurnar standist.</p></header>
  <div className="pips-levels" role="group" aria-label="Erfiðleikastig">
   {Object.entries(LEVELS).map(([id,name])=><button key={id} type="button" aria-pressed={id===level} onClick={()=>setLevel(id)}>{name}</button>)}
  </div>
  {date?<Board key={date+':'+level} date={date} level={level}/>:<p role="status">Hleð þraut…</p>}
  <details className="pips-rules"><summary>Reglur</summary>
   <p>Dragðu kubb á borðið. Haltu í kubbinn með einum fingri og snúðu honum með öðrum. Slepptu þegar kubburinn liggur rétt. Þú getur líka valið kubb, ýtt á Snúa og síðan á reit.</p>
   <p>Dragðu kubb aftur í bakkann til að taka hann upp.</p>
   <p>Talan í horni svæðis segir hvað punktarnir eiga að vera margir samtals. <b>=</b> þýðir sami fjöldi í hverjum reit, <b>≠</b> þýðir að engir tveir reitir mega hafa sama fjölda. <b>&lt;</b> og <b>&gt;</b> segja hvort heildin eigi að vera minni eða meiri en talan.</p>
   <p>Með lyklaborði geturðu fært þig um borðið með örvatökkunum og snúið dómínói með R.</p>
  </details>
 </main>
}

function Board({date,level}){
 const puzzle=useMemo(()=>dailyPuzzle(date,level),[date,level]);
 const [places,setPlaces]=useState(()=>{
  const saved=read(date)[level]?.places;
  return makeBoard(puzzle,Array.isArray(saved)?saved:empty(puzzle)).valid;
 });
 const [tile,setTile]=useState(null),[dir,setDir]=useState(0),[hist,setHist]=useState([]);
 const [cursor,setCursor]=useState(puzzle.cells[0]),[hover,setHover]=useState(null),[note,setNote]=useState('');
 const buttons=useRef({}), pending=useRef(null), blockClick=useRef(0);
 const [drag,setDrag]=useState(null),[holding,setHolding]=useState(false);
 const board=makeBoard(puzzle,places);
 const groups=new Map(puzzle.regions.flatMap((region,id)=>region.cells.map(c=>[c,id])));
 const xs=puzzle.cells.map(c=>xy(c)[0]),ys=puzzle.cells.map(c=>xy(c)[1]);
 const minX=Math.min(...xs),minY=Math.min(...ys);
 const cols=Math.max(...xs)-minX+1,rows=Math.max(...ys)-minY+1;
 const done=board.valid.filter(Boolean).length;
 const activeTile=drag?.id??tile;
 const anchor=drag?drag.at:hover??cursor;
 const preview=activeTile!==null&&anchor>=0?neighbor(anchor,drag?.dir??dir):-1;
 const fits=(id,at,to)=>groups.has(at)&&groups.has(to)&&[at,to].every(cell=>board.owners[cell]<0||board.owners[cell]===id);
 const previewFits=activeTile!==null&&fits(activeTile,anchor,preview);
 const ghostPivot=drag&&(drag.second!==(drag.dir>=2))?75:25;
 const regionsWrong=board.bad.some((bad,i)=>bad&&puzzle.regions[i].cells.every(c=>board.values[c]>=0));

 function targetAt(x,y,d){
  const element=document.elementFromPoint(x,y);
  const cell=element?.closest('[data-cell]');
  const index=cell?Number(cell.dataset.cell):-1;
  if(index>=0)d.visitedBoard=true;
  return {at:index>=0&&d.second?neighbor(index,opposite(d.dir)):index,tray:Boolean(element?.closest('.pips-hand'))};
 }
 function startContact(e){
  const d=pending.current;
  if(e.isPrimary){blockClick.current=0;return;}
  if(!d?.touch||e.pointerType!=='touch'||d.twist)return;
  e.preventDefault();e.stopPropagation();
  e.currentTarget.setPointerCapture(e.pointerId);
  d.twist={pointer:e.pointerId,x:e.clientX,y:e.clientY,angle:contactAngle(d.x,d.y,e.clientX,e.clientY),remainder:0};
  d.moved=true;d.twisted=true;
  d.at=targetAt(d.x,d.y,d).at;
  setDrag({...d,twisting:true,angle:0});
 }
 function updateTwist(d){
  if(!d.twist)return;
  const t=d.twist;
  const step=turnStep(t.angle,contactAngle(d.x,d.y,t.x,t.y),t.remainder,d.dir);
  t.angle=step.angle;t.remainder=step.remainder;d.dir=step.dir;
 }
 function beginDrag(e,id,onBoard=null){
  if(board.solved||id===null||id<0||e.button!==0||!e.isPrimary||pending.current)return;
  blockClick.current=0;
  const saved=places[id];
  const cell=buttons.current[cursor];
  const half=Math.max(32,(cell?.getBoundingClientRect().width??50)-8);
  const inSecondHalf=onBoard===null?(e.clientX-e.currentTarget.getBoundingClientRect().left)>e.currentTarget.getBoundingClientRect().width/2:onBoard!==saved?.at;
  pending.current={id,dir:saved?.dir??dir,second:inSecondHalf,half,pointer:e.pointerId,x:e.clientX,y:e.clientY,
   startX:e.clientX,startY:e.clientY,at:-1,moved:false,touch:e.pointerType==='touch',
   visitedBoard:onBoard!==null,twist:null,twisted:false};
  if(e.pointerType==='touch')setHolding(true);
  e.currentTarget.setPointerCapture(e.pointerId);
 }
 function moveDrag(e){
  const d=pending.current;
  if(!d)return;
  if(d.twist?.pointer===e.pointerId){
   d.twist.x=e.clientX;d.twist.y=e.clientY;
  }else if(d.pointer===e.pointerId){
   if(!d.moved&&Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<6)return;
   d.x=e.clientX;d.y=e.clientY;d.moved=true;
  }else return;
  updateTwist(d);
  d.at=targetAt(d.x,d.y,d).at;
  setDrag({...d,twisting:Boolean(d.twist),angle:d.twist?.remainder??0});
 }
 function finishDrag(e,cancel=false){
  const d=pending.current;
  if(!d)return;
  if(d.twist?.pointer===e.pointerId){
   if(!cancel){d.twist.x=e.clientX;d.twist.y=e.clientY;updateTwist(d);}
   d.twist=null;
   d.at=targetAt(d.x,d.y,d).at;
   setDrag({...d,twisting:false,angle:0});
   return;
  }
  if(d.pointer!==e.pointerId)return;
  pending.current=null;
  if(d.touch)setHolding(false);
  if(!d.moved)return;
  blockClick.current=Date.now()+450;
  setDrag(null);
  if(cancel)return;
  d.x=e.clientX;d.y=e.clientY;updateTwist(d);
  const {at,tray}=targetAt(d.x,d.y,d), to=neighbor(at,d.dir);
  const next=[...places];
  if(tray&&next[d.id]){
   next[d.id]=null;
  }else if(d.twisted&&tray&&!d.visitedBoard&&!next[d.id]){
   setTile(d.id);setDir(d.dir);setNote('');
   return;
  }else if(at>=0&&fits(d.id,at,to)){
   if(next[d.id]?.at===at&&next[d.id]?.dir===d.dir)return;
   next[d.id]={at,dir:d.dir};setCursor(at);
  }else{
   if(at>=0)setNote('Dómínóið kemst ekki fyrir hér.');
   return;
  }
  setTile(null);setDir(d.dir);save(next);
 }
 function suppressClick(e){
  if(e.detail>0&&Date.now()<blockClick.current){
   blockClick.current=0;e.preventDefault();e.stopPropagation();
  }
 }


 function save(next,remember=true){
  if(remember)setHist(h=>[...h,places].slice(-60));
  const result=makeBoard(puzzle,next);
  setPlaces(result.valid);
  write(date,level,result.valid,result.solved);
  if(result.solved)setNote('Þrautin er leyst!');
  else if(result.valid.every(Boolean))setNote('Borðið er fullt en ekki allar reglurnar standast.');
  else setNote('');
 }
 function select(id){setTile(id===tile?null:id);setNote('');}
 function rotate(){
  const d=pending.current;
  if(d?.moved){d.dir=(d.dir+1)%4;if(d.twist)d.twist.remainder=0;d.at=targetAt(d.x,d.y,d).at;setDrag({...d});}
  else if(tile!==null)setDir(d=>(d+1)%4);
 }
 function activate(at){
  if(board.solved)return;
  const id=board.owners[at];
  if(id>=0){
   if(tile!==null){setNote('Reiturinn er upptekinn. Veldu auðan reit.');return;}
   const next=[...places];next[id]=null;
   setTile(id);setDir(places[id].dir);save(next);
   return;
  }
  if(tile===null){setNote('Veldu dómínó fyrst.');return;}
  const to=neighbor(at,dir);
  if(!groups.has(to)||board.owners[to]>=0){setNote('Dómínóið kemst ekki fyrir hér. Prófaðu að snúa því.');return;}
  const next=[...places];next[tile]={at,dir};setTile(null);save(next);
 }
 function keyboard(e){
  if(e.key.toLowerCase()==='r'&&(tile!==null||drag)){e.preventDefault();rotate();return;}
  if(e.key==='Escape'&&pending.current?.moved){finishDrag({pointerId:pending.current.pointer},true);return;}
  if(e.key==='Escape'&&tile!==null){setTile(null);setNote('');return;}
  const d=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key);
  if(d<0||e.target.dataset.cell===undefined)return;
  e.preventDefault();
  let target=neighbor(cursor,d);
  while(target>=0&&!groups.has(target))target=neighbor(target,d);
  if(target>=0){setCursor(target);buttons.current[target]?.focus();}
 }
 function finishDragUp(e){finishDrag(e);}
 function undo(){
  if(!hist.length)return;
  const last=hist.at(-1);setHist(h=>h.slice(0,-1));setTile(null);save(last,false);
 }
 return <section className="pips-wrap" onKeyDown={keyboard} onClickCapture={suppressClick}
  data-touch-holding={holding} onPointerDownCapture={startContact} onPointerMove={moveDrag} onPointerUp={finishDragUp} onPointerCancel={e=>finishDrag(e,true)}
  onLostPointerCapture={e=>finishDrag(e,true)} aria-label={LEVELS[level]}>
  <div className="pips-board-header"><b>{board.solved?'Leyst!':done+' af '+places.length+' dómínóum'}</b><span>{LEVELS[level]}</span></div>
  {!board.solved&&<p className="pips-touch-hint">Dragðu með einum fingri. Notaðu tvo fingur til að snúa kubbnum.</p>}
  <div className="pips-board" aria-label="Dómínóborð" style={{'--cols':cols,'--rows':rows}} onMouseLeave={()=>setHover(null)}>
   {puzzle.cells.map(c=>{
    const [x,y]=xy(c),g=groups.get(c),region=puzzle.regions[g],owner=board.owners[c],value=board.values[c];
    const right=neighbor(c,0),down=neighbor(c,1),first=region.cells[0]===c;
    const wrong=board.bad[g]&&region.cells.every(i=>board.values[i]>=0);
    const highlighted=activeTile!==null&&(anchor===c||preview===c);
    const occupied=owner>=0&&!board.solved;
    const shade=(g*5+Math.floor(g/6))%8;
    return <button key={c} type="button" ref={node=>{buttons.current[c]=node}} data-cell={c} tabIndex={cursor===c?0:-1}
     className="pips-cell" data-shade={shade} data-preview={highlighted?(previewFits?'fits':'blocked'):undefined}
     data-occupied={occupied} data-bad={wrong}
     data-region-right={groups.get(right)===g} data-region-down={groups.get(down)===g}
     data-region-left={groups.get(neighbor(c,2))===g} data-region-up={groups.get(neighbor(c,3))===g}
     aria-label={'Röð '+(y-minY+1)+', dálkur '+(x-minX+1)+': '+(value>=0?value+' punktar':'auður reitur')+'. Svæði '+(g+1)+'. '+clueText(region)+(wrong?'. Svæðið stenst ekki regluna.':'')}
     style={{gridColumn:x-minX+1,gridRow:y-minY+1}} onMouseEnter={()=>setHover(c)} onFocus={()=>setCursor(c)} onPointerDown={occupied?e=>beginDrag(e,owner,c):undefined} onClick={()=>{setCursor(c);activate(c);}}>
      {first&&<span className="pips-clue">{badge(region)}</span>}
    </button>;
   })}
   {board.valid.concat(drag?.touch&&previewFits?[{at:drag.at,dir:drag.dir,preview:true}]:[]).map((pos,id)=>{
    if(!pos)return null;
    const [x,y]=xy(pos.at),[x2,y2]=xy(neighbor(pos.at,pos.dir)),vertical=y!==y2;
    const shownId=pos.preview?drag.id:id;
    return <span key={id} aria-hidden="true" className="pips-piece pips-onboard" data-piece={pos.preview?undefined:id}
     data-snap={Boolean(pos.preview)} data-vertical={vertical} data-moving={!pos.preview&&drag?.id===id}
     style={{gridColumn:(Math.min(x,x2)-minX+1)+' / span '+(vertical?1:2),gridRow:(Math.min(y,y2)-minY+1)+' / span '+(vertical?2:1)}}>
     <TileFace values={puzzle.tiles[shownId]} dir={pos.dir}/>
    </span>;
   })}
  </div>
  {drag&&(drag.twisting||!(drag.touch&&previewFits))&&<span aria-hidden="true" className="pips-piece pips-ghost" data-vertical={Boolean(drag.dir%2)}
   style={{'--half':drag.half+'px',left:drag.x,top:drag.y,
    '--shift':-ghostPivot/50*drag.half+'px','--ghost-pivot':ghostPivot+'%','--twist-angle':(drag.angle??0)+'rad'}}>
    <TileFace values={puzzle.tiles[drag.id]} dir={drag.dir}/>
  </span>}
  {!board.solved&&<>
   <div className="pips-hand" role="group" aria-label="Dómínó til að raða">
    {puzzle.tiles.map(([a,b],id)=>places[id]?null:<button key={id} type="button" className="pips-piece" data-tile={id}
     data-moving={drag?.id===id} aria-pressed={tile===id} onPointerDown={e=>beginDrag(e,id)}
     onClick={()=>select(id)} aria-label={a+' og '+b+' punktar'}>
      <TileFace values={puzzle.tiles[id]}/>
    </button>)}
    {done===places.length&&<span className="pips-tray-empty">Dragðu kubb hingað til að taka hann upp.</span>}
   </div>
   <div className="pips-actions">
    <button type="button" disabled={activeTile===null} onClick={rotate}>Snúa {arrows[drag?.dir??dir]}</button>
    <button type="button" disabled={!hist.length} onClick={undo}>Afturkalla</button>
    <button type="button" disabled={!done} onClick={()=>{setTile(null);save(empty(puzzle));}}>Byrja aftur</button>
   </div>
  </>}
  <p className="pips-status" role="status">{note||(drag?.touch?'Snúðu kubbnum með tveimur fingrum.':!board.solved&&(tile===null?(regionsWrong?'Svæði merkt rauðu standast ekki reglurnar.':'Dragðu dómínó á borðið eða veldu kubb.') :puzzle.tiles[tile].join(' og ')+' punktar valdir. Seinni helmingurinn fer '+direction[dir]+'.'))}</p>
  {board.solved&&<div className="pips-actions"><DailyShare value={'Dómínó dagsins · '+date.split('-').reverse().join('.')+'\n'+LEVELS[level]+' ✓\nhttps://solvihrafn.is/domino-dagsins/'}/><NextDaily current="domino"/></div>}
 </section>
}
