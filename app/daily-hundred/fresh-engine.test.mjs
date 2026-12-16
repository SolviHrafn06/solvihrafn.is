import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshPuzzle,freshIds,won,solvedState,act,movesFor,runRobot,shapePlacementIssue} from './fresh-engine.mjs';
test('robot reports the first failed command and step, including the board edge',()=>{
  const board={size:3,startCell:0,wall:[2],beacons:[],end:1};
  assert.deepEqual(runRobot(board,[[1,1],[1,1],[2,1]]).fault,{command:1,step:1,cell:2});
  assert.deepEqual(runRobot(board,[[0,1]]).fault,{command:0,step:1,cell:-1});
  assert.equal(runRobot(board,[[1,1]]).complete,true);
});

test('a shape can move over its own old squares but not another piece or the outline',()=>{
  const p={id:'shape-fit',size:3,pieces:[[[0,0],[1,0]],[[0,0]]],outline:[0,1,2,3,4,5,6,7,8]};
  const s=[{anchor:0,turn:0},{anchor:4,turn:0}];
  assert.equal(shapePlacementIssue(p,s,0,{anchor:1,turn:0}),null);
  assert.deepEqual(act(p,s,[0,{anchor:1,turn:0}]),[{anchor:1,turn:0},s[1]]);
  assert.equal(shapePlacementIssue(p,s,0,{anchor:3,turn:0}),'occupied');
  assert.equal(shapePlacementIssue(p,s,0,{anchor:2,turn:0}),'outside');
  assert.equal(act(p,s,[0,{anchor:3,turn:0}]),s);
});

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
