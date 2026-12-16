import {test} from 'node:test';
import assert from 'node:assert/strict';
import {around,dailyMines,deduceMines,replayMines,dailyQueens,countQueens,replayQueens,dailyBridges,countBridges,bridgeState,replayBridges} from './spatial-pack.mjs';
const days=Array.from({length:180},(_,i)=>new Date(Date.UTC(2026,11,5+i)).toISOString().slice(0,10));
test('all minefields have a safe zero and a no-guess solution',()=>{
 const distinct=new Set();
 for(const day of days){
  const p=dailyMines(day,1);
  assert.equal(p.mines.length,6);assert.equal(new Set(p.mines).size,6);
  assert.equal(p.clues[p.start],0);assert.ok(!p.mines.includes(p.start));
  assert.ok(around(p.start).every(i=>!p.mines.includes(i)));
  assert.equal(deduceMines(p),true);
  distinct.add([...p.mines].sort().join(','));
 }
 assert.ok(distinct.size>175);
});
test('8x8 minefields need deduction after the opening and never need a guess',()=>{
 const distinct=new Set();
 for(const day of days){
  const p=dailyMines(day);
  assert.equal(p.size,8);assert.equal(new Set(p.mines).size,12);
  assert.equal(p.clues[p.start],0);
  assert.ok(around(p.start,8).every(i=>!p.mines.includes(i)));
  assert.equal(deduceMines(p),true);
  assert.ok(replayMines(p,[[p.start,'open']]).open.length<=0.45*52, day);
  const safe=Array.from({length:64},(_,i)=>i).filter(i=>!p.mines.includes(i));
  assert.equal(replayMines(p,[[p.start,'open'],...safe.map(i=>[i,'open'])]).won,true);
  distinct.add([...p.mines].sort().join(','));
 }
 assert.ok(distinct.size>175);
});
test('mines requires the safe opening, protects flagged cells, and detects a loss',()=>{
 const p=dailyMines(days[0],1), mine=p.mines[0];
 assert.equal(replayMines(p,[[mine,'open']]).open.length,0);
 assert.equal(replayMines(p,[[p.start,'open'],[mine,'flag'],[mine,'open']]).lost,false);
 assert.equal(replayMines(p,[[p.start,'open'],[mine,'open']]).lost,true);
 const safe=Array.from({length:36},(_,i)=>i).filter(i=>!p.mines.includes(i));
 assert.equal(replayMines(p,[[p.start,'open'],...safe.map(i=>[i,'open'])]).won,true);
});
test('seven queens has one solution, rejects blocks, and scores valid placements',()=>{
 const identities=new Set(), layouts=new Set();
 for(const day of days){
  const p=dailyQueens(day);
  assert.equal(countQueens(p.blocks),1);
  assert.equal(replayQueens(p,p.answer).won,true);
  assert.deepEqual(replayQueens(p,p.blocks).chosen,[]);
  assert.equal(p.answer.length,7);
  layouts.add(p.answer.join(','));
  identities.add(p.blocks.join(','));
 }
 assert.ok(layouts.size>30);
 assert.ok(identities.size>170);
});
test('bridge puzzles have one connected solution and support one or two bridges',()=>{
 const distinct=new Set();
 for(const day of days){
  const p=dailyBridges(day);
  assert.equal(countBridges(p),1);
  assert.equal(bridgeState(p,p.answer).won,true);
  assert.equal(replayBridges(p,p.answer.flatMap((n,i)=>Array(n).fill(i))).won,true);
  distinct.add(JSON.stringify([p.points,p.answer]));
  assert.equal(p.size,7);assert.ok(p.points.length>=10);
  const old=dailyBridges(day,1);
  assert.equal(old.size,undefined);assert.equal(countBridges(old),1);
 }
 assert.ok(distinct.size>140);
});
test('bridges reject crossings and disconnected islands, even with satisfied totals',()=>{
 const cross={points:[{need:1},{need:1},{need:1},{need:1}],edges:[{a:0,b:1,cross:[1]},{a:2,b:3,cross:[0]}]};
 assert.equal(replayBridges(cross,[0,1]).values[1],0);
 const apart={...cross,edges:cross.edges.map(e=>({...e,cross:[]}))};
 const state=bridgeState(apart,[1,1]);
 assert.equal(state.matched,4);assert.equal(state.connected,false);assert.equal(state.won,false);
});
