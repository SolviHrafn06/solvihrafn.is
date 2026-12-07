import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshPuzzle,freshIds,won,solvedState,act,movesFor,runRobot} from './fresh-engine.mjs';
for (const id of freshIds) test(id+' creates legal solutions and rotates for 100 dates',()=>{
  const seen=new Set();
  for(let i=0;i<100;i++){
    const day=new Date(Date.UTC(2026,11,7+i)).toISOString().slice(0,10);
    const p=freshPuzzle(id,day);
    assert.equal(won(p,p.start),false,day);
    assert.equal(won(p,solvedState(p)),true,day+' '+JSON.stringify(p));
    if(['cargo-ferry','water-lab','lock-and-key','train-sort'].includes(id)){
      let s=p.start;
      for(const m of p.answer){
        assert.ok(movesFor(p,s).some(v=>JSON.stringify(v)===JSON.stringify(m)),day);
        s=act(p,s,m);
        if(id==='water-lab')assert.equal(s.reduce((a,b)=>a+b,0),p.capacities[0]);
      }
    }
    if(id==='robot-program'){
      assert.ok(!runRobot(p,p.answer).crashed);
      assert.ok(p.answer.some(([,n])=>n>1));
    }
    seen.add(JSON.stringify(p));
  }
  assert.ok(seen.size>=70,id+' only has '+seen.size);
});
