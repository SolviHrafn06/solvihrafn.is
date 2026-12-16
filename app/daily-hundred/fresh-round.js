'use client';

import {useMemo,useState} from 'react';
import {GiveUp,SolutionReveal} from '../daily-ui';
import {useCopy} from '../site-locale';
import {useDailyRound} from '../daily-fifty/shared';
import {freshPuzzle,laserPath,runRobot,covered,shapePlacementIssue,spin,tubeTotals,movesFor,act,won,solvedState} from './fresh-engine.mjs';
import './fresh.css';

const range=n=>Array.from({length:n},(_,i)=>i);
const cargo=['🦊','🐔','🌽','🐕','🐈','🐟','🐇'];
const names=[['refur','fox'],['hæna','hen'],['maís','corn'],['hundur','dog'],['köttur','cat'],['fiskur','fish'],['kanína','rabbit']];
const arrows=['↑','→','↓','←'];
const colors=['#df8a72','#edcd79','#85c1a5','#91b9df','#bb9bd1','#dc90af'];
const button=(label,onClick,extra={})=><button type="button" className="fifty-btn" onClick={onClick} {...extra}>{label}</button>;
const Grid=({size,children,className=''})=><div className={'fresh-grid '+className} style={{'--n':size}}>{children}</div>;
const cell=(content,i,attributes={})=><button key={i} type="button" className="fresh-cell" {...attributes}>{content}</button>;
const posLabel=(t,c,size)=>t('Röð ','Row ')+(Math.floor(c/size)+1)+', '+t('dálkur ','column ')+(c%size+1);

export default function FreshRound({id,day}){
  const t=useCopy(),p=useMemo(()=>freshPuzzle(id,day),[id,day]);
  const run=useDailyRound(id,day,{s:p.start,past:[]});
  const [pick,setPick]=useState(null),[count,setCount]=useState(1),[turn,setTurn]=useState(0);
  const [hover,setHover]=useState(null),[edit,setEdit]=useState(null);
  const [notice,setNotice]=useState(''),[cursor,setCursor]=useState(0),[ran,setRan]=useState(false),[revealed,setRevealed]=useState(false);
  if(!run.ready)return <p role="status">{t('Sæki þrautina…','Loading puzzle…')}</p>;
  const {s,past}=run.value,done=run.status==='ended'||run.status==='solved';
  const clear=()=>{setPick(null);setHover(null);setEdit(null);setNotice('');setRan(false);};
  const err=()=>setNotice(t('Þessi færsla gengur ekki.','That move isn’t allowed.'));
  const change=(next,check=true)=>{
    run.save({s:next,past:[...past,s]},check&&won(p,next)?'solved':'started');
    clear();
  };
  const apply=m=>{
    const next=act(p,s,m);
    if(next===s){err();return;}
    change(next);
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
      const source=readOnly?null:pick;
      const legal=movesFor(p,state);
      const pours=legal.filter(([from])=>from===source);
      const example=legal[0];
      const amount=([from,to])=>state[from]-act(p,state,[from,to])[from];
      return <>
        {!readOnly&&<div className="board-readouts"><span><small>{t('Markmið í einni könnu','Target in one jug')}</small><strong>{p.target} L</strong></span>
          <span><small>{t('Hellingar','Pours')}</small><strong>{past.length}</strong></span></div>}
        {!readOnly&&<p className="fresh-meta" aria-live="polite">{source!==null?t('Veldu könnu sem tekur við.','Choose a jug to pour into.'):
          t('Veldu könnu til að hella úr. Þú hellir þar til hún tæmist eða hin fyllist.','Pick a jug to pour from. You pour until it empties or the other jug fills.')}</p>}
        <div className="fresh-vessels">{state.map((litres,i)=>{
          const move=pours.find(([,to])=>i===to);
          const name=t('Kanna ','Jug ')+String.fromCharCode(65+i);
          const transfer=move?amount(move):0;
          return button(<><small>{name}</small><span className="fresh-vessel" aria-hidden="true"><span style={{'--level':(litres/p.capacities[i]*100)+'%'}}/></span>
            <strong>{litres}/{p.capacities[i]} L</strong>{source!==null&&<small className="fresh-pour-label">{move?'+'+transfer+' L':source===i?t('Hætta við','Cancel'):'\u00a0'}</small>}</>,()=>{
              if(source===i){setPick(null);return;}
              if(source===null){setPick(i);return;}
              if(move)apply(move);
            },{key:i,disabled:readOnly||(source===null?!legal.some(([from])=>from===i):source!==i&&!move),
              'aria-pressed':!readOnly&&source===i,'data-pour':Boolean(move)});
        })}</div>
        {!readOnly&&source===null&&!past.length&&example&&<p className="fresh-meta fresh-pour-example">{t(
          'Til dæmis: '+String.fromCharCode(65+example[0])+' → '+String.fromCharCode(65+example[1])+' flytur '+amount(example)+' L.',
          'For example, '+String.fromCharCode(65+example[0])+' → '+String.fromCharCode(65+example[1])+' moves '+amount(example)+' L.')}</p>}
      </>;
    }
    if(id==='robot-program'){
      const result=readOnly||ran?runRobot(p,state):null, loc=result?.c??p.startCell;
      const directions=[t('Upp','Up'),t('Hægri','Right'),t('Niður','Down'),t('Vinstri','Left')];
      return <>
        <p className="fresh-meta">{t('Skipanir','Commands')} {state.length}/{p.limit} · {t('Vitar','Beacons')} {result?.met??0}/{p.beacons.length}</p>
        <Grid size={p.size}>{range(p.size**2).map(c=><span key={c} className="fresh-cell" data-wall={p.wall.includes(c)} data-hot={result?.path.includes(c)} data-collision={result?.fault?.cell===c}>{c===loc?'🤖':c===p.end?'⚑':p.beacons.includes(c)?'✧':p.wall.includes(c)?'▧':'·'}</span>)}</Grid>
        <ol className="fresh-code" aria-label={t('Forrit','Program')}>{state.map(([d,n],i)=><li key={i} data-collision={result?.fault?.command===i}>
          {readOnly?<>{arrows[d]}<small>×{n}</small></>:button(<>{arrows[d]}<small>×{n}</small></>,()=>{
            setEdit(edit===i?null:i);setCount(n);
          },{'aria-pressed':edit===i,'aria-label':t('Skipun ','Command ')+(i+1)+': '+directions[d]+' ×'+n})}
        </li>)}{!state.length&&<li>{t('Engar skipanir','No commands')}</li>}</ol>
        {!readOnly&&<>
          <p className="fresh-meta" aria-live="polite">{edit===null?t('Veldu fjölda skrefa og stefnu. Ýttu á skipun til að breyta henni.','Pick a distance and direction. Tap a command to edit it.'):t('Breyti skipun ','Editing command ')+(edit+1)+t('. Veldu nýja stefnu eða breyttu skrefafjöldanum.','. Pick a new direction or change its distance.')}</p>
          <div className="fresh-controls" aria-label={t('Skref í skipun','Steps per command')}>{[1,2,3].map(n=>button('×'+n,()=>{
            setCount(n);
            if(edit!==null&&state[edit][1]!==n){
              run.save({s:state.map((cmd,i)=>i===edit?[cmd[0],n]:cmd),past:[...past,s]},'started');
              setRan(false);setNotice('');
            }
          },{key:n,'aria-pressed':n===count}))}</div>
          <div className="fresh-controls">{arrows.map((icon,d)=>button(icon,()=>{
            const cmd=[d,count];
            change(edit===null?[...state,cmd]:state.map((v,i)=>i===edit?cmd:v),false);
          },{key:d,disabled:edit===null&&state.length>=p.limit,'aria-label':directions[d]}))}
          {edit!==null&&button(t('Fjarlægja skipun','Remove command'),()=>change(state.filter((_,i)=>i!==edit),false))}
          {button(t('Keyra','Run'),()=>{
            const program=runRobot(p,s);setRan(true);setEdit(null);
            if(program.complete)run.save(run.value,'solved');
            else if(program.fault){
              const {command,step,cell}=program.fault;
              setNotice(t('Skipun ','Command ')+(command+1)+t(', skref ',', step ')+step+
                (cell<0?t(': út fyrir borðið.',': off the board.'):t(': rakst á vegg.',': hit a wall.')));
            }else if(program.met<p.beacons.length)setNotice(t('Vantar vita: ','Beacons still missing: ')+(p.beacons.length-program.met)+'.');
            else setNotice(t('Allir vitar náðust. Endaðu við fánann.','All beacons reached. Finish at the flag.'));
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
      const selected=readOnly?null:pick;
      const preview=selected!==null&&hover!==null?covered(p,selected,{anchor:hover,turn}):[];
      const issue=c=>shapePlacementIssue(p,state,selected,{anchor:c,turn});
      const select=i=>{setPick(i===selected?null:i);setTurn(state[i]?.turn??0);setHover(null);setNotice('');};
      return <>
      <p className="fresh-meta">{selected===null?t('Veldu kubb af borðinu eða úr bakkanum.','Pick a piece from the board or tray.'):
        t('Veldu merktan reit fyrir efra vinstra horn kubbsins. Kubburinn færist ekki fyrr en þú velur nýjan reit.','Tap a marked square to place the top-left corner. The piece stays put until you pick a new spot.')}</p>
      <Grid size={p.size} className="fresh-shapes">{range(p.size**2).map(c=>{
        const idx=tiles.findIndex(xs=>xs.includes(c));
        const anchor=selected!==null&&!issue(c);
        return cell(idx<0?'·':idx+1,c,{
          disabled:readOnly||(selected===null&&idx<0),'data-wall':!p.outline.includes(c),'data-anchor':anchor,
          'data-ghost':preview.includes(c),'data-ghost-valid':preview.length>0&&!issue(hover),
          style:{'--cell-accent':colors[idx]},'aria-label':posLabel(t,c,p.size)+(anchor?t(' · má setja hér',' · can place here'):''),
          onPointerEnter:()=>{if(selected!==null)setHover(c);},onPointerLeave:()=>setHover(null),
          onFocus:()=>{if(selected!==null)setHover(c);},onBlur:()=>setHover(null),
          onClick:()=>{
            if(selected===null){if(idx>=0)select(idx);return;}
            const problem=issue(c);
            if(problem){
              setNotice(problem==='occupied'?t('Kubburinn rekst á annan kubb.','That would overlap another piece.'):t('Kubburinn nær út fyrir útlínurnar.','That would stick outside the outline.'));
              return;
            }
            if(state[selected]?.anchor===c&&state[selected]?.turn===turn){clear();return;}
            apply([selected,{anchor:c,turn}]);
          }});
      })}</Grid>
      {!readOnly&&<div className="fresh-controls fresh-pieces">{state.map((pose,i)=>{
        const shape=spin(p.pieces[i],i===selected?turn:pose?.turn??0),title=t('Kubbur ','Piece ')+(i+1);
        return button(<><span className="fresh-piece-map" aria-hidden="true" style={{'--piece':colors[i]}}>{range(25).map(k=><i key={k} data-on={shape.some(([x,y])=>y*5+x===k)}/>)}</span><small>{i+1}{pose?' ✓':''}</small></>,()=>select(i),{key:i,'aria-label':title,'aria-pressed':i===selected});})}
        {button(t('Snúa','Rotate'),()=>setTurn((turn+1)%4),{disabled:selected===null})}
        {selected!==null&&state[selected]&&button(t('Taka af borðinu','Remove from board'),()=>apply([selected,null]))}
      </div>}</>;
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
      const source=readOnly?null:pick, proposed=source===null?null:state[source].at(-1);
      const legal=movesFor(p,state);
      const route=(wagons,tail=false)=>wagons.map((n,j)=><span key={n} className="fresh-wagon" data-tail={tail&&j===wagons.length-1} style={{'--wagon':colors[n]}}>{n+1}</span>);
      return <>
        <p className="fresh-meta">{t('Rétt röð á braut A:','Target order on track A:')}</p>
        <div className="fresh-train">{route(p.target)}</div>
        {!readOnly&&<p className="fresh-meta" aria-live="polite">{source===null?
          t('Veldu braut. Aftasti vagninn, lengst til hægri, færist fyrst.','Pick a track. The wagon farthest to the right moves first.'):
          t('Veldu nýja braut fyrir vagn ','Pick a destination for wagon ')+(proposed+1)+'.'}</p>}
        <div className="fresh-tracks">{state.map((track,i)=>{
          const move=legal.find(([from,to])=>from===source&&to===i);
          const from='ABC'[i];
          return button(<><span><strong>{from}</strong> · {track.length}/{p.capacities[i]}</span>
            <span className="fresh-train">{route(track,!readOnly&&source===i)}{move&&
              <span className="fresh-wagon fresh-wagon-preview" style={{'--wagon':colors[proposed]}}>+{proposed+1}</span>}</span></>,()=>{
            if(source===i){setPick(null);return;}
            if(source===null){setPick(i);return;}
            if(move)apply(move);
          },{key:i,disabled:readOnly||(source===null?!legal.some(([a])=>a===i):source!==i&&!move),
            'aria-pressed':!readOnly&&source===i,'data-pour':Boolean(move),
            'aria-label':t('Braut ','Track ')+from+', '+(track.length?track.map(n=>n+1).join(', '):t('auð','empty'))+(move?t(', tekur við vagni ',', accepts wagon ')+(proposed+1):'')});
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

