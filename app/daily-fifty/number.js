'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {useCopy,useLocale} from '../site-locale';
import {gamesFor} from '../daily-catalog';
import {DailyShare,GiveUp,NextDaily,SolutionReveal} from '../daily-ui';
import {useDailyRound} from './shared.js';
import {makeNumber,wins} from './number.mjs';
import './number.css';

const range=n=>Array.from({length:n},(_,i)=>i);
const sums=xs=>xs.reduce((a,b)=>a+b,0);
const validId=new Set(['skyscrapers','futoshiki','magic-square','number-path','sum-blocks']);

export default function NumberRound({id,day}){
 if(!validId.has(id))return null;
 return <Game key={day+'-'+id} id={id} day={day}/>;
}

function Game({id,day}){
 const t=useCopy();
 const listing=gamesFor(useLocale()).find(game=>game.id===id);
 const p=useMemo(()=>makeNumber(id,day),[id,day]);
 const {value,status,ready,save}=useDailyRound(id,day,p.givens);
 const [selected,setSelected]=useState(null),[undo,setUndo]=useState([]),[errors,setErrors]=useState(0);
 const [moved,setMoved]=useState(null), [justEnded,setJustEnded]=useState(false);
 const feedback=useRef(null), refs=useRef([]);
 useEffect(()=>{if(justEnded&&status==='solved')feedback.current?.focus();},[justEnded,status]);
 const sameDigits=id==='magic-square'||id==='number-path';
 const done=status==='solved'||status==='ended';
 const revealed=status==='ended';
 const date=day.split('-').reverse().join('.');
 const stored=Array.isArray(value)?value:[];
 const clean=p.givens.map((v,i)=>v||(p.open?.[i]!==false&&Number.isInteger(stored[i])&&stored[i]>=1&&stored[i]<=p.max?stored[i]:0));
 const board=revealed?p.solution:clean;
 const open=i=>i>=0&&i<p.n*p.n&&p.open?.[i]!==false;
 const editable=i=>open(i)&&!p.givens[i];
 const firstBlank=board.findIndex((v,i)=>!v&&editable(i));
 const focusCell=selected??firstBlank;
 const complete=board.every((v,i)=>v>0||!open(i));
 const altered=board.some((v,i)=>v!==p.givens[i]);
 const shareName=listing?.name??t(
  {'skyscrapers':'Skýjakljúfar dagsins','futoshiki':'Futoshiki dagsins','magic-square':'Töfraferningur dagsins','number-path':'Talnaslóð dagsins','sum-blocks':'Summureitir dagsins'}[id],
  {'skyscrapers':'Daily Skyscrapers','futoshiki':'Daily Futoshiki','magic-square':'Daily Magic Square','number-path':'Daily Number Path','sum-blocks':'Daily Sum Blocks'}[id],
 );
 const path=listing?.href??'/';
 function setCell(n,i=focusCell,advance=false){
  if(i===null||i<0||!editable(i)||!ready||done||board[i]===n)return;
  if(n&&sameDigits&&board.includes(n))return;
  const next=board.map((v,j)=>i===j?n:v);
  setUndo([...undo.slice(-39),board]);setErrors(0);setMoved(i);
  save(next,'started');
  if(advance&&n){
   const nextCell=next.findIndex((v,j)=>j>i&&!v&&editable(j));
   const any=next.findIndex((v,j)=>!v&&editable(j));
   setSelected(nextCell>=0?nextCell:any>=0?any:i);
  }else setSelected(i);
 }
 function undoLast(){
  if(!undo.length||done)return;
  save(undo.at(-1),'started');setUndo(undo.slice(0,-1));setErrors(0);setMoved(null);
 }
 function check(){
  if(!complete||done)return;
  if(wins(p,board)){setJustEnded(true);save(clean,'solved');}
  else setErrors(old=>old+1);
 }
 function keyCell(e,i){
  if(done)return;
  if(e.ctrlKey||e.metaKey){
   if(e.key.toLowerCase()==='z'){e.preventDefault();undoLast();}
   return;
  }
  if(e.altKey)return;
  if(/^\d$/.test(e.key)&&Number(e.key)<=p.max){e.preventDefault();setCell(Number(e.key),i);return;}
  if(['Delete','Backspace'].includes(e.key)){e.preventDefault();setCell(0,i);return;}
  const delta={ArrowUp:-p.n,ArrowDown:p.n,ArrowLeft:-1,ArrowRight:1}[e.key];
  if(!delta)return;
  e.preventDefault();
  const r=i+delta;
  if(open(r)&&(Math.abs(delta)>1||Math.floor(r/p.n)===Math.floor(i/p.n)))refs.current[r]?.focus();
 }
 const cell=(i,style)=>{
  const v=board[i],given=!editable(i), label=t('Röð ','Row ')+(Math.floor(i/p.n)+1)+t(', dálkur ',', column ')+(i%p.n+1)+': '+(v||t('auður','empty'))+(given?t(', gefinn',', given'):'');
  return <button type="button" key={'cell'+i} className="num50-cell" style={style}
   data-num-cell={i} data-given={given} data-highlight={id==='number-path'&&(v===1||v===16)}
   aria-label={label} aria-pressed={given||done?undefined:focusCell===i}
   disabled={!ready||done} onKeyDown={e=>keyCell(e,i)} onClick={()=>{if(!given)setSelected(i);}}
   onFocus={()=>{if(!given&&!done)setSelected(i);}} ref={el=>{refs.current[i]=el;}}>
   {v ? <span key={v} className={moved===i&&!done?'daily-feedback':undefined}>{v}</span> : ''}
  </button>;
 };
 const place=(row,col)=>({gridRow:row,gridColumn:col});
 const labelForSide={top:t('Séð ofan frá','Viewed from above'),right:t('Séð frá hægri','Viewed from the right'),bottom:t('Séð neðan frá','Viewed from below'),left:t('Séð frá vinstri','Viewed from the left')};
 const totalClues=id==='magic-square'?[...range(3).map(i=>[i+1,4,board.slice(i*3,i*3+3)]),
  ...range(3).map(i=>[4,i+1,[board[i],board[i+3],board[i+6]]])]:[];
 const display = <div className={'num50-board num50-'+id} role="group" aria-label={shareName}>
   {id==='skyscrapers'&&Object.keys(p.sides).flatMap(side=>p.sides[side].map((v,i)=>{
    if(!v)return null;
    const pos=side==='left'?place(i+2,1):side==='right'?place(i+2,6):side==='top'?place(1,i+2):place(6,i+2);
    const arrow={left:'→',right:'←',top:'↓',bottom:'↑'}[side];
    return <span key={side+i} className="num50-edge" style={pos} aria-label={labelForSide[side]+': '+v}><small aria-hidden="true">{arrow}</small>{v}</span>;
   }))}
   {id==='futoshiki'&&p.edges.map(([a,b])=>{
    const vertical=Math.abs(a-b)===4;
    const i=Math.min(a,b), r=Math.floor(i/4),c=i%4;
    const symbol=vertical?(a===i?'∧':'∨'):(a===i?'<':'>');
    return <span key={a+':'+b} className="num50-edge" style={place(2*r+(vertical?2:1),2*c+(vertical?1:2))}
     aria-label={(a===i?t('Fyrri reitur er minni','First cell is smaller'):t('Fyrri reitur er stærri','First cell is larger'))}>{symbol}</span>;
   })}
   {id==='sum-blocks'&&range(25).map(i=>{
    const r=Math.floor(i/5),c=i%5, index=(r-1)*4+c-1;
    if(r>0&&c>0&&open(index))return null;
    const runs=p.runs.filter(x=>x.clueIndex===i);
    return <span key={'wall'+i} className="num50-wall" style={place(r+1,c+1)}>
      {runs.map(run=><span key={String(run.vertical)} aria-label={(run.vertical?t('Niður','Down'):t('Til hægri','Across'))+': '+run.target}>{run.vertical?'↓':'→'}{run.target}</span>)}
    </span>;
   })}
   {totalClues.map(([r,c,values])=><span key={'sum'+r+c} className="num50-edge" style={place(r,c)}
    aria-label={t('Summa ','Sum ')+sums(values)+' / 15'} data-good={sums(values)===15&&values.every(Boolean)}>{sums(values)}/15</span>)}
   {board.map((_,i)=>{
    if(!open(i))return null;
    const r=Math.floor(i/p.n),c=i%p.n;
    if(id==='skyscrapers'||id==='sum-blocks')return cell(i,place(r+2,c+2));
    if(id==='futoshiki')return cell(i,place(2*r+1,2*c+1));
    return cell(i,place(r+1,c+1));
   })}
  </div>;
 if(!ready)return null;
 return <section className="fifty-panel num50" data-number-fifty={id}>
  {revealed?<SolutionReveal focus={justEnded}>{display}</SolutionReveal>:display}
  {!done?<><div className={'num50-pad'+(p.max===16?' num50-pad-wide':'')} role="group" aria-label={t('Tölur','Digits')}>
   {range(p.max).map(i=><button type="button" className="fifty-btn" key={i} data-num-digit={i+1}
    disabled={focusCell===null||focusCell<0||(sameDigits&&board.includes(i+1))} onClick={()=>setCell(i+1,focusCell,true)}>{i+1}</button>)}
   <button type="button" className="fifty-btn" disabled={focusCell===null||focusCell<0||!board[focusCell]} onClick={()=>setCell(0)}>{t('Eyða','Erase')}</button>
  </div>
  <div className="fifty-actions">
   <button type="button" className="fifty-btn" disabled={!undo.length} onClick={undoLast}>{t('Til baka','Undo')}</button>
   <button type="button" className="fifty-btn" disabled={!altered} onClick={()=>{setUndo([]);setSelected(null);setErrors(0);setMoved(null);save(p.givens,'started');}}>{t('Byrja aftur','Reset')}</button>
   <button type="button" className="fifty-btn num50-check" disabled={!complete} onClick={check}>{t('Athuga svar','Check')}</button>
   <GiveUp onConfirm={()=>{setJustEnded(true);save(clean,'ended');}} />
  </div>
  <p className="fifty-feedback" role="status">{errors>0&&<span className="daily-feedback" key={errors}>{t('Ekki alveg. Athugaðu tölurnar aftur.','Not quite. Check your numbers again.')}</span>}</p>
  </>:<div className="num50-result">
   <p ref={feedback} tabIndex={-1} role="status">{revealed?t('Gafst upp.','Gave up.'):t('Rétt!','Solved!')}</p>
   <div className="fifty-actions"><DailyShare value={shareName+' · '+t(date,day)+'\n'+
    (revealed?t('◻️ Gafst upp','◻️ Gave up'):t('✅ Leyst','✅ Solved'))+'\n\nhttps://solvihrafn.is'+path}/>
    <NextDaily current={id}/>
   </div>
  </div>}
 </section>;
}
