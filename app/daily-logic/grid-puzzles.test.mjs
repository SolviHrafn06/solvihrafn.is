import test from 'node:test';
import assert from 'node:assert/strict';
import {runs,puzzleClues,countPictures,lineSolve,dailyPicture,replayPicture,slideGoal,slideOptions,dailySlide,slideTile,slideFinished,replaySlide} from './grid-puzzles.mjs';
const dayFor = i => new Date(Date.UTC(2026,11,7+i)).toISOString().slice(0,10);

test('separated runs and ambiguous nonogram clues are recognised',()=>{
  assert.deepEqual(runs(0b01011),[2,1]);
  assert.deepEqual(runs(0),[]);
  assert.equal(countPictures(puzzleClues([1,2,4,8,16])),2);
});
test('saved 5x5 nonograms keep exactly one solution',()=>{
  const distinct = new Set();
  for(let i=0;i<366;i++){
    const day=dayFor(i);
    const {answer,rows,cols}=dailyPicture(day,1);
    assert.equal(countPictures({rows,cols}),1,day);
    distinct.add(answer.join(','));
    const moves=answer.flatMap((bits,row)=>Array.from({length:5},(_,col)=>bits&(1<<col)?[row*5+col,1]:null).filter(Boolean));
    assert.equal(replayPicture({moves:moves.slice(0,-1)},answer).won,false);
    assert.equal(replayPicture({moves},answer).won,true);
    assert.equal(replayPicture({moves:[[25,1],...moves]},answer).moves.length,0);
  }
  assert.ok(distinct.size>340);
});
test('a year of 10x10 nonograms solve by row and column logic alone',()=>{
  const distinct = new Set();
  for(let i=0;i<366;i++){
    const day=dayFor(i), p=dailyPicture(day);
    assert.equal(p.size,10);
    const grid=lineSolve(p);
    assert.ok(grid,day);
    assert.deepEqual(grid.map(row=>row.reduce((bits,v,x)=>bits|(v<<x),0)),p.answer);
    distinct.add(p.answer.join(','));
    const moves=p.answer.flatMap((bits,row)=>Array.from({length:10},(_,col)=>bits&(1<<col)?[row*10+col,1]:null).filter(Boolean));
    assert.equal(replayPicture({moves:moves.slice(0,-1)},p.answer,10).won,false);
    assert.equal(replayPicture({moves},p.answer,10).won,true);
  }
  assert.ok(distinct.size>340);
  assert.equal(lineSolve(puzzleClues([1,2,4,8,16])),null);
});
test('only adjacent numbered tiles slide, never across the edge',()=>{
  assert.deepEqual(slideOptions(8),[5,7]);
  assert.equal(slideTile(slideGoal,6),slideGoal);
  assert.deepEqual(slideTile(slideGoal,7),[1,2,3,4,5,6,7,0,8]);
});
test('a year of daily slides start scrambled and solve using only legal moves',()=>{
  const distinct = new Set();
  for(let i=0;i<366;i++){
    const day=dayFor(i), {board,solution}=dailySlide(day,1);
    assert.equal(slideFinished(board),false);
    distinct.add(board.join(','));
    assert.deepEqual(board.slice().sort(),[0,1,2,3,4,5,6,7,8]);
    assert.equal(replaySlide({moves:solution},board).won,true,day);
    assert.equal(replaySlide({moves:[-1,...solution]},board).moves.length,0);
    assert.deepEqual(dailySlide(day,1),{board,solution});
  }
  assert.ok(distinct.size>340);
});
test('a year of 4x4 slides are well scrambled and the stored answer solves them',()=>{
  const distinct = new Set();
  for(let i=0;i<366;i++){
    const day=dayFor(i), {size,board,solution}=dailySlide(day);
    assert.equal(size,4);
    assert.deepEqual(board.slice().sort((a,b)=>a-b),Array.from({length:16},(_,k)=>k));
    assert.equal(slideFinished(board),false);
    distinct.add(board.join(','));
    assert.equal(replaySlide({moves:solution},board).won,true,day);
    assert.equal(replaySlide({moves:solution.slice(0,-1)},board).won,false);
  }
  assert.ok(distinct.size>360);
  assert.deepEqual(slideOptions(15,4),[11,14]);
});
