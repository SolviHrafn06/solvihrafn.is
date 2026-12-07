import test from 'node:test';
import assert from 'node:assert/strict';
import {applySlide,blockBounds,blockCell,dailyUnblock,side,solveUnblock,won} from './unblock.mjs';

const red={vertical:false,track:2,length:2};
test('blocks cannot cross one another, change lanes, or leave the grid',()=>{
  const pieces=[red,{vertical:true,track:3,length:2},{vertical:false,track:4,length:2}];
  const state=[0,1,0];
  assert.deepEqual(blockBounds(pieces,state,0),{min:0,max:1});
  assert.equal(applySlide(pieces,state,0,2),state);
  assert.equal(applySlide(pieces,state,1,-1),state);
  assert.equal(applySlide(pieces,state,1,1.5),state);
  const moved=applySlide(pieces,state,1,3);
  assert.deepEqual(moved,[0,3,0]);
  assert.deepEqual(applySlide(pieces,moved,0,4),[4,3,0]);
  assert.deepEqual(solveUnblock(pieces,state)?.length,2);
});
test('three months of daily layouts are distinct, physically valid and have replayable solutions',()=>{
  const encountered=new Set();
  let harder=0;
  for(let i=0;i<90;i++){
    const day=new Date(Date.UTC(2026,11,7+i)).toISOString().slice(0,10),p=dailyUnblock(day);
    if(p.solution.length>=8)harder++;
    assert.ok(p.solution.length>=5,day);
    assert.equal(won(p.initial),false,day);
    const canonical=p.pieces.map((piece,i)=>[piece.vertical,piece.track,piece.length,p.initial[i]].join(':')).sort().join('|');
    encountered.add(canonical);
    function assertBoard(state){
      const cells=[];
      for(let j=0;j<p.pieces.length;j++){
        const piece=p.pieces[j],start=blockCell(piece,state[j]);
        assert.ok(state[j]>=0&&state[j]+piece.length<=side);
        for(let k=0;k<piece.length;k++) cells.push(start+(piece.vertical?side:1)*k);
      }
      assert.equal(cells.length,new Set(cells).size,day);
    }
    assertBoard(p.initial);
    const finish=p.solution.reduce((state,[piece,at])=>{
      assert.equal(won(state),false);
      const next=applySlide(p.pieces,state,piece,at);
      assert.notEqual(next,state,day);
      assertBoard(next);
      return next;
    },p.initial);
    assert.equal(won(finish),true,day);
  }
  assert.equal(encountered.size,90);
  assert.ok(harder>=70);
  assert.deepEqual(dailyUnblock('2026-12-07'),dailyUnblock('2026-12-07'));
});
