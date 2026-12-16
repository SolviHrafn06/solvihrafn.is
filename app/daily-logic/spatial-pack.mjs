function random(seed) {
 let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);
 return ()=>{h=(h+0x6d2b79f5)|0;let t=Math.imul(h^h>>>15,1|h);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296};
}
function mix(items,rng){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export const n=6;
const all=Array.from({length:n*n},(_,i)=>i);
const boards=new Map();
// Cells and neighbour lists for a w-by-w minefield.
function board(w=n){
 if(!boards.has(w)){
  const cells=Array.from({length:w*w},(_,i)=>i);
  boards.set(w,{cells,adjacency:cells.map(i=>cells.filter(j=>j!==i&&Math.abs(i%w-j%w)<=1&&Math.abs((i/w|0)-(j/w|0))<=1))});
 }
 return boards.get(w);
}
export const around=(i,w=n)=>board(w).adjacency[i];
function flood(puzzle,at,visible,flags){
 const {adjacency}=board(puzzle.size);
 const marked=new Set(visible), blocked=new Set(flags), work=[at];
 for(let i=0;i<work.length;i++){
  const cell=work[i];
  if(marked.has(cell)||blocked.has(cell)||puzzle.mines.includes(cell))continue;
  marked.add(cell);
  if(!puzzle.clues[cell])work.push(...adjacency[cell]);
 }
 return [...marked];
}
export function deduceMines(puzzle){
 const {adjacency,cells}=board(puzzle.size);
 let open=flood(puzzle,puzzle.start,[],[]), flags=[];
 for(let i=0;i<cells.length;i++){
  const before=open.length+flags.length;
  for(const at of open){
   const near=adjacency[at],unknown=near.filter(j=>!open.includes(j)&&!flags.includes(j));
   const remaining=puzzle.clues[at]-near.filter(j=>flags.includes(j)).length;
   if(!remaining)for(const j of unknown)open=flood(puzzle,j,open,flags);
   else if(remaining===unknown.length)flags.push(...unknown);
  }
  if(open.length===cells.length-puzzle.mines.length)return true;
  if(before===open.length+flags.length)return false;
 }
 return false;
}
export const bigMinesSize=8, bigMinesCount=12;
// v2: 8x8 with 12 mines, where the opening clears less than half the board. Saves from before v2 keep v1.
export function dailyMines(day,version=2){
 if(version!==2)return dailyMinesV1(day);
 const rng=random('mines:v2:'+day), w=bigMinesSize, {cells,adjacency}=board(w);
 for(let i=0;i<4000;i++){
  const start=(2+Math.floor(rng()*4))*w+2+Math.floor(rng()*4);
  const legal=cells.filter(c=>c!==start&&!adjacency[start].includes(c));
  const mines=mix(legal,rng).slice(0,bigMinesCount);
  const puzzle={size:w,start,mines,clues:cells.map(c=>adjacency[c].filter(j=>mines.includes(j)).length)};
  const opened=flood(puzzle,start,[],[]).length;
  if(opened<=0.45*(cells.length-bigMinesCount)&&deduceMines(puzzle))return puzzle;
 }
 return dailyMinesV1(day);
}
function dailyMinesV1(day){
 const {adjacency}=board(n);
 const rng=random('mines:v1:'+day);
 const start=14+Math.floor(rng()*2)+Math.floor(rng()*2)*6;
 const legal=all.filter(i=>i!==start&&!adjacency[start].includes(i));
 function make(mines){return {start,mines,clues:all.map(i=>adjacency[i].filter(j=>mines.includes(j)).length)};}
 for(let i=0;i<500;i++){
  const puzzle=make(mix(legal,rng).slice(0,6));
  if(deduceMines(puzzle))return puzzle;
 }
 // A straight strip at the top leaves the entire remaining field open.
 return make([0,1,2,3,4,5]);
}
export function minesStep(puzzle,state,at,mode){
 const total=(puzzle.size??n)**2;
 if(!Number.isInteger(at)||at<0||at>=total||state.won||state.lost||!['flag','open'].includes(mode)||state.open.includes(at))return state;
 if(mode==='flag'){
  const already=state.flags.includes(at);
  if(!already&&state.flags.length>=puzzle.mines.length)return state;
  return {...state,flags:already?state.flags.filter(i=>i!==at):[...state.flags,at]};
 }
 if(state.flags.includes(at))return state;
 if(!state.open.length&&at!==puzzle.start)return state;
 if(puzzle.mines.includes(at))return {...state,lost:true};
 const open=flood(puzzle,at,state.open,state.flags);
 return {...state,open,won:open.length===total-puzzle.mines.length};
}
export function replayMines(puzzle,moves){
 let state={open:[],flags:[],won:false,lost:false}, history=[];
 for(const action of Array.isArray(moves)?moves.slice(0,5000):[]){
  if(!Array.isArray(action))continue;
  const next=minesStep(puzzle,state,...action);
  if(next!==state){history.push(action);state=next;}
 }
 return {...state,history};
}

export const qSize=7;
export function attacks(a,b){
 const x=a%qSize-b%qSize,y=(a/qSize|0)-(b/qSize|0);
 return !x||!y||Math.abs(x)===Math.abs(y);
}
const queenCells=Array.from({length:qSize*qSize},(_,i)=>i);
const queensSolutions=[];
function visitQueens(rows=[]){
 if(rows.length===qSize){queensSolutions.push(rows);return;}
 for(let x=0;x<qSize;x++){const i=rows.length*qSize+x;if(!rows.some(j=>attacks(i,j)))visitQueens([...rows,i]);}
}
visitQueens();
export function dailyQueens(day){
 const rng=random('queens:v1:'+day),answer=queensSolutions[Math.floor(rng()*queensSolutions.length)];
 // Block one square from each remaining arrangement, then scatter harmless blockers.
 const blocks=new Set();
 for(const other of mix(queensSolutions.filter(s=>s!==answer),rng)){
  if(other.some(i=>blocks.has(i)))continue;
  blocks.add(mix(other.filter(i=>!answer.includes(i)),rng)[0]);
 }
 for(const i of mix(queenCells.filter(i=>!answer.includes(i)),rng)){
  if(blocks.size>=13)break;blocks.add(i);
 }
 return {answer,blocks:[...blocks].sort((a,b)=>a-b)};
}
export const countQueens=blocks=>queensSolutions.filter(s=>s.every(i=>!blocks.includes(i))).length;
export function replayQueens(puzzle,moves){
 let chosen=[],history=[];
 for(const at of Array.isArray(moves)?moves.slice(0,5000):[]){
  if(!Number.isInteger(at)||at<0||at>=qSize*qSize||puzzle.blocks.includes(at))continue;
  if(chosen.includes(at))chosen=chosen.filter(i=>i!==at);
  else if(chosen.length<qSize)chosen=[...chosen,at];
  else continue;
  history.push(at);
  if(chosen.length===qSize&&chosen.every(a=>!chosen.some(b=>a!==b&&attacks(a,b))))break;
 }
 const clashes=chosen.filter(a=>chosen.some(b=>a!==b&&attacks(a,b)));
 return {chosen,clashes,history,won:chosen.length===qSize&&!clashes.length};
}

const templates=[
 [[0,0],[2,0],[4,0],[0,2],[2,2],[4,2],[2,4],[4,4]],
 [[0,0],[2,0],[4,0],[0,2],[4,2],[0,4],[2,4],[4,4],[2,2]],
 [[0,0],[2,0],[2,1],[4,1],[0,3],[2,3],[4,3],[0,4],[2,4]],
 [[0,0],[2,0],[0,1],[4,1],[0,3],[2,3],[4,3],[2,4],[4,4]]
];
function crossing(a,b){
 const [h,v]=a.y===a.v?[a,b]:[b,a];
 return h.y===h.v&&v.x===v.u&&v.x>h.x&&v.x<h.u&&h.y>v.y&&h.y<v.v;
}
function bridgeGraph(points){
 const edges=[];
 points.forEach(([x,y],i)=>{
  const nextX=points.findIndex(([u,v])=>v===y&&u>x&&!points.some(([w,z])=>z===y&&w>x&&w<u));
  const nextY=points.findIndex(([u,v])=>u===x&&v>y&&!points.some(([w,z])=>w===x&&z>y&&z<v));
  for(const j of [nextX,nextY])if(j!==-1)edges.push({a:i,b:j,x,y,u:points[j][0],v:points[j][1]});
 });
 return edges.map((e,i)=>({...e,cross:edges.flatMap((other,j)=>i!==j&&crossing(e,other)?[j]:[])}));
}
export function bridgesConnected(p,values){
 const visited=new Set([0]);
 for(const at of visited)p.edges.forEach((e,i)=>{
  if(!values[i])return;
  if(e.a===at)visited.add(e.b);
  if(e.b===at)visited.add(e.a);
 });
 return visited.size===p.points.length;
}
export function countBridges(p,limit=2){
 const values=p.edges.map(()=>0), left=p.points.map(p=>p.need), remaining=p.points.map((_,i)=>p.edges.filter(e=>e.a===i||e.b===i).length);
 let count=0;
 function dfs(i){
  if(count>=limit)return;
  if(i===p.edges.length){if(left.every(k=>!k)&&bridgesConnected(p,values))count++;return;}
  const {a,b,cross}=p.edges[i];
  remaining[a]--;remaining[b]--;
  const max=cross.some(k=>values[k])?0:Math.min(2,left[a],left[b]);
  for(let n=Math.max(0,left[a]-2*remaining[a],left[b]-2*remaining[b]);n<=max;n++){
   values[i]=n;left[a]-=n;left[b]-=n;dfs(i+1);left[a]+=n;left[b]+=n;values[i]=0;
  }
  remaining[a]++;remaining[b]++;
 }
 dfs(0);return count;
}
export const bridgesSize=7;
// v2 grows a random island chain on a 7x7 grid; saves made before v2 keep their v1 board.
export function dailyBridges(day,version=2){
 if(version!==2)return dailyBridgesV1(day);
 const rng=random('bridges:v2:'+day), S=bridgesSize, steps=[[1,0],[-1,0],[0,1],[0,-1]];
 for(let attempt=0;attempt<400;attempt++){
  const used=new Set(), points=[[Math.floor(rng()*S),Math.floor(rng()*S)]], links=[];
  used.add(points[0].join());
  const goal=10+Math.floor(rng()*4);
  for(let tries=0;points.length<goal&&tries<300;tries++){
   const from=Math.floor(rng()*points.length),[dx,dy]=steps[Math.floor(rng()*4)],len=2+Math.floor(rng()*3);
   const [x,y]=points[from],tx=x+dx*len,ty=y+dy*len;
   if(tx<0||ty<0||tx>=S||ty>=S)continue;
   const path=Array.from({length:len},(_,k)=>[x+dx*(k+1),y+dy*(k+1)].join());
   if(path.some(c=>used.has(c)))continue;
   path.forEach(c=>used.add(c));
   points.push([tx,ty]);links.push([from,points.length-1,rng()<.4?2:1]);
  }
  if(points.length<goal)continue;
  const order=points.map((p,i)=>i).sort((a,b)=>points[a][1]-points[b][1]||points[a][0]-points[b][0]);
  const arr=order.map(i=>points[i]), at=order.map((_,i)=>order.indexOf(i));
  const edges=bridgeGraph(arr), answer=edges.map(()=>0);
  for(const [a,b,count] of links){
   const i=edges.findIndex(e=>(e.a===at[a]&&e.b===at[b])||(e.a===at[b]&&e.b===at[a]));
   if(i===-1)break;
   answer[i]=count;
  }
  if(answer.reduce((s,n)=>s+(n>0),0)!==links.length||!answer.includes(2))continue;
  const totals=arr.map(()=>0);edges.forEach((e,i)=>{totals[e.a]+=answer[i];totals[e.b]+=answer[i];});
  const puzzle={size:S,points:arr.map(([x,y],i)=>({x,y,need:totals[i]})),edges,answer};
  if(countBridges(puzzle)===1)return puzzle;
 }
 return dailyBridgesV1(day);
}
function dailyBridgesV1(day){
 const rng=random('bridges:v1:'+day);
 for(let attempt=0;attempt<300;attempt++){
  const flipX=rng()<.5,flipY=rng()<.5,swap=rng()<.5;
  const arr=templates[Math.floor(rng()*templates.length)].map(([a,b])=>{
   const x=swap?b:a,y=swap?a:b;return [flipX?4-x:x,flipY?4-y:y];
  }).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
  const edges=bridgeGraph(arr), answer=edges.map(()=>0);
  for(const i of mix(edges.map((_,i)=>i),rng))if(!edges[i].cross.some(j=>answer[j])){
   answer[i]=rng()<.21?0:rng()<.45?2:1;
  }
  const totals=arr.map(()=>0);edges.forEach((e,i)=>{totals[e.a]+=answer[i];totals[e.b]+=answer[i];});
  if(totals.some(n=>!n)||!answer.includes(2)||!answer.includes(0))continue;
  const puzzle={points:arr.map(([x,y],i)=>({x,y,need:totals[i]})),edges,answer};
  if(bridgesConnected(puzzle,answer)&&countBridges(puzzle)===1)return puzzle;
 }
 const arr=[[0,0],[2,0],[4,0],[4,2],[4,4]],edges=bridgeGraph(arr);
 return {points:arr.map(([x,y],i)=>({x,y,need:[1,3,3,3,2][i]})),edges,answer:[1,2,1,2]};
}
export function replayBridges(puzzle,moves){
 const values=puzzle.edges.map(()=>0),history=[];
 for(const i of Array.isArray(moves)?moves.slice(0,5000):[]){
  if(!Number.isInteger(i)||!puzzle.edges[i])continue;
  const next=(values[i]+1)%3;
  if(next&&puzzle.edges[i].cross.some(j=>values[j]))continue;
  values[i]=next;history.push(i);
  if(bridgeState(puzzle,values).won)break;
 }
 return {...bridgeState(puzzle,values),values,history};
}
export function bridgeState(puzzle,values){
 const placed=puzzle.points.map(()=>0);
 puzzle.edges.forEach((e,i)=>{placed[e.a]+=values[i];placed[e.b]+=values[i];});
 const matched=placed.filter((v,i)=>v===puzzle.points[i].need).length;
 const connected=bridgesConnected(puzzle,values);
 const cross=puzzle.edges.some((e,i)=>values[i]&&e.cross.some(j=>values[j]));
 return {placed,matched,connected,won:matched===placed.length&&connected&&!cross};
}
