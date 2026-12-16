const size=6;
const directions=[[-1,0],[0,1],[1,0],[0,-1]], diagonals=[[-1,1],[1,1],[1,-1],[-1,-1]];
const offsets=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const arrows=['↑','→','↓','←'];
const colors=['🟦','🟨','🟪'];
const cells=Array.from({length:size*size},(_,i)=>i);
const adjacent=(i,[dr,dc],k=1)=>{
  const r=Math.floor(i/size)+dr*k,c=i%size+dc*k;
  return r>=0&&r<size&&c>=0&&c<size?r*size+c:-1;
};
export function legalMoves(board,from) {
  const result=[];
  const ok=i=>i>=0&&!board.walls.includes(i);
  const add=(click,to=click)=>result.push({click,to});
  const {id,values,portals}=board;
  if(id==='knight-route') offsets.map(v=>adjacent(from,v)).filter(ok).forEach(i=>add(i));
  else if(id==='rook-route'||id==='bishop-route'||id==='ice-slide'){
    const dirs=id==='bishop-route'?diagonals:directions;
    for(const vector of dirs){
      let last=-1;
      for(let k=1;k<size;k++){
        const cell=adjacent(from,vector,k);
        if(!ok(cell)) break;
        last=cell;if(id!=='ice-slide') add(cell);
      }
      if(id==='ice-slide'&&last>=0) add(last);
    }
  }else{
    for(const [dir,vector] of directions.entries()){
      const i=adjacent(from,vector);
      if(!ok(i)) continue;
      if(id==='arrow-trail'&&!values[from].includes(dir)) continue;
      if(id==='color-hop'&&values[i]!==((values[from]+1)%3)) continue;
      if(id==='ridge-walk'&&Math.abs(values[from]-values[i])>1) continue;
      add(i,portals[i]??i);
    }
  }
  return result;
}
function reach(board,start=board.start){
  const queue=[start], paths=new Map([[start,[]]]);
  for(let x=0;x<queue.length;x++){
    const from=queue[x];
    for(const move of legalMoves(board,from)){
      if(paths.has(move.to)) continue;
      paths.set(move.to,[...paths.get(from),move]);queue.push(move.to);
    }
  }
  return paths;
}
export const canReachFinish=(board,from)=>reach(board,from).has(board.end);

export function makeRoute(id,r,shuffle){
  let best=null;
  for(let attempt=0;attempt<80;attempt++){
    const picked=shuffle(cells,r),start=picked[0];
    const walls=picked.slice(1,r(6,11));
    const values=cells.map(()=>{
      if(id==='color-hop') return r(0,2);
      if(id==='ridge-walk') return r(1,4);
      if(id==='arrow-trail') return shuffle([0,1,2,3],r).slice(0,r(2,3));
      return 0;
    });
    const portals={},labels=cells.map(i=>id==='color-hop'?colors[values[i]]:id==='ridge-walk'?String(values[i]):id==='arrow-trail'?values[i].map(j=>arrows[j]).join(''):'');
    if(id==='portal-route') {
      const [a,b,c,d]=picked.slice(-4);
      Object.assign(portals,{[a]:b,[b]:a,[c]:d,[d]:c});
      labels[a]=labels[b]='A';labels[c]=labels[d]='B';
    }
    const board={id,mode:'route',size,start,walls,values,labels,portals};
    const choices=shuffle([...reach(board)],r).filter(([i,path])=>i!==start&&path.length&&!Object.hasOwn(portals,i));
    for(const [end,path] of choices){
      if(path.length>=4&&path.length<=10&&
        (id!=='portal-route'||path.some(move=>move.click!==move.to))) return {...board,end,path};
      if(!best||path.length>best.path.length) best={...board,end,path};
    }
  }
  if(!best) throw new Error('No reachable route for '+id);
  return best;
}

