import {compoundQuestions,wordQuestion} from './words.mjs';
import {makeRoute} from './routes.mjs';

export function randomFor(key) {
  let n=2166136261;
  for (const letter of key) n=Math.imul(n^letter.codePointAt(0),16777619);
  return (min,max)=>{
    n=(n+0x6d2b79f5)|0;
    let z=Math.imul(n^(n>>>15),1|n);
    z=(z+Math.imul(z^(z>>>7),61|z))^z;
    return min+Math.floor(((z^(z>>>14))>>>0)/4294967296*(max-min+1));
  };
}
export function shuffle(values,r) {
  const a=[...values];
  for(let i=a.length-1;i>0;i--){const j=r(0,i);[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
const indexes=n=>Array.from({length:n},(_,i)=>i);
const shape=(cells,size=3)=>({kind:'shape',size,cells});
const flip=(i,s)=>Math.floor(i/s)*s+s-1-i%s;
const turn=(i,s)=>i%s*s+s-1-Math.floor(i/s);
const l=(is,a,b)=>is?a:b;
const prime=n=>n>1&&indexes(Math.floor(Math.sqrt(n))+1).slice(2).every(i=>n%i!==0);

function question(id,r,is) {
  const a=r(4,29),b=r(2,13),c=r(2,9),d=r(6,20);
  const number=(prompt,n,delta=1)=>({prompt,answer:String(n),choices:[n-delta,n+delta,n+2*delta].map(String)});
  switch(id) {
    case 'turn-test':
    case 'mirror-test': {
      const cells=shuffle(indexes(9),r).slice(0,r(3,5));
      const shapes=[cells,cells.map(i=>turn(i,3)),cells.map(i=>flip(i,3)),cells.map(i=>turn(turn(i,3),3)),cells.map(i=>turn(turn(turn(i,3),3),3)),cells.map(i=>flip(turn(i,3),3))];
      const transforms=id==='turn-test'?[1,3,4]:[2,6,7];
      shapes.push(cells.map(i=>(2-Math.floor(i/3))*3+i%3),cells.map(i=>i%3*3+Math.floor(i/3)));
      const correct=transforms[r(0,2)], hash=s=>[...s].sort().join(',');
      const notes={
        1:l(is,'90° réttsælis','Turn 90° clockwise'),3:l(is,'180°','Turn 180°'),4:l(is,'90° rangsælis','Turn 90° counterclockwise'),
        2:l(is,'Speglaðu frá vinstri til hægri','Reflect left to right'),6:l(is,'Speglaðu frá toppi til botns','Reflect top to bottom'),7:l(is,'Speglaðu um skálínuna ↘','Reflect across the ↘ diagonal')
      };
      const unique=shapes.filter((s,i)=>i!==correct&&hash(s)!==hash(shapes[correct])&&shapes.findIndex(t=>hash(t)===hash(s))===i);
      if(unique.length<3) return question(id,r,is);
      return {prompt:shape(cells),note:notes[correct],answer:shape(shapes[correct]),choices:unique.slice(0,3).map(s=>shape(s))};
    }
    case 'pattern-missing': {
      const glyphs=shuffle(['●','▲','■','◆','✚','★'],r);
      const size=r(4,6),cut=r(size,size*2-1);
      const cycle=glyphs.slice(0,size).map((g,i)=>i>2&&r(0,1)?glyphs[r(0,i)]:g);
      return {prompt:indexes(size*2+1).map(i=>i===cut?'?':cycle[i%size]).join(' '),answer:cycle[cut%size],choices:glyphs.filter(g=>g!==cycle[cut%size]).slice(0,3)};
    }
    case 'symbol-sum': {
      const glyphs=shuffle(['●','▲','■','◆','✚','★'],r).slice(0,3), values=[a,b,c], picks=indexes(5).map(()=>r(0,2));
      return {...number(picks.map(i=>glyphs[i]).join(' + ')+' = ?',picks.reduce((n,i)=>n+values[i],0),3),note:[glyphs[0]+' + '+glyphs[0]+' = '+(a*2),glyphs[0]+' + '+glyphs[1]+' = '+(a+b),glyphs[1]+' + '+glyphs[2]+' = '+(b+c)].join('　 / 　')};
    }
    default: return wordQuestion(id,r,is,shuffle);
  }
}


const rc=i=>[Math.floor(i/5),i%5];
const neighbors=i=>[i>=5?i-5:-1,i<20?i+5:-1,i%5?i-1:-1,i%5<4?i+1:-1];
const eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const pop=a=>a.filter(Boolean).length;
export function mosaicSolutions(givens){
  const a=[...givens],rows=[0,0,0,0,0],cols=[0,0,0,0,0],out=[];
  function visit(){
    let index=-1,choices=[],few=6;
    for(let i=0;i<25;i++)if(a[i]<0){
      const [r,c]=rc(i),options=indexes(5).filter(n=>!((rows[r]|cols[c])&(1<<n)));
      if(!options.length)return;
      if(options.length<few){index=i;choices=options;few=options.length;if(few===1)break;}
    }
    if(index<0){out.push([...a]);return;}
    const [r,c]=rc(index);
    for(const n of choices){if(out.length===2)break;const b=1<<n;a[index]=n;rows[r]|=b;cols[c]|=b;visit();a[index]=-1;rows[r]^=b;cols[c]^=b;}
  }
  for(let i=0;i<25;i++)if(a[i]>=0){const [r,c]=rc(i),b=1<<a[i];if((rows[r]|cols[c])&b)return [];rows[r]|=b;cols[c]|=b;}
  visit();return out;
}
export const applySwitches=(source,rows,cols)=>source.map((v,i)=>Boolean(Number(v)^Number(rows[rc(i)[0]])^Number(cols[rc(i)[1]])));
export function fenceInfo(p,cells){
  const set=new Set(cells),seen=new Set(),queue=set.size?[cells[0]]:[];
  for(const i of queue)if(!seen.has(i)){seen.add(i);for(const j of neighbors(i))if(set.has(j)&&!seen.has(j))queue.push(j);}
  return {cost:[...set].reduce((s,i)=>s+neighbors(i).filter(j=>!set.has(j)).length,0),covers:p.flowers.filter(i=>set.has(i)).length,connected:set.size===seen.size,valid:[...set].every(i=>Number.isInteger(i)&&i>=0&&i<25&&!p.rocks.includes(i))};
}
export function bestFence(p){
  const free=indexes(25).filter(i=>!p.rocks.includes(i)&&!p.flowers.includes(i));
  let cost=Infinity,answer=[];
  for(let mask=0;mask<(1<<free.length);mask++){
    const cells=[...p.flowers,...free.filter((_,i)=>mask&(1<<i))],run=fenceInfo(p,cells);
    if(run.connected&&run.cost<cost){cost=run.cost;answer=cells;}
  }
  return {cost,answer};
}
const distance=(a,b)=>Math.abs(a%5-b%5)+Math.abs(rc(a)[0]-rc(b)[0]);
export function relayInfo(p,picks){
  const distances=p.outposts.map(i=>Math.min(Infinity,...picks.map(j=>distance(i,j))));
  return {radius:Math.max(...distances),covered:distances.filter(d=>d<=p.best).length};
}
export function relayOptions(p){return p.sites.flatMap((i,k)=>p.sites.slice(k+1).map(j=>({picks:[i,j],radius:relayInfo(p,[i,j]).radius}))).sort((a,b)=>a.radius-b.radius);}
export function ringSolutions(tiles){
  const out=[];
  function visit(order){
    if(order.length===tiles.length){if(prime(order[0]+order.at(-1)))out.push(order);return;}
    for(const n of tiles)if(!order.includes(n)&&prime(order.at(-1)+n))visit([...order,n]);
  }
  visit([tiles[0]]);return out;
}
function deepPuzzle(id,r){
  if(id==='checker-fix'){
    const values=shuffle(indexes(5),r),rs=shuffle(indexes(5),r),cs=shuffle(indexes(5),r);
    const answer=indexes(25).map(i=>values[(rs[rc(i)[0]]+cs[rc(i)[1]])%5]),givens=[...answer];
    for(const i of shuffle(indexes(25),r)){givens[i]=-1;if(mosaicSolutions(givens).length!==1)givens[i]=answer[i];}
    return {mode:'mosaic',givens,answer};
  }
  if(id==='pixel-diff'){
    const source=indexes(25).map(()=>r(0,1)===1),chosen=shuffle(indexes(10),r).slice(0,r(3,4));
    const rows=indexes(5).map(i=>chosen.includes(i)),cols=indexes(5).map(i=>chosen.includes(i+5));
    return {mode:'switches',source,rows,cols,target:applySwitches(source,rows,cols),best:chosen.length};
  }
  if(id==='perimeter'){
    for(let k=0;k<180;k++){
      const order=shuffle(indexes(25),r),p={mode:'garden',rocks:order.slice(0,r(10,13)),flowers:order.slice(15,19)};
      if(p.flowers.filter(i=>p.flowers.some(j=>neighbors(i).includes(j))).length>=3)continue;
      if(!fenceInfo(p,indexes(25).filter(i=>!p.rocks.includes(i))).connected)continue;
      const f=bestFence(p);if(f.answer.length>=7&&f.answer.length<=14&&f.cost>=12&&f.cost<=18)return {...p,best:f.cost,answer:f.answer};
    }
    const transform=i=>i,p={mode:'garden',rocks:indexes(25).filter(i=>![0,1,2,5,7,8,10,11,12,13,17,18,22,23].map(transform).includes(i)),flowers:[0,8,10,23].map(transform)};
    const f=bestFence(p);return {...p,best:f.cost,answer:f.answer};
  }
  if(id==='intersection'){
    for(let k=0;k<=300;k++){
      const seq=shuffle(indexes(25),r),p={mode:'relays',sites:seq.slice(0,9),outposts:seq.slice(9,17)};
      const [first,second]=relayOptions(p);
      if(k===300||(first.radius>=2&&first.radius<=3&&first.radius<second.radius))return {...p,best:first.radius,answer:first.picks};
    }
  }
  if(id==='prime-sieve'){
    for(let k=0;k<=540;k++){
      const tiles=k===540?shuffle([1,2,3,4,7,10],r):shuffle([...shuffle(indexes(10).map(i=>2+2*i),r).slice(0,3),...shuffle(indexes(10).map(i=>1+2*i),r).slice(0,3)],r),alternates=ringSolutions(tiles);
      if(k===540||alternates.length===2&&tiles.filter(n=>tiles.filter(m=>n!==m&&prime(m+n)).length===3).length>=2)return {mode:'ring',tiles,alternates,answer:alternates[0],primes:indexes(39).filter(prime)};
    }
  }
  return null;
}
export function deepSolved(p,v){
  if(p.mode==='mosaic')return eq(v.fill,p.answer);
  if(p.mode==='switches')return pop(v.rows)+pop(v.cols)===p.best&&eq(applySwitches(p.source,v.rows,v.cols),p.target);
  if(p.mode==='garden'){const f=fenceInfo(p,v.cells);return f.cost===p.best&&f.covers===p.flowers.length&&f.connected&&f.valid;}
  if(p.mode==='relays')return new Set(v.cells).size===2&&v.cells.every(i=>p.sites.includes(i))&&relayInfo(p,v.cells).radius===p.best;
  return p.mode==='ring'&&p.alternates.some(a=>eq(v.order,a));
}

function markGrid(id,r,is) {
  const size=5, all=indexes(25);
  const mask=(limit=47)=>all.map(()=>r(0,99)<limit);
  let clues=[], tiles,answer,note='';
  switch(id) {
    case 'mirror-grid': {
      const left=Array.from({length:15},()=>r(0,99)<48);
      const mirror=indexes(15).map(i=>left[Math.floor(i/3)*3+2-i%3]);
      if(mirror.filter(Boolean).length<4||mirror.filter(Boolean).length>12) return markGrid(id,r,is);
      return {mode:'mark',size:3,tiles:indexes(15).map(()=>''),clues:[{size:3,rows:5,tiles:left.map(tile)}],answer:mirror.flatMap((x,i)=>x?[i]:[])};
    }
    case 'factor-map': {
      const primes=shuffle([2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97],r);
      const n=primes[0]*primes[1]*primes[2];
      tiles=shuffle([...primes.slice(0,10),...shuffle(indexes(54).map(i=>i+2).filter(x=>!prime(x)&&n%x!==0),r).slice(0,15)],r);
      answer=all.filter(i=>primes.slice(0,3).includes(tiles[i]));
      note=l(is,'Margfaldaðu þrjár tölur til að fá ','Multiply three numbers to make ')+n;
      break;
    }
    case 'signal-range': {
      const center=r(0,24),distance=r(2,5);
      const walls=shuffle(all.filter(i=>i!==center),r).slice(0,r(4,8));
      tiles=all.map(i=>i===center?'📡':walls.includes(i)?'▧':'');
      const depths=new Map([[center,0]]),frontier=[center];
      for(let j=0;j<frontier.length;j++){
        const i=frontier[j], adjacent=[i>=5?i-5:-1,i<20?i+5:-1,i%5?i-1:-1,i%5<4?i+1:-1];
        for(const k of adjacent)if(k>=0&&!walls.includes(k)&&!depths.has(k)){
          depths.set(k,depths.get(i)+1);frontier.push(k);
        }
      }
      answer=all.filter(i=>depths.get(i)===distance);
      note=l(is,'Nákvæmlega '+distance+' skref eftir stystu leið. Ekki má fara gegnum veggi eða á ská.','Exactly '+distance+' steps by the shortest route. No diagonals or crossing walls.');
      break;
    }
    default: return null;
  }
  if(!answer.length) return markGrid(id,r,is);
  return {mode:'mark',size,tiles,clues,answer,note};
}
const tile=v=>v?'■':'·';
export function puzzleFor(id,day,is=false,legacy=false){
  const r=randomFor(id+' '+day);
  if(id==='compound'&&!legacy&&day>='2026-12-17'){
    return {mode:'quiz',questions:compoundQuestions(day,is,randomFor('compound:v2:'+is),r,shuffle)};
  }
  const deeper=deepPuzzle(id,randomFor('play-v2:'+id+' '+day));
  if(deeper)return deeper;
  const mark=markGrid(id,r,is);
  if(mark) return mark;
  if(id.endsWith('-route')||['ice-slide','arrow-trail','color-hop','ridge-walk'].includes(id)) return makeRoute(id,r,shuffle);
  const seen=new Set(),questions=[];
  for(let i=0;i<50&&questions.length<5;i++){
    const q=question(id,r,is),key=JSON.stringify([q.prompt,[q.answer,...q.choices].map(x=>JSON.stringify(x)).sort()]);
    if(seen.has(key)) continue;
    seen.add(key);
    const opts=shuffle([q.answer,...q.choices],r);
    questions.push({...q,options:opts,correct:opts.indexOf(q.answer)});
  }
  return {mode:'quiz',questions};
}

