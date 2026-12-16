const filled=n=>Array.from({length:n*n},(_,i)=>i);
const point=(i,n)=>[i%n,Math.floor(i/n)];
export const cross=(i,n)=>[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>{const[x,y]=point(i,n),a=x+dx,b=y+dy;return a>=0&&b>=0&&a<n&&b<n?b*n+a:-1;}).filter(i=>i>=0);
function touch(a,b,n,diagonal=true){const [x,y]=point(a,n),[u,v]=point(b,n);return a!==b&&(diagonal?Math.max(Math.abs(x-u),Math.abs(y-v)):Math.abs(x-u)+Math.abs(y-v))===1;}
function rngFor(seed){let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=(h+0x6d2b79f5)|0;let t=Math.imul(h^h>>>15,1|h);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296;};}
function mix(list,rng){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function scope(list,n){
 const remaining=new Set(list), groups=[];
 while(remaining.size){const a=remaining.values().next().value,group=new Set([a]);remaining.delete(a);
 for(const v of group)for(const c of cross(v,n))if(remaining.delete(c))group.add(c);
 groups.push([...group]);}
 return groups;
}
function runs(indices,n){
 const rows=Array(n).fill(0),cols=Array(n).fill(0);
 for(const i of indices){const[x,y]=point(i,n);rows[y]++;cols[x]++;}
 return {rows,cols};
}
const equal=(a,b)=>a.every((value,i)=>value===b[i]);
export function slitherCheck(p,marks){
 const counts=p.sides.map(ids=>ids.filter(i=>marks[i]===1).length), active=p.edges.filter((_,i)=>marks[i]===1);
 const degree=new Map();
 for(const [a,b] of active){degree.set(a,[...(degree.get(a)??[]),b]);degree.set(b,[...(degree.get(b)??[]),a]);}
 const seen=new Set(active.length?[active[0][0]]:[]);
 for(const i of seen)for(const next of degree.get(i))seen.add(next);
 const branches=new Set(),ends=new Set(),impossible=new Set();
 for(const [i,neighbors] of degree){
  if(neighbors.length>2)branches.add(i);
  if(neighbors.length===1)ends.add(i);
 }
 p.clues.forEach((clue,i)=>{
  if(clue!==null&&(counts[i]>clue||p.sides[i].filter(edge=>marks[edge]!==2).length<clue))impossible.add(i);
 });
 const satisfied=p.clues.filter((v,i)=>v!==null&&v===counts[i]).length;
 const exact=p.clues.every((v,i)=>v===null||v===counts[i]);
 const closed=active.length>0&&!branches.size&&!ends.size;
 const multipleLoops=closed&&seen.size<degree.size,loop=closed&&!multipleLoops;
 return {satisfied,counts,loop,branches,ends,impossible,multipleLoops,won:exact&&loop};
}
export function slither(day){
 const n=5, rng=rngFor('slitherlink:v1:'+day), cells=filled(n), edges=[], lookup=new Map();
 for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){const a=y*(n+1)+x;
  if(x<n){lookup.set(a+':h',edges.length);edges.push([a,a+1]);}
  if(y<n){lookup.set(a+':v',edges.length);edges.push([a,a+n+1]);}
 }
 const sides=cells.map(i=>{const[x,y]=point(i,n),a=y*(n+1)+x;return [lookup.get(a+':h'),lookup.get(a+':v'),lookup.get((a+1)+':v'),lookup.get((a+n+1)+':h')];});
 const boundary=area=>{const answer=edges.map(()=>0);for(const i of area)for(const e of sides[i])answer[e]^=1;return answer;};
 const area=new Set([Math.floor(rng()*cells.length)]), target=7+Math.floor(rng()*8);
 for(let i=1;i<target;i++){
  const next=mix(new Set([...area].flatMap(at=>cross(at,n)).filter(at=>!area.has(at))),rng).find(at=>
   slitherCheck({edges,sides,clues:cells.map(()=>null)},boundary([...area,at])).loop);
  if(next===undefined)break;area.add(next);
 }
 const answer=boundary(area),clues=sides.map(e=>e.reduce((sum,j)=>sum+answer[j],0));
 for(const i of mix(cells,rng).slice(0,3))clues[i]=null;
 return {n,edges,sides,answer,clues};
}
export function nurikabeCheck(p,marks){
 const sea=marks.flatMap((v,i)=>v===1?[i]:[]), land=p.cells.filter(i=>!sea.includes(i));
 const seaCount=sea.length,seaTarget=p.cells.length-Object.values(p.clues).reduce((sum,v)=>sum+v,0);
 const poolCells=new Set();
 let pools=0;
 for(const i of sea)if(i%p.n<p.n-1&&sea.includes(i+1)&&sea.includes(i+p.n)&&sea.includes(i+p.n+1)){
  pools++;
  for(const cell of [i,i+1,i+p.n,i+p.n+1])poolCells.add(cell);
 }
 const islands=scope(land,p.n);
 const correct=islands.filter(group=>{const clues=group.filter(c=>p.clues[c]);return clues.length===1&&group.length===p.clues[clues[0]];}).length;
 const allIslands=correct===islands.length&&Object.values(p.clues).length===correct;
 const connected=scope(sea,p.n).length===1;
 // Blanks can still become sea until the island sizes account for all remaining squares.
 const full=seaCount>=seaTarget;
 const confirmed=full?islands:scope(land.filter(i=>p.clues[i]||marks[i]===2),p.n);
 const merged=new Set(),oversized=new Set(),undersized=new Set(),stray=new Set();
 for(const group of confirmed){
  const clues=group.filter(i=>p.clues[i]);
  let issue;
  if(clues.length>1)issue=merged;
  else if(!clues.length)issue=full?stray:null;
  else if(group.length>p.clues[clues[0]])issue=oversized;
  else if(full&&group.length<p.clues[clues[0]])issue=undersized;
  if(issue)for(const i of group)issue.add(i);
 }
 return {pools,correct,seaCount,seaTarget,poolCells,merged,oversized,undersized,stray,
  disconnected:full&&!connected,won:allIslands&&!pools&&connected};
}
export function nurikabe(day){
 const n=5,cells=filled(n),rng=rngFor('nurikabe:v1:'+day);
 for(let nudge=0;nudge<6000;nudge++){
  const sea=cells.filter(()=>rng()<.55),land=cells.filter(i=>!sea.includes(i)), groups=scope(land,n);
  if(groups.length<3||groups.length>6||!groups.some(g=>g.length>=3)||groups.some(g=>g.length>7))continue;
  const clues=Object.fromEntries(groups.map(g=>[g[Math.floor(rng()*g.length)],g.length]));
  const answer=cells.map(i=>+sea.includes(i)), p={n,cells,clues,answer};
  if(nurikabeCheck(p,answer).won)return p;
 }
 // Verified fallback shoreline, used only if rejection sampling is exhausted.
 const land=[...'0001001111010100111001011'].flatMap((v,i)=>v==='0'?[i]:[]),groups=scope(land,n);
 const answer=cells.map(i=>+!land.includes(i)),clues=Object.fromEntries(groups.map(g=>[g[0],g.length]));
 return {n,cells,clues,answer};
}
export function hitoriCheck(p,marks){
 const black=marks.flatMap((v,i)=>v===1?[i]:[]),white=p.cells.filter(i=>!black.includes(i));
 const repeats=new Set(),touching=new Set();
 for(const i of white){const[x,y]=point(i,p.n);for(const j of white)if(j!==i&&p.values[i]===p.values[j]&&(j%p.n===x||Math.floor(j/p.n)===y))repeats.add(i);}
 for(const i of black)if(cross(i,p.n).some(j=>black.includes(j)))touching.add(i);
 const groups=scope(white,p.n).sort((a,b)=>b.length-a.length);
 const isolated=new Set(groups.slice(1).flat());
 return {repeats,touching,isolated,won:!repeats.size&&!touching.size&&groups.length===1};
}
export function hitori(day){
 const n=6,cells=filled(n),rng=rngFor('hitori:v1:'+day);
 const perm=()=>mix([0,1,2,3,4,5],rng), a=perm(),b=perm(),c=perm();
 const values=cells.map(i=>{const[x,y]=point(i,n);return 1+c[(a[x]+b[y])%n];}), black=[];
 for(const i of mix(cells,rng))if(!black.some(j=>touch(i,j,n,false))&&scope(cells.filter(c=>c!==i&&!black.includes(c)),n).length===1){
  black.push(i);if(black.length===10)break;
 }
 for(const i of black){const[x,y]=point(i,n), candidates=cells.filter(j=>!black.includes(j)&&(j%n===x||Math.floor(j/n)===y)&&values[j]!==values[i]);
  values[i]=candidates.length?values[candidates[Math.floor(rng()*candidates.length)]]:values[i];}
 return {n,cells,values,answer:cells.map(i=>+black.includes(i))};
}
function competingTents(tents,trees,n){
 const chosen=new Map(),available=new Set(trees),competing=new Set();
 function pair(tent,seen){
  for(const tree of cross(tent,n))if(available.has(tree)&&!seen.has(tree)){
   seen.add(tree);
   if(!chosen.has(tree)||pair(chosen.get(tree),seen)){chosen.set(tree,tent);return true;}
  }
  return false;
 }
 for(const tent of tents){
  const seen=new Set();
  if(pair(tent,seen)||!seen.size)continue;
  // A failed reassignment identifies every tent competing for these trees.
  competing.add(tent);
  for(const tree of seen)competing.add(chosen.get(tree));
 }
 return competing;
}
export function tentsCheck(p,marks){
 const placed=marks.flatMap((v,i)=>v===1?[i]:[]),{rows,cols}=runs(placed,p.n);
 const conflicts=new Set(placed.filter(i=>p.trees.includes(i)||placed.some(j=>touch(i,j,p.n))||!p.trees.some(t=>cross(t,p.n).includes(i))));
 const competing=competingTents(placed,p.trees,p.n);
 const excess=(counts,targets)=>new Set(counts.flatMap((count,i)=>count>targets[i]?[i]:[]));
 return {rows,cols,conflicts,competing,overRows:excess(rows,p.rows),overCols:excess(cols,p.cols),
  won:placed.length===p.trees.length&&!conflicts.size&&equal(rows,p.rows)&&equal(cols,p.cols)&&!competing.size};
}
export function tents(day){
 const n=6,cells=filled(n),rng=rngFor('tents:v1:'+day);
 for(let attempt=0;attempt<80;attempt++){
  const positions=[];
  for(const i of mix(cells,rng))if(!positions.some(j=>touch(i,j,n))){positions.push(i);if(positions.length===8)break;}
  if(positions.length!==8)continue;
  const trees=[];
  for(const i of positions){
   const available=cross(i,n).filter(j=>!trees.includes(j)&&!positions.includes(j));
   if(!available.length)break;
   trees.push(available[Math.floor(rng()*available.length)]);
  }
  if(trees.length===positions.length)return {n,cells,trees,...runs(positions,n),answer:cells.map(i=>+positions.includes(i))};
 }
 const positions=[0,2,4,12,14,16,24,26],trees=positions.map(i=>i+1);
 return {n,cells,trees,...runs(positions,n),answer:cells.map(i=>+positions.includes(i))};
}
export function starsCheck(p,marks){
 const placed=marks.flatMap((v,i)=>v===1?[i]:[]),{rows,cols}=runs(placed,p.n),regions=Array(p.n).fill(0);
 for(const i of placed)regions[p.zones[i]]++;
 const touching=new Set(placed.filter(i=>placed.some(j=>touch(i,j,p.n))));
 const conflicts=new Set(placed.filter(i=>touching.has(i)||rows[Math.floor(i/p.n)]>2||cols[i%p.n]>2||regions[p.zones[i]]>2));
 return {rows,cols,regions,touching,conflicts,won:!conflicts.size&&rows.every(n=>n===2)&&cols.every(n=>n===2)&&regions.every(n=>n===2)};
}
export function starbattle(day){
 const n=8,cells=filled(n),rng=rngFor('starbattle:v1:'+day),choices=[];
 for(let a=0;a<n;a++)for(let b=a+2;b<n;b++)choices.push([a,b]);
 const order=mix(choices,rng), remaining=Array(n).fill(2), rows=[];
 function choose(y){
  if(y===n)return true;
  const last=rows.at(-1)??[];
  for(const pair of order){
   if(pair.some(x=>remaining[x]===0||last.some(xx=>Math.abs(x-xx)<=1)))continue;
   pair.forEach(x=>remaining[x]--);rows.push(pair);
   if(!remaining.some(v=>v>Math.ceil((n-y-1)/2))&&choose(y+1))return true;
   rows.pop();pair.forEach(x=>remaining[x]++);
  }
  return false;
 }
 if(!choose(0))throw Error('Could not place stars');
 const positions=rows.flatMap((xs,y)=>xs.map(x=>y*n+x)),zones=cells.map(i=>Math.floor(i/n));
 for(let attempt=0;attempt<240;attempt++){
  const at=Math.floor(rng()*cells.length);
  if(positions.includes(at))continue;
  const own=zones[at],other=mix(new Set(cross(at,n).map(c=>zones[c])),rng).find(z=>z!==own);
  if(other===undefined||zones.filter(z=>z===other).length>=12)continue;
  if(scope(cells.filter(i=>i!==at&&zones[i]===own),n).length!==1)continue;
  zones[at]=other;
 }
 return {n,cells,zones,answer:cells.map(i=>+positions.includes(i))};
}
export const puzzleFor={slitherlink:slither,nurikabe,hitori,tents,starbattle};
export const checkFor={slitherlink:slitherCheck,nurikabe:nurikabeCheck,hitori:hitoriCheck,tents:tentsCheck,starbattle:starsCheck};
