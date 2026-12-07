'use client';

import {useMemo,useState} from 'react';
import {GiveUp,SolutionReveal} from '../daily-ui';
import {useCopy} from '../site-locale';
import {useDailyRound} from '../daily-fifty/shared';
import {freshPuzzle,laserPath,runRobot,covered,spin,tubeTotals,movesFor,act,won,solvedState} from './fresh-engine.mjs';
import './fresh.css';

const range=n=>Array.from({length:n},(_,i)=>i);
const cargo=['🦊','🐔','🌽','🐕','🐈','🐟','🐇'];
const names=[['refur','fox'],['hæna','hen'],['maís','corn'],['hundur','dog'],['köttur','cat'],['fiskur','fish'],['kanína','rabbit']];
const arrows=['↑','→','↓','←'];
const colors=['#df8a72','#edcd79','#85c1a5','#91b9df','#bb9bd1','#dc90af'];
const tuple=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const button=(label,onClick,extra={})=><button type="button" className="fifty-btn" onClick={onClick} {...extra}>{label}</button>;
const Grid=({size,children,className=''})=><div className={'fresh-grid '+className} style={{'--n':size}}>{children}</div>;
const cell=(content,i,attributes={})=><button key={i} type="button" className="fresh-cell" {...attributes}>{content}</button>;
const posLabel=(t,c,size)=>t('Röð ','Row ')+(Math.floor(c/size)+1)+', '+t('dálkur ','column ')+(c%size+1);

export default function FreshRound({id,day}){
  const t=useCopy(),p=useMemo(()=>freshPuzzle(id,day),[id,day]);
  const run=useDailyRound(id,day,{s:p.start,past:[]});
  const [pick,setPick]=useState(null),[count,setCount]=useState(1),[turn,setTurn]=useState(0);
  const [notice,setNotice]=useState(''),[cursor,setCursor]=useState(0),[ran,setRan]=useState(false),[revealed,setRevealed]=useState(false);
  if(!run.ready)return <p role="status">{t('Sæki þrautina…','Loading puzzle…')}</p>;
  const {s,past}=run.value,done=run.status==='ended'||run.status==='solved';
  const clear=()=>{setPick(null);setNotice('');setRan(false);};
  const err=()=>setNotice(t('Þessi færsla gengur ekki.','That move isn’t allowed.'));
  const apply=(m,{check=true,keepPick=false}={})=>{
    let next=act(p,s,m);if(next===s){err();return;}
    run.save({s:next,past:[...past,s]},check&&won(p,next)?'solved':'started');
    setNotice('');setRan(false);if(!keepPick)setPick(null);
  };
  const replay=['cargo-ferry','water-lab','lock-and-key','train-sort'].includes(id);
  function view(state,readOnly=false){
    if(id==='laser-lab'){
      const beam=laserPath(p,state);
      return <><div className="board-readouts" aria-live="polite"><span><small>{t('Kristallar','Crystals')}</small><strong>{beam.lit}/{p.crystals.length}</strong></span><span data-reached={beam.reached}><small>{t('Móttakari','Receiver')}</small><strong>{beam.reached?t('Tengdur','Connected'):t('Ótengdur','Not connected')}</strong></span></div>
      <div className="fresh-beam-board"><Grid size={p.size} className="fresh-laser">{range(p.size**2).map(c=>{
        const mirror=state[c]>=0,wall=p.wall.includes(c),crystal=p.crystals.includes(c),hot=beam.path.includes(c);
        const a=posLabel(t,c,p.size)+' '+(mirror?t('spegill','mirror')+' '+(state[c]===0?'/':'╲'):crystal?t('kristall','crystal'):'');
        const icon=(kind)=> <svg className="laser-icon" viewBox="0 0 32 32" aria-hidden="true">{kind==='crystal'?<path d="m16 4 8 12-8 12-8-12Z"/>:kind==='entry'?<><rect x="7" y="8" width="16" height="16" rx="3"/><circle cx="16" cy="16" r="3"/></>:kind==='exit'?<><circle cx="16" cy="16" r="10"/><circle cx="16" cy="16" r="4"/></>:<path d={state[c]===0?'M7 25 25 7':'M7 7 25 25'}/>}</svg>;
        return mirror?cell(icon('mirror'),c,{disabled:readOnly,'aria-label':a,'data-kind':'mirror','data-hot':hot,onClick:()=>apply(c)}):
          <span className="fresh-cell" key={c} data-hot={hot} data-wall={wall} data-kind={crystal?'crystal':c===p.entry?'entry':c===p.exit?'exit':undefined}>{crystal?icon('crystal'):c===p.entry?icon('entry'):c===p.exit?icon('exit'):null}</span>;
      })}</Grid>
      <svg viewBox={'0 0 '+p.size+' '+p.size} className="fresh-beam" aria-hidden="true">
        <polyline points={beam.path.map(c=>(c%p.size+.5)+','+(Math.floor(c/p.size)+.5)).join(' ')} />
      </svg></div></>;
    }
    if(id==='cargo-ferry'){
      const [mask,side]=state,selected=Array.isArray(pick)?pick:[];
      return <><div className="fresh-banks">{[0,1].map(bank=><section className="fresh-bank" key={bank}>
        <h3>{bank===0?t('Vinstri bakkinn','West bank'):t('Hægri bakkinn','East bank')} {side===bank?'⛴':''}</h3>
        <div className="fresh-chips">{range(p.types).filter(i=>Number(Boolean(mask&(1<<i)))===bank).map(i=>{
          const word=t(...names[p.labels[i]]),isPick=!readOnly&&selected.includes(i);
          return button(<>{cargo[p.labels[i]]}<small>{word}</small></>,()=>{
            if(selected.includes(i))setPick(selected.filter(v=>v!==i));
            else if(selected.length>=p.capacity)setNotice(t('Báturinn tekur mest tvo.','The ferry can carry two.'));
            else setPick([...selected,i]);
          },{key:i,disabled:readOnly||side!==bank,'aria-pressed':isPick});
        })}</div>
      </section>)}</div>
      <p className="fresh-meta">{t('Mega ekki vera saman án þín:','Can’t be left together:')} {p.pairs.map(([a,b])=>cargo[p.labels[a]]+' + '+cargo[p.labels[b]]).join('  ·  ')}</p>
      {!readOnly&&button(selected.length?t('Ferja valinn farm','Ferry selected cargo'):t('Sigla án farms','Cross without cargo'),()=>{
        if(movesFor(p,s).some(m=>m.length===selected.length&&m.every(x=>selected.includes(x))))apply(selected);
        else setNotice(t('Á hinum bakkanum yrði farmur eftirlitslaus sem má ekki vera saman.','That would leave a conflicting pair unattended.'));
      },{'data-primary':true})}</>;
    }
    if(id==='water-lab'){
      return <><p className="fresh-meta">{t('Markmið:','Target:')} <strong>{p.target} L</strong> · {t('Veldu könnuna sem þú hellir úr og síðan könnuna sem tekur við.','Choose a jug to pour from, then one to pour into.')}</p>
        <div className="fresh-vessels">{state.map((litres,i)=>button(<><span className="fresh-vessel"><span style={{'--level':(litres/p.capacities[i]*100)+'%'}}/></span><strong>{litres}/{p.capacities[i]} L</strong></>,()=>{
          if(pick===i){setPick(null);return;}
          if(pick===null){if(litres>0)setPick(i);else err();return;}
          if(movesFor(p,s).some(m=>tuple(m,[pick,i])))apply([pick,i]);else err();
        },{key:i,disabled:readOnly,'aria-pressed':!readOnly&&pick===i}))}</div></>;
    }
    if(id==='robot-program'){
      const result=readOnly||ran?runRobot(p,state):null, loc=result?.c??p.startCell;
      return <>
        <p className="fresh-meta">{t('Skipanir','Commands')} {state.length}/{p.limit} · {t('Vitar','Beacons')} {result?.met??0}/{p.beacons.length}</p>
        <Grid size={p.size}>{range(p.size**2).map(c=><span key={c} className="fresh-cell" data-wall={p.wall.includes(c)} data-hot={result?.path.includes(c)}>{c===loc?'🤖':c===p.end?'⚑':p.beacons.includes(c)?'✧':p.wall.includes(c)?'▧':'·'}</span>)}</Grid>
        <ol className="fresh-code" aria-label={t('Forrit','Program')}>{state.map(([d,n],i)=><li key={i}>{arrows[d]}<small>×{n}</small></li>)}{!state.length&&<li>{t('Engar skipanir','No commands')}</li>}</ol>
        {!readOnly&&<><div className="fresh-controls" aria-label={t('Skref í skipun','Steps per command')}>{[1,2,3].map(n=>button('×'+n,()=>setCount(n),{key:n,'aria-pressed':n===count}))}</div>
        <div className="fresh-controls">{arrows.map((icon,d)=>button(icon,()=>apply([d,count],{check:false}),{key:d,disabled:state.length>=p.limit,'aria-label':[t('Upp','Up'),t('Hægri','Right'),t('Niður','Down'),t('Vinstri','Left')][d]}))}
        {button(t('Keyra','Run'),()=>{
          const program=runRobot(p,s);setRan(true);
          if(program.complete)run.save(run.value,'solved');
          else setNotice(program.crashed?t('Vélmennið rakst á vegg. Athugaðu slóðina.','The robot hit a wall. Check its trail.'):t('Vélmennið þarf að ná í alla vitana og enda við fánann.','Visit every beacon and finish at the flag.'));
        },{disabled:!state.length,'data-primary':true})}</div></>}
      </>;
    }
    if(id==='lock-and-key'){
      const [loc,keyMask]=state,valid=movesFor(p,state);
      return <><p className="fresh-meta">{t('Lyklar','Keys')} {String(keyMask.toString(2)).split('1').length-1}/3 · {t('Færðu þig í næsta reit, ekki á ská.','Move one square at a time, not diagonally.')}</p>
      <Grid size={p.size}>{range(p.size**2).map(c=>{
        const w=p.walls.includes(c),d=p.doors[c],k=p.keys[c],color=[0,1,2].find(i=>(1<<i)===(d||k));
        const label=c===loc?'●':c===p.end?'⚑':w?'▧':d?(keyMask&d?'▫':'▣'):k&&!(keyMask&k)?'◆':'·';
        return cell(label,c,{disabled:readOnly||w,'data-wall':w,'data-hot':c===loc,style:{'--cell-accent':color!==undefined?colors[color]:undefined},
          'aria-label':posLabel(t,c,p.size)+(d?' '+t('hurð ','door ')+(color+1):k?' '+t('lykill ','key ')+(color+1):''),onClick:()=>valid.includes(c)?apply(c):err()});
      })}</Grid></>;
    }
    if(id==='shape-fit'){
      const tiles=state.map((pose,i)=>covered(p,i,pose));
      return <>
      <p className="fresh-meta">{t('Veldu kubb, snúðu honum og bankaðu á reit fyrir efra vinstra horn kubbsins.','Pick a piece, rotate it, then tap where its top-left corner belongs.')}</p>
      <Grid size={p.size}>{range(p.size**2).map(c=>{
        const idx=tiles.findIndex(xs=>xs.includes(c));
        return cell(idx<0?'·':idx+1,c,{disabled:readOnly||(!p.outline.includes(c)&&pick===null),'data-wall':!p.outline.includes(c),style:{'--cell-accent':colors[idx]},'aria-label':posLabel(t,c,p.size),
        onClick:()=>{if(pick===null){if(idx<0)return;setPick(idx);setTurn(state[idx].turn);apply([idx,null],{keepPick:true});}
          else apply([pick,{anchor:c,turn}]);}});
      })}</Grid>
      {!readOnly&&<div className="fresh-controls fresh-pieces">{state.map((pose,i)=>{
        const shape=spin(p.pieces[i],i===pick?turn:pose?.turn??0),title=t('Kubbur ','Piece ')+(i+1);
        return button(<><span className="fresh-piece-map" aria-hidden="true" style={{'--piece':colors[i]}}>{range(25).map(k=><i key={k} data-on={shape.some(([x,y])=>y*5+x===k)}/>)}</span><small>{i+1}{pose?' ✓':''}</small></>,()=>{
          if(pick===i){setPick(null);return;}
          setPick(i);setTurn(pose?.turn??0);
          if(pose)apply([i,null],{keepPick:true});
        },{key:i,'aria-label':title,'aria-pressed':i===pick});})}
        {button(t('Snúa','Rotate'),()=>setTurn((turn+1)%4),{disabled:pick===null})}</div>}</>;
    }
    if(id==='thermometers'){
      const [rows,cols]=tubeTotals(p.tubes,state,p.size);
      return <><p className="fresh-meta">{t('Bankaðu á reit til að fylla alla leið að honum frá hringnum.','Tap a cell to fill up to it from the bulb.')}</p>
      <Grid size={p.size+1} className="fresh-thermo">
        <span/>{p.totals[1].map((n,i)=><strong key={i} data-match={cols[i]===n}>{n}</strong>)}
        {range(p.size**2).flatMap(c=>{
          const index=p.tubes.findIndex(t=>t.includes(c)),slot=p.tubes[index].indexOf(c),isFill=slot<state[index],row=Math.floor(c/p.size);
          const content=cell(<>{'ABCDEFGHIJKL'[index]}{slot===0&&<small aria-hidden="true"> ●</small>}</>,c,{'data-hot':isFill,'data-start':slot===0,disabled:readOnly,
            style:{'--thermo':colors[index%colors.length]},'aria-label':posLabel(t,c,p.size)+', '+t('mælir ','tube ')+(index+1)+', '+t('hæð ','level ')+(slot+1),onClick:()=>apply([index,slot+1])});
          return c%p.size===0?[<strong key={'row'+row} data-match={rows[row]===p.totals[0][row]}>{p.totals[0][row]}</strong>,content]:[content];
        })}
      </Grid></>;
    }
    if(id==='train-sort'){
      const route=w=>w.map(n=><span key={n} className="fresh-wagon" style={{'--wagon':colors[n]}}>{n+1}</span>);
      return <><p className="fresh-meta">{t('Rétt röð á braut A:','Target order on track A:')}</p><div className="fresh-train">{route(p.target)}</div>
      <p className="fresh-meta">{t('Veldu braut til að færa aftasta vagninn. Veldu svo brautina sem tekur við.','Pick a track to move its last wagon, then pick a destination track.')}</p>
      <div className="fresh-tracks">{state.map((track,i)=>{
        return button(<><span><strong>{'ABC'[i]}</strong> · {track.length}/{p.capacities[i]}</span><span className="fresh-train">{route(track)}</span></>,()=>{
          if(pick===i){setPick(null);return;}
          if(pick===null){if(track.length)setPick(i);else err();return;}
          if(movesFor(p,s).some(m=>tuple(m,[pick,i])))apply([pick,i]);else err();
        },{key:i,disabled:readOnly,'aria-pressed':!readOnly&&pick===i});
      })}</div></>;
    }
  }
  return <section className="fifty-panel fresh-round">
    {view(s,done)}
    <p role="status" className="fresh-notice">{run.status==='solved'?t('Þú leystir þrautina!','Puzzle solved!'):notice}</p>
    {!done&&<div className="fifty-actions">
      {button(t('Afturkalla','Undo'),()=>{run.save({s:past.at(-1),past:past.slice(0,-1)},past.length>1?'started':'new');clear();},{disabled:!past.length})}
      {button(t('Byrja aftur','Reset'),()=>{run.save({s:p.start,past:[]},'new');clear();},{disabled:!past.length})}
      <GiveUp onConfirm={()=>{clear();setRevealed(true);setCursor(0);run.save(run.value,'ended');}}/>
    </div>}
    {run.status==='ended'&&<SolutionReveal focus={revealed}>
      {replay&&<div className="fifty-actions">
        {button(t('Til baka','Previous'),()=>setCursor(cursor-1),{disabled:cursor===0})}
        <span>{cursor} / {p.answer.length}</span>
        {button(t('Áfram','Next move'),()=>setCursor(cursor+1),{disabled:cursor===p.answer.length})}
      </div>}
      {view(solvedState(p,replay?cursor:Infinity),true)}
    </SolutionReveal>}
  </section>;
}

