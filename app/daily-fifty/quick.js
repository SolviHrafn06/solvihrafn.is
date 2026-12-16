'use client';

import {useMemo,useRef,useState} from 'react';
import {useCopy,useLocale} from '../site-locale';
import {gamesFor} from '../daily-catalog';
import {DailyShare,GiveUp,NextDaily,SolutionReveal} from '../daily-ui';
import {useDailyRound} from './shared';
import {Flag} from './quick-flags';
import {directions,pipes,pipeFlow,pipeBoard,warehouse,warehouseMove,warehouseWon,warehouseWidth,crateDestinations,tangram,rotateShape,turnsToFit,wordSearch,foundWord,wordLine,flagQuiz,countries} from './quick.mjs';
import './quick.css';

const done=status=>status==='solved'||status==='ended';
const squareName=(i,width)=>'ABCDEFGHIJ'[i%width]+(Math.floor(i/width)+1);
const wordLinePoints=points=>points.map(p=>p.join(',')).join(' ');

function Finish({id,day,status,text}){
  const t=useCopy(),locale=useLocale();
  const game=gamesFor(locale).find(x=>x.id===id);
  if(!done(status)) return null;
  const label=text || (status==='solved'?t('Leyst!', 'Solved!'):t('Þraut lokið', 'Round finished'));
  return <div className="fifty-panel quick-result">
    <strong role="status">{label}</strong>
    <div className="fifty-actions">
      {game&&<DailyShare value={game.name+' · '+day+'\n'+label+'\n\nhttps://solvihrafn.is'+game.href}/>}
      <NextDaily current={id}/>
    </div>
  </div>;
}
function Reset({changed,onClick}) {
  const t=useCopy();
  return <button type="button" className="fifty-btn" disabled={!changed} onClick={onClick}>{t('Byrja upp á nýtt','Restart')}</button>;
}
function Steps({step,total,change}) {
  const t=useCopy();
  return <div className="fifty-actions quick-steps">
    <button type="button" className="fifty-btn" disabled={step<=0} onClick={()=>change(step-1)}>{t('Til baka','Previous')}</button>
    <button type="button" className="fifty-btn" disabled={step>=total} onClick={()=>change(step+1)}>{t('Næsta skref','Next step')}</button>
    <span role="status">{step}/{total}</span>
  </div>;
}

function Pipes({id,day}) {
  const t=useCopy(),p=useMemo(()=>pipes(day),[day]),start=[];
  const {value,status,ready,save}=useDailyRound(id,day,start);
  const [reveal,setReveal]=useState(false);
  const ended=status==='ended';
  const board=ended?p.answer:pipeBoard(p,value);
  const flow=pipeFlow(board,p.source);
  const labels=[t('upp','up'),t('hægri','right'),t('niður','down'),t('vinstri','left')];
  function turn(i){
    if(!ready||done(status)||i===p.source)return;
    const rotations=Array.from(p.tiles,(_,j)=>j===i?(value[j]??0)+1:(value[j]??0));
    save(rotations,pipeFlow(pipeBoard(p,rotations),p.source).won?'solved':'started');
  }
  return <>
    {ended&&<SolutionReveal focus={reveal}><p>{t('Svona tengjast allar pípurnar við vatnsbólið.', 'Here’s how every pipe connects to the source.')}</p></SolutionReveal>}
    <div className="fifty-panel">
      <p className="fifty-feedback quick-meter" role="status">{flow.wet.size}/{board.length} {t('tengdar','connected')} · {t('Lekar','Leaks')} {flow.leaks.length}</p>
      <div className="quick-pipes" data-started={status!=='new'} role="group" aria-label={t('Pípulagnir','Pipe network')}>
        {board.map((mask,i)=>{
          const source=i===p.source,wet=flow.wet.has(i);
          const leaks=flow.leaks.filter(l=>l.at===i);
          const initial=ended?mask:p.tiles[i];
          return <button type="button" key={i} className="quick-pipe" data-wet={wet} data-source={source}
            disabled={!ready||done(status)||source} onClick={()=>turn(i)}
            aria-label={squareName(i,5)+': '+(source?t('vatnsból','source'):labels.filter((_,d)=>mask&(1<<d)).join(', '))+
              (leaks.length?t(', leki ', ', leak ')+leaks.map(l=>labels[l.dir]).join(', '):'')}>
            <svg viewBox="0 0 40 40" aria-hidden="true"><g className="quick-pipe-art" style={{transform:'rotate('+((ended?0:value[i]??0)*90)+'deg)'}}>
              {[0,1,2,3].filter(d=>initial&(1<<d)).map(dir=><path key={dir} d="M20 20V0" transform={'rotate('+90*dir+' 20 20)'}/>)}
              <circle cx="20" cy="20" r={source?6:4}/>
            </g>{leaks.map(({dir})=><circle key={dir} className="quick-leak" cx="20" cy="4" r="3" fill="#b14339" stroke="#fff" transform={'rotate('+90*dir+' 20 20)'}/>)}</svg>
          </button>;
        })}
      </div>
      {!done(status)&&<div className="fifty-actions"><Reset changed={value.length>0} onClick={()=>save(start,'new')}/><GiveUp disabled={!ready} onConfirm={()=>{setReveal(true);save(value,'ended');}}/></div>}
    </div>
    <Finish id={id} day={day} status={status}/>
  </>;
}

function Sokoban({id,day}) {
  const t=useCopy(),p=useMemo(()=>warehouse(day),[day]),start=[p.initial];
  const {value,status,ready,save}=useDailyRound(id,day,start);
  const [step,setStep]=useState(0),[reveal,setReveal]=useState(false),[blocked,setBlocked]=useState(false);
  const ended=status==='ended';
  const position=ended?p.solution.slice(0,step).reduce((s,d)=>warehouseMove(p,s,d),p.initial):value.at(-1);
  const reachable=useMemo(()=>crateDestinations(p),[p]);
  const trapped=position.boxes.some(i=>!reachable.has(i));
  const move=(d)=>{
    if(!ready||done(status))return;
    const next=warehouseMove(p,position,d);
    if(next===position){setBlocked(true);return;}
    setBlocked(false);save([...value,next],warehouseWon(p,next)?'solved':'started');
  };
  const xy=i=>'translate('+(i%warehouseWidth*100)+'%,'+(Math.floor(i/warehouseWidth)*100)+'%)';
  const labels=[t('Upp','Up'),t('Hægri','Right'),t('Niður','Down'),t('Vinstri','Left')];
  return <>
    {ended&&<SolutionReveal focus={reveal}><p>{t('Frá upphafsstöðu:', 'From the starting position:')} {!warehouseWon(p,position)&&p.solution[step]!==undefined&&directions[p.solution[step]].arrow}</p><Steps step={step} total={p.solution.length} change={setStep}/></SolutionReveal>}
    <div className="fifty-panel" onKeyDown={e=>{if(e.target.closest('dialog'))return;const d=directions.findIndex(item=>item.key===e.key);if(d>=0&&!done(status)){e.preventDefault();move(d);}}}>
      <div className="quick-warehouse" tabIndex={done(status)?-1:0} role="group" aria-label={t('Vöruhús. Notaðu örvatakkana.','Warehouse. Use the arrow keys.')}>
        {Array.from({length:42},(_,i)=><span key={i} className="quick-floor" data-wall={p.walls.includes(i)} data-goal={p.goals.includes(i)} aria-hidden="true"/>)}
        {position.boxes.map((i,box)=><span aria-hidden="true" key={box} className="quick-token quick-crate" data-goal={p.goals.includes(i)} style={{transform:xy(i)}}><span>{reachable.has(i)?'▧':'×'}</span></span>)}
        <span aria-hidden="true" className="quick-token quick-player" style={{transform:xy(position.player)}}><span>●</span></span>
      </div>
      <p className="fifty-feedback quick-meter" role="status">{trapped?t('Kassi merktur × kemst ekki á markreit. Afturkallaðu ýtinguna.','A crate marked × can’t reach any target. Undo the push.'):
        <>{(blocked&&!ended?t('Leiðin er lokuð. ', 'That way is blocked. '):'')+p.goals.filter(i=>position.boxes.includes(i)).length}/{p.goals.length} {t('kassar á sínum stað', 'crates on targets')}</>}</p>
      {!done(status)&&<>
        <div className="quick-arrows" role="group" aria-label={t('Færa','Move')}>{directions.map((d,i)=><button key={d.key} type="button" className="fifty-btn" disabled={!ready} aria-label={labels[i]} onClick={()=>move(i)}>{d.arrow}</button>)}</div>
        <div className="fifty-actions">
          <button type="button" className="fifty-btn" disabled={value.length<=1} onClick={()=>{setBlocked(false);save(value.slice(0,-1));}}>{t('Afturkalla','Undo')}</button>
          <Reset changed={value.length>1} onClick={()=>{setBlocked(false);save(start,'new');}}/>
          <GiveUp disabled={!ready} onConfirm={()=>{setReveal(true);save(value,'ended');}}/>
        </div>
      </>}
    </div>
    <Finish id={id} day={day} status={status}/>
  </>;
}

const pieceColors=['#196e78','#bc513e','#9b5a87','#ca8d2f','#417956','#4b629b','#775848'];
function Tangram({id,day}) {
  const t=useCopy(),p=useMemo(()=>tangram(day),[day]);
  const start={placed:{},turns:p.pieces.map(piece=>piece.turns)};
  const {value,status,ready,save}=useDailyRound(id,day,start);
  const [selected,setSelected]=useState(null),[message,setMessage]=useState(''),[reveal,setReveal]=useState(false),[guides,setGuides]=useState(false);
  const ended=status==='ended';
  const placed=ended?Object.fromEntries(p.pieces.map((piece,i)=>[piece.slot,i])):value.placed;
  const shapes=p.pieces.map((piece,i)=>rotateShape(piece.shape,value.turns[i]));
  const bounds=p.slots.flat(),w=Math.max(...bounds.map(p=>p[0])),h=Math.max(...bounds.map(p=>p[1]));
  function put(slot){
    if(!ready||done(status))return;
    if(Object.hasOwn(placed,slot)){
      const next={...placed},piece=next[slot];delete next[slot];
      save({...value,placed:next});setSelected(piece);setMessage(t('Kubbur tekinn upp.','Piece picked up.'));return;
    }
    if(selected===null){setMessage(t('Veldu fyrst kubb.','Pick a piece first.'));return;}
    const turns=turnsToFit(shapes[selected],p.slots[slot]);
    if(turns!==0){
      setMessage(turns===undefined?t('Þessi kubbur passar ekki hér. Veldu annan kubb.','This shape won’t fit here. Choose another piece.'):
        t('Snúðu kubbnum réttsælis um ','Rotate this piece clockwise by ')+turns*90+'°.');return;
    }
    const next={...placed,[slot]:selected};
    save({...value,placed:next},Object.keys(next).length===7?'solved':'started');
    setSelected(null);setMessage(t('Kubbur kominn á sinn stað.','Piece placed.'));
  }
  function rotate(){
    if(selected===null||!ready||done(status))return;
    save({...value,turns:value.turns.map((turn,i)=>i===selected?(turn+1)%4:turn)});setMessage(t('Kubbur snerist um 90°.','Piece turned 90°.'));
  }
  const onSlotKey=(event,i)=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();put(i);}};
  return <>
    {ended&&<SolutionReveal focus={reveal}><p>{t('Hér eru allir kubbarnir á sínum stað.', 'Here’s where all the pieces fit.')}</p></SolutionReveal>}
    <div className="fifty-panel">
      <p className="fifty-feedback quick-meter" role="status">{Object.keys(placed).length}/7 {t('kubbar komnir á sinn stað','pieces placed')}</p>
      <svg className="quick-tangram" data-guides={guides} viewBox={[-.35,-.35,w+.7,h+.7].join(' ')} role="group" aria-label={t('Mynd sem kubbarnir eiga að fylla','Shape to fill')}>
        {p.slots.map((points,i)=><polygon role={done(status)?undefined:'button'} tabIndex={done(status)?undefined:0}
          aria-label={t('Svæði ','Space ')+(i+1)+(Object.hasOwn(placed,i)?t(', fyllt',', filled'):'')} key={i}
          points={wordLinePoints(points)} fill={Object.hasOwn(placed,i)?pieceColors[placed[i]]:'#dfdacc'} onKeyDown={e=>onSlotKey(e,i)} onClick={()=>put(i)} data-filled={Object.hasOwn(placed,i)}/>)}
        {!done(status)&&p.slots.map((points,i)=>!Object.hasOwn(placed,i)&&<circle key={'target'+i} className="quick-slot-target" aria-hidden="true" r=".18"
          cx={points.reduce((sum,p)=>sum+p[0],0)/points.length} cy={points.reduce((sum,p)=>sum+p[1],0)/points.length}/>)}
      </svg>
      {!done(status)&&<>
        <div className="quick-pieces" role="group" aria-label={t('Lausir kubbar','Loose pieces')}>
          {shapes.map((shape,i)=><button key={i} type="button" disabled={!ready||Object.values(placed).includes(i)} aria-pressed={selected===i}
            className="fifty-btn" onClick={()=>{setSelected(selected===i?null:i);setMessage('');}} aria-label={t('Kubbur ','Piece ')+(i+1)}>
            <svg viewBox="-0.4 -0.4 8.8 8.8" aria-hidden="true"><polygon points={wordLinePoints(shape)} fill={pieceColors[i]}/></svg>
          </button>)}
        </div>
        <div className="fifty-actions">
          <button className="fifty-btn" type="button" disabled={selected===null} onClick={rotate}>{t('Snúa ↻','Rotate ↻')}</button>
          <button className="fifty-btn" type="button" aria-pressed={guides} onClick={()=>setGuides(!guides)}>{t('Hjálparlínur','Guides')}</button>
          <Reset changed={status==='started'} onClick={()=>{save(start,'new');setSelected(null);setMessage('');}}/>
          <GiveUp disabled={!ready} onConfirm={()=>{setReveal(true);save(value,'ended');}}/>
        </div>
        <p className="fifty-feedback daily-feedback" key={message} role="status">{message || (selected===null?t('Veldu kubb fyrir neðan myndina.','Choose a piece below the silhouette.'):t('Ýttu á punkt á myndinni til að setja kubbinn þar.','Tap a dot in the silhouette to place the piece.'))}</p>
      </>}
    </div>
    <Finish id={id} day={day} status={status}/>
  </>;
}

function Words({id,day}) {
  const t=useCopy(),locale=useLocale(),p=useMemo(()=>wordSearch(day,locale!=='en'),[day,locale]);
  const {value,status,ready,save}=useDailyRound(id,day,{}, {separateLanguage:true});
  const [first,setFirst]=useState(null),[message,setMessage]=useState(''),[reveal,setReveal]=useState(false);
  const ended=status==='ended', keys=Object.keys(p.placements), matched=ended?{...p.placements,...value}:value;
  const wordsByTile=new Set(Object.values(matched).flat());
  const refs=useRef([]),drag=useRef(null);
  const [preview,setPreview]=useState([]);
  function pick(i,start=first){
    if(!ready||done(status))return;
    if(start===null){setFirst(i);setMessage('');return;}
    if(i===start){setFirst(null);setMessage('');return;}
    if(!wordLine(start,i).length){
      setFirst(start);setMessage(t('Veldu enda á beinni línu eða á ská.','Choose an endpoint straight across, down or diagonally.'));return;
    }
    const word=foundWord(p,start,i);
    if(word&&!Object.hasOwn(value,word)){
      const next={...value,[word]:wordLine(start,i)};
      save(next,Object.keys(next).length===keys.length?'solved':'started');
      setMessage(word+' '+t('fundið!', 'found!'));
    }else if(word){setMessage(t('Þetta orð er þegar fundið.','You already found that word.'));}
    else setMessage(t('Ekkert orð þar. Prófaðu aftur.','No hidden word there. Try again.'));
    setFirst(null);
  }
  function track(e,finish){
    if(drag.current?.id!==e.pointerId)return;
    const start=drag.current.start;
    const end=refs.current.indexOf(document.elementFromPoint(e.clientX,e.clientY));
    if(!finish){
      setPreview(end<0?[]:wordLine(start,end));return;
    }
    drag.current=null;setPreview([]);
    if(end>=0)pick(end,end===start?first:start);
  }
  return <>
    {ended&&<SolutionReveal focus={reveal}><p>{t('Öll földu orðin eru merkt á borðinu.', 'All the hidden words are highlighted on the board.')}</p></SolutionReveal>}
    <div className="fifty-panel">
      <p className="fifty-feedback quick-meter"><strong>{p.theme}</strong> · {Object.keys(value).length}/{keys.length} {t('fundin','found')}</p>
      <div className="quick-words" role="group" aria-label={t('Orðaleit','Word search board')}>
        {p.board.map((letter,i)=><button type="button" key={i} ref={el=>{refs.current[i]=el;}} className="quick-letter"
          aria-label={letter+' · '+squareName(i,10)} aria-pressed={first===i} data-found={wordsByTile.has(i)}
          data-preview={preview.includes(i)} disabled={!ready||done(status)}
          onPointerDown={e=>{
            if(!e.isPrimary||e.button!==0)return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current={id:e.pointerId,start:i};
          }}
          onPointerMove={e=>track(e,false)} onPointerUp={e=>track(e,true)}
          onPointerCancel={()=>{drag.current=null;setPreview([]);}}
          onClick={e=>{if(e.detail===0)pick(i);}} onKeyDown={e=>{
            if(e.key==='Escape'){setFirst(null);setMessage('');return;}
            const d=directions.find(item=>item.key===e.key);
            if(!d)return;
            const x=i%10+d.dx,y=Math.floor(i/10)+d.dy;
            if(x<0||x>9||y<0||y>9)return;
            e.preventDefault();refs.current[y*10+x]?.focus();
          }}>{letter}</button>)}
      </div>
      <ul className="quick-word-list" aria-label={t('Orðin sem á að finna','Words to find')}>
        {keys.map(word=><li key={word} data-found={Object.hasOwn(matched,word)}>{word}</li>)}
      </ul>
      {!done(status)&&<>
        <p className="fifty-feedback quick-meter" role="status">{message || (first===null?t('Veldu fyrsta stafinn.','Pick the first letter.'):t('Veldu síðasta stafinn.','Pick the last letter.'))}</p>
        <div className="fifty-actions"><GiveUp disabled={!ready} onConfirm={()=>{setReveal(true);setFirst(null);save(value,'ended');}}/></div>
      </>}
    </div>
    <Finish id={id} day={day} status={status}/>
  </>;
}

function Flags({id,day}) {
  const t=useCopy(),locale=useLocale(),p=useMemo(()=>flagQuiz(day),[day]);
  const {value,status,ready,save}=useDailyRound(id,day,{answers:[],at:0});
  const [pending,setPending]=useState(null);
  const [reveal,setReveal]=useState(false);
  const {answers,at}=value, question=p[at],choice=answers[at];
  const country=code=>countries.find(c=>c[0]===code)?.[locale==='en'?2:1];
  const score=answers.filter((answer,i)=>answer===p[i].answer).length;
  function advance(){
    if(!choice||done(status))return;
    if(at===p.length-1){save(value,score===p.length?'solved':'ended');return;}
    save({answers,at:at+1});
  }
  return <>
    {!done(status)&&<div className="fifty-panel">
      <p className="fifty-feedback quick-meter">{at+1}/{p.length} · {score} {t('rétt','correct')}</p>
      <Flag code={question.answer} label={t('Hvaða land á þennan fána?','Which country flies this flag?')}/>
      <div className="quick-flag-choices">{question.choices.map(code=><button key={code} type="button" className="fifty-btn"
        disabled={!ready||Boolean(choice)} data-answer={choice ? (code===question.answer?'right':code===choice?'wrong':undefined) : undefined}
        aria-pressed={choice?undefined:pending===code} onClick={()=>setPending(code)}>{country(code)}</button>)}</div>
      {choice&&<p key={at} className="fifty-feedback daily-feedback" role="status">{choice===question.answer?t('Rétt!', 'Correct!'):t('Rétt svar: ', 'Correct answer: ')+country(question.answer)}</p>}
      <div className="fifty-actions">
        {!choice&&<button className="fifty-btn" type="button" disabled={!pending} onClick={()=>{
          save({answers:[...answers,pending],at});setPending(null);
        }}>{t('Staðfesta svar','Confirm answer')}</button>}
        {choice&&<button type="button" className="fifty-btn" onClick={advance}>{at===p.length-1?t('Sjá niðurstöður','See results'):t('Næsti fáni','Next flag')}</button>}
        <GiveUp disabled={!ready} onConfirm={()=>{setReveal(true);save(value,'ended');}}/>
      </div>
    </div>}
    {done(status)&&<SolutionReveal focus={reveal}>
      <ol className="quick-flag-review">{p.map(({answer},i)=><li key={answer}>
        <Flag code={answer} label={country(answer)}/><span>{country(answer)}</span>
        <span>{answers[i]===answer?'✓':answers[i]?t('Þitt svar: ','You picked: ')+country(answers[i]):'·'}</span>
      </li>)}</ol>
    </SolutionReveal>}
    <Finish id={id} day={day} status={status} text={score+'/'+p.length+' '+t('rétt','correct')}/>
  </>;
}

const games={pipes:Pipes,sokoban:Sokoban,tangram:Tangram,wordsearch:Words,flags:Flags};
export default function QuickRound({id,day}) {
  const Round=games[id];
  return Round?<div className="quick-round"><Round id={id} day={day}/></div>:null;
}
