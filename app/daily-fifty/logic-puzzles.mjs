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
 const satisfied=p.clues.filter((v,i)=>v!==null&&v===counts[i]).length;
 const exact=p.clues.every((v,i)=>v===null||v===counts[i]);
 const loop=Boolean(active.length)&&seen.size===degree.size&&[...degree.values()].every(v=>v.length===2);
 return {satisfied,counts,loop,won:exact&&loop};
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
 let pools=0;for(const i of sea)if(i%p.n<p.n-1&&sea.includes(i+1)&&sea.includes(i+p.n)&&sea.includes(i+p.n+1))pools++;
 const islands=scope(land,p.n);
 const correct=islands.filter(group=>{const clues=group.filter(c=>p.clues[c]);return clues.length===1&&group.length===p.clues[clues[0]];}).length;
 const allIslands=correct===islands.length&&Object.values(p.clues).length===correct;
 return {pools,correct,won:allIslands&&!pools&&scope(sea,p.n).length===1};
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
 return {repeats,touching,won:!repeats.size&&!touching.size&&scope(white,p.n).length===1};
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
function canMatch(tents,trees,n){
 const chosen=new Map(),available=new Set(tents);
 function place(tree,seen){
  for(const at of cross(tree,n))if(available.has(at)&&!seen.has(at)){seen.add(at);if(!chosen.has(at)||place(chosen.get(at),seen)){chosen.set(at,tree);return true;}}
  return false;
 }
 return trees.every(tree=>place(tree,new Set()));
}
export function tentsCheck(p,marks){
 const placed=marks.flatMap((v,i)=>v===1?[i]:[]),{rows,cols}=runs(placed,p.n);
 const conflicts=new Set(placed.filter(i=>p.trees.includes(i)||placed.some(j=>touch(i,j,p.n))||!p.trees.some(t=>cross(t,p.n).includes(i))));
 return {rows,cols,conflicts,won:placed.length===p.trees.length&&!conflicts.size&&equal(rows,p.rows)&&equal(cols,p.cols)&&canMatch(placed,p.trees,p.n)};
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
 const conflicts=new Set(placed.filter(i=>placed.some(j=>touch(i,j,p.n))||rows[Math.floor(i/p.n)]>2||cols[i%p.n]>2||regions[p.zones[i]]>2));
 return {rows,cols,regions,conflicts,won:!conflicts.size&&rows.every(n=>n===2)&&cols.every(n=>n===2)&&regions.every(n=>n===2)};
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
