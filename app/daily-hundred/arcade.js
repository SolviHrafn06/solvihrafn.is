'use client';
import {useMemo,useState} from 'react';
import {useCopy,useLocale} from '../site-locale';
import {GiveUp,SolutionReveal} from '../daily-ui';
import {useDailyRound} from '../daily-fifty/shared';
import {arcadePuzzle,motionMoves,motionWon,evidence,caseMatches,boxEdges,boxesMove,boxOpponent} from './arcade.mjs';
import './arcade.css';
import './parcel-run.css';

const range=n=>Array.from({length:n},(_,i)=>i);
function square(i,size=5){return 'ABCDEFG'[i%size]+(Math.floor(i/size)+1);}
const portPosition=i=>i<5?[1,i+2]:i<10?[i-3,7]:i<15?[7,16-i]:[21-i,1];
function Board({size,children,className=''}){
  return <div className={'arc-board '+className} style={{'--side':size}}>{range(size*size).map(children)}</div>;
}
function ArcButton({i,t,text,children,selected=false,wall=false,hint=false,...props}){
  return <button className="arc-cell" type="button" aria-label={square(i,props.size||5)+(text?' '+text:'')} data-selected={selected} data-wall={wall} data-hint={hint} {...Object.fromEntries(Object.entries(props).filter(([k])=>k!=='size'))}>{children}</button>;
}
function EdgeBoard({state,onEdge,solution=[]}){
  const t=useCopy();
  return <div className="arc-edges arc-frame" aria-label={t('Strik og kassar','Dots and boxes')}>
    {range(6).map(i=><span key={i} data-owner={state.owners[i]} className="arc-area" style={{gridColumn:2+(i%3)*2,gridRow:2+Math.floor(i/3)*2}}>{state.owners[i]===1?'✓':state.owners[i]===-1?'×':null}</span>)}
    {range(12).map(i=><span key={'d'+i} className="arc-dot" style={{gridColumn:1+(i%4)*2,gridRow:1+Math.floor(i/4)*2}}/>)}
    {boxEdges.map(({x,y,v},i)=><button type="button" key={i}
      className="arc-edge" data-vertical={v} data-drawn={!!(state.bits&(1<<i))} data-solution={solution.includes(i)}
      style={{gridColumn:x*2+(v?1:2),gridRow:y*2+(v?2:1)}}
      aria-label={(v?t('Lóðrétt ','Vertical '):t('Lárétt ','Horizontal '))+'ABCD'[x]+(y+1)}
      disabled={!onEdge||!!(state.bits&(1<<i))} onClick={()=>onEdge(i)}/>)}
  </div>;
}

function ParcelIcon({kind}){
  return <svg viewBox="0 0 32 32" aria-hidden="true" className="parcel-icon">
    {kind==='bike'?<><circle cx="7.5" cy="22" r="5"/><circle cx="24.5" cy="22" r="5"/><path d="m7.5 22 5-10 6 2-5 8H7.5l14-7m3 7-4-13h5m-16 3h6"/></>:
      kind==='building'?<><path d="M5 27V7h22v20Z" fill="currentColor" stroke="none"/><path d="M9 11h5m4 0h5m-14 6h5m4 0h5m-10 10v-5h6v5" className="parcel-windows"/></>:
      kind==='box'?<><rect x="6" y="7" width="20" height="18" rx="2"/><path d="M6 13h20M14 7v6h4V7"/></>:
      kind==='drop'?<path d="M6 22v5h20v-5M16 5v15m-5-5 5 5 5-5"/>:
      <path d="M8 27V5m0 2c5-5 12 5 17 0v12c-5 5-12-5-17 0"/>}
  </svg>;
}

function ParcelBoard({p,s,legal,done,onMove,t}){
  const delivered=[0,1].filter(i=>s.delivered&(1<<i)).length;
  const steps=p.limit-s.n;
  return <>
    <div className="parcel-hud">
      <div className="parcel-remaining" aria-live="polite"><strong>{steps}</strong><span>{t('Skref eftir','Moves left')}</span></div>
      <ul className="parcel-cargo" aria-label={t('Pakkar','Parcels')}>{[0,1].map(i=>{
        const state=s.delivered&(1<<i)?'delivered':s.carry===i?'carrying':'waiting';
        return <li key={i} data-parcel={i} data-state={state}><b>{'AB'[i]}</b><span>{state==='delivered'?t('Afhent','Delivered'):state==='carrying'?t('Á hjólinu','On bike'):t('Ósótt','To pick up')}</span></li>;
      })}</ul>
    </div>
    <Board size={5} className="parcel-board">{i=>{
      const wall=p.walls.includes(i), player=s.at===i, goal=p.exit===i;
      const pickup=p.pick.indexOf(i), drop=p.drop.indexOf(i);
      const waiting=pickup>=0&&s.carry!==pickup&&!(s.delivered&(1<<pickup));
      const received=drop>=0&&!!(s.delivered&(1<<drop));
      const delivery=waiting?pickup:drop;
      const passable=!done&&steps>0&&legal.some(m=>m.at===i);
      const kind=wall?'building':player?'bike':waiting?'box':drop>=0?'drop':goal?'finish':'road';
      const objectLabel=wall?t('Hús','Building'):waiting?t('Sækja pakka','Pick up parcel')+' '+'AB'[pickup]:drop>=0?(received?t('Afhent','Delivered'):t('Afhending','Drop off'))+' '+'AB'[drop]:goal?t('Mark','Finish'):'';
      const label=[player?t('Hjólið þitt','Your bike'):'',objectLabel,passable?t('Má færa hingað','Can move here'):''].filter(Boolean).join(' · ');
      return <ArcButton key={i} i={i} t={t} text={label} wall={wall} data-kind={kind} data-parcel={player&&s.carry>=0?s.carry:delivery>=0?delivery:undefined}
        data-received={received} data-ready={goal&&delivered===2} data-move={passable} data-parity={(Math.floor(i/5)+i%5)%2} disabled={done||wall} onClick={()=>onMove(i)}>
        {kind!=='road'&&<ParcelIcon kind={kind}/>}
        {((player&&s.carry>=0)||waiting||(!player&&drop>=0))&&<b className="parcel-map-label" aria-hidden="true">{received?'✓':'AB'[player?s.carry:delivery]}</b>}
        {player&&goal&&<span className="parcel-under-bike" aria-hidden="true">⚑</span>}
      </ArcButton>;
    }}</Board>
    {!done&&<p className="parcel-prompt">{delivered===2?t('Nú máttu hjóla að fánanum.','Ride to the finish flag.'):s.carry>=0?t('Farðu með pakkann á merkt hús.','Take the parcel to its matching drop-off.'):t('Veldu næsta reit og sæktu pakka.','Tap a neighboring tile to ride to a parcel.')}</p>}
  </>;
}

export default function ArcadeRound({id,day}){
  const t=useCopy(),li=useLocale()==='is'?1:0;
  const base=useMemo(()=>arcadePuzzle(id,day),[id,day]);
  // Hidden Fleet and Reversi saves from before their bigger boards have no revision and keep the old board.
  const legacy=useMemo(()=>['hidden-fleet','corner-tactics'].includes(id)?arcadePuzzle(id,day,1):null,[id,day]);
  const initial={moves:[],picks:[],rays:base.initial??[],guess:null,box:base.start,...(base.mode==='case'?{caseRevision:2}:{}),...(legacy?{revision:2}:{})};
  const game=useDailyRound(id,day,initial),[message,setMessage]=useState('');
  if(!game.ready)return <p role="status">{t('Sæki þrautina…','Loading puzzle…')}</p>;
  const p=legacy&&game.status!=='new'&&game.value.revision!==2?legacy:base;
  const {save}=game;
  const stale=p.mode==='case'&&game.value.caseRevision!==2;
  const value=stale?initial:game.value,status=stale?'new':game.status,done=status==='solved'||status==='ended';
  const set=(v,win=false)=>{save({...value,...v},win?'solved':'started');setMessage('');};
  const reset=()=>{save(initial,'started');setMessage('');};
  const check=picks=>picks.length===p.answer.length&&p.answer.every(i=>picks.includes(i));
  const showWrong=()=>setMessage(t('Ekki alveg. Prófaðu aftur.','Not quite. Try again.'));
  let board,reveal,action=null,note=null;
  if(p.mode==='heist'||p.mode==='parcel'){
    const s=value.moves.at(-1)??p.start, legal=motionMoves(p,s);
    const isHeist=p.mode==='heist';
    const guards=p.guards.map(track=>track[s.n%track.length]);
    const next=p.guards.map(track=>track[(s.n+1)%track.length]);
    const play=at=>{
      const move=legal.find(m=>m.at===at);
      if(!move){setMessage(t('Þangað kemstu ekki núna.','You can’t move there this turn.'));return;}
      if(s.n>=p.limit){setMessage(t('Engin skref eftir. Afturkallaðu leik eða byrjaðu aftur.','Out of moves. Undo a move or restart.'));return;}
      set({moves:[...value.moves,move]},motionWon(p,move));
    };
    note=isHeist?t('Verðirnir færa sig um einn reit í hverjum leik. Punkturinn sýnir næsta reit. Þú mátt bíða.','Guards move one square on every turn. Dots show where they’ll go next. You can wait.'):t('Taktu einn pakka í einu. Farðu með A í A og B í B og skilaðu þér svo að fánanum.','Carry one package at a time. Deliver A to A and B to B, then reach the flag.');
    board=<><p className="arc-status"><strong>{p.limit-s.n}</strong> {t('skref eftir','moves left')} · {isHeist?(s.loot?t('Gimsteinn sóttur','Jewel collected'):t('Finndu gimsteininn','Get the jewel')):((s.delivered&1?1:0)+(s.delivered&2?1:0))+'/2 '+t('afhent','delivered')}</p>
      <Board size={5}>{i=>{
        const carried=!isHeist&&s.carry>=0?'AB'[s.carry]:'';
        const pidx=p.pick.indexOf(i),didx=p.drop.indexOf(i),wall=p.walls.includes(i);
        const glyph=wall?'▧':i===s.at?(isHeist?'●':'↗')+carried:guards.includes(i)?'◆':i===p.exit?'⚑':isHeist&&i===p.jewel&&!s.loot?'◇':!isHeist&&pidx>=0&&s.carry!==pidx&&!(s.delivered&(1<<pidx))?'AB'[pidx]:!isHeist&&didx>=0?'↓'+'AB'[didx]:next.includes(i)?'•':'';
        return <ArcButton key={i} i={i} t={t} text={glyph} wall={wall} hint={next.includes(i)} selected={i===s.at} disabled={done||wall} onClick={()=>play(i)}>{glyph}</ArcButton>;
      }}</Board></>;
    if(!isHeist){note=null;board=<ParcelBoard p={p} s={s} legal={legal} done={done} onMove={play} t={t}/>;}
    action=<>{isHeist&&<button type="button" className="fifty-btn" disabled={done} onClick={()=>play(s.at)}>{t('Bíða','Wait')}</button>}<button type="button" className="fifty-btn" disabled={done||!value.moves.length} onClick={()=>set({moves:value.moves.slice(0,-1)})}>{t('Afturkalla','Undo')}</button></>;
    reveal=<p className="arc-path">{[p.start,...p.path].map((m,i,a)=>i>0&&m.at===a[i-1].at?t('Bíða','Wait'):square(m.at)).join(' → ')}</p>;
  }else if(p.mode==='fleet'||p.mode==='black'){
    const fleet=p.mode==='fleet', n=fleet?p.size??5:5, size=fleet?n+1:n+2, at=fleet?1:2;
    const rendered=new Map(value.rays.map((port,i)=>[port,i]));
    const hints=new Map();
    for(const port of rendered.keys()){
      if(hints.has(port))continue;
      const other=p.rays[port],label=typeof other==='number'&&other!==port?String.fromCharCode(65+hints.size):other===port?'↩':'×';
      hints.set(port,label);if(typeof other==='number'&&other!==port)hints.set(other,label);
    }
    const grid=solved=>{
      const marked=solved?p.answer:fleet?[...value.picks,...p.clues]:[];
      const lineDone=k=>marked.filter(i=>k<n?Math.floor(i/n)===k:i%n===k-n).length===p.counts[k];
      return <div className="arc-scanner arc-frame" data-mode={p.mode} style={{'--side':size}}>
      {range(n*n).map(i=>{
        const row=Math.floor(i/n),col=i%n, fixed=fleet&&(p.clues.includes(i)||p.water.includes(i)), selected=solved?p.answer.includes(i):value.picks.includes(i);
        const glyph=selected?(fleet?'■':'●'):fleet&&p.water.includes(i)?'≈':fleet&&p.clues.includes(i)?'■':'';
        const kind=fleet?(selected||p.clues.includes(i)?'ship':p.water.includes(i)?'water':undefined):selected?'atom':undefined;
        return <ArcButton key={i} i={i} size={n} text={glyph} selected={selected||fleet&&p.clues.includes(i)} hint={fixed} aria-pressed={selected} data-kind={kind}
          disabled={done||fixed||solved} style={{gridColumn:col+at,gridRow:row+at}}
          onClick={()=>set({picks:selected?value.picks.filter(k=>i!==k):[...value.picks,i]})}>{kind==='water'?'≈':kind?<span className="arc-token" aria-hidden="true"/>:null}</ArcButton>;
      })}
      {fleet?range(2*n).map(i=><span key={'h'+i} className="arc-count" data-done={lineDone(i)} style={{gridColumn:i<n?n+1:i-n+1,gridRow:i<n?i+1:n+1}}>{p.counts[i]}</span>):
        range(20).map((i)=>{
          const [row,col]=portPosition(i);
          return <button key={'p'+i} type="button" className="arc-port" disabled={done||solved} style={{gridColumn:col,gridRow:row}}
            aria-label={t('Geisli ','Beam ')+(i+1)+(hints.get(i)?': '+hints.get(i):'')} data-fired={hints.has(i)} onClick={()=>set({rays:value.rays.includes(i)?value.rays:[...value.rays,i]})}>{hints.get(i)??''}</button>;
        })}
    </div>;};
    const picks=fleet?[...value.picks,...p.clues]:value.picks;
    const lengths=p.ships??[3,2,2], list=word=>lengths.slice(0,-1).join(', ')+' '+word+' '+lengths.at(-1);
    note=fleet?t('Skipin eru '+list('og')+' reitir. Þau liggja beint og mega ekki snertast á hliðunum. Tölurnar sýna fjölda skipareita í hverri röð og dálki.','Ships occupy '+list('and')+' squares. They’re straight and cannot touch along an edge. The numbers count ship squares in each row and column.'):
      t('Bankaðu á jaðarinn til að senda geisla. Geisli hittir (×), snýr til baka (↩) eða kemur út við sama bókstaf. Frumeind beygir geisla hjá sér um 90°; beint högg stöðvar hann.','Tap the border to fire a beam. It can hit (×), reflect (↩), or come out at a matching letter. An atom next to the beam bends it 90° away; a direct hit stops it.');
    board=<><p className="arc-status">{picks.length}/{p.answer.length} {fleet?t('skipareitir','ship squares'):t('frumeindir','atoms')}</p>{grid(false)}</>;
    action=<button type="button" className="fifty-btn" data-primary="true" disabled={done||picks.length!==p.answer.length} onClick={()=>check(picks)?set({},true):showWrong()}>{t('Athuga','Check')}</button>;
    reveal=grid(true);
  }else if(p.mode==='case'){
    const {clues}=p;
    const e=(axis,key)=>evidence[axis][key][li];
    const statements=[
      t('Trefillinn var annaðhvort ','The scarf was either ')+e(0,clues.scarves[0]).toLocaleLowerCase() + t(' eða ',' or ')+e(0,clues.scarves[1]).toLocaleLowerCase()+'.',
      t('Hjá þessum hópi fóru allir sem komu svona á staðinn, og engir aðrir: ','Among these suspects, everyone who travelled this way visited this place, and nobody else did: ')+e(1,clues.travel)+' ↔ '+e(2,clues.place)+'.',
      t('Manneskjan kom ekki hingað: ','The suspect did not visit this place: ')+e(2,clues.exclude)+'.'
    ];
    board=<>
      <ol className="arc-clues">{statements.map((text,i)=><li key={i}>{text}</li>)}</ol>
      <div className="arc-suspects">{p.suspects.map(({name,values},i)=><button key={name} type="button" className="fifty-btn" disabled={done} aria-pressed={value.guess===i}
        onClick={()=>{const failed=caseMatches(values,clues).indexOf(false);set({guess:i},failed<0);if(failed>=0)setMessage(t('Passar ekki við vísbendingu ','Doesn’t fit clue ')+(failed+1)+'.');}}><strong>{name}</strong><span>{values.map((v,j)=>e(j,v)).join(' · ')}</span></button>)}</div>
    </>;
    const correct=p.suspects[p.answer];
    reveal=<><p><strong>{correct.name}</strong> · {correct.values.map((v,i)=>e(i,v)).join(' · ')}</p>
      <ol className="arc-clues">{statements.map((text,i)=><li key={i}>{text}<br/><small>{t('Útilokar: ','Rules out: ')+p.suspects.filter(s=>!caseMatches(s.values,clues)[i]).map(s=>s.name).join(', ')}</small></li>)}</ol></>;
  }else if(p.mode==='reversi'){
    const scores=new Map(p.scores), n=p.size??4;
    const grid=solution=><Board size={n} className="arc-frame arc-reversi">{i=><ArcButton key={i} i={i} size={n} t={t} text={p.board[i]===1?t('Svart','Black'):p.board[i]===-1?t('Hvítt','White'):''}
      selected={solution?i===p.answer:i===value.guess} hint={scores.has(i)} disabled={done||solution||!scores.has(i)}
      onClick={()=>{
        if(i===p.answer||!p.size){set({guess:i},i===p.answer);if(i!==p.answer)setMessage(t('Stigamunur eftir bestu svör: ','Final margin against best play: ')+(scores.get(i)>0?'+':'')+scores.get(i));return;}
        // On the 6x6 board the first pick is final, so the moves can't simply be tried one by one.
        save({...value,guess:i},'ended');setMessage(t('Ekki besti leikurinn. Lokastaða eftir bestu svör: ','Not the best move. Final margin against best play: ')+(scores.get(i)>0?'+':'')+scores.get(i));
      }}>{p.board[i]?<span className="arc-disc" data-side={p.board[i]===1?'black':'white'} aria-hidden="true"/>:scores.has(i)?<span className="arc-legal" aria-hidden="true"/>:null}</ArcButton>}</Board>;
    note=t('Svartur á leik. Settu skífu þannig að hvítar skífur lokist á milli þinna. Andstæðingurinn svarar eins vel og hann getur.','Black to move. Trap a straight line of white discs between black discs to flip them. Assume White plays their best reply.')+(p.size?t(' Þú færð eina tilraun.',' You get one pick.'):'');
    board=grid(false);reveal=<>{grid(true)}<p>{t('Lokastaða svarts eftir hvern leik, ef báðir leika best:','Black’s final margin after each move, with best play from both sides:')}</p><p>{p.scores.map(([i,s])=>square(i,n)+': '+(s>0?'+':'')+s).join(' · ')}</p></>;
  }else{
    const s=value.box, ours=s.owners.filter(v=>v===1).length,theirs=s.owners.filter(v=>v===-1).length, final=s.owners.every(Boolean);
    note=t('Dragðu strik á milli punkta. Lokaðu kassa til að fá stig og eiga aftur leik. Mótherjinn leikur sjálfkrafa.','Draw a line between dots. Close a box to score a point and move again. The rival plays automatically.');
    board=<><p className="arc-status">{t('Þú','You')} <strong>{ours}</strong> · {t('Mótherji','Rival')} <strong>{theirs}</strong></p>
      <EdgeBoard state={s} onEdge={done||final?null:i=>{
        const mine=boxesMove(s,i,1),box=mine.extra?mine:boxOpponent(mine), score=box.owners.reduce((a,v)=>a+v,0);
        set({box},box.owners.every(Boolean)&&score>0);
        if(box.owners.every(Boolean)&&score<=0)setMessage(t('Ekki sigur í þessari lotu. Prófaðu aðra byrjun.','No win this round. Try a different opening.'));
      }}/></>;reveal=<><p>{t('Strikin sem geta tryggt sigur í fyrsta leik:','Winning opening moves:')}</p><EdgeBoard state={p.start} solution={p.winning}/></>;
  }
  return <section className={'fifty-panel arc-round'+(p.mode==='parcel'?' parcel-round':'')}>{note&&<p className="arc-note">{note}</p>}{board}
    {!done&&<div className="fifty-actions">{action}{!(p.mode==='reversi'&&p.size)&&<button type="button" className="fifty-btn" onClick={reset}>{t('Byrja aftur','Restart')}</button>}<GiveUp onConfirm={()=>{save(value,'ended');setMessage('');}}/></div>}
    <p className="arc-feedback" role="status">{status==='solved'?t('Þrautin leyst!','Puzzle solved!'):message}</p>
    {status==='ended'&&<SolutionReveal>{reveal}</SolutionReveal>}
  </section>;
}

