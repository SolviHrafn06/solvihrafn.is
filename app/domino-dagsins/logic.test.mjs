import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dailyPuzzle,countSolutions,makeBoard,checkRegion,neighbor} from './logic.mjs';
test('all three levels generate deterministic, uniquely solvable and different daily boards',()=>{
 for(const [level,size] of [['easy',5],['medium',7],['hard',9]]){
  const identities=new Set();
  for(let i=0;i<180;i++){
   const date=new Date(Date.UTC(2026,11,5+i)).toISOString().slice(0,10);
   const p=dailyPuzzle(date,level);
   assert.equal(p.tiles.length,size);
   assert.deepEqual(p,dailyPuzzle(date,level));
   assert.equal(makeBoard(p,p.solution).solved,true);
   assert.deepEqual([countSolutions(p).solutions,countSolutions(p).cutoff],[1,false]);
   assert.equal(new Set(p.regions.flatMap(r=>r.cells)).size,size*2);
   for(const region of p.regions){
    const seen=new Set([region.cells[0]]);
    for(const at of seen)for(let d=0;d<4;d++){ const to=neighbor(at,d); if(region.cells.includes(to))seen.add(to); }
    assert.equal(seen.size,region.cells.length);
   }
   identities.add(JSON.stringify([p.cells,p.tiles,p.regions]));
  }
  assert.equal(identities.size,180);
 }
});
test('sum, equal, distinct, greater-than, less-than work with blank and full regions',()=>{
 const vals=[1,2,-1],cells=[0,1,2];
 assert.equal(checkRegion({kind:'sum',cells,target:6},vals),true);
 assert.equal(checkRegion({kind:'sum',cells,target:2},vals),false);
 assert.equal(checkRegion({kind:'sum',cells,target:6},[1,2,2]),false);
 assert.equal(checkRegion({kind:'same',cells},[4,-1,4]),true);
 assert.equal(checkRegion({kind:'same',cells},[4,5,4]),false);
 assert.equal(checkRegion({kind:'different',cells},[4,1,2]),true);
 assert.equal(checkRegion({kind:'different',cells},[4,4,-1]),false);
 assert.equal(checkRegion({kind:'more',cells,target:6},[1,2,3]),false);
 assert.equal(checkRegion({kind:'less',cells,target:6},[1,2,3]),false);
 assert.equal(checkRegion({kind:'more',cells,target:5},[1,2,3]),true);
 assert.equal(checkRegion({kind:'less',cells,target:7},[1,2,3]),true);
});
test('placement rejects overlaps and row wrap and supports all four directions',()=>{
 assert.equal(neighbor(4,0),-1);
 assert.equal(neighbor(5,2),-1);
 assert.deepEqual([0,1,2,3].map(d=>neighbor(12,d)),[13,17,11,7]);
 const p=dailyPuzzle('2026-12-05','easy');
 const [a]=p.solution;
 const board=makeBoard(p,[a,a,{at:-100,dir:0},{at:18,dir:8}]);
 assert.equal(board.valid[1],null);
 assert.equal(board.valid[2],null);
 assert.equal(board.valid[3],null);
 assert.equal(board.solved,false);
});
