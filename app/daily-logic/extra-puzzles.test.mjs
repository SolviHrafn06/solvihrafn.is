import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyMaze,dailyPegs,mazeDirections,mazeTarget,pegCount,pegJumps,replayMaze,replayPegs} from './extra-puzzles.mjs';
const dateAt = i=>new Date(Date.UTC(2026,11,7+i)).toISOString().slice(0,10);
test('daily mazes are connected, use reciprocal corridors and have a reachable goal',()=>{
  const distinct=new Set();
  for(let i=0;i<366;i++){
    const day=dateAt(i), maze=dailyMaze(day);
    distinct.add(maze.passages.join(','));
    const parent=new Map([[0,-1]]), queue=[0];
    for(const cell of queue) for(const d of mazeDirections) {
      if(!(maze.passages[cell]&d.bit))continue;
      const next=mazeTarget(cell,d);
      assert.ok(next>=0 && (maze.passages[next]&d.opposite), day);
      if(!parent.has(next)){parent.set(next,cell);queue.push(next);}
    }
    assert.equal(queue.length,81);
    assert.equal(maze.solution.at(-1),maze.goal);
    assert.ok(maze.solution.length>=16);
    assert.equal(replayMaze({moves:maze.solution},maze).won,true);
    const blocked=mazeDirections.find(d=>mazeTarget(0,d)>=0 && !(maze.passages[0]&d.bit));
    if(blocked)assert.equal(replayMaze({moves:[mazeTarget(0,blocked)]},maze).moves.length,0);
    const backtrack=replayMaze({moves:[maze.solution[0],0,maze.solution[0]]},maze);
    assert.equal(backtrack.moves.length,3);
    assert.deepEqual(backtrack.trail,[0,maze.solution[0]]);
  }
  assert.ok(distinct.size>360);
});
test('every generated peg board has a legal solution down to one peg',()=>{
  const distinct=new Set();
  for(let i=0;i<366;i++){
    const day=dateAt(i), puzzle=dailyPegs(day);
    distinct.add(puzzle.board);
    const n=pegCount(puzzle.board);
    assert.ok(n>=8&&n<=10,day);
    assert.equal(puzzle.solution.length,n-1);
    assert.equal(replayPegs({moves:puzzle.solution},puzzle.board).won,true,day);
    assert.equal(replayPegs({moves:[[0,24],...puzzle.solution]},puzzle.board).moves.length,0);
    for(const j of pegJumps(puzzle.board)) {
      assert.equal(pegCount(replayPegs({moves:[[j.from,j.to]]},puzzle.board).board),n-1);
    }
  }
  assert.ok(distinct.size>300);
});
