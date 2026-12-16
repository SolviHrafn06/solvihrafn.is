import test from 'node:test';
import assert from 'node:assert/strict';
import {crateDestinations,turnsToFit} from './quick.mjs';
import {pipes,pipeFlow,pipeBoard,rotatePipe,warehouse,warehouseMove,warehouseWon,tangram,connectedShape,rotateShape,sameShape,wordSearch,foundWord,flagQuiz,countries} from './quick.mjs';

const day=i=>new Date(Date.UTC(2026,11,7+i)).toISOString().slice(0,10);
test('only open ends reached by the water are marked',()=>{
  const board=Array(25).fill(0);
  board[0]=3;board[1]=12;board[4]=2;
  assert.deepEqual(pipeFlow(board,0).leaks,[{at:0,dir:0},{at:1,dir:2}]);
});
test('a crate on a goal is safe even in a corner, a trapped crate is flagged',()=>{
  const p=warehouse('2026-12-16'),safe=crateDestinations(p);
  const state=warehouseMove(p,warehouseMove(p,p.initial,2),3);
  assert.deepEqual(state.boxes.filter(at=>!safe.has(at)),[15]);
  assert.ok(crateDestinations({goals:[0],walls:[]}).has(0));
});
test('Tangram distinguishes a wrong piece from a wrong angle',()=>{
  const triangle=[[0,0],[2,0],[0,1]];
  assert.equal(turnsToFit(triangle,rotateShape(triangle,3)),3);
  assert.equal(turnsToFit(triangle,triangle),0);
  assert.equal(turnsToFit(triangle,[[0,0],[2,0],[0,2]]),undefined);
});
test('pipes start disconnected and every piece has a legal rotation to a sealed network',()=>{
  const distinct=new Set();
  for(let i=0;i<366;i++){
    const p=pipes(day(i));
    distinct.add(p.tiles.join(','));
    assert.equal(pipeFlow(p.tiles,p.source).won,false);
    assert.equal(pipeFlow(p.answer,p.source).wet.size,25);
    const turns=p.tiles.map((mask,index)=>[0,1,2,3].find(turn=>rotatePipe(mask,turn)===p.answer[index]));
    assert.ok(turns.every(t=>t!==undefined));
    assert.equal(turns[p.source],0);
    assert.equal(pipeFlow(pipeBoard(p,turns),p.source).won,true);
  }
  assert.equal(distinct.size,366);
});
test('Sokoban generation yields three crates and a walkable push-only solution',()=>{
  const distinct=new Set();
  for(let i=0;i<366;i++){
    const p=warehouse(day(i));
    distinct.add(JSON.stringify([p.walls.slice().sort(),p.goals.slice().sort(),p.initial]));
    assert.equal(p.goals.length,3);
    assert.equal(warehouseWon(p,p.initial),false);
    const safe=crateDestinations(p);
    const end=p.solution.reduce((state,d)=>{
      assert.equal(warehouseWon(p,state),false,day(i));
      assert.ok(state.boxes.every(at=>safe.has(at)),day(i));
      const next=warehouseMove(p,state,d);
      assert.notEqual(next,state,day(i));return next;
    },p.initial);
    assert.equal(warehouseWon(p,end),true,day(i));
  }
  assert.ok(distinct.size>350);
});
function area(points){
  return Math.abs(points.reduce((sum,[x,y],i)=>{const [a,b]=points[(i+1)%points.length];return sum+x*b-a*y;},0))/2;
}
function strictlyInside(points,x,y){
  const sides=points.map(([a,b],i)=>{const [c,d]=points[(i+1)%points.length];return (c-a)*(y-b)-(d-b)*(x-a);});
  return sides.every(v=>v>0)||sides.every(v=>v<0);
}
test('Tangram uses the seven original piece areas with nonoverlapping fillable slots',()=>{
  const outlines=new Set();
  for(let i=0;i<65;i++){
    const p=tangram(day(i));
    outlines.add(JSON.stringify(p.slots));
    assert.ok(connectedShape(p.slots));
    assert.deepEqual(p.slots.map(area).sort((a,b)=>a-b),[4,4,8,8,8,16,16]);
    assert.deepEqual(new Set(p.pieces.map(x=>x.slot)).size,7);
    for(const piece of p.pieces) assert.ok([0,1,2,3].some(k=>sameShape(rotateShape(piece.shape,(piece.turns+k)%4),p.slots[piece.slot])));
    for(let y=.33;y<20;y+=.5)for(let x=.22;x<20;x+=.5)assert.ok(p.slots.filter(s=>strictlyInside(s,x,y)).length<=1);
  }
  assert.ok(outlines.size>=60);
});
test('word search has seven findable terms in both languages every day',()=>{
  for(let i=0;i<366;i++)for(const lang of [false,true]){
    const p=wordSearch(day(i),lang);
    assert.equal(Object.keys(p.placements).length,7);
    assert.equal(p.board.length,100);
    for(const [word,path] of Object.entries(p.placements)){
      assert.equal(path.map(i=>p.board[i]).join(''),word);
      assert.equal(foundWord(p,path[0],path.at(-1)),word);
      assert.equal(foundWord(p,path.at(-1),path[0]),word);
    }
  }
});
test('flag quizzes have fresh, unique countries and answer choices',()=>{
  const distinct=new Set();
  for(let i=0;i<366;i++){
    const q=flagQuiz(day(i)),answers=q.map(r=>r.answer);
    distinct.add(answers.join(','));
    assert.equal(new Set(answers).size,6);
    for(const {choices,answer} of q){
      assert.equal(new Set(choices).size,4);
      assert.ok(choices.includes(answer));
      assert.ok(choices.every(code=>countries.some(entry=>entry[0]===code)));
    }
  }
  assert.equal(distinct.size,366);
});
