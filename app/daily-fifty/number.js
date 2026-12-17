'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {useCopy,useLocale} from '../site-locale';
import {gamesFor} from '../daily-catalog';
import {DailyShare,GiveUp,NextDaily,SolutionReveal} from '../daily-ui';
import {useDailyRound} from './shared.js';
import {makeNumber,numberFeedback,wins} from './number.mjs';
import {PostGameNote} from '../daily-results';
import './number.css';

const range=n=>Array.from({length:n},(_,i)=>i);
const validId=new Set(['skyscrapers','futoshiki','magic-square','number-path','sum-blocks']);

function SolutionNote({p}) {
 const t=useCopy();
 let explanation;
 if(p.id==='skyscrapers'){
  const sight=numberFeedback(p,p.solution).sights.find(clue=>clue.side==='left'||clue.side==='right');
  if(!sight)return null;
  const row=p.solution.slice(sight.i*4,sight.i*4+4);
  const order=sight.side==='left'?row:row.reverse();
  const visible=order.filter((height,i)=>order.slice(0,i).every(earlier=>earlier<height));
  const direction=sight.side==='left'?t('vinstri','left'):t('hægri','right');
  explanation=t(
   `Skoðaðu röð ${sight.i+1} frá ${direction}. Hæðirnar eru ${order.join(', ')}. Þú sérð ${visible.join(', ')} því hvert þeirra er hærra en öll húsin á undan því. Þannig fæst vísbendingin ${sight.target}.`,
   `Read row ${sight.i+1} from the ${direction}. Its heights are ${order.join(', ')}. The visible heights are ${visible.join(', ')} because each is taller than every building before it. That gives the clue of ${sight.target}.`);
 }else if(p.id==='futoshiki'){
  explanation=t(
   `Efst í lausninni stendur ${p.solution.slice(0,4).join(', ')}. Ef þú finnur samfellda keðju af þremur tölum sem eiga að hækka í röð má útiloka 3 og 4 úr fyrsta sætinu. Þá yrðu tvær stærri tölur ómögulegar.`,
   `The top row of this solution reads ${p.solution.slice(0,4).join(', ')}. In a chain of three increasing cells, the first cell can never be 3 or 4. It needs room for two larger digits.`);
 }else if(p.id==='magic-square'){
  explanation=t(
   `Hornalínan frá efra vinstra horni er ${p.solution[0]} + 5 + ${p.solution[8]} = 15. Hin hornalínan notar sömu miðjutölu. Þess vegna þurfa tölurnar í gagnstæðum hornum að mynda 10 saman.`,
   `The diagonal from the top left reads ${p.solution[0]} + 5 + ${p.solution[8]} = 15. Both diagonals share the same center. That makes each pair of opposite corners add up to 10.`);
 }else if(p.id==='number-path'){
  const positions=[1,2,3].map(value=>p.solution.indexOf(value));
  const diagonal=positions[0]%4!==positions[1]%4 && Math.floor(positions[0]/4)!==Math.floor(positions[1]/4);
  explanation=diagonal
   ? t('Fyrsta skrefið frá 1 í 2 liggur á ská í þessari lausn. Það opnar leiðina í 3 sem þú gætir misst af ef þú athugar bara hliðar reitsins.','This solution starts with a diagonal from 1 to 2. The next step to 3 is easy to miss if you only consider squares sharing an edge.')
   : t('Fyrsta skrefið frá 1 í 2 liggur yfir sameiginlega hlið. Þegar þú velur sæti fyrir 2 skaltu athuga að reiturinn geti líka tengst 3.','This solution starts across an edge from 1 to 2. When considering a spot for 2, check whether it can also reach 3.');
 }else{
  const run=numberFeedback(p,p.solution).runs[0];
  if(!run)return null;
  const digits=run.cells.map(i=>p.solution[i]);
  explanation=t(
   `Ein summan á borðinu er ${digits.join(' + ')} = ${run.target}. Summa segir hvaða tölur geta myndað hópinn. Summan sem sker hópinn hjálpar þér að ákvarða röðina.`,
   `One run on this board reads ${digits.join(' + ')} = ${run.target}. Its clue limits which digits can form the set. The crossing clue helps you choose their order.`);
 }
 return <PostGameNote><p>{explanation}</p></PostGameNote>;
}

function checkMessage(t,{repeats,sights,signs,totals,gaps,runs},complete){
 if(repeats.size)return runs.length?t('Sama tala kemur tvisvar fyrir í sömu summu.','A digit repeats in the same sum.'):
  t('Sama tala kemur tvisvar fyrir í röð eða dálki.','A number repeats in a row or column.');
 const sight=sights.find(s=>s.wrong);
 if(sight){
  const {side,i,seen,target}=sight;
  const row=side==='left'||side==='right';
  const line=(row?t('Röð ','Row '):t('Dálkur ','Column '))+(i+1);
  const from={left:t('frá vinstri','from the left'),right:t('frá hægri','from the right'),top:t('ofan frá','from above'),bottom:t('neðan frá','from below')}[side];
  const count=seen===null?t('Þessar hæðir passa ekki við vísbendinguna.','These heights can’t match the clue.'):
   t(`Það ${seen===1?'sést':'sjást'} ${seen} hús í stað ${target}.`,`You can see ${seen} instead of ${target}.`);
  return `${line} ${from} · ${count}`;
 }
 if(signs.some(s=>s.wrong))return t('Opna hlið merkisins á að snúa að stærri tölunni.','The open side of the highlighted sign must face the larger number.');
 if(totals.slice(6).some(s=>s.wrong))return t('Summan á hvorri hornalínu á að vera 15.','Each diagonal must add up to 15.');
 if(totals.some(s=>s.wrong))return t('Summan í hverri röð og hverjum dálki á að vera 15.','Each row and column must add up to 15.');
 if(gaps.length)return t(`${gaps[0]} og ${gaps[0]+1} þurfa að snertast á hlið eða á ská.`,`${gaps[0]} and ${gaps[0]+1} must touch along an edge or at a corner.`);
 if(runs.some(r=>r.wrong))return t('Merkt summa gengur ekki upp með ólíkum tölum frá 1 til 9.','The highlighted sum can’t be made with distinct digits from 1 to 9.');
 return complete?t('Athugaðu tölurnar aftur.','Check your numbers again.'):t('Engir árekstrar enn. Fylltu út í auðu reitina.','No conflicts so far. Fill the remaining squares.');
}

export default function NumberRound({id,day}){
 if(!validId.has(id))return null;
 return <Game key={day+'-'+id} id={id} day={day}/>;
}

function Game({id,day}){
 const t=useCopy();
 const listing=gamesFor(useLocale()).find(game=>game.id===id);
 const p=useMemo(()=>makeNumber(id,day),[id,day]);
 const {value,status,ready,save}=useDailyRound(id,day,p.givens);
 const [selected,setSelected]=useState(null),[undo,setUndo]=useState([]),[checks,setChecks]=useState(0);
 const [prefix,setPrefix]=useState(false);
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
 const info=numberFeedback(p,board);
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
  setUndo([...undo.slice(-39),board]);setChecks(0);setMoved(i);
  save(next,'started');
  if(advance&&n){
   const nextCell=next.findIndex((v,j)=>j>i&&!v&&editable(j));
   const any=next.findIndex((v,j)=>!v&&editable(j));
   setSelected(nextCell>=0?nextCell:any>=0?any:i);
  }else setSelected(i);
 }
 function undoLast(){
  if(!undo.length||done)return;
  save(undo.at(-1),'started');setUndo(undo.slice(0,-1));setChecks(0);setMoved(null);
 }
 function check(){
  if(done)return;
  if(complete&&wins(p,board)){setJustEnded(true);save(clean,'solved');}
  else setChecks(old=>old+1);
 }
 function keyCell(e,i){
  if(done)return;
  if(prefix)setPrefix(false);
  if(e.ctrlKey||e.metaKey){
   if(e.key.toLowerCase()==='z'){e.preventDefault();undoLast();}
   return;
  }
  if(e.altKey)return;
  // 1 is always fixed in Number Path. Wait for the units digit before saving.
  if(id==='number-path'&&editable(i)){
   if(prefix&&['Escape','Delete','Backspace'].includes(e.key)){e.preventDefault();return;}
   if(prefix&&/^\d$/.test(e.key)){
    e.preventDefault();
    if(Number(e.key)<=6)setCell(10+Number(e.key),i);
    return;
   }
   if(e.key==='1'){e.preventDefault();setPrefix(true);return;}
  }
  if(/^\d$/.test(e.key)&&Number(e.key)<=p.max){e.preventDefault();setCell(Number(e.key),i);return;}
  if(['Delete','Backspace'].includes(e.key)){e.preventDefault();setCell(0,i);return;}
  const delta={ArrowUp:-p.n,ArrowDown:p.n,ArrowLeft:-1,ArrowRight:1}[e.key];
  if(!delta)return;
  e.preventDefault();
  const r=i+delta;
  if(open(r)&&(Math.abs(delta)>1||Math.floor(r/p.n)===Math.floor(i/p.n)))refs.current[r]?.focus();
 }
 const cell=(i,style)=>{
  const v=board[i],given=!editable(i),pending=prefix&&i===focusCell;
  const label=t('Röð ','Row ')+(Math.floor(i/p.n)+1)+t(', dálkur ',', column ')+(i%p.n+1)+': '+(pending?'1…':v||t('auður','empty'))+(given?t(', gefinn',', given'):'');
  return <button type="button" key={'cell'+i} className="num50-cell" style={style}
   data-num-cell={i} data-given={given} data-highlight={id==='number-path'&&(v===1||v===16)}
   aria-label={label} aria-pressed={given||done?undefined:focusCell===i} aria-invalid={info.bad.has(i)||undefined}
   onBlur={()=>setPrefix(false)}
   disabled={!ready||done} onKeyDown={e=>keyCell(e,i)} onClick={()=>{if(!given)setSelected(i);}}
   onFocus={()=>{if(!given&&!done)setSelected(i);}} ref={el=>{refs.current[i]=el;}}>
   {pending?'1…':v ? <span key={v} className={moved===i&&!done?'daily-feedback':undefined}>{v}</span> : ''}
  </button>;
 };
 const place=(row,col)=>({gridRow:row,gridColumn:col});
 const labelForSide={top:t('Séð ofan frá','Viewed from above'),right:t('Séð frá hægri','Viewed from the right'),bottom:t('Séð neðan frá','Viewed from below'),left:t('Séð frá vinstri','Viewed from the left')};
 const display = <div className={'num50-board num50-'+id} role="group" aria-label={shareName}>
   {info.sights.map(({side,i,target,seen,wrong})=>{
    const pos=side==='left'?place(i+2,1):side==='right'?place(i+2,6):side==='top'?place(1,i+2):place(6,i+2);
    const arrow={left:'→',right:'←',top:'↓',bottom:'↑'}[side];
    const count=seen===null?target:seen+'/'+target;
    return <span key={side+i} className="num50-edge" style={pos} aria-label={labelForSide[side]+': '+count}
     data-good={seen===target&&!wrong} data-wrong={wrong}><small aria-hidden="true">{arrow}</small>{count}</span>;
   })}
   {info.signs.map(({a,b,wrong,matched})=>{
    const vertical=Math.abs(a-b)===4;
    const i=Math.min(a,b), r=Math.floor(i/4),c=i%4;
    const symbol=vertical?(a===i?'∧':'∨'):(a===i?'<':'>');
    return <span key={a+':'+b} className="num50-edge" data-wrong={wrong} data-good={matched} style={place(2*r+(vertical?2:1),2*c+(vertical?1:2))}
     aria-label={(a===i?t('Fyrri reitur er minni','First cell is smaller'):t('Fyrri reitur er stærri','First cell is larger'))}>{symbol}</span>;
   })}
   {id==='sum-blocks'&&range(25).map(i=>{
    const r=Math.floor(i/5),c=i%5, index=(r-1)*4+c-1;
    if(r>0&&c>0&&open(index))return null;
    const runs=info.runs.filter(x=>x.clueIndex===i);
    return <span key={'wall'+i} className="num50-wall" style={place(r+1,c+1)}>
      {runs.map(run=><span key={String(run.vertical)} data-wrong={run.wrong} data-good={run.matched}
       data-active={!done&&run.cells.includes(focusCell)}
       aria-label={(run.vertical?t('Niður','Down'):t('Til hægri','Across'))+': '+run.total+' / '+run.target}>
       {run.vertical?'↓':'→'}{run.total}/{run.target}</span>)}
    </span>;
   })}
   {info.totals.map(({total,matched,wrong},i)=>{
    const pos=i<3?place(i+1,4):i<6?place(4,i-2):place(5,i===6?'1 / 3':'3 / 5');
    const label=i<3?t('Röð ','Row ')+(i+1):i<6?t('Dálkur ','Column ')+(i-2):
     i===6?t('Hornalína frá efra vinstra horni','Diagonal from top left'):t('Hornalína frá efra hægra horni','Diagonal from top right');
    return <span key={'sum'+i} className="num50-edge" style={pos} data-diagonal={i>=6}
     aria-label={label+': '+total+' / 15'} data-good={matched} data-wrong={wrong}>
     {i>=6&&(i===6?'↘ ':'↙ ')}{total}/15</span>;
   })}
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
   <button type="button" className="fifty-btn" disabled={!altered} onClick={()=>{setUndo([]);setSelected(null);setChecks(0);setMoved(null);save(p.givens,'started');}}>{t('Byrja aftur','Reset')}</button>
   <button type="button" className="fifty-btn num50-check" disabled={!altered} onClick={check}>{t('Athuga svar','Check')}</button>
   <GiveUp onConfirm={()=>{setJustEnded(true);save(clean,'ended');}} />
  </div>
  <p className="fifty-feedback" role="status">{checks>0&&<span className="daily-feedback" key={checks}>{checkMessage(t,info,complete)}</span>}</p>
  </>:<div className="num50-result">
   <p ref={feedback} tabIndex={-1} role="status">{revealed?t('Gafst upp.','Gave up.'):t('Rétt!','Solved!')}</p>
   <div className="fifty-actions"><DailyShare value={shareName+' · '+t(date,day)+'\n'+
    (revealed?t('◻️ Gafst upp','◻️ Gave up'):t('✅ Leyst','✅ Solved'))+'\n\nhttps://solvihrafn.is'+path}/>
    <NextDaily current={id}/>
   </div>
  <SolutionNote p={p}/>
  </div>}
 </section>;
}
