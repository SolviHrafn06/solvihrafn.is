export const LEVELS={easy:'Létt',medium:'Miðlungs',hard:'Erfitt'};
export const DIRS=[[1,0],[0,1],[-1,0],[0,-1]];
export const dayKey=(now=new Date())=>now.toISOString().slice(0,10);
const side=5;
export const key=(x,y)=>y*side+x;
export const xy=i=>[i%side,Math.floor(i/side)];
export function neighbor(i,dir){
 const [x,y]=xy(i),[dx,dy]=DIRS[dir];
 const col=x+dx,row=y+dy;
 return col>=0&&row>=0&&col<side&&row<side?key(col,row):-1;
}
const neighbors=i=>DIRS.map((_,d)=>neighbor(i,d)).filter(v=>v!==-1);
const regionsFor=p=>new Map(p.regions.flatMap((r,i)=>r.cells.map(c=>[c,i])));
const shuffled=(xs,rng)=>{ const out=[...xs]; for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[j],out[i]]=[out[i],out[j]];}return out; };
function random(seed){
 let h=2166136261;
 for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);
 return ()=>{h=(h+0x6d2b79f5)|0;let t=Math.imul(h^h>>>15,1|h);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296;};
}

export function checkRegion(region,values){
 const filled=region.cells.map(c=>values[c]).filter(v=>v>=0);
 const left=region.cells.length-filled.length;
 if(region.kind==='same')return new Set(filled).size<=1;
 if(region.kind==='different')return new Set(filled).size===filled.length;
 const sum=filled.reduce((a,b)=>a+b,0);
 if(region.kind==='sum')return sum<=region.target&&sum+6*left>=region.target;
 if(region.kind==='more')return sum+6*left>region.target;
 if(region.kind==='less')return sum<region.target;
 return true;
}

export function makeBoard(puzzle,placements){
 const values=Array(25).fill(-1),owners=Array(25).fill(-1),allowed=new Set(puzzle.cells);
 const valid=Array(puzzle.tiles.length).fill(null);
 for(const [id,position] of placements.entries()){
  if(!position||!puzzle.tiles[id])continue;
  const {at,dir}=position;
  if(!Number.isInteger(at)||!Number.isInteger(dir)||dir<0||dir>3)continue;
  const to=neighbor(at,dir);
  if(!allowed.has(at)||!allowed.has(to)||owners[at]>=0||owners[to]>=0)continue;
  const [a,b]=puzzle.tiles[id];
  owners[at]=owners[to]=id; values[at]=a;values[to]=b;valid[id]={at,dir};
 }
 const bad=puzzle.regions.map(r=>!checkRegion(r,values));
 return {values,owners,valid,bad,solved:valid.every(Boolean)&&!bad.some(Boolean)};
}

export function countSolutions(puzzle,{limit=2,maxNodes=13000}={}){
 const allowed=new Set(puzzle.cells), regions=regionsFor(puzzle), n=puzzle.tiles.length;
 const values=new Int8Array(25).fill(-1),used=new Uint8Array(n);
 let solutions=0,nodes=0,cutoff=false;
 function visit(depth){
  if(solutions>=limit||cutoff)return;
  if(++nodes>maxNodes){cutoff=true;return;}
  if(depth===n){solutions++;return;}
  let best=null;
  for(const at of puzzle.cells){
   if(values[at]>=0)continue;
   const options=[];
   for(const to of neighbors(at)){
    if(!allowed.has(to)||values[to]>=0)continue;
    const r1=regions.get(at),r2=regions.get(to);
    for(let id=0;id<n;id++){
     if(used[id])continue;
     const [a,b]=puzzle.tiles[id];
     function option(x,y){
      values[at]=x;values[to]=y;
      if(checkRegion(puzzle.regions[r1],values)&&(r1===r2||checkRegion(puzzle.regions[r2],values)))options.push([at,to,id,x,y]);
      values[at]=values[to]=-1;
     }
     option(a,b);if(a!==b)option(b,a);
    }
   }
   if(!options.length)return;
   if(!best||options.length<best.length)best=options;
   if(best.length===1)break;
  }
  for(const [at,to,id,a,b] of best){
   values[at]=a;values[to]=b;used[id]=1;
   visit(depth+1);
   values[at]=values[to]=-1;used[id]=0;
   if(solutions>=limit||cutoff)return;
  }
 }
 visit(0);
 return {solutions,cutoff,nodes};
}

function draft(rng,n,tier){
 const cells=new Set(),pairs=[];
 function add(a,b){cells.add(a);cells.add(b);pairs.push([a,b]);}
 const first=key(1+Math.floor(rng()*3),1+Math.floor(rng()*3));
 add(first,neighbors(first)[Math.floor(rng()*4)]);
 while(pairs.length<n){
  const edges=[...cells].flatMap(at=>neighbors(at).filter(a=>!cells.has(a))
   .flatMap(a=>neighbors(a).filter(b=>!cells.has(b)).map(b=>[a,b])));
  if(!edges.length)return null;
  add(...edges[Math.floor(rng()*edges.length)]);
 }
 const dominoes=Array.from({length:7},(_,a)=>Array.from({length:7-a},(_,b)=>[a,a+b])).flat();
 const tiles=shuffled(dominoes,rng).slice(0,n).map(([a,b])=>rng()<.5?[a,b]:[b,a]);
 const values=[];
 pairs.forEach(([a,b],i)=>{values[a]=tiles[i][0];values[b]=tiles[i][1];});
 const open=new Set(cells),regions=[];
 for(const at of shuffled(cells,rng)){
  if(!open.delete(at))continue;
  const group=[at],max=1+(rng()<tier.singles?0:rng()<.62?1:2);
  while(group.length<max){
   const nearby=[...new Set(group.flatMap(neighbors))].filter(c=>open.has(c));
   if(!nearby.length)break;
   const next=nearby[Math.floor(rng()*nearby.length)];open.delete(next);group.push(next);
  }
  const vals=group.map(c=>values[c]),total=vals.reduce((a,b)=>a+b,0),unique=new Set(vals).size;
  const r=rng();
  let kind='sum',target=total;
  if(group.length>1&&unique===1&&r<.9)kind='same';
  else if(group.length>1&&unique===vals.length&&r<tier.rules)kind='different';
  else if(group.length>1&&r<tier.rules+.10&&total>0){kind='more';target=total-1;}
  else if(group.length>1&&r<tier.rules+.20&&total<6*group.length){kind='less';target=total+1;}
  regions.push({cells:group.sort((a,b)=>a-b),kind,target});
 }
 const perm=shuffled(tiles.map((_,i)=>i),rng);
 return {cells:[...cells].sort((a,b)=>a-b),tiles:perm.map(i=>tiles[i]),regions,solution:perm.map(i=>({at:pairs[i][0],dir:DIRS.findIndex((_,d)=>neighbor(pairs[i][0],d)===pairs[i][1])}))};
}

const tiers={easy:{n:5,singles:.46,rules:.29},medium:{n:7,singles:.29,rules:.40},hard:{n:9,singles:.2,rules:.45}};
function refine(puzzle,rng){
 const values=makeBoard(puzzle,puzzle.solution).values;
 const exact=c=>({cells:[c],kind:'sum',target:values[c]});
 const single=puzzle.cells.map(exact);
 let current={...puzzle,regions:single};
 const unique=p=>{
  const proof=countSolutions(p,{maxNodes:1800});
  return proof.solutions===1&&!proof.cutoff;
 };
 if(!unique(current))return null;
 const multi=puzzle.regions.filter(r=>r.cells.length>1);
 const ordered=shuffled(multi,rng).sort((a,b)=>(a.kind==='sum')-(b.kind==='sum'));
 for(const region of ordered){
  const remaining=current.regions.filter(r=>!r.cells.some(c=>region.cells.includes(c)));
  const candidate={...puzzle,regions:[...remaining,region]};
  if(unique(candidate))current=candidate;
  else if(region.kind!=='sum'){
   const sum={...region,kind:'sum',target:region.cells.reduce((n,c)=>n+values[c],0)};
   const exactSum={...puzzle,regions:[...remaining,sum]};
   if(unique(exactSum))current=exactSum;
  }
 }
 return {...current,regions:current.regions.sort((a,b)=>a.cells[0]-b.cells[0])};
}

export function dailyPuzzle(date,level='medium'){
 const tier=tiers[level]??tiers.medium;
 const rng=random('domino-v1:'+date+':'+level);
 const maxAttempts=20;
 let fallback=null, best=-1;
 for(let i=0;i<maxAttempts;i++){
  const puzzle=draft(rng,tier.n,tier);
  if(!puzzle)continue;
  if(puzzle.regions.filter(r=>r.cells.length>1).length<2 || puzzle.regions.every(r=>r.kind==='sum'))continue;
  const proven=refine(puzzle,rng);
  if(!proven)continue;
  const kinds=new Set(proven.regions.map(r=>r.kind));
  const multi=proven.regions.filter(r=>r.cells.length>1).length;
  const variety=multi+2*(kinds.size-1);
  if(variety>best){fallback=proven;best=variety;}
  if(multi>=2&&kinds.size>=2&&variety>=Math.floor(tier.n/2)+1)return proven;
 }
 if(fallback)return fallback;
 // A deterministic row of adjacent dominoes is a last-resort valid board, independent of network access.
 const tiles=[[0,1],[2,3],[4,5],[0,3],[1,6]];
 const solution=[{at:0,dir:0},{at:2,dir:0},{at:5,dir:0},{at:7,dir:0},{at:10,dir:0}];
 const cells=solution.flatMap(m=>[m.at,neighbor(m.at,m.dir)]);
 return {cells,tiles,solution,regions:cells.map((c,i)=>({cells:[c],kind:'sum',target:tiles[i>>1][i%2]}))};
}
export function clueText(region,en=false){
 if(en){
  if(region.kind==='same')return 'Same number of dots in every square';
  if(region.kind==='different')return 'Different number of dots in every square';
  if(region.kind==='more')return 'More than '+region.target+' dots in total';
  if(region.kind==='less')return 'Fewer than '+region.target+' dots in total';
  return region.target+' dots in total';
 }
 if(region.kind==='same')return 'Sami fjöldi punkta í öllum reitum';
 if(region.kind==='different')return 'Mismunandi fjöldi punkta í hverjum reit';
 if(region.kind==='more')return 'Fleiri en '+region.target+' punktar samtals';
 if(region.kind==='less')return 'Færri en '+region.target+' punktar samtals';
 return region.target+' punktar samtals';
}
export const badge=r=>({same:'=',different:'≠',less:'<'+r.target,more:'>'+r.target,sum:String(r.target)})[r.kind];
