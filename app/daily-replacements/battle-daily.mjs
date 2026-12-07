import {FIELD,freshField,ink} from './battle-live-engine.mjs';
import {dailyFormation,WIDTH,HEIGHT} from './battle.mjs';

export const DAILY_INK=30;
const brushes={scout:'dash',shield:'guard',spark:'bolt'};

export function dailyField(day,legacy=[]){
  const world=freshField();
  for(const u of dailyFormation(day)){
    ink(world,(u.x+.5)*FIELD.w/WIDTH,(u.y+.5)*FIELD.h/HEIGHT,7,brushes[u.type],'blue');
  }
  world.inkLeft=DAILY_INK;
  for(const u of Array.isArray(legacy)?legacy:[]){
    if(u.team==='red'&&brushes[u.type])ink(world,(u.x+.5)*FIELD.w/WIDTH,(u.y+.5)*FIELD.h/HEIGHT,7,brushes[u.type],'red');
  }
  return world;
}

export function dailyOutcome(world){
  const red=world.bodies.some(u=>u.team==='red'),blue=world.bodies.some(u=>u.team==='blue');
  if(!blue)return red?'won':'lost';
  if(!red&&world.inkLeft===0)return 'lost';
  return null;
}

export function dailySolution(day){
  const world=dailyField(day);
  const lead=Math.min(...world.bodies.map(u=>u.x));
  const middle=world.bodies.reduce((sum,u)=>sum+u.y,0)/world.bodies.length;
  for(let i=-2;i<=2;i++)ink(world,lead-48,middle+i*22,7,'guard','red');
  for(let col=0;col<5;col++){
    for(let i=-2;i<=2;i++)ink(world,lead-73-col*19,middle+i*19,7,'bolt','red');
  }
  return world;
}

export function snapshot(world){
  return {...world,bodies:world.bodies.map(u=>({...u})),terrain:world.terrain.map(u=>({...u})),effects:[]};
}
