import assert from 'node:assert/strict';
import test from 'node:test';
import {makeNumber,solveNumber,visible,wins} from './number.mjs';

const all = ['skyscrapers','futoshiki','magic-square','number-path','sum-blocks'];
const days = Array.from({length:122}, (_,i)=>new Date(Date.UTC(2026,7,i+1)).toISOString().slice(0,10));
for (const id of all) test(id + ' supplies unique valid solutions on all sampled dates', ()=>{
 const distinct = new Set();
 for (const date of days){
  const p=makeNumber(id,date);
  assert.ok(wins(p,p.solution),date);
  assert.ok(!wins(p,p.givens),date);
  assert.deepEqual(solveNumber(p),[p.solution],date);
  const empty=p.givens.findIndex((v,i)=>!v&&p.open?.[i]!==false);
  const wrong=[...p.solution];wrong[empty]=0;
  assert.ok(!wins(p,wrong),date);
  distinct.add(JSON.stringify([p.givens,p.sides,p.edges,p.runs]));
 }
 assert.ok(distinct.size > (id==='magic-square'?12:100),distinct.size);
 assert.deepEqual(makeNumber(id,days[0]),makeNumber(id,days[0]));
});

test('Kakuro clue cells sit directly before each distinct-digit run',()=>{
 for(const date of days){
  const p=makeNumber('sum-blocks',date);
  for(const run of p.runs){
   const i=run.cells[0],r=Math.floor(i/4)+1,c=i%4+1;
   assert.equal(run.clueIndex,run.vertical?(r-1)*5+c:r*5+c-1);
   assert.ok(run.cells.length>=2);
   assert.equal(new Set(run.cells.map(i=>p.solution[i])).size,run.cells.length);
  }
 }
});
test('Skyscrapers visibility counts only new height records',()=>{
 assert.equal(visible([2,1,3,4]),3);
 assert.equal(visible([4,3,2,1]),1);
 assert.equal(visible([1,2,3,4]),4);
});
