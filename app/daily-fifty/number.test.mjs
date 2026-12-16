import assert from 'node:assert/strict';
import test from 'node:test';
import {makeNumber,numberFeedback,solveNumber,visible,wins} from './number.mjs';

const all = ['skyscrapers','futoshiki','magic-square','number-path','sum-blocks'];
const days = Array.from({length:122}, (_,i)=>new Date(Date.UTC(2026,7,i+1)).toISOString().slice(0,10));
for (const id of all) test(id + ' supplies unique valid solutions on all sampled dates', ()=>{
 const distinct = new Set();
 for (const date of days){
  const p=makeNumber(id,date);
  assert.ok(wins(p,p.solution),date);
  assert.ok(!wins(p,p.givens),date);
  assert.deepEqual(solveNumber(p),[p.solution],date);
  // Every step from the starting clues to the solution must be free of warnings.
  const board=[...p.givens];
  for(let i=0;i<=board.length;i++){
   const {bad,repeats,gaps,sights,signs,totals,runs}=numberFeedback(p,board);
   assert.equal(bad.size+repeats.size+gaps.length,0,date);
   assert.ok([...sights,...signs,...totals,...runs].every(clue=>!clue.wrong),date);
   if(i<board.length)board[i]=p.solution[i];
  }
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

test('Skyscrapers checks partial sightlines from the correct side',()=>{
 const p={id:'skyscrapers',sides:{left:[3],right:[2],top:[],bottom:[]}};
 const board=Array(16).fill(0);
 board[0]=4;
 const {sights}=numberFeedback(p,board);
 assert.deepEqual(sights.filter(s=>s.wrong).map(s=>s.side),['left']);
 board.splice(0,4,4,2,1,3);
 assert.deepEqual(numberFeedback(p,board).sights.map(s=>s.seen),[1,2]);
});

test('Futoshiki distinguishes impossible inequalities from repeated digits',()=>{
 const p={id:'futoshiki',max:4,edges:[[4,0]]},board=Array(16).fill(0);
 board[0]=1;
 assert.ok(numberFeedback(p,board).signs[0].wrong);
 board[4]=4;
 assert.deepEqual(numberFeedback(p,board).bad,new Set([0,4]));
 board[0]=board[1]=board[8]=3;
 board[4]=2;
 const {signs,repeats}=numberFeedback(p,board);
 assert.ok(signs[0].matched);
 assert.deepEqual(repeats,new Set([0,1,8]));
});

test('Magic Square checks both diagonals independently',()=>{
 const {totals}=numberFeedback({id:'magic-square'},[8,0,6,0,5,0,4,0,1]);
 assert.equal(totals.length,8);
 assert.ok(totals[6].wrong&&totals[6].total===14);
 assert.ok(totals[7].matched&&totals[7].total===15);
 const partial=numberFeedback({id:'magic-square'},[1,0,0,0,2,0,0,0,0]);
 assert.ok(partial.totals[6].wrong);
 assert.ok(!partial.totals[7].wrong);
});

test('Number Path allows diagonals but never wraps to the next row',()=>{
 const board=Array(16).fill(0);
 board[3]=10;board[4]=11;board[9]=12;
 const {gaps,bad}=numberFeedback({id:'number-path',max:16},board);
 assert.deepEqual(gaps,[10]);
 assert.deepEqual(bad,new Set([3,4]));
});

test('Sum Blocks flags runs that can only reach the target by repeating a digit',()=>{
 const p={id:'sum-blocks',runs:[{cells:[0,1,2],target:10}]};
 assert.equal(numberFeedback(p,[2,3,0]).runs[0].wrong,false);
 assert.ok(numberFeedback(p,[2,4,0]).runs[0].wrong);
 const {runs,repeats}=numberFeedback(p,[2,4,4]);
 assert.ok(runs[0].wrong&&!runs[0].matched);
 assert.deepEqual(repeats,new Set([1,2]));
});
