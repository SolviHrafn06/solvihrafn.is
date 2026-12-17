'use client';

import {useMemo,useState} from 'react';
import {useLocale,useCopy} from '../site-locale';
import {GiveUp,SolutionReveal} from '../daily-ui';
import {useDailyRound} from '../daily-fifty/shared';
import {hundredWordIds} from './catalog.mjs';
import {puzzleFor,applySwitches,fenceInfo,relayInfo,deepSolved} from './puzzles.mjs';
import {canReachFinish,legalMoves} from './routes.mjs';
import './hundred.css';

function Graphic({label}){
  if(typeof label!=='object')return label;

  const {size,cells,coordinates}=label,k=13,p=coordinates?14:1;
  return <svg className="hundred-shape" viewBox={'0 0 '+(size*k+p+1)+' '+(size*k+p+1)} role="img" aria-label={cells.map(i=>'ABCD'[i%size]+(1+Math.floor(i/size))).join(', ')}>
    {coordinates&&Array.from({length:size},(_,i)=><g key={i} fontSize="7" fontFamily="system-ui" fill="currentColor"><text x={p+k*i+4} y="10">{'ABCD'[i]}</text><text x="4" y={p+k*i+9}>{i+1}</text></g>)}
    {Array.from({length:size**2},(_,i)=><rect key={i} width="11" height="11" rx="2" x={p+i%size*k} y={p+Math.floor(i/size)*k} fill="currentColor" opacity={cells.includes(i)?1:.13}/>)}
  </svg>;
}

// Walking distance from the antenna, matching the generator: four directions, walls block.
export function signalDepths(tiles,size=5){
  const depth=tiles.map(()=>-1),start=tiles.indexOf('📡'),queue=[start];depth[start]=0;
  for(let j=0;j<queue.length;j++){
    const i=queue[j];
    for(const k of [i>=size?i-size:-1,i<size*(size-1)?i+size:-1,i%size?i-1:-1,i%size<size-1?i+1:-1])
      if(k>=0&&depth[k]<0&&tiles[k]!=='▧'){depth[k]=depth[i]+1;queue.push(k);}
  }
  return depth;
}
const Antenna=()=><svg className="signal-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 11 8.5 21.5M12 11l3.5 10.5M9.6 18h4.8M7.5 21.5h9"/><circle cx="12" cy="9" r="1.7"/><path d="M8.4 5.6a5 5 0 0 0 0 6.8M15.6 5.6a5 5 0 0 1 0 6.8M5.6 3a8.8 8.8 0 0 0 0 12M18.4 3a8.8 8.8 0 0 1 0 12"/></svg>;
function SignalBoard({p,t,picks,done,onToggle,solution=false}){
  const depth=signalDepths(p.tiles,p.size),range=depth[p.answer[0]];
  return <div className="signal-board" data-solution={solution}><Grid tiles={p.tiles} size={p.size}>{(v,i)=>{
    const label=t('Reitur ','Square ')+square(i);
    if(v==='📡')return <span key={i} className="hundred-cell" data-kind="antenna" aria-label={label+' · '+t('loftnet','antenna')}><Antenna/></span>;
    if(v==='▧')return <span key={i} className="hundred-cell" data-wall="true" aria-label={label+' · '+t('veggur','wall')}/>;
    if(solution){const hit=depth[i]===range;
      return <span key={i} className="hundred-cell" data-selected={hit} aria-label={label+' · '+(depth[i]<0?t('næst ekki','unreachable'):depth[i]+t(' skref',depth[i]===1?' step':' steps'))}>{depth[i]>0&&<b className="signal-depth">{depth[i]}</b>}</span>;}
    const on=picks.includes(i);
    return <button key={i} type="button" className="hundred-cell" disabled={done} data-selected={on} aria-pressed={on} aria-label={label} onClick={()=>onToggle(i)}>{on&&<span className="signal-ping" aria-hidden="true"/>}</button>;
  }}</Grid></div>;
}

// Mirror Grid: the pattern and your half share one board, split by the mirror line.
export const mirrorPartner=(i,size=3)=>Math.floor(i/size)*size+size-1-i%size;
function MirrorBoard({p,t,picks,done,onToggle,solution=false}){
  const [hover,setHover]=useState(-1);
  const pattern=p.clues[0].tiles,size=p.size,rows=pattern.length/size,partner=hover<0?-1:mirrorPartner(hover,size);
  const name=i=>t('Röð ','Row ')+(Math.floor(i/size)+1)+t(', dálkur ',', column ')+(i%size+1);
  const cells=[];
  for(let row=0;row<rows;row++){
    for(let col=0;col<size;col++){const i=row*size+col,on=pattern[i]==='■';
      cells.push(<span key={'l'+i} className="mirror-cell" data-side="pattern" data-on={on} data-partner={i===partner}
        aria-label={t('Mynstur, ','Pattern, ')+name(i)+(on?t(', fyllt',', filled'):'')}/>);}
    cells.push(<span key={'s'+row} className="mirror-seam" aria-hidden="true"/>);
    for(let col=0;col<size;col++){const i=row*size+col,on=solution?p.answer.includes(i):picks.includes(i);
      cells.push(solution||done
        ?<span key={'r'+i} className="mirror-cell" data-side="yours" data-on={on} aria-label={t('Þitt borð, ','Your board, ')+name(i)+(on?t(', merkt',', marked'):'')}/>
        :<button key={'r'+i} type="button" className="mirror-cell" data-side="yours" data-on={on} aria-pressed={on}
          aria-label={t('Þitt borð, ','Your board, ')+name(i)} onClick={()=>onToggle(i)}
          onPointerEnter={()=>setHover(i)} onPointerLeave={()=>setHover(-1)} onFocus={()=>setHover(i)} onBlur={()=>setHover(-1)}/>);}
  }
  return <div className="mirror-board" data-solution={solution} style={{'--columns':size}}>
    <div className="mirror-heads" aria-hidden="true"><span>{t('Mynstur','Pattern')}</span><span>{t('Þitt borð','Your board')}</span></div>
    <div className="mirror-grid">{cells}</div>
  </div>;
}

function Grid({tiles,size,children}){
  return <div className="hundred-grid" style={{'--columns':size}}>{tiles.map((tile,i)=>children(tile,i))}</div>;
}
function StaticGrid({tiles,size,t,marked=[]}){
  return <Grid tiles={tiles} size={size}>{(v,i)=><span className="hundred-cell" data-selected={marked.includes(i)} key={i} aria-label={t('Reitur ','Square ')+(i+1)+(v?' '+v:'')}>{v}</span>}</Grid>;
}


const deepModes=['mosaic','switches','garden','relays','ring'];
const list=n=>Array.from({length:n},(_,i)=>i);
const tone=[['Kórall','Coral','●'],['Mosagrænn','Moss','▲'],['Blár','Blue','◆'],['Gull','Gold','■'],['Fjólublár','Plum','✦']];
const square=i=>'ABCDE'[i%5]+(1+Math.floor(i/5));
const blankSwitches=()=>Array(5).fill(false);
function DeductionRound({p,run,t}){
  const [brush,setBrush]=useState(0),[notice,setNotice]=useState(''),[focus,setFocus]=useState(false);
  const initial=p.mode==='mosaic'?{fill:p.givens}:p.mode==='switches'?{rows:blankSwitches(),cols:blankSwitches()}:p.mode==='ring'?{order:[p.tiles[0]]}:{cells:[]};
  const current=run.value.puzzleVersion===2,v=current?run.value:initial,status=current?run.status:'new',done=status==='ended'||status==='solved';
  const save=(next,won=false)=>{run.save({...next,puzzleVersion:2},won?'solved':'started');setNotice('');};
  const toggle=(a,i)=>a.includes(i)?a.filter(x=>x!==i):[...a,i];
  const options={mosaic:t('Fimm tákn, ekkert tvítekið','Five symbols. No repeats.'),switches:t('Náðu réttu mynstri','Restore the pattern'),
    garden:t('Hafðu öll blómin innan girðingar','Keep every flower inside'),relays:t('Tvær stöðvar tengja öll húsin','Two relays. Every outpost.'),ring:t('Síðasta talan tengist þeirri fyrstu','The last tile joins the first')};
  let details,play,solution,feedback;
  if(p.mode==='mosaic'){
    details=t('Hvert tákn kemur einu sinni fyrir í hverri röð og hverjum dálki. Veldu tákn og síðan reit; ýttu aftur til að fjarlægja það.','Each symbol appears once in every row and column. Pick a symbol, then a tile; tap again to erase it.');
    const draw=(fill,staticBoard=false)=><Grid tiles={fill} size={5}>{(b,i)=>{
      const locked=p.givens[i]>=0,dupe=b>=0&&fill.some((w,j)=>i!==j&&w===b&&(j%5===i%5||Math.floor(j/5)===Math.floor(i/5)));
      const props={className:'hundred-cell deduction-mosaic','data-color':b,'data-locked':locked,'data-conflict':dupe,'aria-label':square(i)+' · '+(b<0?t('Auður','Empty'):t(...tone[b].slice(0,2)))};
      const icons=<>{b<0?'·':tone[b][2]}{dupe&&<small aria-hidden="true">!</small>}</>;
      return staticBoard?<span key={i} {...props}>{icons}</span>:<button key={i} {...props} type="button" disabled={done||locked} onClick={()=>{const fill=[...v.fill];fill[i]=b===brush?-1:brush;save({fill});}}>{icons}</button>;
    }}</Grid>;
    const filled=v.fill.filter(x=>x>=0).length;
    play=<><div className="deduction-toolbox" role="group" aria-label={t('Tákn','Symbols')}>{tone.map(([is,en,s],i)=><button key={en} className="deduction-palette" type="button" data-color={i} aria-label={t(is,en)} aria-pressed={brush===i} disabled={done} onClick={()=>setBrush(i)}>{s}</button>)}</div><div className="deduction-board">{draw(v.fill)}</div><p className="deduction-readout">{filled}/25 {t('reitir fylltir','tiles filled')} · {t('Punktur merkir fastan reit.','A dot marks a given tile.')}</p></>;
    solution=<div className="deduction-board">{draw(p.answer,true)}</div>;
    feedback=filled<25?t('Það eru enn auðir reitir.','There are still empty tiles.'):t('Eitthvert tákn kemur tvisvar fyrir í röð eða dálki.','A row or column still repeats a symbol.');
  }else if(p.mode==='switches'){
    details=t('Rofi snýr við öllum ljósum í sinni röð eða dálki. Ýttu aftur til að slökkva á rofanum.','A switch reverses every light in its row or column. Tap it again to undo it.');
    const current=applySwitches(p.source,v.rows,v.cols),matches=current.filter((b,i)=>b===p.target[i]).length;
    const grid=(a,show=false)=><Grid tiles={a} size={5}>{(b,i)=><span key={i} className="hundred-cell deduction-indicator" data-lit={b} data-match={show&&b===p.target[i]} aria-label={square(i)+' · '+(b?t('Kveikt','On'):t('Slökkt','Off'))}>{b?'●':'·'}</span>}</Grid>;
    const switches=(key,letters)=><div className={letters?'deduction-colswitch':'deduction-rowswitch'}>{v[key].map((b,i)=><button key={i} type="button" disabled={done} aria-pressed={b} aria-label={(letters?t('Dálkur ','Column '):t('Röð ','Row '))+(letters?'ABCDE'[i]:i+1)} onClick={()=>save({...v,[key]:v[key].map((b,j)=>i===j?!b:b)})}>{letters?'ABCDE'[i]:i+1}</button>)}</div>;
    play=<div className="deduction-switchpair"><figure className="deduction-target"><figcaption>{t('Markmið','Target')}</figcaption>{grid(p.target)}</figure><figure className="deduction-live"><figcaption>{t('Þitt borð','Your board')}</figcaption><div className="deduction-switchboard">{switches('cols',true)}{switches('rows',false)}<div className="deduction-switchlights">{grid(current,true)}</div></div></figure><p className="deduction-readout">{matches}/25 {t('passa','match')} · {v.rows.filter(Boolean).length+v.cols.filter(Boolean).length} {t('rofar','switches')} · {t('Markmið: ','Goal: ')}{p.best}</p></div>;
    const selected=(a,letters)=>a.flatMap((b,i)=>b?[letters?'ABCDE'[i]:i+1]:[]).join(', ')||'–';
    solution=<><div className="deduction-board">{grid(p.target)}</div><p>{t('Raðir: ','Rows: ')}{selected(p.rows,false)} · {t('Dálkar: ','Columns: ')}{selected(p.cols,true)}</p></>;
    feedback=matches===25?t('Mynstrið passar, en færri rofar duga.','The pattern matches, but it takes fewer switches.'):t('Ljósin passa ekki enn.','Some lights still don’t match.');
  }else if(p.mode==='garden'||p.mode==='relays'){
    const garden=p.mode==='garden',info=garden?fenceInfo(p,v.cells):relayInfo(p,v.cells);
    details=garden?t('Veldu samhangandi reiti með öllum blómunum en engum steinum. Hver brún sem snýr út úr garðinum þarf girðingu.','Choose one connected patch containing every flower and no rocks. Each exposed edge needs a fence segment.'):t('Settu tvær stöðvar á hringa. Teldu skref lárétt og lóðrétt frá húsunum að næstu stöð, ekki á ská.','Put two relays on circles. Count sideways and vertical steps from each outpost to the nearest relay, not diagonals.');
    const draw=(cells,staticBoard=false)=><Grid tiles={list(25)} size={5}>{(_,i)=>{
      const marked=cells.includes(i),rock=garden&&p.rocks.includes(i),flower=garden&&p.flowers.includes(i),site=!garden&&p.sites.includes(i),post=!garden&&p.outposts.includes(i);
      const covered=post&&cells.some(j=>Math.abs(j%5-i%5)+Math.abs(Math.floor(j/5)-Math.floor(i/5))<=p.best);
      const edge=[i>=5?i-5:-1,i%5<4?i+1:-1,i<20?i+5:-1,i%5?i-1:-1];
      const content=garden?<>{rock?'▨':flower?'✿':null}{marked&&edge.map((n,j)=>cells.includes(n)?null:<i aria-hidden="true" key={j} data-edge={j}/>)}</>:marked?'✦':site?'◌':post?'⌂':'';
      const label=garden?(rock?t('Steinn','Rock'):flower?t('Blóm','Flower'):t('Gras','Grass')):(site?t('Stöðvarstæði','Relay site'):post?(covered?t('Tengt hús','Connected outpost'):t('Hús án sambands','Out of range')):t('Auður','Empty'));
      const props={className:'hundred-cell '+(garden?'deduction-garden':'deduction-relay'),'data-selected':marked,'data-rock':rock,'data-site':site,'data-covered':covered,'aria-label':square(i)+' · '+label};
      return staticBoard||(!garden&&!site)?<span key={i} {...props}>{content}</span>:<button key={i} {...props} type="button" disabled={done||rock||(!garden&&!marked&&cells.length>=2)} aria-pressed={marked} onClick={()=>save({cells:toggle(cells,i)})}>{content}</button>;
    }}</Grid>;
    play=<><div className="deduction-board">{draw(v.cells)}</div><p className="deduction-readout">{garden?<>{info.covers}/{p.flowers.length} {t('blóm','flowers')} · {info.cost} {t('girðingarbil','fence segments')} · {t('Markmið: ','Goal: ')}{p.best}</>:<>{v.cells.length}/2 {t('stöðvar','relays')} · {info.covered}/{p.outposts.length} {t('hús tengd','in range')} · {t('Drægni: ','Range: ')}{p.best}</>}</p></>;
    solution=<><div className="deduction-board">{draw(p.answer,true)}</div><p>{garden?t('Stysta girðingin: ','Shortest fence: ')+p.best:t('Ein lausn: ','One solution: ')+p.answer.map(square).join(' + ')}</p></>;
    feedback=garden?(info.covers<p.flowers.length?t('Öll blómin verða að vera innan girðingar.','Put every flower inside the fence.'):!info.connected?t('Garðurinn þarf að vera í einu lagi.','The garden must be one connected patch.'):t('Prófaðu að stytta girðinguna.','Try shortening the fence.')):v.cells.length<2?t('Veldu tvö stöðvarstæði.','Choose two relay sites.'):t('Sum húsin eru enn utan drægni.','Some outposts are still out of range.');
  }else{
    details=t('Summa tveggja samliggjandi talna verður að vera frumtala, líka síðasta og fyrsta talan. Ýttu á reit til að taka hann og þá sem fylgja honum úr hringnum.','Every pair of neighbors must add up to a prime, including the last and first tiles. Tap a tile to take it and the tiles after it off the ring.');
    const where=[[50,10],[85,30],[85,70],[50,90],[15,70],[15,30]];
    const ring=(order,staticBoard=false)=><div className="deduction-ring" role="group" aria-label={t('Frumtöluhringur','Prime ring')}><svg viewBox="0 0 100 100" aria-hidden="true">{where.map(([x1,y1],i)=>{const j=(i+1)%6,[x2,y2]=where[j];return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} data-link={i<order.length&&j<order.length?(p.primes.includes(order[i]+order[j])?'good':'bad'):'open'}/>;})}</svg>
      {where.map(([x,y],i)=>{const props={className:'deduction-slot','data-fixed':i===0,'data-empty':i>=order.length,style:{left:x+'%',top:y+'%'},'aria-label':t('Sæti ','Slot ')+(i+1)+(order[i]?' · '+order[i]:'')};
      return staticBoard||i===0||i>=order.length?<span key={i} {...props}>{order[i]??'·'}</span>:<button key={i} {...props} type="button" disabled={done} onClick={()=>save({order:order.slice(0,i)})}>{order[i]}</button>;})}</div>;
    play=<>{ring(v.order)}<div className="deduction-toolbox">{p.tiles.filter(n=>!v.order.includes(n)).map(n=><button className="fifty-btn" type="button" key={n} disabled={done} onClick={()=>save({order:[...v.order,n]})}>{n}</button>)}</div><details className="deduction-primes"><summary>{t('Frumtölur í þessari þraut','Prime numbers for this puzzle')}</summary><p>{p.primes.join(', ')}</p></details></>;
    solution=<>{ring(p.answer,true)}<p>{p.answer.map((b,i)=>b+p.answer[(i+1)%6]).join(' · ')}</p></>;
    feedback=v.order.length<6?t('Settu allar tölurnar í hringinn.','Put all six tiles on the ring.'):t('Rauðu tengingarnar gefa ekki frumtölu.','The red links don’t add up to a prime.');
  }
  return <section className="fifty-panel hundred-round deduction-round"><h2>{options[p.mode]}</h2><p className="hundred-note">{details}</p>{play}
    {!done&&<div className="fifty-actions"><button type="button" className="fifty-btn" data-primary="true" onClick={()=>deepSolved(p,v)?save(v,true):setNotice(feedback)}>{t('Athuga','Check')}</button><button type="button" className="fifty-btn" onClick={()=>save(initial)}>{t('Byrja upp á nýtt','Reset')}</button><GiveUp onConfirm={()=>{setFocus(true);setNotice('');run.save({...v,puzzleVersion:2},'ended');}}/></div>}
    <p className="hundred-status" role="status">{status==='solved'?t('Þrautin leyst!','Puzzle solved!'):notice}</p>{status==='ended'&&<SolutionReveal focus={focus}>{solution}</SolutionReveal>}</section>;
}

export default function HundredRound({id,day}){
  const t=useCopy(), locale=useLocale(), is=locale==='is';
  const generated=useMemo(()=>puzzleFor(id,day,is),[id,day,is]);
  const initial=generated.mode==='route'?{steps:[]}:id==='compound'?{picks:[],misses:0,deck:2}:{picks:[],misses:0};
  const run=useDailyRound(id,day,initial,{separateLanguage:hundredWordIds.includes(id)});
  const legacy=id==='compound'&&run.value.deck!==2;
  const p=useMemo(()=>legacy?puzzleFor(id,day,is,true):generated,[legacy,id,day,is,generated]);
  const [notice,setNotice]=useState(''),[focus,setFocus]=useState(false),[hint,setHint]=useState(false),[typed,setTyped]=useState('');
  if(!run.ready)return <p role="status">{t('Hleð þraut…','Loading puzzle…')}</p>;
  if(deepModes.includes(p.mode))return <DeductionRound p={p} run={run} t={t}/>;
  const {status,value}=run, ended=status==='ended', solved=status==='solved', done=ended||solved;
  // A saved answer is an option index: keep using the deck that the player started with.
  const save=(next,result)=>run.save(id==='compound'?{...next,deck:legacy?1:2}:next,result);
  const update=(next,won=false)=>{save(next,won?'solved':'started');setNotice('');};
  let play,reveal,actions=null,stuck=false;
  if(p.mode==='quiz'){
    const index=Math.min(value.picks.length,p.questions.length-1), q=p.questions[index];
    const checked=value.wrong??[], typedGame=['word-trail','shared-letter'].includes(id);
    const choose=(i)=>{
      if(i!==q.correct){save({...value,wrong:typedGame?checked:[...checked,i],misses:value.misses+1},'started');setNotice(t('Ekki rétt. Prófaðu aftur.','Not quite. Try again.'));return;}
      update({picks:[...value.picks,i],misses:value.misses},index===p.questions.length-1);
      setTyped('');
      if(index<p.questions.length-1)setNotice(t('Rétt! Næsta spurning.','Correct! Next question.'));
    };
    play=<>
      <p className="hundred-counter">{t('Spurning','Question')} {index+1} / {p.questions.length} <span>· {t('Röng svör','Misses')}: {value.misses}</span></p>
      {id==='compound'&&index===0&&<p className="hundred-note">{t('Sama upphaf passar í bæði orðin. Til dæmis: eld + hús = eldhús og eld + fjall = eldfjall.','One beginning completes both words. For example: bed + room = bedroom and bed + time = bedtime.')}</p>}
      <div className="hundred-prompt" aria-live="polite"><Graphic label={q.prompt}/></div>
      {q.note&&<p className="hundred-note">{q.note}</p>}
      {typedGame?<form className="hundred-entry" onSubmit={e=>{
        e.preventDefault();
        if(!typed.trim())return;
        const normal=s=>s.trim().normalize('NFC').toLocaleLowerCase(locale);
        choose(normal(typed)===normal(q.answer)?q.correct:-1);
      }}><label>{t('Þitt svar','Your answer')} <input disabled={done} value={typed} maxLength={id==='shared-letter'?1:40} onChange={e=>setTyped(e.target.value)} autoComplete="off" autoCapitalize="none"/></label>
        <button type="submit" className="fifty-btn" disabled={done||!typed.trim()}>{t('Athuga','Check')}</button></form>:
      <div className="hundred-options">{q.options.map((label,i)=><button type="button" key={i}
        className="fifty-btn" disabled={done||checked.includes(i)} data-error={checked.includes(i)}
        aria-pressed={solved&&i===q.correct} onClick={()=>choose(i)}><Graphic label={label}/></button>)}</div>}
    </>;
    reveal=<ol className="hundred-answers">{p.questions.map((item,i)=><li key={i}><Graphic label={item.prompt}/><span aria-hidden="true"> → </span><strong><Graphic label={id==='compound'?item.prompt.replaceAll('___',item.answer):item.answer}/></strong></li>)}</ol>;
  }else if(p.mode==='mark'){
    const picks=value.picks;
    if(id==='signal-range'){
      const range=signalDepths(p.tiles,p.size)[p.answer[0]];
      play=<>
        <div className="board-readouts"><span><small>{t('Drægni','Range')}</small><strong>{range} {t('skref','steps')}</strong></span><span><small>{t('Merktir reitir','Marked')}</small><strong>{picks.length}</strong></span></div>
        <p className="signal-rule">{t('Merktu hvern reit sem er nákvæmlega svona mörg skref frá loftnetinu eftir stystu leið. Farðu upp, niður eða til hliðar, aldrei á ská eða gegnum vegg.','Mark every square exactly this many steps from the antenna by the shortest route. Move up, down or sideways, never diagonally or through a wall.')}</p>
        <SignalBoard p={p} t={t} picks={picks} done={done} solution={solved} onToggle={i=>update({picks:picks.includes(i)?picks.filter(j=>j!==i):[...picks,i]})}/>
        <p className="route-legend"><span><i className="signal-key" data-kind="antenna"/>{t('Loftnet','Antenna')}</span><span><i className="signal-key" data-kind="wall"/>{t('Veggur','Wall')}</span><span><i className="signal-key" data-kind="ping"/>{t('Merktur reitur','Marked square')}</span></p>
      </>;
    }else if(id==='mirror-grid'){
      play=<>
        <div className="board-readouts"><span><small>{t('Til að merkja','To mark')}</small><strong>{p.answer.length}</strong></span><span><small>{t('Merktir reitir','Marked')}</small><strong>{picks.length}</strong></span></div>
        <MirrorBoard p={p} t={t} picks={picks} done={done} solution={solved} onToggle={i=>update({picks:picks.includes(i)?picks.filter(j=>j!==i):[...picks,i]})}/>
      </>;
    }else play=<>
      {p.note&&<p className="hundred-note">{p.note}</p>}
      <p className="hundred-counter">{picks.length} {t('merktir reitir','squares marked')}</p>
      <div className={'hundred-boards'+(id==='mirror-grid'?' mirror-pair':'')+(id==='intersection'?' three-clues':'')}>
        {p.clues.map((board,i)=><figure key={i}><figcaption>{t('Mynstur','Pattern')} {p.clues.length>1?i+1:''}</figcaption><StaticGrid {...board} t={t}/></figure>)}
        <figure><figcaption>{t('Þitt borð','Your board')}</figcaption>
          <Grid tiles={p.tiles} size={p.size}>{(v,i)=><button type="button" key={i} className="hundred-cell" disabled={done||v==='▧'}
            aria-label={t('Reitur ','Square ')+(i+1)+(v?' '+v:'')} data-wall={v==='▧'} data-selected={picks.includes(i)} aria-pressed={picks.includes(i)}
            onClick={()=>update({picks:picks.includes(i)?picks.filter(j=>j!==i):[...picks,i]})}>{v||'·'}</button>}</Grid>
        </figure>
      </div>
    </>;
    actions=<button type="button" className="fifty-btn" data-primary="true" disabled={done} onClick={()=>{
      if(picks.length===p.answer.length&&p.answer.every(i=>picks.includes(i))) update(value,true);
      else setNotice(t('Ekki alveg. Athugaðu reitina aftur.','Not quite. Check the marked squares.'));
    }}>{t('Athuga','Check')}</button>;
    reveal=id==='mirror-grid'?<div className="hundred-solution"><MirrorBoard p={p} t={t} picks={[]} done solution/></div>:id==='signal-range'?<div className="hundred-solution"><p>{t('Tölurnar sýna fjölda skrefa frá loftnetinu.','Each number is the walking distance from the antenna.')}</p><SignalBoard p={p} t={t} picks={[]} done solution/></div>:<div className="hundred-solution"><StaticGrid {...p} t={t} marked={p.answer}/></div>;
  }else{
    const {steps}=value,from=steps.at(-1)?.to??p.start, legal=legalMoves(p,from);
    const tokens={'knight-route':'♞','rook-route':'♜','bishop-route':'♝','ice-slide':'●'};
    const visited=[p.start,...steps.map(s=>s.to)];
    stuck=!done&&steps.length>0&&!canReachFinish(p,from);
    play=<div className="route-play"><div className="board-readouts" aria-live="polite"><span><small>{t('Leikir','Moves')}</small><strong>{steps.length}</strong></span><span><small>{t('Stysta leið','Shortest')}</small><strong>{p.path.length}</strong></span></div>
      <div className="route-board">
      <Grid size={p.size} tiles={p.labels}>{(_,i)=>{
        const move=legal.find(m=>m.click===i), goal=i===p.end, current=i===from, wall=p.walls.includes(i);
        const terrain=id==='color-hop'?p.values[i]:undefined;
        const tileLabel=terrain!==undefined?[t('Blár','Blue'),t('Gulur','Yellow'),t('Fjólublár','Purple')][terrain]:p.labels[i];
        const mark=goal?'⚑':current&&tokens[id]?tokens[id]:current?'●':'';
        const clue=id==='color-hop'?['◆','■','●'][terrain]:p.labels[i];
        return <button type="button" className="hundred-cell" key={i} disabled={done||p.walls.includes(i)}
          aria-label={[(t('Röð ','Row ')+(Math.floor(i/p.size)+1)+t(', dálkur ',', column ')+(i%p.size+1)),current?t('Þú ert hér','Current square'):'',goal?t('Mark','Finish'):'',!done&&hint&&move?t('Má færa hingað','Legal destination'):'',tileLabel].filter(Boolean).join(' · ')}
          data-wall={wall} data-current={current} data-legal={!done&&hint&&Boolean(move)} data-selected={visited.includes(i)} data-goal={goal} data-terrain={terrain} data-shade={(Math.floor(i/p.size)+i%p.size)%2}
          onClick={()=>{if(!move){setNotice(t('Þangað kemstu ekki í þessum leik.','That square isn’t reachable in one move.'));return;}update({steps:[...steps,move]},move.to===p.end);}}>{!wall&&<>{mark&&<span className="route-mark" aria-hidden="true">{mark}</span>}{clue&&<span className="route-clue" aria-hidden="true">{clue}</span>}</>}</button>;
      }}</Grid></div>{id==='color-hop'&&<p className="route-legend">{t('Röðin','Color order')}: <span>◆ {t('blár','blue')}</span> → <span>■ {t('gulur','yellow')}</span> → <span>● {t('fjólublár','purple')}</span> ↻</p>}</div>;
    actions=<><button type="button" className="fifty-btn" disabled={done||!steps.length} onClick={()=>update({steps:steps.slice(0,-1)})}>{t('Afturkalla','Undo')}</button><button type="button" className="fifty-btn" disabled={done} aria-pressed={hint} onClick={()=>setHint(!hint)}>{hint?t('Fela löglega leiki','Hide legal moves'):t('Sýna löglega leiki','Show legal moves')}</button></>;
    reveal=<div className="hundred-solution"><StaticGrid size={p.size} t={t} tiles={p.labels.map((label,i)=>{
      const slot=p.path.findIndex(s=>s.to===i);
      const enter=p.path.findIndex(s=>s.click===i&&s.to!==i);
      return i===p.start?'0':slot>=0?(slot+1)+(label?' '+label:''):enter>=0?(enter+1)+'↪'+label:p.walls.includes(i)?'▧':label||'·';
    })} marked={[p.start,...p.path.flatMap(m=>[m.click,m.to])]}/>{id==='portal-route'&&<p>{t('Örin sýnir hvar þú ferð inn í gáttina.','The arrow marks where you enter a portal.')}</p>}</div>;
  }
  return <section className={'fifty-panel hundred-round'+(p.mode==='route'?' route-round':'')+(id==='signal-range'?' signal-round':'')+(id==='mirror-grid'?' mirror-round':'')}>
    {play}
    <div className="fifty-actions">{actions}
      {!done&&p.mode!=='quiz'&&<button type="button" className="fifty-btn" onClick={()=>update(initial)}>{t('Byrja upp á nýtt','Reset')}</button>}
      {!done&&<GiveUp onConfirm={()=>{setFocus(true);save(value,'ended');setNotice('');}}/>}
    </div>
    {id==='knight-route'&&!done&&!value.steps.length&&<p className="route-legend">{t(
      'Riddarinn fer tvo reiti í eina átt og einn til hliðar. Hann má hoppa yfir veggi en ekki lenda á þeim.',
      'The knight jumps two squares in one direction and one to the side. It can jump over walls but can’t land on them.')}</p>}
    <p className="hundred-status" role="status">{solved?(p.mode==='quiz'?t('Klárað! Röng svör: ','Finished! Wrong answers: ')+value.misses:p.mode==='route'?(value.steps.length===p.path.length?t('Stysta leið!','Shortest route!'):t('Þrautin leyst. Þú getur stytt leiðina í næstu þraut.','Puzzle solved. You reached the flag.')):t('Vel gert, þú leystir þrautina!','Puzzle solved!')):stuck?t('Héðan kemstu ekki að fánanum. Afturkallaðu síðasta leik.','There’s no route to the flag from here. Undo your last move.'):notice}</p>
    {(ended||(id==='knight-route'&&solved&&value.steps.length>p.path.length))&&<SolutionReveal focus={focus}>{reveal}</SolutionReveal>}{solved&&p.mode==='quiz'&&<details className="hundred-review"><summary>{t('Skoða svörin','Review answers')}</summary>{reveal}</details>}
  </section>;
}

