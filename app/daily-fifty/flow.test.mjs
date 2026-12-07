import assert from 'node:assert/strict';
import {test} from 'node:test';
import {adjacent,dailyFlow,flowState,countFlow,beginFlow,extendFlow} from './flow-puzzles.mjs';

test('120 distinct deterministic dates produce fully-covered, unique solutions',()=>{
 const keys=new Set();
 for(let i=0;i<120;i++){
  const day=new Date(Date.UTC(2026,11,7+i)).toISOString().slice(0,10),p=dailyFlow(day);
  assert.deepEqual(p,dailyFlow(day));
  const {valid,filled,won}=flowState(p,p.solution);
  assert.equal(valid,true,day);assert.equal(filled,25,day);assert.equal(won,true,day);
  const proof=countFlow(p);assert.equal(proof.cutoff,false,day);assert.equal(proof.solutions,1,day);
  keys.add(p.pairs.map(pair=>[...pair].sort((a,b)=>a-b).join('-')).sort().join(','));
 }
 assert.equal(keys.size,120);
});
test('orthogonal steps, backtracking and starting an existing path at its far end',()=>{
 const p=dailyFlow('2026-12-07'),a=p.solution[0],z=p.pairs.map(()=>[]);
 assert.equal(adjacent(4,5),false);assert.equal(adjacent(0,6),false);assert.equal(adjacent(4,9),true);
 const s=beginFlow(p,z,null,a[0]);assert.equal(s.active,0);
 const step=extendFlow(p,s.paths,0,a[1]);assert.deepEqual(step.paths[0],a.slice(0,2));
 assert.deepEqual(extendFlow(p,step.paths,0,a[0]).paths[0],[a[0]]);
 assert.deepEqual(beginFlow(p,p.solution,null,a.at(-1)).paths[0],[...a].reverse());
});
test('not allowed to go through another endpoint, cross an existing path, or jump',()=>{
 const p=dailyFlow('2026-12-07'),a=p.solution[0],z=p.pairs.map(()=>[]);
 z[0]=a.slice(0,2);
 const b=[...a].find(i=>!adjacent(i,a[1]));
 assert.equal(extendFlow(p,z,0,b).paths,z);
 const occupied=p.solution.slice();occupied[0]=a.slice(0,2);
 const sample=occupied.flatMap((v,i)=>i===0?[]:v).find(j=>adjacent(a[1],j));
 if(sample!==undefined)assert.equal(extendFlow(p,occupied,0,sample).paths,occupied);
 const overlap=p.solution.slice();overlap[0]=[p.solution[1][0]];assert.equal(flowState(p,overlap).valid,false);
});
test('connecting endpoints with unused gaps does not win',()=>{
 const p={pairs:[[0,1],[5,6],[10,11],[15,16],[20,21]]};
 const r=flowState(p,p.pairs.map(path=>[...path]));
 assert.equal(r.complete.every(Boolean),true);assert.equal(r.filled,10);assert.equal(r.won,false);
});