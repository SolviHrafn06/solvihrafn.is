export const WIDTH=24, HEIGHT=14, FENCE=10, BUDGET=30;
export const TYPES={
  scout:{cost:1,hp:3,power:1,range:1,pace:1,tone:'scout'},
  shield:{cost:3,hp:10,power:2,range:1,pace:2,tone:'shield'},
  spark:{cost:2,hp:3,power:1,range:4,pace:2,tone:'spark'}
};
export const expenditure=units=>units.reduce((sum,u)=>sum+TYPES[u.type].cost,0);
export const key=(x,y)=>y*WIDTH+x;
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
export function dailyFormation(day){
  let seed=2166136261;
  for(const ch of day){seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0;}
  const r=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);};
  const center=4+r(6), front=14+r(2), count=4+r(3);
  const group=[];
  for(let i=0;i<count;i++)group.push({team:'blue',type:i%3===0?'shield':'scout',x:front,y:center+i-Math.floor(count/2)});
  for(let i=0;i<5;i++)group.push({team:'blue',type:i===2?'shield':'spark',x:front+2+r(3),y:center+i-2});
  return group;
}
export function paintLine(x0,y0,x1,y1){
  const result=[];
  let err=Math.abs(x1-x0)-Math.abs(y1-y0);
  const dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;
  for(;;){
    result.push([x0,y0]);
    if(x0===x1&&y0===y1)return result;
    const e=err*2;
    if(e>-dy){err-=dy;x0+=sx;}
    if(e<dx){err+=dx;y0+=sy;}
  }
}
export function paint(units,cells,team,type,erase,daily){
  const map=new Map(units.map(u=>[key(u.x,u.y),u]));
  let spent=expenditure(units.filter(u=>u.team===team));
  for(const [x,y] of cells){
    if(x<0||y<0||x>=WIDTH||y>=HEIGHT||(daily&&(team!=='red'||x>=FENCE)))continue;
    const pos=key(x,y),existing=map.get(pos);
    if(erase){if(existing?.team===team){spent-=TYPES[existing.type].cost;map.delete(pos);}continue;}
    if(existing||spent+TYPES[type].cost>BUDGET)continue;
    spent+=TYPES[type].cost;map.set(pos,{x,y,team,type});
  }
  return [...map.values()];
}
export function battle(formation){
  let units=formation.map((u,id)=>({...u,id,hp:TYPES[u.type].hp}));
  const frames=[{units,hits:[]}];
  for(let turn=0;turn<150&&units.some(u=>u.team==='red')&&units.some(u=>u.team==='blue');turn++){
    const hits=[], damage=new Map(), attacking=new Set();
    const order=turn%2===0?units:[...units].reverse();
    for(const u of order){
      const t=TYPES[u.type];
      if(turn%t.pace!==0)continue;
      const enemies=units.filter(v=>v.team!==u.team).sort((a,b)=>distance(u,a)-distance(u,b)||a.hp-b.hp);
      const enemy=enemies[0];
      if(enemy&&distance(u,enemy)<=t.range){
        damage.set(enemy.id,(damage.get(enemy.id)||0)+t.power);
        hits.push({from:[u.x,u.y],to:[enemy.x,enemy.y],team:u.team});
        attacking.add(u.id);
      }
    }
    const occupied=new Set();
    units=units.map(u=>({...u,hp:u.hp-(damage.get(u.id)||0)})).filter(u=>u.hp>0);
    for(const u of units)occupied.add(key(u.x,u.y));
    const moving=turn%2===0?units:[...units].reverse();
    for(const u of moving){
      const t=TYPES[u.type];
      if(attacking.has(u.id)||turn%t.pace!==0)continue;
      const targets=units.filter(v=>v.team!==u.team);
      if(!targets.length)break;
      const closest=(x,y)=>Math.min(...targets.map(v=>distance({x,y},v)));
      const old=closest(u.x,u.y);
      if(old<=t.range)continue;
      const candidates=(turn%2===0?[[1,0],[-1,0],[0,1],[0,-1]]:[[0,-1],[0,1],[-1,0],[1,0]])
        .map(([dx,dy])=>[u.x+dx,u.y+dy])
        .filter(([x,y])=>x>=0&&y>=0&&x<WIDTH&&y<HEIGHT&&!occupied.has(key(x,y)))
        .map(([x,y])=>[x,y,closest(x,y)])
        .filter(([,,d])=>d<=old).sort((a,b)=>a[2]-b[2]);
      if(candidates.length){
        occupied.delete(key(u.x,u.y));
        [u.x,u.y]=candidates[0];
        occupied.add(key(u.x,u.y));
      }
    }
    frames.push({units,hits});
  }
  const remaining=team=>units.filter(u=>u.team===team).reduce((sum,u)=>sum+u.hp,0);
  const red=remaining('red'),blue=remaining('blue');
  const winner=red>0&&blue===0?'red':blue>0&&red===0?'blue':'draw';
  return {frames,winner,red,blue};
}

export const exampleFormation=()=>[
  ...Array.from({length:5},(_,i)=>({team:'red',type:'shield',x:9,y:i+4})),
  ...Array.from({length:7},(_,i)=>({team:'red',type:'spark',x:8,y:i+3})),
  {team:'red',type:'scout',x:7,y:6}
];
