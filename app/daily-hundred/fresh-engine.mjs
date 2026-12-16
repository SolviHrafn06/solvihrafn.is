const ids = ['laser-lab','cargo-ferry','water-lab','robot-program','lock-and-key','shape-fit','thermometers','train-sort'];
export {ids as freshIds};
const range=n=>Array.from({length:n},(_,i)=>i);
const step=[[-1,0],[0,1],[1,0],[0,-1]];
const at=(cell,d,size)=>{
  const [dy,dx]=step[d],x=cell%size+dx,y=Math.floor(cell/size)+dy;
  return x<0||x>=size||y<0||y>=size?-1:y*size+x;
};
const copy=x=>structuredClone(x);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function freshRandom(key){
  let s=0x811c9dc5;
  for(const x of key)s=Math.imul(s^x.codePointAt(0),16777619);
  return (a,b)=>{
    s=(s+0x9e3779b9)|0;
    let n=s;n=Math.imul(n^(n>>>16),0x21f0aaad);n=Math.imul(n^(n>>>15),0x735a2d97);
    return a+Math.floor(((n^(n>>>15))>>>0)/4294967296*(b-a+1));
  };
}
const mix=(xs,r)=>{const a=[...xs];for(let i=a.length-1;i>0;i--){const j=r(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
const pick=(xs,r)=>xs[r(0,xs.length-1)];
function subsets(xs,k){
  if(!k)return [[]];
  return xs.flatMap((x,i)=>subsets(xs.slice(i+1),k-1).map(v=>[x,...v]));
}
function search(board, start=board.start){
  const queue=[{state:start,parent:-1,move:null,len:0}],seen=new Set([JSON.stringify(start)]);
  for(let i=0;i<queue.length;i++){
    const row=queue[i];
    if(won(board,row.state)){
      const moves=[];
      for(let j=i;j>0;j=queue[j].parent)moves.push(queue[j].move);
      return moves.reverse();
    }
    for(const move of movesFor(board,row.state)){
      const state=act(board,row.state,move),key=JSON.stringify(state);
      if(!seen.has(key)){seen.add(key);queue.push({state,parent:i,move,len:row.len+1});}
    }
  }
  return null;
}
function find(board,r){
  if(board.id==='laser-lab'){
    const size=7,rows=mix(range(size),r).slice(0,3),xs=mix([1,2,3,4,5],r).slice(0,2).sort((a,b)=>a-b);
    const start=Array(size*size).fill(-1), beams=[];
    const mirrors=[rows[0]*size+xs[0],rows[1]*size+xs[0],rows[1]*size+xs[1],rows[2]*size+xs[1]];
    const flags=[rows[0]<rows[1],rows[1]<rows[2]];
    mirrors.forEach((c,i)=>{start[c]=(flags[Math.floor(i/2)]?1:0);});
    const getCells=(x,y,endX,endY)=>{const out=[],dx=Math.sign(endX-x),dy=Math.sign(endY-y);while(x!==endX||y!==endY){out.push(y*size+x);x+=dx;y+=dy;}out.push(y*size+x);return out;};
    [[0,rows[0],xs[0],rows[0]],[xs[0],rows[0],xs[0],rows[1]],[xs[0],rows[1],xs[1],rows[1]],[xs[1],rows[1],xs[1],rows[2]],[xs[1],rows[2],size-1,rows[2]]]
      .forEach(seg=>beams.push(...getCells(...seg)));
    const blank=mix(range(size**2).filter(i=>!beams.includes(i)),r);
    blank.slice(0,7).forEach(c=>{start[c]=r(0,1);});
    const crystals=mix([...new Set(beams)].filter(i=>!mirrors.includes(i)&&i!==rows[0]*size&&i!==rows[2]*size+size-1),r).slice(0,4);
    const answer=[...start];mirrors.forEach(c=>{start[c]^=1;});
    return {...board,size,start,answer,entry:rows[0]*size,exit:rows[2]*size+size-1,crystals,wall:blank.slice(7,15)};
  }
  if(board.id==='cargo-ferry'){
    const types=5,capacity=2,start=[0,0];
    for(let i=0;i<250;i++){
      const pairs=mix(subsets(range(types),2),r).slice(0,r(2,4)),p={...board,types,capacity,pairs,start,labels:mix(range(7),r).slice(0,types)};
      if(!ferrySafe(p,start))continue;
      const answer=search(p);
      if(answer?.length>=7)return {...p,answer};
    }
    const p={...board,types,capacity,pairs:[[0,1],[1,2]],start,labels:mix(range(7),r).slice(0,types)};
    return {...p,answer:search(p)};
  }
  if(board.id==='water-lab'){
    for(let i=0;i<125;i++){
      const capacities=[r(9,15),r(5,8),r(2,5)];if(capacities[1]===capacities[2])continue;
      const start=[capacities[0],0,0],target=r(1,capacities[1]-1);
      const p={...board,capacities,target,start},answer=search(p);
      if(answer?.length>=4&&answer.length<=13)return {...p,answer};
    }
    const p={...board,capacities:[8,5,3],target:4,start:[8,0,0]};
    return {...p,answer:search(p)};
  }
  if(board.id==='robot-program'){
    const size=7;
    for(let j=0;j<300;j++){
      const startCell=r(0,size**2-1),route=[startCell],answer=[];
      for(let i=0;i<8;i++){
        const options=[];
        for(const dir of range(4)){
          if(answer.at(-1)?.[0]===dir)continue;
          for(let count=1;count<=3;count++){
            let c=route.at(-1);const cells=[];
            for(let n=0;n<count;n++){c=at(c,dir,size);if(c<0||route.includes(c))break;cells.push(c);}
            if(cells.length===count)options.push({cells,cmd:[dir,count]});
          }
        }
        if(!options.length)break;
        const {cells,cmd}=pick(options,r);answer.push(cmd);route.push(...cells);
      }
      if(answer.length<6||route.length<=answer.length+4)continue;
      const wall=mix(range(size**2).filter(c=>!route.includes(c)),r).slice(0,17);
      const beacons=route.filter((_,i)=>i>0&&i<route.length-1&&i%3===1);
      return {...board,size,start:[],startCell,wall,beacons,end:route.at(-1),limit:answer.length,answer};
    }
  }
  if(board.id==='lock-and-key'){
    const size=7,keyMask=7,start=[0,0];
    for(let i=0;i<80;i++){
      const [d0,d1]=[r(0,6),r(0,6)];
      const walls=range(size**2).filter(c=>(c%size===2&&Math.floor(c/size)!==d0)||(c%size===4&&Math.floor(c/size)!==d1));
      const free=(columns)=>mix(range(size**2).filter(c=>columns.includes(c%size)&&!walls.includes(c)),r);
      const [startCell,key0]=free([0,1]),[key1,door2]=free([3]),[key2,end]=free([5,6]);
      const keys={[key0]:1,[key1]:2,[key2]:4},doors={[d0*size+2]:1,[d1*size+4]:2,[door2]:4};
      const extra=mix(range(size**2).filter(c=>![startCell,end,...Object.keys(keys).map(Number),...Object.keys(doors).map(Number),...walls].includes(c)),r).slice(0,3);
      const p={...board,size,start:[startCell,start[1]],end,walls:[...walls,...extra],keys,doors,keyMask};const answer=search(p);
      if(answer?.length>=12)return {...p,answer};
    }
  }
  if(board.id==='shape-fit'){
    const size=5;
    for(let j=0;j<100;j++){
      const outline=range(size**2).filter(c=>![0,4,20,24].includes(c));
      const outside=new Set(outline),order=[], answer=[];
      for(let i=0;i<5;i++){
        if(!outside.size)break;
        const edge=[...outside].sort((a,b)=>range(4).filter(d=>outside.has(at(a,d,size))).length-range(4).filter(d=>outside.has(at(b,d,size))).length);
        const first=pick(edge.slice(0,3),r),cells=[first];outside.delete(first);
        const n=i===4?1+outside.size:r(3,5);
        while(cells.length<n){
          const opts=[...new Set(cells.flatMap(c=>range(4).map(d=>at(c,d,size))).filter(c=>outside.has(c)))];
          if(!opts.length)break;
          const c=pick(opts,r);outside.delete(c);cells.push(c);
        }
        if(cells.length<3||cells.length>6)break;
        const xy=cells.map(c=>[c%size,Math.floor(c/size)]);
        const x=Math.min(...xy.map(t=>t[0])),y=Math.min(...xy.map(t=>t[1]));
        const base=xy.map(([a,b])=>[a-x,b-y]),r0=r(1,3);
        order.push(spin(base,r0));answer.push({anchor:y*size+x,turn:4-r0});
      }
      if(order.length>=4&&!outside.size&&order.reduce((sum,piece)=>sum+piece.length,0)===outline.length){
        const shuffled=mix(order.map((_,i)=>i),r);
        return {...board,size,outline,pieces:shuffled.map(i=>order[i]),start:order.map(()=>null),answer:shuffled.map(i=>answer[i])};
      }
    }
  }
  if(board.id==='thermometers'){
    const size=5;
    for(let i=0;i<120;i++){
      // A randomized Hamiltonian walk, partitioned into adjacent thermometer segments.
      const xflip=r(0,1),yflip=r(0,1),swap=r(0,1);
      const snake=range(size**2).map(k=>{let y=Math.floor(k/size),x=y%2?size-1-k%size:k%size;
        if(xflip)x=size-1-x;if(yflip)y=size-1-y;return swap?x*size+y:y*size+x;});
      const tubes=[];
      while(snake.length){
        const n=snake.length<=4?snake.length:r(2,4),slab=snake.splice(0,snake.length-n===1?n-1:n);
        if(r(0,1))slab.reverse();tubes.push(slab);
      }
      const answer=tubes.map(t=>r(0,t.length)),start=tubes.map(()=>0),totals=tubeTotals(tubes,answer,size);
      const p={...board,size,tubes,totals,start,answer};
      if(answer.filter((v,j)=>v>0&&v<tubes[j].length).length>=2&&uniqueTubes(p)===1)return p;
    }
  }
  if(board.id==='train-sort'){
    const start=[mix(range(6),r),[],[]],target=mix(range(6),r);
    const p={...board,start,target,capacities:[6,3,4]},answer=search(p);
    if(answer?.length>=8)return {...p,answer};
  }
  return null;
}

export function freshPuzzle(id,date){
  const r=freshRandom('fresh/1/'+id+'/'+date);
  for(let i=0;i<100;i++){const p=find({id},r);if(p)return p;}
  throw Error('No board for '+id);
}
export function laserPath(p,state){
  let c=p.entry,d=1;
  const path=[],seen=new Set();let reached=false;
  while(!seen.has(c+':'+d)&&c>=0&&!p.wall.includes(c)){
    seen.add(c+':'+d);path.push(c);
    const type=state[c];if(type>=0)d^=type===0?1:3;
    const next=at(c,d,p.size);
    if(c===p.exit&&d===1&&next<0)reached=true;
    c=next;
  }
  return {path,reached,lit:p.crystals.filter(c=>path.includes(c)).length};
}
const ferrySafe=(p,[mask,side])=>p.pairs.every(([a,b])=>!(Number(Boolean(mask&(1<<a)))!==side&&Number(Boolean(mask&(1<<b)))!==side));
export function runRobot(p,program){
  let c=p.startCell, fault=null;const path=[c];
  outer: for(const [command,[dir,n]] of program.entries()){
    for(let i=0;i<n;i++){
      const next=at(c,dir,p.size);
      if(next<0||p.wall.includes(next)){fault={command,step:i+1,cell:next};break outer;}
      c=next;path.push(c);
    }
  }
  const met=p.beacons.filter(x=>path.includes(x)).length,crashed=fault!==null;
  return {path,c,met,crashed,fault,complete:!crashed&&c===p.end&&met===p.beacons.length};
}
export function spin(shape,turn=1){
  let a=shape.map(t=>[...t]);
  for(let i=0;i<turn;i++){const h=Math.max(...a.map(t=>t[1]));a=a.map(([x,y])=>[h-y,x]);}
  return a.sort(([x,y],[a,b])=>y-b||x-a);
}
export function covered(p,piece,pose){
  if(!pose)return [];
  const x=pose.anchor%p.size,y=Math.floor(pose.anchor/p.size);
  return spin(p.pieces[piece],pose.turn).map(([dx,dy])=>x+dx>=p.size||y+dy>=p.size?-1:(y+dy)*p.size+x+dx);
}
export function shapePlacementIssue(p,state,piece,pose){
  if(!pose)return null;
  const next=covered(p,piece,pose);
  if(next.some(c=>!p.outline.includes(c)))return 'outside';
  const occupied=new Set(state.flatMap((pos,i)=>i===piece?[]:covered(p,i,pos)));
  return next.some(c=>occupied.has(c))?'occupied':null;
}

export function tubeTotals(tubes,state,size){
  const row=Array(size).fill(0),col=Array(size).fill(0);
  tubes.forEach((t,i)=>t.slice(0,state[i]).forEach(c=>{row[Math.floor(c/size)]++;col[c%size]++;}));
  return [row,col];
}
function uniqueTubes(p){
  const [rows,cols]=p.totals, r=rows.slice(),c=cols.slice();
  const remaining=range(p.tubes.length+1).map(i=>tubeTotals(p.tubes.slice(i),p.tubes.slice(i).map(t=>t.length),p.size));
  let found=0;
  function dfs(i){
    if(found>=2)return;
    if(!r.every((v,j)=>v>=0&&v<=remaining[i][0][j])||!c.every((v,j)=>v>=0&&v<=remaining[i][1][j]))return;
    if(i===p.tubes.length){found++;return;}
    const tube=p.tubes[i];
    dfs(i+1);
    for(const cell of tube){r[Math.floor(cell/p.size)]--;c[cell%p.size]--;dfs(i+1);}
    for(const cell of tube){r[Math.floor(cell/p.size)]++;c[cell%p.size]++;}
  }
  dfs(0);return found;
}
export function movesFor(p,s){
  if(p.id==='cargo-ferry'){
    const [mask,side]=s, here=range(p.types).filter(i=>Number(Boolean(mask&(1<<i)))===side);
    return [[],...range(p.capacity).flatMap(i=>subsets(here,i+1))].filter(move=>ferrySafe(p,act(p,s,move)));
  }
  if(p.id==='water-lab')return range(3).flatMap(a=>range(3).filter(b=>a!==b&&s[a]>0&&s[b]<p.capacities[b]).map(b=>[a,b]));
  if(p.id==='lock-and-key'){
    return range(4).map(d=>at(s[0],d,p.size)).filter(c=>c>=0&&!p.walls.includes(c)&&(!p.doors[c]||Boolean(s[1]&p.doors[c])));
  }
  if(p.id==='train-sort'){
    return range(3).flatMap(a=>range(3).filter(b=>a!==b&&s[a].length&&s[b].length<p.capacities[b]).map(b=>[a,b]));
  }
  return [];
}
export function act(p,state,move){
  if(p.id==='cargo-ferry')return [move.reduce((m,i)=>m^(1<<i),state[0]),1-state[1]];
  if(p.id==='water-lab'){
    const next=state.slice(), [a,b]=move,amount=Math.min(state[a],p.capacities[b]-state[b]);next[a]-=amount;next[b]+=amount;return next;
  }
  if(p.id==='lock-and-key')return [move,state[1]|(p.keys[move]??0)];
  if(p.id==='train-sort'){const next=state.map(track=>track.slice()),[a,b]=move;next[b].push(next[a].pop());return next;}
  if(p.id==='laser-lab'){const s=state.slice();s[move]^=1;return s;}
  if(p.id==='robot-program')return [...state,move];
  if(p.id==='thermometers'){
    const s=state.slice(),[tube,n]=move;s[tube]=s[tube]===n?n-1:n;return s;
  }
  if(p.id==='shape-fit'){
    const [piece,pose]=move;
    if(shapePlacementIssue(p,state,piece,pose))return state;
    return state.map((pos,i)=>i===piece?pose:pos);
  }
  return state;
}
export function won(p,s){
  switch(p.id){
    case 'laser-lab': {const beam=laserPath(p,s);return beam.reached&&beam.lit===p.crystals.length;}
    case 'robot-program': return s.length<=p.limit&&runRobot(p,s).complete;
    case 'cargo-ferry': return s[0]===(1<<p.types)-1;
    case 'water-lab': return s.includes(p.target);
    case 'lock-and-key': return s[0]===p.end&&(s[1]&p.keyMask)===p.keyMask;
    case 'shape-fit': {const cells=s.flatMap((pos,i)=>covered(p,i,pos));return cells.length===p.outline.length&&new Set(cells).size===cells.length&&cells.every(c=>p.outline.includes(c));}
    case 'thermometers': return same(tubeTotals(p.tubes,s,p.size),p.totals);
    case 'train-sort': return same(s[0],p.target)&&s[1].length===0&&s[2].length===0;
    default:return false;
  }
}
export function solvedState(p,upto=Infinity){
  if(['laser-lab','shape-fit','thermometers','robot-program'].includes(p.id))return p.answer;
  return p.answer.slice(0,upto).reduce((s,move)=>act(p,s,move),copy(p.start));
}

