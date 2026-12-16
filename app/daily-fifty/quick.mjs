export const directions = [{dx:0,dy:-1,arrow:'↑',key:'ArrowUp'}, {dx:1,dy:0,arrow:'→',key:'ArrowRight'}, {dx:0,dy:1,arrow:'↓',key:'ArrowDown'}, {dx:-1,dy:0,arrow:'←',key:'ArrowLeft'}];
const range = n => Array.from({length:n},(_,i)=>i);
export function rng(key) {
  let value = 2166136261;
  for(const ch of key) value = Math.imul(value ^ ch.charCodeAt(0),16777619);
  return n => { value ^= value<<13; value ^= value>>>17; value ^= value<<5; return (value>>>0)%n; };
}
function shuffle(values, random) {
  const result = [...values];
  for(let i=result.length-1;i>0;i--){const n=random(i+1); [result[i],result[n]]=[result[n],result[i]];}
  return result;
}
function neighbor(at, move, width, height=width) {
  const d=directions[move], x=at%width+d.dx,y=Math.floor(at/width)+d.dy;
  return x>=0&&x<width&&y>=0&&y<height ? y*width+x : -1;
}

export const pipeWidth=5;
export function rotatePipe(bits, turns=1) {
  turns %= 4;
  return ((bits<<turns)|(bits>>(4-turns))) & 15;
}
export const pipeBoard=(puzzle, rotations)=>puzzle.tiles.map((tile,i)=>rotatePipe(tile, rotations[i] ?? 0));
export function pipeFlow(board,source) {
  const wet=new Set([source]), stack=[source];
  const leaks=[];
  for(let i=0;i<stack.length;i++) {
    const at=stack[i];
    for(let dir=0;dir<4;dir++) {
      if(!(board[at]&(1<<dir))) continue;
      const next=neighbor(at,dir,pipeWidth);
      if(next<0 || !(board[next] & (1<<((dir+2)%4)))) {leaks.push({at,dir});continue;}
      if(!wet.has(next)){wet.add(next);stack.push(next);}
    }
  }
  return {wet,leaks,won:!leaks.length && wet.size===board.length};
}
export function pipes(day) {
  const random=rng(day+'pipes'),source=12,answer=Array(pipeWidth*pipeWidth).fill(0);
  const edges=[source], seen=new Set(edges);
  while(edges.length) {
    const p=random(edges.length), at=edges[p];
    const options=range(4).map(dir=>({dir,next:neighbor(at,dir,pipeWidth)})).filter(o=>o.next>=0&&!seen.has(o.next));
    if(!options.length){edges.splice(p,1);continue;}
    const {dir,next}=options[random(options.length)];
    answer[at]|=1<<dir;answer[next]|=1<<((dir+2)%4);
    seen.add(next); edges.push(next);
  }
  const offset = answer.map((_,i)=> i===source ? 0 : random(4));
  const tiles=answer.map((mask,i)=>rotatePipe(mask,offset[i]));
  if(pipeFlow(tiles,source).won) {
    const i=tiles.findIndex((mask,i)=>i!==source&&rotatePipe(mask)!==mask);
    offset[i]=(offset[i]+1)%4;tiles[i]=rotatePipe(tiles[i]);
  }
  return {tiles,source,answer};
}

export const warehouseWidth=7, warehouseHeight=6;
function walkMap(player, blocked) {
  const reach=new Map([[player,[]]]), queue=[player];
  for(let i=0;i<queue.length;i++){
    const at=queue[i];
    for(let d=0;d<4;d++){
      const next=neighbor(at,d,warehouseWidth,warehouseHeight);
      if(next>=0&&!blocked(next)&&!reach.has(next)){
        reach.set(next,[...reach.get(at),d]);queue.push(next);
      }
    }
  }
  return reach;
}
export function warehouseMove(puzzle,state,dir) {
  const next=neighbor(state.player,dir,warehouseWidth,warehouseHeight);
  if(next<0 || puzzle.walls.includes(next))return state;
  if(!state.boxes.includes(next))return {...state,player:next};
  const beyond=neighbor(next,dir,warehouseWidth,warehouseHeight);
  if(beyond<0 || puzzle.walls.includes(beyond) || state.boxes.includes(beyond))return state;
  return {player:next,boxes:state.boxes.map(at=>at===next?beyond:at)};
}
export const warehouseWon=(p,s)=>p.goals.every(i=>s.boxes.includes(i));
// Work backwards from goals. Ignore other crates so only permanent traps are flagged.
export function crateDestinations(p){
  const reachable=new Set(p.goals);
  const floor=i=>i>=0&&!p.walls.includes(i);
  for(const target of reachable)for(let d=0;d<4;d++){
    const from=neighbor(target,d,warehouseWidth,warehouseHeight);
    if(floor(from)&&floor(neighbor(from,d,warehouseWidth,warehouseHeight)))reachable.add(from);
  }
  return reachable;
}
export function warehouse(day) {
  const random=rng(day+'warehouse'), interior=range(42).filter(i=>i%7>0&&i%7<6&&i>=7&&i<35);
  let best=null;
  for(let attempt=0;attempt<35;attempt++){
    const candidates=shuffle(interior,random);
    const walls=range(42).filter(i=>!interior.includes(i)).concat(candidates.slice(0,2+random(3)));
    const floor=candidates.filter(i=>!walls.includes(i));
    const goals=floor.slice(0,3);
    let boxes=[...goals],player=floor[3];
    const trail=[], visited=new Set([boxes.slice().sort().join(',')]);
    for(let i=0;i<8+attempt%5;i++){
      const reach=walkMap(player,at=>walls.includes(at)||boxes.includes(at));
      const options=[];
      for(const box of boxes) for(let d=0;d<4;d++){
        const a=neighbor(box,d,7,6);
        if(a<0 || !reach.has(a))continue;
        const b=neighbor(a,d,7,6);
        if(b<0 || walls.includes(b) || boxes.includes(b))continue;
        const next=boxes.map(at=>at===box?a:at), key=next.slice().sort().join(',');
        if(!visited.has(key))options.push({a,b,d,next,key});
      }
      if(!options.length)break;
      const choice=options[random(options.length)];
      trail.push(...reach.get(choice.a),choice.d);visited.add(choice.key);
      boxes=choice.next;player=choice.b;
    }
    const displaced=boxes.filter(i=>!goals.includes(i)).length;
    if(!displaced)continue;
    const quality=displaced*14+trail.length;
    if(!best||quality>best.quality){
      const initial={player,boxes};
      best={walls,goals,initial,solution:trail.reverse().map(d=>(d+2)%4),quality};
    }
    if(displaced===3&&trail.length>=28)break;
  }
  if(best){
    // The reversed walk can include steps after the final push.
    let state=best.initial;
    const finish=best.solution.findIndex(d=>{
      state=warehouseMove(best,state,d);
      return warehouseWon(best,state);
    });
    if(finish>=0)best.solution.length=finish+1;
    return best;
  }
  const walls=range(42).filter(i=>!interior.includes(i)),goals=[17],initial={player:15,boxes:[16]};
  return {walls,goals,initial,solution:[1]};
}

const square=[
  [[0,0],[8,0],[4,4]],[[8,0],[8,8],[4,4]],[[0,8],[0,4],[4,8]],
  [[0,4],[2,2],[4,4],[2,6]],[[0,0],[0,4],[2,2]],[[2,6],[4,4],[6,6]],
  [[2,6],[6,6],[8,8],[4,8]]
];
const origin=(points)=>{
  const minX=Math.min(...points.map(p=>p[0])),minY=Math.min(...points.map(p=>p[1]));
  return points.map(([x,y])=>[x-minX,y-minY]);
};
export function rotateShape(points,turns){
  const f=[(x,y)=>[x,y],(x,y)=>[-y,x],(x,y)=>[-x,-y],(x,y)=>[y,-x]][turns%4];
  return origin(points.map(([x,y])=>f(x,y)));
}
const shapeKey=points=>origin(points).map(p=>p.join(',')).sort().join(';');
export const sameShape=(a,b)=>shapeKey(a)===shapeKey(b);
export const turnsToFit=(shape,slot)=>range(4).find(turn=>sameShape(rotateShape(shape,turn),slot));
const edges=polygon=>polygon.map((p,i)=>[p,polygon[(i+1)%polygon.length]]);
function overlap(a,b) {
  return edges(a).concat(edges(b)).every(([[x,y],[u,v]])=>{
    const dot=([p,q])=>p*(v-y)-q*(u-x);
    const l=a.map(dot),r=b.map(dot);
    return Math.max(...l)>Math.min(...r)&&Math.max(...r)>Math.min(...l);
  });
}
function shareEdge(a,b) {
  return edges(a).some(([[x,y],[u,v]])=>{
    const collinear=([p,q])=>(p-x)*(v-y)===(q-y)*(u-x);
    const axis=Math.abs(u-x)>=Math.abs(v-y)?0:1;
    const low=Math.min([x,y][axis],[u,v][axis]), high=Math.max([x,y][axis],[u,v][axis]);
    return edges(b).some(([p,q])=>collinear(p)&&collinear(q)&&Math.min(high,Math.max(p[axis],q[axis]))-Math.max(low,Math.min(p[axis],q[axis]))>=1);
  });
}
export function connectedShape(shapes) {
  const visited=new Set([0]), queue=[0];
  for(let j=0;j<queue.length;j++)for(let i=0;i<shapes.length;i++){
    if(!visited.has(i)&&shareEdge(shapes[queue[j]],shapes[i])){visited.add(i);queue.push(i);}
  }
  return visited.size===shapes.length;
}
export function tangram(day) {
  const random=rng(day+'tangram-v2');
  const outlines=square.map(points=>points.map(p=>[...p]));
  const moves=2+random(3),moved=new Set();
  for(let n=0;n<moves;n++){
    const candidates=shuffle(range(7).filter(i=>!moved.has(i)),random);
    for(const i of candidates){
      const others=outlines.filter((_,j)=>j!==i);
      if(!connectedShape(others))continue;
      const anchors=others.flat();
      const current=outlines[i].map(p=>p.join(',')).sort().join(';');
      let found=false;
      for(let attempt=0;attempt<45;attempt++){
        const base=rotateShape(outlines[i],random(4)),anchor=anchors[random(anchors.length)],point=base[random(base.length)];
        const placed=base.map(([x,y])=>[x+anchor[0]-point[0],y+anchor[1]-point[1]]);
        if(placed.map(p=>p.join(',')).sort().join(';')===current||others.some(shape=>overlap(placed,shape))||!others.some(shape=>shareEdge(placed,shape)))continue;
        const all=anchors.concat(placed),span=axis=>Math.max(...all.map(p=>p[axis]))-Math.min(...all.map(p=>p[axis]));
        if(span(0)>15||span(1)>15)continue;
        outlines[i]=placed;moved.add(i);found=true;break;
      }
      if(found)break;
    }
  }
  const spin=random(4);
  const f=[(x,y)=>[x,y],(x,y)=>[-y,x],(x,y)=>[-x,-y],(x,y)=>[y,-x]][spin];
  const turned=outlines.map(points=>points.map(([x,y])=>f(x,y)));
  const all=turned.flat(), minX=Math.min(...all.map(p=>p[0])),minY=Math.min(...all.map(p=>p[1]));
  const slots=turned.map(points=>points.map(([x,y])=>[x-minX,y-minY]));
  const order=shuffle(range(7),random);
  return {slots,pieces:order.map(slot=>({slot,shape:origin(slots[slot]),turns:1+random(3)}))};
}

export const wordWidth=10;
const wordThemes=[
 ['Space','Geimurinn',['COMET','PLANET','NEBULA','ORBIT','COSMOS','ECLIPSE','GALAXY','METEOR','ROCKET','SATURN'],['HALASTJARNA','REIKISTJARNA','TUNGL','BRAUT','SÓLMYRKVAN','VETRARBRAUT','LOFTSTEINN','ELDFLAUG','SATÚRNUS','SÓLIN']],
 ['Outdoors','Útivist',['FOREST','TRAIL','SUMMIT','RIVER','MEADOW','TENT','PACK','CAMPFIRE','CANYON','VALLEY'],['SKÓGUR','STÍGUR','TINDUR','FLJÓT','ENGI','TJALD','BAKPOKI','VARÐA','GLJÚFUR','DALUR']],
 ['Kitchen','Eldhúsið',['LADLE','KNIFE','PLATE','BOWL','APRON','WHISK','KETTLE','TOASTER','CUP','SPATULA'],['AUSA','HNÍFUR','DISKUR','SKÁL','SVUNTA','ÞEYTARI','KETILL','BRAUÐRIST','BOLLI','SPAÐI']],
 ['Weather','Veðrið',['SUNSHINE','CLOUD','DRIZZLE','SNOW','WIND','SLEET','RAINBOW','HAIL','THUNDER','STORM'],['SÓLSKIN','SKÝ','ÚÐI','SNJÓR','VINDUR','SLYDDA','REGNBOGI','HAGL','ÞRUMA','STORMUR']],
 ['Fishing','Veiðar',['SALMON','TROUT','HOOK','JIG','ROD','TACKLE','REEL','LINE','BAIT','NET'],['LAX','SILUNGUR','ÖNGLAR','FÆRI','STÖNG','VEIÐAR','HJÓL','LÍNA','BEITA','NET']],
 ['Animals','Dýr',['BADGER','OTTER','RABBIT','MOUSE','FOX','HERON','WHALE','EAGLE','FALCON','HORSE'],['GREIFINGI','OTUR','KANÍNA','MÚS','REFUR','HEGRI','HVALUR','ÖRN','FÁLKI','HESTUR']],
 ['Music','Tónlist',['GUITAR','PIANO','BASS','CHORD','RHYTHM','TEMPO','MELODY','HARMONY','CHORUS','VERSE'],['GÍTAR','PÍANÓ','BASSI','HLJÓMUR','TAKTUR','HRAÐI','LAGLÍNA','SAMHLJÓMUR','VIÐLAG','VERS']],
 ['Seaside','Við sjóinn',['COAST','TIDE','ANCHOR','SURF','HARBOR','SEAWEED','BUOY','FERRY','WAVE','SEAL'],['STRÖND','FLÓÐ','AKKERI','BRIM','HÖFN','ÞANG','BAUJA','FERJA','ALDA','SELUR']]
];
export function wordLine(start,end) {
  const sx=start%wordWidth,sy=Math.floor(start/wordWidth),ex=end%wordWidth,ey=Math.floor(end/wordWidth);
  if(sx!==ex&&sy!==ey&&Math.abs(ex-sx)!==Math.abs(ey-sy))return [];
  return range(Math.max(Math.abs(ex-sx),Math.abs(ey-sy))+1).map(i=>start+i*(Math.sign(ex-sx)+wordWidth*Math.sign(ey-sy)));
}
export function wordSearch(day,is) {
  const random=rng(day+(is?'wordis':'worden'));
  const [en,isl,eng,ice]=wordThemes[random(wordThemes.length)];
  const words=shuffle((is?ice:eng).filter(word=>word.length<=wordWidth),random).slice(0,7).sort((a,b)=>b.length-a.length);
  const board=Array(wordWidth**2).fill('');
  const placements={};
  for(const word of words) {
    const options=[];
    for(let start=0;start<board.length;start++)for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
      if(!dx&&!dy)continue;
      const x=start%wordWidth+dx*(word.length-1),y=Math.floor(start/wordWidth)+dy*(word.length-1);
      if(x<0||x>=wordWidth||y<0||y>=wordWidth)continue;
      const path=wordLine(start,y*wordWidth+x);
      if(path.every((at,i)=>!board[at]||board[at]===word[i]))options.push(path);
    }
    if(!options.length)continue;
    const path=options[random(options.length)];
    path.forEach((at,i)=>{board[at]=word[i];});placements[word]=path;
  }
  const alphabet=is?'AÁBDÐEÉFGHIÍJKLMNOÓPRSTUÚVXYÝÞÆÖ':'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return {theme:is?isl:en,board:board.map(letter=>letter||alphabet[random(alphabet.length)]),placements};
}
export function foundWord(p,start,end) {
  const letters=wordLine(start,end).map(at=>p.board[at]);
  const text=letters.join(''),reverse=letters.reverse().join('');
  return Object.hasOwn(p.placements,text)?text:Object.hasOwn(p.placements,reverse)?reverse:null;
}

export const countries=[
 ['is','Ísland','Iceland'],['no','Noregur','Norway'],['dk','Danmörk','Denmark'],['fi','Finnland','Finland'],['se','Svíþjóð','Sweden'],
 ['fr','Frakkland','France'],['it','Ítalía','Italy'],['ie','Írland','Ireland'],['de','Þýskaland','Germany'],['nl','Holland','Netherlands'],
 ['at','Austurríki','Austria'],['pl','Pólland','Poland'],['ua','Úkraína','Ukraine'],['jp','Japan','Japan'],['bd','Bangladess','Bangladesh'],
 ['id','Indónesía','Indonesia'],['ng','Nígería','Nigeria'],['ro','Rúmenía','Romania'],['ee','Eistland','Estonia'],['ch','Sviss','Switzerland'],
 ['cz','Tékkland','Czechia'],['bh','Barein','Bahrain'],['qa','Katar','Qatar'],['ma','Marokkó','Morocco'],['br','Brasilía','Brazil'],
 ['vn','Víetnam','Vietnam'],['tr','Tyrkland','Türkiye'],['il','Ísrael','Israel'],['gr','Grikkland','Greece'],['es','Spánn','Spain'],
 ['be','Belgía','Belgium'],['hu','Ungverjaland','Hungary'],['bg','Búlgaría','Bulgaria'],['lt','Litháen','Lithuania'],['lv','Lettland','Latvia'],
 ['ar','Argentína','Argentina'],['so','Sómalía','Somalia'],['pk','Pakistan','Pakistan'],['jm','Jamaíka','Jamaica'],['mv','Maldíveyjar','Maldives']
];
const pools=[
 ['is','no','dk','fi','se'],['fr','it','ie','ro','be','ng'],['de','nl','at','pl','id','ee','hu','bg','lt','lv','ua'],
 ['jp','bd','ch','bh','qa','ma','br','vn','tr','il','gr','es','cz','ar','so','pk','jm','mv']
];
export function flagQuiz(day){
  const random=rng(day+'flags'), pool=shuffle(countries,random).slice(0,6);
  return pool.map(row=>{
    const similar=shuffle(pools.find(set=>set.includes(row[0])).filter(code=>code!==row[0]),random);
    const ids=[row[0],...similar.slice(0,2)];
    ids.push(shuffle(countries.filter(r=>!ids.includes(r[0])),random)[0][0]);
    return {answer:row[0],choices:shuffle(ids,random)};
  });
}
