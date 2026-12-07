import {rng} from './quick.mjs';

export const side=6;
export const won=positions=>positions[0]===side-2;
const stride=piece=>piece.vertical?side:1;
export const blockCell=(piece,pos)=>piece.vertical?pos*side+piece.track:piece.track*side+pos;
function occupied(pieces,positions){
  const result=new Uint8Array(side*side);
  for(let i=0;i<pieces.length;i++){
    const piece=pieces[i],head=blockCell(piece,positions[i]),step=stride(piece);
    for(let j=0;j<piece.length;j++)result[head+j*step]=i+1;
  }
  return result;
}
export function blockBounds(pieces,positions,i,grid=occupied(pieces,positions)){
  const piece=pieces[i],step=stride(piece),size=piece.length,at=positions[i],start=blockCell(piece,0);
  let min=at,max=at;
  while(min>0&&!grid[start+(min-1)*step])min--;
  while(max+size<side&&!grid[start+(max+size)*step])max++;
  return {min,max};
}
export function applySlide(pieces,positions,i,to){
  if(!pieces[i]||!Number.isInteger(to)||to===positions[i])return positions;
  const {min,max}=blockBounds(pieces,positions,i);
  if(to<min||to>max)return positions;
  return positions.map((at,j)=>j===i?to:at);
}
function movesFrom(pieces,positions){
  const grid=occupied(pieces,positions),moves=[];
  for(let i=0;i<pieces.length;i++){
    const {min,max}=blockBounds(pieces,positions,i,grid);
    for(let to=min;to<=max;to++)if(to!==positions[i])moves.push([i,to]);
  }
  return moves;
}
const encode=positions=>positions.reduce((acc,at,i)=>acc+at*(1<<(i*3)),0);
const decode=(code,count)=>Array.from({length:count},(_,i)=>(code>>>(3*i))&7);
// Position is 0..4 on a fixed row/column, so ten blocks fit in 30 bits.
export function solveUnblock(pieces,initial,limit=30000){
  const start=encode(initial),queue=[start],parents=new Map([[start,null]]);
  for(let j=0;j<queue.length&&j<limit;j++){
    const code=queue[j],positions=decode(code,pieces.length);
    if(won(positions)){
      const route=[];
      for(let entry=parents.get(code);entry;entry=parents.get(entry.parent))route.push(entry.move);
      return route.reverse();
    }
    for(const [i,to] of movesFrom(pieces,positions)){
      const next=code+((to-positions[i])*(1<<(i*3)));
      if(!parents.has(next)){parents.set(next,{parent:code,move:[i,to]});queue.push(next);}
    }
  }
  return null;
}
function shuffle(values,random){
  for(let i=values.length-1;i>0;i--){const j=random(i+1);[values[i],values[j]]=[values[j],values[i]];}
  return values;
}
const candidates=[],freeCandidates=[];
for(const vertical of [true,false])for(let track=0;track<side;track++)for(const length of [2,2,3])for(let pos=0;pos<=side-length;pos++){
  const piece={vertical,track,length},head=blockCell(piece,pos);
  const cells=Array.from({length},(_,i)=>head+i*stride(piece));
  const item={piece,pos,cells};
  if(vertical||track!==2)freeCandidates.push(item);
  if(cells.every(i=>Math.floor(i/side)!==2))candidates.push(item);
}
function layout(random,free=false){
  const start=free?random(2):4, pieces=[{vertical:false,track:2,length:2}],positions=[start],used=new Set([12+start,13+start]);
  for(const {piece,pos,cells} of shuffle([...(free?freeCandidates:candidates)],random)){
    if(cells.some(i=>used.has(i)))continue;
    cells.forEach(i=>used.add(i));pieces.push(piece);positions.push(pos);
    if(pieces.length===10)break;
  }
  return {pieces,positions};
}
function steps(pieces,positions,random){
  let state=applySlide(pieces,positions,0,random(3)),last=-1;
  const snapshots=[];
  for(let n=0;n<95;n++){
    const list=movesFrom(pieces,state).filter(([i,to])=>i!==0||to<4);
    if(!list.length)break;
    const fresh=list.filter(([i])=>i!==last);
    const [i,to]=(fresh.length?fresh:list)[random((fresh.length?fresh:list).length)];
    state=applySlide(pieces,state,i,to);last=i;
    if(n>=25&&n%4===3){
      const grid=occupied(pieces,state), blockers=new Set(grid.slice(state[0]+14,18));
      blockers.delete(0);
      if(blockers.size>=2)snapshots.push({initial:state,score:blockers.size*2-state[0]});
    }
  }
  return snapshots.sort((a,b)=>b.score-a.score).slice(0,3);
}
export function dailyUnblock(day){
  const random=rng(day+'unblock-v1'),target=8+random(4);
  let best=null;
  for(let attempt=0;attempt<85;attempt++){
    const {pieces,positions:initial}=layout(random,true);
    const grid=occupied(pieces,initial);
    if(grid.slice(initial[0]+14,18).filter(Boolean).length<2)continue;
    const solution=solveUnblock(pieces,initial,11000);
    if(!solution)continue;
    if(!best||solution.length>best.solution.length)best={pieces,initial,solution};
    if(solution.length>=target)return {pieces,initial,solution};
  }
  if(best?.solution.length>=6)return best;
  for(let attempt=0;attempt<16;attempt++){
    const {pieces,positions}=layout(random);
    for(const {initial} of steps(pieces,positions,random)){
      const solution=solveUnblock(pieces,initial,14000);
      if(!solution)continue;
      if(!best||solution.length>best.solution.length)best={pieces,initial,solution};
      if(solution.length>=target)return {pieces,initial,solution};
    }
  }
  if(best)return best;
  // Deterministic solvable reserve if the randomly packed boards have no useful branches.
  const pieces=[{vertical:false,track:2,length:2},{vertical:true,track:2,length:3},{vertical:true,track:4,length:3},
    {vertical:false,track:0,length:3},{vertical:false,track:4,length:2}];
  const initial=[0,1,2,1,2];
  return {pieces,initial,solution:solveUnblock(pieces,initial)};
}
