import {randomFor,shuffle} from './puzzles.mjs';
const range=n=>Array.from({length:n},(_,i)=>i);
const steps=[[-1,0],[0,1],[1,0],[0,-1]];
const cell=(i,dr,dc,size)=>{const r=Math.floor(i/size)+dr,c=i%size+dc;return r<0||r>=size||c<0||c>=size?-1:r*size+c;};
const adjacent=(i,size)=>steps.map(([r,c])=>cell(i,r,c,size)).filter(j=>j>=0);
const sample=(items,r)=>items[r(0,items.length-1)];
function bfs(start,key,neighbors,goal){
  const q=[{state:start,path:[]}], seen=new Set([key(start)]);
  for(let i=0;i<q.length;i++){
    const {state,path}=q[i];
    if(goal(state))return path;
    for(const move of neighbors(state)){
      const token=key(move);
      if(!seen.has(token)){seen.add(token);q.push({state:move,path:[...path,move]});}
    }
  }
  return null;
}
export function motionMoves(p,s){
  const next=s.n+1;
  return [...adjacent(s.at,5),...(p.mode==='heist'?[s.at]:[])].filter(at=>!p.walls.includes(at)).flatMap(at=>{
    if(p.mode==='heist'){
      const guards=p.guards.map(track=>track[next%track.length]);
      if(guards.includes(at)||guards.some((g,i)=>g===s.at&&at===p.guards[i][s.n%p.guards[i].length]))return [];
      return [{at,n:next,loot:s.loot||at===p.jewel}];
    }
    let carry=s.carry, delivered=s.delivered;
    if(carry>=0 && at===p.drop[carry]){delivered|=1<<carry;carry=-1;}
    if(carry<0){const j=p.pick.indexOf(at);if(j>=0&&!(delivered&(1<<j)))carry=j;}
    return [{at,n:next,carry,delivered}];
  });
}
export const motionWon=(p,s)=>p.mode==='heist'?s.loot&&s.at===p.exit:s.delivered===3&&s.at===p.exit;
function motionPuzzle(r,mode){
  for(let retry=0;retry<350;retry++){
    const order=shuffle(range(25),r),[start,exit,jewel,d,e,f]=order;
    const guards=mode==='heist'?range(2).map(()=>{
      const i=r(0,18), base=i+(i%5===4?-1:0);
      return shuffle([0,1],r)[0]?[base,base+1,base+6,base+5]:[base,base+5,base+6,base+1];
    }):[];
    if(guards.flat().some(i=>[start,exit,jewel].includes(i)))continue;
    const walls=order.slice(6,13).filter(i=>!guards.flat().includes(i));
    const p={mode,walls,exit,jewel,guards,pick:[jewel,d],drop:[e,f],start:mode==='heist'?{at:start,n:0,loot:false}:{at:start,n:0,carry:-1,delivered:0}};
    const key=s=>mode==='heist'?[s.at,s.n%4,s.loot].join():[s.at,s.carry,s.delivered].join();
    const path=bfs(p.start,key,s=>motionMoves(p,s),s=>motionWon(p,s));
    if(path&&path.length>=7&&path.length<=18){
      return {...p,path,limit:path.length+(mode==='heist'?3:2)};
    }
  }
  throw Error('No maze found');
}

const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const combos=(n,k,from=0)=>k===0?[[]]:range(n-from).flatMap((_,j)=>combos(n,k-1,from+j+1).map(s=>[from+j,...s]));
const gridPlaces=(n,len)=>range(n*n).flatMap(i=>[[0,1],[1,0]].map(([r,c])=>range(len).map(d=>cell(i,r*d,c*d,n)))).filter(a=>!a.includes(-1));
let fleets, blackBoxes;
function fleetPuzzle(r){
  if(!fleets){
    const fits=(a,b)=>a.every(i=>b.every(j=>i!==j&&!adjacent(i,5).includes(j)));
    const twos=gridPlaces(5,2), threes=gridPlaces(5,3);
    fleets=new Map();
    for(const a of threes)for(let k=0;k<twos.length;k++){
      const b=twos[k];if(!fits(a,b))continue;
      for(const c of twos.slice(k+1)){
        if(!fits(a,c)||!fits(b,c))continue;
        const hit=[...a,...b,...c].sort((x,y)=>x-y);
        const count=[...range(5).map(row=>hit.filter(i=>Math.floor(i/5)===row).length),...range(5).map(col=>hit.filter(i=>i%5===col).length)];
        const k=count.join('');const list=fleets.get(k)??[];if(!list.some(other=>same(other,hit)))list.push(hit);fleets.set(k,list);
      }
    }
  }
  const keys=[...fleets.entries()].filter(([,sets])=>sets.length>=2&&sets.length<=16);
  for(let tries=0;tries<100;tries++){
    const [key,sets]=sample(keys,r), answer=sample(sets,r);
    const clues=shuffle(answer,r).slice(0,2);
    const water=shuffle(range(25).filter(i=>!answer.includes(i)),r).slice(0,2);
    if(sets.filter(s=>clues.every(i=>s.includes(i))&&water.every(i=>!s.includes(i))).length===1){
      return {mode:'fleet',answer,clues,water,counts:[...key].map(Number)};
    }
  }
  throw Error('No fleet');
}

// v2 Hidden Fleet: five ships on 7x7, with only the given squares needed for one answer.
export const fleetSize=7, fleetShips=[4,3,3,2,2];
const fleetPlaces=Object.fromEntries([4,3,2].map(len=>[len,gridPlaces(fleetSize,len)]));
export function fleetSolutions(counts,ships,water,limit=2){
  const n=fleetSize,occ=new Uint8Array(n*n),rows=Array(n).fill(0),cols=Array(n).fill(0),wet=new Set(water);
  let found=0,nodes=0;
  const fits=cells=>{
    const r=[...rows],c=[...cols];
    return cells.every(i=>!occ[i]&&!wet.has(i)&&adjacent(i,n).every(j=>!occ[j])&&++r[Math.floor(i/n)]<=counts[Math.floor(i/n)]&&++c[i%n]<=counts[n+i%n]);
  };
  function place(k,from){
    if(found>=limit)return;
    if(++nodes>200000){found=limit;return;} // An exhausted budget counts as not unique.
    if(k===fleetShips.length){if(rows.every((v,i)=>v===counts[i])&&cols.every((v,i)=>v===counts[n+i])&&ships.every(i=>occ[i]))found++;return;}
    const list=fleetPlaces[fleetShips[k]],start=fleetShips[k-1]===fleetShips[k]?from:0;
    for(let at=start;at<list.length&&found<limit;at++){
      const cells=list[at];if(!fits(cells))continue;
      for(const i of cells){occ[i]=1;rows[Math.floor(i/n)]++;cols[i%n]++;}
      place(k+1,at+1);
      for(const i of cells){occ[i]=0;rows[Math.floor(i/n)]--;cols[i%n]--;}
    }
  }
  place(0,0);
  return found;
}
function fleetPuzzleV2(r){
  const n=fleetSize;
  for(let tries=0;tries<200;tries++){
    const taken=new Set();
    for(const len of fleetShips){
      const cells=shuffle(fleetPlaces[len],r).find(c=>c.every(i=>!taken.has(i)&&adjacent(i,n).every(j=>!taken.has(j))));
      if(!cells)break;
      cells.forEach(i=>taken.add(i));
    }
    if(taken.size!==14)continue;
    const answer=[...taken].sort((a,b)=>a-b);
    const counts=[...range(n).map(row=>answer.filter(i=>Math.floor(i/n)===row).length),...range(n).map(col=>answer.filter(i=>i%n===col).length)];
    const clues=[],water=[];
    for(const i of shuffle(range(n*n),r)){
      if(fleetSolutions(counts,clues,water)===1)break;
      (taken.has(i)?clues:water).push(i);
    }
    if(fleetSolutions(counts,clues,water)!==1)continue;
    for(const list of [clues,water])for(let k=list.length-1;k>=0;k--){
      const [cut]=list.splice(k,1);
      if(fleetSolutions(counts,clues,water)!==1)list.splice(k,0,cut);
    }
    if(!clues.length)clues.push(sample(answer,r)); // One ship square to start from.
    return {mode:'fleet',size:n,ships:fleetShips,answer,clues,water,counts};
  }
  throw Error('No fleet');
}
const portStart=p=>p<5?[-1,p,2]:p<10?[p-5,5,3]:p<15?[5,14-p,0]:[19-p,-1,1];
const portExit=(r,c)=>r<0?c:c>4?r+5:r>4?14-c:19-r;
export function beam(atoms,port){
  const hit=(r,c)=>r>=0&&r<5&&c>=0&&c<5&&atoms.includes(r*5+c);
  let [r,c,dir]=portStart(port),outer=true;
  for(let turn=0;turn<80;turn++){
    const [dr,dc]=steps[dir],nr=r+dr,nc=c+dc;
    if(nr<0||nr>=5||nc<0||nc>=5)return portExit(nr,nc);
    if(hit(nr,nc))return 'hit';
    const left=hit(nr-dc,nc+dr),right=hit(nr+dc,nc-dr);
    if(left||right){
      if(outer||left&&right)return port;
      dir=(dir+(left?1:3))%4;
    }else{r=nr;c=nc;outer=false;}
  }
  return port;
}
function blackPuzzle(r){
  if(!blackBoxes){
    const groups=new Map();
    for(const atoms of combos(25,3)){
      const rays=range(20).map(p=>beam(atoms,p));const k=rays.join(',');
      if(groups.has(k))groups.set(k,null);else groups.set(k,{atoms,rays});
    }
    blackBoxes=[...groups.values()].filter(Boolean);
  }
  const {atoms,rays}=sample(blackBoxes,r);
  const initial=shuffle(range(20),r).slice(0,4);
  return {mode:'black',answer:atoms,rays,initial};
}
const witnesses=['Alma','Björn','Dísa','Einar','Freyja','Kári','Lára','Nói'];
export const evidence=[
  [['Red scarf','Rauður trefill'],['Blue scarf','Blár trefill'],['Green scarf','Grænn trefill'],['Yellow scarf','Gulur trefill']],
  [['Bus','Strætó'],['Bike','Hjól'],['On foot','Gangandi'],['Taxi','Leigubíll']],
  [['Library','Bókasafn'],['Café','Kaffihús'],['Station','Biðstöð'],['Hotel','Hótel']]
];
export function caseMatches([scarf,travel,place],clues){
  return [clues.scarves.includes(scarf), (travel===clues.travel)===(place===clues.place),place!==clues.exclude];
}
function casePuzzle(r){
  const colors=shuffle(range(4),r),sites=shuffle(range(4),r);
  const clues={scarves:colors.slice(0,2),travel:r(0,3),place:sites[0],exclude:sites[1]};
  const groups=range(8).map(()=>[]);
  for(const a of range(4))for(const b of range(4))for(const c of range(4)){
    const values=[a,b,c],mask=caseMatches(values,clues).reduce((n,ok,i)=>n|(ok?1<<i:0),0);
    groups[mask].push(values);
  }
  const chosen=[7,6,5,3,1,2,4].map(mask=>sample(groups[mask],r));
  const names=shuffle(witnesses,r).slice(0,chosen.length);
  const suspects=shuffle(chosen,r).map((values,i)=>({name:names[i],values}));
  const answer=suspects.findIndex(s=>caseMatches(s.values,clues).every(Boolean));
  return {mode:'case',answer,suspects,clues};
}

const reversiDirections=[...steps,[-1,-1],[-1,1],[1,-1],[1,1]];
export function reversible(board,at,side){
  if(board[at])return [];
  const n=Math.sqrt(board.length);
  return reversiDirections.flatMap(([dr,dc])=>{
    let i=cell(at,dr,dc,n), flips=[];
    while(i>=0&&board[i]===-side){flips.push(i);i=cell(i,dr,dc,n);}
    return i>=0&&board[i]===side?flips:[];
  });
}
function reversiMoves(b,side){return range(b.length).filter(i=>reversible(b,i,side).length);}
function place(b,i,s){const f=reversible(b,i,s);return b.map((v,j)=>j===i||f.includes(j)?s:v);}
function endScore(b,s,passed=false){
  const legal=reversiMoves(b,s);
  if(!legal.length)return passed?b.reduce((a,v)=>a+v,0):endScore(b,-s,true);
  const scores=legal.map(i=>endScore(place(b,i,s),-s));
  return s===1?Math.max(...scores):Math.min(...scores);
}
function reversiPuzzle(r){
  for(let tries=0;tries<320;tries++){
    let board=range(16).map(i=>i===5||i===10?-1:i===6||i===9?1:0),side=1;
    for(let turn=0;turn<r(5,8);turn++){const legal=reversiMoves(board,side);if(legal.length)board=place(board,sample(legal,r),side);side=-side;}
    const legal=reversiMoves(board,1);
    const scores=legal.map(i=>[i,endScore(place(board,i,1),-1)]).sort((a,b)=>b[1]-a[1]);
    if(scores.length>=3&&scores[0][1]>scores[1][1])return {mode:'reversi',board,scores,answer:scores[0][0]};
  }
  throw Error('No Reversi endgame');
}
// Exact final disc margin for Black with both sides playing their best (alpha-beta).
function reversiValue(b,s,alpha=-99,beta=99,passed=false){
  const legal=reversiMoves(b,s);
  if(!legal.length)return passed?b.reduce((a,v)=>a+v,0):reversiValue(b,-s,alpha,beta,true);
  let best=s===1?-99:99;
  for(const i of legal){
    const v=reversiValue(place(b,i,s),-s,alpha,beta);
    if(s===1){best=Math.max(best,v);alpha=Math.max(alpha,v);}else{best=Math.min(best,v);beta=Math.min(beta,v);}
    if(alpha>=beta)break;
  }
  return best;
}
// v2: a 6x6 endgame with 8 empty squares, at least five moves, and a greedy move that is not the best one.
function reversiPuzzleV2(r){
  for(let tries=0;tries<400;tries++){
    let board=range(36).map(i=>i===14||i===21?-1:i===15||i===20?1:0),side=1,stuck=false;
    while(board.filter(v=>!v).length>8){
      const legal=reversiMoves(board,side);
      if(!legal.length){if(!reversiMoves(board,-side).length){stuck=true;break;}side=-side;continue;}
      board=place(board,sample(legal,r),side);side=-side;
    }
    if(stuck||side!==1)continue;
    const legal=reversiMoves(board,1);
    if(legal.length<5)continue;
    const greedy=legal.reduce((a,i)=>reversible(board,i,1).length>reversible(board,a,1).length?i:a);
    const scores=legal.map(i=>[i,reversiValue(place(board,i,1),-1)]).sort((a,b)=>b[1]-a[1]);
    if(scores[0][1]>scores[1][1]&&greedy!==scores[0][0])return {mode:'reversi',size:6,board,scores,answer:scores[0][0]};
  }
  return reversiPuzzle(r);
}
export const boxEdges=[
  ...range(9).map(i=>({x:i%3,y:Math.floor(i/3),v:false})),
  ...range(8).map(i=>({x:i%4,y:Math.floor(i/4),v:true}))
];
export const boxSides=range(6).map(i=>{const r=Math.floor(i/3),c=i%3;return [r*3+c,(r+1)*3+c,9+r*4+c,10+r*4+c];});
const masks=boxSides.map(edges=>edges.reduce((n,e)=>n|(1<<e),0)), allEdges=(1<<17)-1;
const closed=(before,after)=>masks.flatMap((m,i)=>(after&m)===m&&(before&m)!==m?[i]:[]);
const boxMemo=new Map();
function boxValue(bits){
  if(boxMemo.has(bits))return boxMemo.get(bits);
  let best=-7;
  for(let i=0;i<17;i++)if(!(bits&(1<<i))){
    const next=bits|(1<<i),n=closed(bits,next).length;
    const score=n?n+boxValue(next):-boxValue(next);
    best=Math.max(score,best);
  }
  const value=bits===allEdges?0:best;boxMemo.set(bits,value);return value;
}
export function boxesMove(s,i,side){
  if(!Number.isInteger(i)||i<0||i>16||(s.bits&(1<<i)))return s;
  const bits=s.bits|(1<<i),claim=closed(s.bits,bits),owners=s.owners.map((v,j)=>claim.includes(j)?side:v);
  return {bits,owners,extra:!!claim.length};
}
export function boxOpponent(s){
  while(s.bits!==allEdges){
    const options=range(17).flatMap(i=>{
      if(s.bits&(1<<i))return [];
      const next=boxesMove(s,i,-1),n=next.owners.filter(v=>v===-1).length-s.owners.filter(v=>v===-1).length;
      return [{next,score:n?n+boxValue(next.bits):-boxValue(next.bits)}];
    }).sort((a,b)=>b.score-a.score);
    s=options[0].next;if(!s.extra)break;
  }
  return s;
}
function boxesPuzzle(r){
  for(let x=0;x<300;x++){
    const bits=shuffle(range(17),r).slice(0,r(7,10)).reduce((v,i)=>v|(1<<i),0);
    if(masks.some(m=>(m&bits)===m)||boxValue(bits)<2)continue;
    const winning=range(17).filter(i=>{
      if(bits&(1<<i))return false;
      const next=bits|(1<<i),n=closed(bits,next).length;
      return (n?n+boxValue(next):-boxValue(next))>0;
    });
    if(winning.length&&winning.length<17-bits.toString(2).replaceAll('0','').length)
      return {mode:'boxes',start:{bits,owners:range(6).map(()=>0)},winning};
  }
  throw Error('No dots and boxes');
}
export function arcadePuzzle(id,day,version=2){
  if(id==='hidden-fleet'&&version===2)return fleetPuzzleV2(randomFor('hidden-fleet-v2:'+day));
  if(id==='corner-tactics'&&version===2)return reversiPuzzleV2(randomFor('corner-tactics-v2:'+day));
  const r=randomFor(id+':'+day);
  switch(id){
    case 'museum-heist': return motionPuzzle(r,'heist');
    case 'parcel-run': return motionPuzzle(r,'parcel');
    case 'hidden-fleet': return fleetPuzzle(r);
    case 'black-box': return blackPuzzle(r);
    case 'case-files': return casePuzzle(r);
    case 'corner-tactics': return reversiPuzzle(r);
    case 'last-edge': return boxesPuzzle(r);
    default: throw Error(id);
  }
}

