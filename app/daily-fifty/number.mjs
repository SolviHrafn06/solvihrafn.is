const range = n => Array.from({length:n}, (_,i)=>i);
const sum = ns => ns.reduce((a,b)=>a+b,0);
const seq = n => range(n).map(i=>i+1);
const boardRow = (board,r,n)=>board.slice(r*n,(r+1)*n);
const boardCol = (board,c,n)=>range(n).map(r=>board[r*n+c]);
function randomFor(id,day) {
 let s=2166136261;
 for(const c of id+'/v1/'+day)s=Math.imul(s^c.charCodeAt(0),16777619);
 return n=>{
  s=(s+0x6d2b79f5)|0;
  let x=Math.imul(s^(s>>>15),1|s);
  x^=x+Math.imul(x^(x>>>7),61|x);
  return ((x^(x>>>14))>>>0)%n;
 };
}
function shuffle(items,random){
 const out=[...items];
 for(let i=out.length-1;i>0;i--){const j=random(i+1);[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
function perms(xs){
 return xs.length?xs.flatMap(v=>perms(xs.filter(w=>w!==v)).map(t=>[v,...t])):[[]];
}
const rows4=perms(seq(4));
export const visible=xs=>{
 let high=0, seen=0;
 for (const v of xs) if(v>high){high=v;seen++;}
 return seen;
};
const signsMatch = (board,edges)=>edges.every(([a,b])=>!board[a]||!board[b]||board[a]<board[b]);
function skySides(board){
 const row=range(4).map(i=>boardRow(board,i,4)),col=range(4).map(i=>boardCol(board,i,4));
 return {left:row.map(visible), right:row.map(r=>visible([...r].reverse())),
  top:col.map(visible),bottom:col.map(c=>visible([...c].reverse()))};
}
function latin(board) {
 return range(4).every(i=>new Set(boardRow(board,i,4)).size===4&&new Set(boardCol(board,i,4)).size===4);
}
const diagonals= [[0,4,8],[2,4,6]];
const pathNeighbors=range(16).map(i=>range(16).filter(j=>i!==j&&Math.abs(i%4-j%4)<=1&&Math.abs((i>>2)-(j>>2))<=1));
function openMask(n,blocks){return range(n*n).map(i=>!blocks.includes(i));}
function createRuns(open,n){
 const runs=[];
 for(const vertical of [false,true])for(const i of range(n*n)){
  if(!open[i])continue;
  const coord=vertical?Math.floor(i/n):i%n, step=vertical?n:1;
  if(coord>0&&open[i-step])continue;
  const cells=[];
  for(let j=0; j<n-coord && open[i+j*step]; j++)cells.push(i+j*step);
  runs.push({vertical,cells,clueIndex:vertical?i+Math.floor(i/n)+1:i+Math.floor(i/n)+n+1});
 }
 return runs;
}
// Blank cells are 0; only Sum Blocks contains closed cells, also stored as 0.
export function wins(p,board){
 if(!Array.isArray(board)||board.length!==p.givens.length||!p.givens.every((v,i)=>v===0||board[i]===v))return false;
 if(!board.every((v,i)=>p.open?.[i]===false?v===0:Number.isInteger(v)&&v>=1&&v<=p.max))return false;
 switch(p.id){
  case 'skyscrapers': return latin(board)&&Object.entries(skySides(board)).every(([side,found])=>found.every((v,i)=>!p.sides[side][i]||v===p.sides[side][i]));
  case 'futoshiki': return latin(board)&&signsMatch(board,p.edges);
  case 'magic-square': return new Set(board).size===9&&range(3).every(i=>sum(boardRow(board,i,3))===15&&sum(boardCol(board,i,3))===15)&&diagonals.every(d=>sum(d.map(i=>board[i]))===15);
  case 'number-path': return new Set(board).size===16 && range(15).every(i=>pathNeighbors[board.indexOf(i+1)].includes(board.indexOf(i+2)));
  case 'sum-blocks': return p.runs.every(({cells,target})=>{
   const xs=cells.map(i=>board[i]);return new Set(xs).size===xs.length&&sum(xs)===target;
  });
  default: return false;
 }
}
function latinSolve(p, limit) {
 const found=[], board=Array(16).fill(0), sides=p.sides;
 const options=range(4).map(r=>rows4.filter(row=>row.every((v,c)=>!p.givens[r*4+c]||p.givens[r*4+c]===v)&&
  (!sides||(!sides.left[r]||visible(row)===sides.left[r])&&(!sides.right[r]||visible([...row].reverse())===sides.right[r]))));
 function visit(r){
  if(r===4){if(wins(p,board))found.push([...board]);return;}
  for(const row of options[r]){
   if(found.length>=limit)return;
   if(row.some((v,c)=>range(r).some(other=>board[other*4+c]===v)))continue;
   row.forEach((v,c)=>board[r*4+c]=v);
   if(!p.edges||signsMatch(board,p.edges))visit(r+1);
   row.forEach((_,c)=>board[r*4+c]=0);
  }
 }
 visit(0);return found;
}
const magicRoot=[8,1,6,3,5,7,4,9,2];
function orient(values,n,rotation,flip){
 const out=Array(values.length);
 for(let i=0;i<values.length;i++){
  let r=Math.floor(i/n),c=i%n;
  if(flip)c=n-1-c;
  for(let j=0;j<rotation;j++)[r,c]=[c,n-1-r];
  out[r*n+c]=values[i];
 }
 return out;
}
const magicBoards=range(8).map(i=>orient(magicRoot,3,i%4,i>=4));
function pathSolve(p,limit,order=range(16)){
 const found=[], fixed=Array(17).fill(-1);
 p.givens.forEach((v,i)=>{if(v)fixed[v]=i;});
 const board=[...p.givens];
 function visit(value,previous,mask){
  if(value===17){found.push([...board]);return;}
  const pos=fixed[value], candidates=pos>=0?[pos]:order;
  for(const i of candidates){
   if(found.length>=limit)return;
   if(mask&(1<<i)||board[i]&&board[i]!==value||previous>=0&&!pathNeighbors[previous].includes(i))continue;
   let next=value+1;while(next<=16&&fixed[next]<0)next++;
   if(next<=16){
    const j=fixed[next];
    if(Math.max(Math.abs(i%4-j%4),Math.abs((i>>2)-(j>>2)))>next-value)continue;
   }
   const was=board[i];board[i]=value;visit(value+1,i,mask|(1<<i));board[i]=was;
  }
 }
 visit(1,-1,0);return found;
}
function sumSolve(p,limit) {
 const found=[], board=[...p.givens],byCell=board.map((_,i)=>p.runs.filter(run=>run.cells.includes(i)));
 function feasible({cells,target}){
  const taken=cells.map(i=>board[i]).filter(Boolean), used=new Set(taken);
  if(used.size!==taken.length)return false;
  const empty=cells.length-taken.length, remaining=target-sum(taken);
  if(!empty)return remaining===0;
  const free=seq(9).filter(x=>!used.has(x));
  return remaining>=sum(free.slice(0,empty))&&remaining<=sum(free.slice(-empty));
 }
 function visit(){
  let best=-1, values;
  for(let i=0;i<board.length;i++){
   if(board[i]||!p.open[i])continue;
   const candidates=seq(9).filter(v=>{board[i]=v;const valid=byCell[i].every(feasible);board[i]=0;return valid;});
   if(!candidates.length)return;
   if(!values||candidates.length<values.length){values=candidates;best=i;if(values.length===1)break;}
  }
  if(best<0){if(wins(p,board))found.push([...board]);return;}
  for(const v of values){
   if(found.length>=limit)return;
   board[best]=v;visit();board[best]=0;
  }
 }
 if(p.runs.every(feasible))visit();return found;
}
export function solveNumber(p,limit=2){
 switch(p.id){
  case 'skyscrapers':case 'futoshiki':return latinSolve(p,limit);
  case 'magic-square':return magicBoards.filter(board=>wins(p,board)).slice(0,limit);
  case 'number-path':return pathSolve(p,limit);
  case 'sum-blocks':return sumSolve(p,limit);
  default:return [];
 }
}
function carve(p,random,wanted,keep=[]){
 for(const i of shuffle(range(p.givens.length),random)){
  if(!p.givens[i]||keep.includes(p.givens[i]))continue;
  const was=p.givens[i];p.givens[i]=0;
  if(solveNumber(p).length!==1)p.givens[i]=was;
  if(p.givens.filter(Boolean).length<=wanted)break;
 }
}
export function makeNumber(id,day){
 const random=randomFor(id,day);
 const latinValues=(n,max=n)=>{
  const rows=shuffle(range(max),random).slice(0,n),cols=shuffle(range(max),random).slice(0,n),digits=shuffle(seq(max),random);
  return rows.flatMap(r=>cols.map(c=>digits[(r+c)%max]));
 };
 const n=id==='magic-square'?3:4;
 const max=id==='number-path'?16:id==='sum-blocks'||id==='magic-square'?9:4;
 let solution, extras={};
 if(id==='skyscrapers'){
  solution=latinValues(4);extras.sides=skySides(solution);
 } else if(id==='futoshiki'){
  solution=latinValues(4);
  extras.edges=range(16).flatMap(i=>[i%4<3?i+1:-1,i<12?i+4:-1].filter(j=>j>=0).map(j=>solution[i]<solution[j]?[i,j]:[j,i]));
 } else if(id==='magic-square'){
  solution=magicBoards[random(8)];
 } else if(id==='number-path'){
  const order=shuffle(range(16),random);
  [solution]=pathSolve({givens:Array(16).fill(0)},1,order);
 } else if(id==='sum-blocks'){
  const blocks=orient(range(16).map(i=>i===3||i===12?1:0),4,random(4),Boolean(random(2)));
  const open=blocks.map(x=>x===0);
  solution=latinValues(4,9).map((v,i)=>open[i]?v:0);
  extras={open,runs:createRuns(open,4).map(run=>({...run,target:sum(run.cells.map(i=>solution[i]))}))};
 } else return null;
 const p={id,n,max,givens:[...solution],solution,...extras};
 carve(p,random,{'skyscrapers':0,'futoshiki':1,'magic-square':2,'number-path':7,'sum-blocks':4}[id],id==='number-path'?[1,16]:[]);
 if(id==='skyscrapers'){
  const sides=Object.keys(p.sides);
  for(const i of shuffle(range(16),random).slice(0,9)){
   const counts=p.sides[sides[i>>2]],j=i%4,was=counts[j];counts[j]=0;
   if(solveNumber(p).length!==1)counts[j]=was;
  }
 }
 if(id==='futoshiki')for(const edge of shuffle(p.edges,random)){
  if(p.edges.length<=6)break;
  const earlier=p.edges;p.edges=p.edges.filter(item=>item!==edge);
  if(solveNumber(p).length!==1)p.edges=earlier;
 }
 return p;
}
