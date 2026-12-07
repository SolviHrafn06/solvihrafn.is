export const FIELD={w:900,h:530};
export const BRUSHES={
  dash:{group:'crew',speed:104,hp:26,reach:17,power:8,delay:.31,r:5.5,spacing:15},
  guard:{group:'crew',speed:54,hp:78,reach:17,power:13,delay:.57,r:8,spacing:21},
  bolt:{group:'crew',speed:66,hp:22,reach:111,power:6,delay:.51,r:6,spacing:20},
  ram:{group:'wild',speed:130,hp:37,reach:20,power:14,delay:.72,r:7,spacing:19},
  wisp:{group:'wild',speed:80,hp:32,reach:68,power:9,delay:.57,r:7,spacing:21},
  ogre:{group:'wild',speed:40,hp:140,reach:25,power:22,delay:.92,r:12,spacing:29},
  stone:{group:'terrain',r:14,spacing:27,solid:true},
  grove:{group:'terrain',r:12,spacing:24,solid:true},
  pool:{group:'terrain',r:17,spacing:30,solid:false},
};
const COLORS=['red','blue'];
const sq=(x,y)=>x*x+y*y;
export const freshField=()=>({bodies:[],terrain:[],effects:[],next:0,now:0});
function permitted(x,y,r){return x>=r&&x<=FIELD.w-r&&y>=r&&y<=FIELD.h-r;}
function rocky(terrain,x,y,r){
  const range=14+r;
  return terrain.any(x-range,y-range,x+range,y+range,
    z=>BRUSHES[z.kind].solid&&sq(z.x-x,z.y-y)<(BRUSHES[z.kind].r+r)**2);
}
const terrainCache=new WeakMap();
function terrainGrid(world){
  let grid=terrainCache.get(world.terrain);
  if(!grid){grid=localGrid(world.terrain);terrainCache.set(world.terrain,grid);}
  return grid;
}
export function ink(world,x,y,radius,kind,team){
  if(kind==='erase')return erase(world,x,y,radius);
  stamp(world,x,y,radius,kind,team,localGrid(world.bodies),terrainGrid(world));
}
function eraseMatching(world,outside){
  const length=world.bodies.length+world.terrain.length;
  world.bodies=world.bodies.filter(u=>(world.inkLeft!==undefined&&u.team==='blue')||outside(u));
  world.terrain=world.terrain.filter(outside);
  if(world.inkLeft!==undefined)world.inkLeft+=length-world.bodies.length-world.terrain.length;
}
function erase(world,x,y,radius){
  eraseMatching(world,u=>sq(u.x-x,u.y-y)>radius*radius);
}
function stamp(world,x,y,radius,kind,team,bodies,terrain){
  const type=BRUSHES[kind];if(!type||!COLORS.includes(team)||(world.inkLeft!==undefined&&team!=='red'))return;
  const gap=type.spacing;
  // Stamp a staggered disk, so wider brushes lay down a formation without jitter.
  const rows=Math.floor(radius/gap);
  for(let i=-rows;i<=rows;i++)for(let j=-rows;j<=rows;j++){
    const dy=i*gap*.87,dx=(j+(i%2)*.5)*gap;
    if(world.inkLeft===0)return;
    if(sq(dx,dy)>radius*radius)continue;
    const px=x+dx,py=y+dy;
    if(!permitted(px,py,type.r))continue;
    if(type.group==='terrain'){
      if(terrain.any(px-28,py-28,px+28,py+28,o=>sq(o.x-px,o.y-py)<((BRUSHES[o.kind].r+type.r)*.8)**2))continue;
      if(type.solid&&bodies.any(px-26,py-26,px+26,py+26,o=>sq(o.x-px,o.y-py)<(BRUSHES[o.kind].r+type.r)**2))continue;
      const item={kind,x:px,y:py};
      world.terrain.push(item);terrain.add(item);if(world.inkLeft!==undefined)world.inkLeft--;continue;
    }
    if(rocky(terrain,px,py,type.r))continue;
    const range=Math.max(gap,12+type.r)*.86;
    if(bodies.any(px-range,py-range,px+range,py+range,o=>sq(o.x-px,o.y-py)<(Math.max(gap,BRUSHES[o.kind].r+type.r)*.86)**2))continue;
    const unit={id:world.next++,kind,team,x:px,y:py,hp:type.hp,cd:0,phase:0,angle:team==='red'?0:Math.PI};
    world.bodies.push(unit);bodies.add(unit);if(world.inkLeft!==undefined)world.inkLeft--;
  }
}
export function strokeInk(world,from,to,radius,kind,team){
  const dx=to.x-from.x,dy=to.y-from.y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/Math.max(3,Math.min(radius*.55,(BRUSHES[kind]?.spacing??8)*.65))));
  if(kind==='erase'){
    // Keep the same sampled brush path, but filter each array only once.
    if(n===1)return erase(world,to.x,to.y,radius);
    const len2=sq(dx,dy),r2=radius*radius;
    const outside=u=>{
      const i=Math.max(1,Math.min(n,Math.round(((u.x-from.x)*dx+(u.y-from.y)*dy)*n/len2)));
      return sq(u.x-(from.x+dx*i/n),u.y-(from.y+dy*i/n))>r2;
    };
    eraseMatching(world,outside);return;
  }
  const bodies=localGrid(world.bodies),terrain=terrainGrid(world);
  for(let i=1;i<=n&&world.inkLeft!==0;i++)stamp(world,from.x+dx*i/n,from.y+dy*i/n,radius,kind,team,bodies,terrain);
}
const CELL=24, COLS=Math.ceil(FIELD.w/CELL), ROWS=Math.ceil(FIELD.h/CELL);
const cellOf=(x,y)=>Math.floor(y/CELL)*COLS+Math.floor(x/CELL);
const clampCol=x=>Math.max(0,Math.min(COLS-1,Math.floor(x/CELL)));
const clampRow=y=>Math.max(0,Math.min(ROWS-1,Math.floor(y/CELL)));
function localGrid(items){
  const cells=new Array(COLS*ROWS);
  function add(item){(cells[cellOf(item.x,item.y)]??=[]).push(item);}
  for(const item of items)add(item);
  return {add,any(x1,y1,x2,y2,match){
    const left=clampCol(x1),right=clampCol(x2),bottom=clampRow(y2);
    for(let y=clampRow(y1);y<=bottom;y++)for(let x=left;x<=right;x++){
      const cell=cells[y*COLS+x];
      if(cell)for(const item of cell)if(match(item))return true;
    }
    return false;
  }};
}
const TARGET_CELL=48, TC=Math.ceil(FIELD.w/TARGET_CELL), TR=Math.ceil(FIELD.h/TARGET_CELL);
const targetCell=(x,y)=>Math.floor(y/TARGET_CELL)*TC+Math.floor(x/TARGET_CELL);
const targets=new WeakMap();
const boxDistance=(x,y,c,r)=>{
  const left=c*TARGET_CELL,top=r*TARGET_CELL;
  return sq(Math.max(left-x,0,x-left-TARGET_CELL),Math.max(top-y,0,y-top-TARGET_CELL));
};
function teamIndex(units){
  const cells=new Array(TC*TR),occupied=new Set(),members=new Set(units);
  function add(unit,key){(cells[key]??=[]).push(unit);occupied.add(key);}
  for(const unit of units)add(unit,targetCell(unit.x,unit.y));
  function search(unit,bucket,target,best){
    for(const next of bucket){
      const d=sq(next.x-unit.x,next.y-unit.y);
      if(d<best||(d===best&&next.id<target.id)){best=d;target=next;}
    }
    return target;
  }
  return {
    nearest(unit){
      const saved=targets.get(unit);
      let best=Infinity,target=null;
      if(units.length<=30)return search(unit,units,null,best);
      if(members.has(saved)){target=saved;best=sq(saved.x-unit.x,saved.y-unit.y);}
      // Visit the nearby cells first to establish a tight upper bound even on the first tick.
      const col=Math.floor(unit.x/TARGET_CELL),row=Math.floor(unit.y/TARGET_CELL);
      for(let y=Math.max(0,row-1);y<=Math.min(TR-1,row+1);y++){
        for(let x=Math.max(0,col-1);x<=Math.min(TC-1,col+1);x++){
          const bucket=cells[y*TC+x];
          if(!bucket?.length||boxDistance(unit.x,unit.y,x,y)>best)continue;
          target=search(unit,bucket,target,best);best=sq(target.x-unit.x,target.y-unit.y);
        }
      }
      for(const key of occupied){
        const x=key%TC,y=Math.floor(key/TC);
        if(Math.abs(x-col)<=1&&Math.abs(y-row)<=1)continue;
        if(boxDistance(unit.x,unit.y,x,y)>best)continue;
        target=search(unit,cells[key],target,best);best=sq(target.x-unit.x,target.y-unit.y);
      }
      targets.set(unit,target);
      return target;
    },
    move(unit,x,y){
      const from=targetCell(unit.x,unit.y),to=targetCell(x,y);
      if(from===to)return;
      const bucket=cells[from],i=bucket.indexOf(unit);
      bucket[i]=bucket[bucket.length-1];bucket.pop();
      if(!bucket.length)occupied.delete(from);
      add(unit,to);
    },
  };
}
function crowdIndex(units){
  const cells=new Array(COLS*ROWS);
  function add(unit,key){(cells[key]??=[]).push(unit);}
  for(const unit of units)add(unit,cellOf(unit.x,unit.y));
  return {
    blocked(unit,x,y){
      // Largest possible collision distance is 2 * Troll radius * .79 < CELL.
      const col=Math.floor(x/CELL),row=Math.floor(y/CELL),r=BRUSHES[unit.kind].r;
      for(let i=Math.max(0,row-1);i<=Math.min(ROWS-1,row+1);i++){
        for(let j=Math.max(0,col-1);j<=Math.min(COLS-1,col+1);j++){
          const bucket=cells[i*COLS+j];
          if(!bucket)continue;
          for(const other of bucket){
            if(other!==unit&&sq(other.x-x,other.y-y)<((BRUSHES[other.kind].r+r)*.79)**2)return true;
          }
        }
      }
      return false;
    },
    move(unit,x,y){
      const from=cellOf(unit.x,unit.y),to=cellOf(x,y);
      if(from!==to){
        const bucket=cells[from],i=bucket.indexOf(unit);
        bucket[i]=bucket[bucket.length-1];bucket.pop();
        add(unit,to);
      }
      unit.x=x;unit.y=y;
    },
  };
}
export function stepField(world,dt){
  dt=Math.min(.05,Math.max(0,dt));world.now+=dt;
  world.effects=world.effects.filter(e=>world.now-e.start<e.life);
  const units=world.bodies;
  if(!units.some(o=>o.team==='red')||!units.some(o=>o.team==='blue'))return 0;
  const teams={red:[],blue:[]}; for (const u of units)teams[u.team].push(u);
  const red=teamIndex(teams.red),blue=teamIndex(teams.blue);
  const crowd=crowdIndex(units),terrain=terrainGrid(world),damage=new Map();let strikes=0;
  for(let i=0;i<units.length;i++){
    const u=units[(i+Math.floor(world.now*30))%units.length],t=BRUSHES[u.kind],isRed=u.team==='red';
    u.cd=Math.max(0,u.cd-dt);
    const target=(isRed?blue:red).nearest(u);
    const d=sq(target.x-u.x,target.y-u.y);
    if(d<.001)continue;
    const dist=Math.sqrt(d), a=Math.atan2(target.y-u.y,target.x-u.x);
    u.angle=a;
    const close=dist<t.reach+BRUSHES[target.kind].r;
    const clear=close&&(t.reach<28||!terrain.any(
      Math.min(u.x,target.x)-14,Math.min(u.y,target.y)-14,
      Math.max(u.x,target.x)+14,Math.max(u.y,target.y)+14,o=>{
      if(!BRUSHES[o.kind].solid)return false;
      const cx=target.x-u.x,cy=target.y-u.y,f=((o.x-u.x)*cx+(o.y-u.y)*cy)/d;
      return f>0&&f<1&&sq(o.x-u.x-f*cx,o.y-u.y-f*cy)<BRUSHES[o.kind].r**2;
    }));
    if(clear){
      if(u.cd>0)continue;
      u.cd=t.delay;u.phase=world.now;
      damage.set(target.id,(damage.get(target.id)||0)+t.power);
      if(world.effects.length<260)world.effects.push({team:u.team,x:u.x,y:u.y,tx:target.x,ty:target.y,start:world.now,life:t.reach>28?.22:.15,long:t.reach>28});
      strikes++;continue;
    }
    const slowed=terrain.any(u.x-17,u.y-17,u.x+17,u.y+17,o=>o.kind==='pool'&&sq(o.x-u.x,o.y-u.y)<BRUSHES.pool.r**2);
    const speed=dt*t.speed*(slowed?.44:1);
    const sign=u.id%2===0?1:-1;
    for(const turn of [0,.38*sign,-.38*sign,.85*sign,-.85*sign,1.39*sign,-1.39*sign,1.66*sign]){
      const nx=u.x+Math.cos(a+turn)*speed,ny=u.y+Math.sin(a+turn)*speed;
      if(!permitted(nx,ny,t.r)||rocky(terrain,nx,ny,t.r))continue;
      if(crowd.blocked(u,nx,ny))continue;
      (isRed?red:blue).move(u,nx,ny);crowd.move(u,nx,ny);break;
    }
  }
  for(const u of units)u.hp-=damage.get(u.id)||0;
  world.bodies=units.filter(u=>u.hp>0);
  return strikes;
}

