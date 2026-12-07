import test from 'node:test';import assert from 'node:assert/strict';
import {FIELD,BRUSHES,freshField,ink,strokeInk,stepField} from './battle-live-engine.mjs';

test('freehand strokes put down units continuously; wide stamps add more; eraser works across teams',()=>{
  const line=freshField(),thin=freshField(),wide=freshField();
  strokeInk(line,{x:50,y:50},{x:280,y:50},8,'dash','red');
  assert.ok(line.bodies.length>10);
  ink(thin,440,230,8,'dash','red');ink(wide,440,230,38,'dash','red');
  assert.ok(wide.bodies.length>thin.bodies.length);
  ink(line,310,50,8,'dash','blue');ink(line,280,50,65,'erase','red');
  assert.ok(line.bodies.every(u=>u.team==='red'&&u.x<215));
});

test('live teams move and fight without a separate start step',()=>{
  const w=freshField();
  ink(w,230,270,30,'dash','red');ink(w,395,270,30,'dash','blue');
  const before=w.bodies.map(u=>u.x);
  stepField(w,.04);
  assert.notDeepEqual(w.bodies.map(u=>u.x),before);
  for(let i=0;i<100;i++)stepField(w,.04);
  assert.ok(w.bodies.some(u=>u.hp<BRUSHES[u.kind].hp)||w.bodies.length<before.length);
});

test('terrain prevents placement, bounds are enforced, and spawns continue past 300',()=>{
 const w=freshField();ink(w,400,250,12,'stone','red');ink(w,400,250,8,'dash','red');assert.equal(w.bodies.length,0);
 for(let y=18;y<FIELD.h;y+=18){
  strokeInk(w,{x:10,y},{x:440,y},10,'dash','red');
  strokeInk(w,{x:460,y},{x:FIELD.w-10,y},10,'dash','blue');
 }
 for(const team of ['red','blue'])assert.ok(w.bodies.filter(o=>o.team===team).length>300);
 const before=w.bodies.map(o=>o.x);
 for(let i=0;i<8;i++)stepField(w,.02);
 assert.notDeepEqual(w.bodies.map(o=>o.x),before);
 assert.ok(w.bodies.every(u=>u.x>=5&&u.y>=5&&u.x<=FIELD.w-5&&u.y<=FIELD.h-5));
});

test('terrain painting continues past 140 without allowing overlapping stamps',()=>{
 const w=freshField();
 for(let y=20;y<FIELD.h-19;y+=28)for(let x=20;x<FIELD.w-19;x+=28)ink(w,x,y,8,'stone','red');
 const count=w.terrain.length;
 assert.ok(count>140);
 ink(w,20,20,8,'stone','red');
 assert.equal(w.terrain.length,count);
});

test('fast eraser stroke removes both teams and terrain along the brush path only',()=>{
 const w=freshField();
 ink(w,95,100,8,'dash','red');
 ink(w,170,100,8,'stone','red');
 ink(w,230,100,8,'dash','blue');
 ink(w,170,130,8,'dash','blue');
 strokeInk(w,{x:51,y:100},{x:271,y:100},9,'erase','red');
 assert.deepEqual(w.bodies.map(o=>[o.x,o.y]),[[170,130]]);
 assert.equal(w.terrain.length,0);
 ink(w,170,100,8,'dash','red');
 assert.equal(w.bodies.length,2);
});
