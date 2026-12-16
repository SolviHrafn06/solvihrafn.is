import assert from 'node:assert/strict';
import {test} from 'node:test';
import {puzzleFor,checkFor} from './logic-puzzles.mjs';

test('Hitori distinguishes an isolated corner from repeated numbers',()=>{
 const p=puzzleFor.hitori('2026-12-16');
 const marks=p.cells.map(i=>Number(i===1||i===6));
 const result=checkFor.hitori(p,marks);
 assert.ok(result.repeats.size);
 assert.deepEqual(result.isolated,new Set([0]));
 marks[6]=0;
 assert.equal(checkFor.hitori(p,marks).isolated.size,0);
});
test('Star Battle distinguishes region overflow from touching stars',()=>{
 const p=puzzleFor.starbattle('2026-12-16');
 const check=stars=>checkFor.starbattle(p,p.cells.map(i=>Number(stars.includes(i))));
 const result=check([0,2,4]);
 assert.equal(result.regions[0],3);
 assert.equal(result.touching.size,0);
 assert.deepEqual(check([0,9]).touching,new Set([0,9]));
});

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
 assert.equal(r.multipleLoops,true);
 assert.equal(r.ends.size,0);
 assert.equal(r.won,false);
});
test('Slitherlink locates branches, open ends and clues blocked by edges or crosses',()=>{
 const p={edges:[[0,1],[1,2],[1,3],[2,4],[3,4]],sides:[[0,1,2],[1,2,3,4],[0]],clues:[2,3,null]};
 const result=checkFor.slitherlink(p,[1,1,1,2,2]);
 assert.deepEqual(result.branches,new Set([1]));
 assert.deepEqual(result.ends,new Set([0,2,3]));
 assert.deepEqual(result.impossible,new Set([0,1]));
 assert.equal(result.multipleLoops,false);
 const repaired=checkFor.slitherlink(p,[0,1,1,0,2]);
 assert.equal(repaired.branches.size,0);
 assert.equal(repaired.impossible.size,0);
});
test('Nurikabe rejects a solid pool or a joined pair of islands',()=>{
 const p={n:3,cells:[0,1,2,3,4,5,6,7,8],clues:{0:1,8:1}};
 assert.equal(checkFor.nurikabe(p,[0,1,1,1,1,1,1,1,0]).won,false);
 assert.equal(checkFor.nurikabe(p,[0,0,1,1,0,1,1,0,0]).won,false);
});
test('Nurikabe distinguishes tentative cells from marked land and locates overlapping pools',()=>{
 const p={n:4,cells:Array.from({length:16},(_,i)=>i),clues:{0:2,15:2}};
 const check=(sea,land=[])=>checkFor.nurikabe(p,p.cells.map(i=>sea.includes(i)?1:land.includes(i)?2:0));
 const pool=check([1,2,3,5,6,7]);
 assert.equal(pool.pools,2);
 assert.deepEqual(pool.poolCells,new Set([1,2,3,5,6,7]));
 assert.equal(pool.merged.size,0);
 assert.equal(pool.undersized.size,0);
 assert.equal(check([1,14]).disconnected,false);
 assert.deepEqual(check([],[1,2]).oversized,new Set([0,1,2]));
 assert.deepEqual(check([],[1,2,3,7,11]).merged,new Set([0,1,2,3,7,11,15]));
});
test('Nurikabe diagnoses final island sizes, unnumbered land and disconnected seas',()=>{
 const p={n:3,cells:[0,1,2,3,4,5,6,7,8],clues:{0:2,8:2}};
 const result=checkFor.nurikabe(p,[0,1,0,1,1,1,0,1,0]);
 assert.equal(result.seaCount,5);
 assert.equal(result.seaTarget,5);
 assert.deepEqual(result.stray,new Set([2,6]));
 assert.deepEqual(result.undersized,new Set([0,8]));
 const split=checkFor.nurikabe({...p,clues:{0:3,8:3}},[0,0,1,0,1,0,1,0,0]);
 assert.equal(split.correct,2);
 assert.equal(split.disconnected,true);
 assert.equal(split.won,false);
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
 assert.deepEqual(result.competing,new Set([0,2,4]));
 assert.equal(result.won,false);
});
test('Tents checks partial placements and reassigns trees when an alternative exists',()=>{
 const p=puzzleFor.tents('2026-12-16');
 const result=checkFor.tents(p,p.cells.map(i=>Number(i===1||i===3)));
 assert.equal(result.conflicts.size,0);
 assert.deepEqual(result.competing,new Set([1,3]));
 assert.deepEqual(result.overRows,new Set([0]));
 assert.equal(result.overCols.size,0);
 // Tent 2 can take either tree, but 4 needs tree 3. Tent 19 has its own tree.
 const board={n:5,trees:[1,3,24],rows:[2,0,0,1,0],cols:[0,0,1,0,2]};
 const marks=Array.from({length:25},(_,i)=>Number([2,4,19].includes(i)));
 assert.ok(checkFor.tents(board,marks).won);
 marks[0]=1;
 const extra=checkFor.tents(board,marks);
 assert.deepEqual(extra.competing,new Set([0,2,4]));
 assert.deepEqual(extra.overCols,new Set([0]));
});
test('Star Battle checks the zone totals as well as the row, column, and no-touch rules',()=>{
 const p=puzzleFor.starbattle('2026-12-07');
 assert.ok(checkFor.starbattle(p,p.answer).won);
 const next=p.answer.slice(),i=next.indexOf(1);next[i]=0;
 assert.equal(checkFor.starbattle(p,next).won,false);
});
