import assert from 'node:assert/strict';
import {test} from 'node:test';
import {puzzleFor,checkFor} from './logic-puzzles.mjs';

test('five daily games generate distinct, stable, valid boards with playable opening states',()=>{
 for(const id of Object.keys(puzzleFor)){
  const seen=new Set();
  for(let i=0;i<120;i++){
   const date=new Date(Date.UTC(2026,11,7+i)).toISOString().slice(0,10);
   const p=puzzleFor[id](date);
   assert.deepEqual(p,puzzleFor[id](date),id+date);
   assert.ok(checkFor[id](p,p.answer).won,id+date);
   assert.equal(checkFor[id](p,p.answer.map(()=>0)).won,false,id+date);
   seen.add(JSON.stringify({...p,answer:[]}));
  }
  assert.equal(seen.size,120,id);
 }
});
test('Slitherlink rejects disjoint closed loops and correct clue counts alone',()=>{
 const p={edges:[[0,1],[1,2],[2,0],[3,4],[4,5],[5,3]],sides:[[0,1,2],[3,4,5]],clues:[3,3]};
 const r=checkFor.slitherlink(p,[1,1,1,1,1,1]);
 assert.equal(r.satisfied,2);
 assert.equal(r.loop,false);
 assert.equal(r.won,false);
});
test('Nurikabe rejects a solid pool or a joined pair of islands',()=>{
 const p={n:3,cells:[0,1,2,3,4,5,6,7,8],clues:{0:1,8:1}};
 assert.equal(checkFor.nurikabe(p,[0,1,1,1,1,1,1,1,0]).won,false);
 assert.equal(checkFor.nurikabe(p,[0,0,1,1,0,1,1,0,0]).won,false);
});
test('Hitori checks both touching black squares and connected white spaces',()=>{
 const p={n:3,cells:[0,1,2,3,4,5,6,7,8],values:[1,2,3,2,3,1,3,1,2]};
 assert.equal(checkFor.hitori(p,[0,1,0,1,0,1,0,1,0]).won,false);
 assert.equal(checkFor.hitori(p,[1,1,0,0,0,0,0,0,0]).won,false);
});
test('Tents & Trees requires a matching for each tree, not merely an adjacent tree per tent',()=>{
 const p={n:4,trees:[0,5,15],rows:[1,1,0,1],cols:[1,1,1,0]};
 // Both 1 and 4 can match 0 or 5; another tent on 14 matches 15, but 1 and 4 touch diagonally.
 const answer=Array(16).fill(0);[1,4,14].forEach(i=>answer[i]=1);
 assert.ok(checkFor.tents(p,answer).conflicts.has(1));
 assert.equal(checkFor.tents(p,answer).won,false);
 // Every tent can reach a tree and counts match, but three tents compete for two trees.
 const impossible={n:5,trees:[1,3,24],rows:[3,0,0,0,0],cols:[1,0,1,0,1]};
 const other=Array(25).fill(0);[0,2,4].forEach(i=>other[i]=1);
 const result=checkFor.tents(impossible,other);
 assert.equal(result.conflicts.size,0);
 assert.equal(result.won,false);
});
test('Star Battle checks the zone totals as well as the row, column, and no-touch rules',()=>{
 const p=puzzleFor.starbattle('2026-12-07');
 assert.ok(checkFor.starbattle(p,p.answer).won);
 const next=p.answer.slice(),i=next.indexOf(1);next[i]=0;
 assert.equal(checkFor.starbattle(p,next).won,false);
});
