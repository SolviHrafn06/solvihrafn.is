import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WIDTH,HEIGHT,FENCE,BUDGET,expenditure,dailyFormation,exampleFormation,paintLine,paint,battle} from './battle.mjs';
test('paint is continuous and daily drawing can’t cross its line or overspend',()=>{
  assert.deepEqual(paintLine(1,1,5,3).map(v=>v[0]),[1,2,3,4,5]);
  const cells=Array.from({length:WIDTH*HEIGHT},(_,i)=>[i%WIDTH,Math.floor(i/WIDTH)]);
  let units=paint([],cells,'red','shield',false,true);
  assert.equal(expenditure(units),BUDGET);
  assert.ok(units.every(u=>u.x<FENCE));
  assert.deepEqual(paint(units,cells,'blue','scout',false,true),units);
  units=paint(units,[[0,0]],'red','shield',true,true);
  assert.equal(expenditure(units),BUDGET-3);
});
test('the shared lineup varies by date; every revealed formation wins',()=>{
 const seen=new Set(), plan=exampleFormation();
 for(let i=0;i<366;i++){
  const day=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
  const blue=dailyFormation(day);
  seen.add(JSON.stringify(blue));
  assert.deepEqual(dailyFormation(day),blue);
  assert.equal(battle([...plan,...blue]).winner,'red',day);
 }
 assert.ok(seen.size>200);
});
test('one drawn scout cannot beat a full team, and saved frames do not overlap',()=>{
 const day='2026-12-07';
 const r=battle([{team:'red',type:'scout',x:8,y:8},...dailyFormation(day)]);
 assert.equal(r.winner,'blue');
 for(const {units} of r.frames){
  assert.equal(new Set(units.map(u=>u.x+','+u.y)).size,units.length);
  assert.ok(units.every(u=>u.x>=0&&u.y>=0&&u.x<WIDTH&&u.y<HEIGHT&&u.hp>0));
 }
});