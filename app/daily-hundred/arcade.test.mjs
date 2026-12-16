import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arcadePuzzle, fleetSolutions, motionMoves,motionWon,beam,reversible,boxesMove,boxOpponent,caseMatches} from './arcade.mjs';
const days=Array.from({length:90},(_,i)=>new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10));
for(const id of ['museum-heist','parcel-run','hidden-fleet','black-box','case-files','corner-tactics','last-edge']){
 test(id+' generates varied, internally consistent rounds',()=>{
  const seen=new Set();
  for(const day of days){
    const p=arcadePuzzle(id,day);
    seen.add(JSON.stringify(p));
    if(p.path){
      let s=p.start;
      for(const next of p.path){assert.deepEqual(motionMoves(p,s).find(m=>m.at===next.at),next);s=next;}
      assert.ok(motionWon(p,s));assert.ok(p.path.length<=p.limit);
    }else if(p.mode==='fleet'){
      assert.equal(p.size,7);
      assert.equal(p.answer.length,14);
      assert.ok(p.clues.length>=1);
      assert.ok(p.clues.every(i=>p.answer.includes(i)));
      assert.ok(p.water.every(i=>!p.answer.includes(i)));
      for(let i=0;i<7;i++){
        assert.equal(p.answer.filter(s=>Math.floor(s/7)===i).length,p.counts[i]);
        assert.equal(p.answer.filter(s=>s%7===i).length,p.counts[7+i]);
      }
      assert.equal(fleetSolutions(p.counts,p.clues,p.water,3),1,day);
      const old=arcadePuzzle(id,day,1);
      assert.equal(old.answer.length,7);assert.equal(old.size,undefined);
    }else if(p.mode==='black'){
      assert.equal(p.answer.length,3);
      for(const [i,o] of p.rays.entries()){
        assert.equal(beam(p.answer,i),o);
        if(typeof o==='number')assert.equal(p.rays[o],i);
      }
    }else if(p.mode==='case'){
      const ids=p.suspects.flatMap((s,i)=>caseMatches(s.values,p.clues).every(Boolean)?[i]:[]);
      assert.deepEqual(ids,[p.answer]);
      for(let i=0;i<3;i++)assert.equal(p.suspects.filter(s=>caseMatches(s.values,p.clues).filter((_,j)=>i!==j).every(Boolean)).length,2,'Every clue is needed');
    }else if(p.mode==='reversi'){
      assert.equal(p.size,6);assert.equal(p.board.length,36);
      assert.equal(p.board.filter(v=>!v).length,8);
      assert.ok(p.scores.length>=5);
      assert.ok(p.scores[0][1]>p.scores[1][1]);
      assert.ok(reversible(p.board,p.answer,1).length);
      const most=Math.max(...p.scores.map(([i])=>reversible(p.board,i,1).length));
      assert.ok(reversible(p.board,p.answer,1).length<most||p.scores.filter(([i])=>reversible(p.board,i,1).length===most).length>1,day);
      const old=arcadePuzzle(id,day,1);assert.equal(old.board.length,16);
    }else{
      function win(state) {
        if(state.owners.every(Boolean))return state.owners.reduce((n,s)=>n+s,0)>0;
        for(let i=0;i<17;i++){
          if(state.bits&(1<<i))continue;
          const next=boxesMove(state,i,1);
          if(win(next.extra?next:boxOpponent(next)))return true;
        }
        return false;
      }
      for(const i of p.winning){
        const next=boxesMove(p.start,i,1);
        assert.ok(win(next.extra?next:boxOpponent(next)));
      }
    }
  }
  assert.ok(seen.size>=80);
 });
}

