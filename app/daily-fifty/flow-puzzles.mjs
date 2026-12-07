export const size=5;
const cells=Array.from({length:size*size},(_,i)=>i);
export const xy=at=>[at%size,Math.floor(at/size)];
export function adjacent(a,b){
 if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=25||b>=25)return false;
 const[x,y]=xy(a),[u,v]=xy(b);return Math.abs(x-u)+Math.abs(y-v)===1;
}
const graph=cells.map(i=>cells.filter(j=>adjacent(i,j)));
function random(seed){
 let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);
 return()=>{h=(h+0x6d2b79f5)|0;let t=Math.imul(h^h>>>15,1|h);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296;};
}
function mix(list,rng){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const endpoints=paths=>paths.map(p=>[p[0],p.at(-1)]);
export const owners=p=>new Map(p.pairs.flatMap((pair,id)=>pair.map(at=>[at,id])));
function distance(a,b){const[x,y]=xy(a),[u,v]=xy(b);return Math.abs(x-u)+Math.abs(y-v);}
function cover(rng){
 let budget=320;
 const start=1+Math.floor(rng()*25)-1, path=[start], seen=new Set(path);
 function walk(at){
  if(path.length===25)return true;
  if(--budget<=0)return false;
  for(const next of mix(graph[at].filter(i=>!seen.has(i)),rng).sort((a,b)=>graph[a].filter(i=>!seen.has(i)).length-graph[b].filter(i=>!seen.has(i)).length)){
   if(budget<=0)return false;
   path.push(next);seen.add(next);
   if(walk(next))return true;
   path.pop();seen.delete(next);
  }
  return false;
 }
 return walk(start)?path:null;
}
export function flowState(p,paths){
 const own=owners(p), occupied=new Set(), complete=[];
 if(!Array.isArray(paths)||paths.length!==p.pairs.length)return {valid:false,won:false,complete,filled:0};
 for(const [id,path] of paths.entries()){
  if(!Array.isArray(path)||path.length>25)return {valid:false,won:false,complete,filled:0};
  for(const [i,at] of path.entries()){
   if(!Number.isInteger(at)||at<0||at>=25||occupied.has(at)||(i===0&&own.get(at)!==id)||
    (i>0&&!adjacent(path[i-1],at))||(own.has(at)&&(own.get(at)!==id||(i!==0&&i!==path.length-1)))){
    return {valid:false,won:false,complete,filled:0};
   }
   occupied.add(at);
  }
  complete.push(path.length>1&&own.get(path.at(-1))===id);
 }
 const filled=new Set([...own.keys(),...occupied]).size;
 return {valid:true,filled,complete,won:complete.every(Boolean)&&filled===25};
}

// Count solutions excluding a path reversed end-to-start; each color starts at a fixed endpoint.
export function countFlow(p,limit=2,maxNodes=6000){
 const own=owners(p), selected=new Int8Array(25).fill(-1), n=p.pairs.length;
 const order=Array.from({length:n},(_,i)=>i).sort((a,b)=>distance(...p.pairs[b])-distance(...p.pairs[a]));
 for(const [at,id] of own)selected[at]=id;
 let solutions=0,nodes=0,cutoff=false;
 function opensTo(at,target,id){
  let queue=[at];const passed=new Set(queue);
  for(const cell of queue)for(const next of graph[cell]){
   if(next===target)return true;
   if(!passed.has(next)&&selected[next]<0){passed.add(next);queue.push(next);}
  }
  return false;
 }
 function viable(){
  for(let at=0;at<25;at++)if(selected[at]<0&&graph[at].every(j=>selected[j]>=0&&!own.has(j)))return false;
  return true;
 }
 function run(level,at,left){
  if(solutions>=limit||cutoff)return;
  if(++nodes>maxNodes){cutoff=true;return;}
  const id=order[level], target=p.pairs[id][1];
  for(const next of graph[at]){
   if(next===target){
    if(level===n-1){if(!left)solutions++;}
    else if(viable()&&order.slice(level+1).every(j=>opensTo(...p.pairs[j],j)))run(level+1,p.pairs[order[level+1]][0],left);
   }else if(selected[next]<0){
    selected[next]=id;
    if(opensTo(next,target,id))run(level,next,left-1);
    selected[next]=-1;
   }
   if(solutions>=limit||cutoff)return;
  }
 }
 run(0,p.pairs[order[0]][0],25-own.size);
 return {solutions,cutoff,nodes};
}
export function dailyFlow(day){
 const rng=random('color-flow:v1:'+day);
 let fallback=null,best=-1;
 for(let loop=0;loop<85;loop++){
  const path=cover(rng);if(!path)continue;
  const lens=Array(5).fill(3);
  for(let i=0;i<10;i++){const target=Math.floor(rng()*5);if(lens[target]<8)lens[target]++;else lens[lens.indexOf(Math.min(...lens))]++;}
  let start=0;
  const solution=mix(lens.map(n=>{const segment=path.slice(start,start+n);start+=n;return rng()<.5?segment:segment.reverse();}),rng);
  const pairs=endpoints(solution),quality=pairs.reduce((sum,pair)=>sum+distance(...pair),0);
  const close=pairs.filter(pair=>distance(...pair)===1).length;
  const p={size,pairs,solution};
  if(quality-close*4>best){best=quality-close*4;fallback=p;}
  if(close>1||quality<14)continue;
  const proof=countFlow(p);
  if(!proof.cutoff&&proof.solutions===1)return p;
 }
 if(fallback)return fallback;
 // Connected row paths are valid even if a Hamiltonian-search budget is exhausted.
 const solution=Array.from({length:5},(_,r)=>cells.slice(r*5,r*5+5));
 return {size,pairs:endpoints(solution),solution};
}

export function beginFlow(p,paths,active,at){
 const own=owners(p), id=own.get(at);
 if(id!==undefined){
  const existing=paths[id];
  if(active===id&&existing[0]!==at&&existing.at(-1)!==at)return extendFlow(p,paths,id,at);
  if(existing.at(-1)===at&&existing.length>1){
   const copy=[...paths];copy[id]=[...existing].reverse();return {paths:copy,active:id};
  }
  const copy=[...paths];copy[id]=[at];return {paths:copy,active:id};
 }
 const occupied=paths.findIndex(path=>path.includes(at));
 if(occupied!==-1&&occupied!==active){
  const copy=[...paths];copy[occupied]=copy[occupied].slice(0,copy[occupied].indexOf(at)+1);
  return {paths:copy,active:occupied};
 }
 if(active!==null)return extendFlow(p,paths,active,at);
 return {paths,active};
}
export function extendFlow(p,paths,id,at){
 const path=paths[id];
 if(!path?.length||!adjacent(path.at(-1),at))return {paths,active:id};
 const inPath=path.indexOf(at);
 if(inPath>=0){
  const copy=[...paths];copy[id]=path.slice(0,inPath+1);return {paths:copy,active:id};
 }
 const own=owners(p);
 if((own.has(path.at(-1))&&path.length>1)||paths.some((other,j)=>j!==id&&other.includes(at))||
  (own.has(at)&&own.get(at)!==id))return {paths,active:id};
 const copy=[...paths];copy[id]=[...path,at];return {paths:copy,active:id};
}