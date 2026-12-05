import {test} from 'node:test';
import assert from 'node:assert/strict';
import {completed,conflicts,dayKey,freshRun,generateSudoku,move,noteBit,offsetCell,restore,shareText,solve} from './logic.mjs';

test('365 UTC boards are deterministic, distinct and have exactly one solution',()=>{
 const boards=new Set();
 for(let i=0;i<365;i++){
  const date=dayKey(new Date(Date.UTC(2026,11,5+i)));
  const {givens,solution}=generateSudoku(date);
  assert.ok(givens.filter(Boolean).length>=35&&givens.filter(Boolean).length<=41);
  assert.ok(givens.every((n,i)=>Boolean(n)===Boolean(givens[80-i])));
  assert.deepEqual(solve(givens),[solution]);
  assert.deepEqual(generateSudoku(date),{givens,solution});
  boards.add(givens.join(''));
 }
 assert.equal(boards.size,365);
});
test('pencil marks toggle and placed digits clear relevant marks without changing originals',()=>{
 const givens=new Array(81).fill(0);givens[27]=6;
 const original=freshRun(givens);
 assert.equal(move(original,givens,27,1),original);
 let run=move(original,givens,1,3,true);
 run=move(run,givens,40,3,true);
 run=move(run,givens,0,3);
 assert.equal(original.values[0],0);
 assert.equal(run.values[0],3);
 assert.equal(run.notes[1],0);
 assert.equal(run.notes[40],noteBit(3));
 assert.equal(move(run,givens,40,3,true).notes[40],0);
 assert.equal(move(run,givens,0,0).values[0],0);
});
test('restore protects givens, and repeated digits flag both conflicting cells',()=>{
 const {givens,solution}=generateSudoku('2026-12-05');
 const i=givens.indexOf(0), j=givens.findIndex((n,j)=>j!==i&&Math.floor(j/9)===Math.floor(i/9)&&n>0);
 const started=move(freshRun(givens),givens,i,givens[j]);
 assert.deepEqual(restore(JSON.stringify(started),givens),started);
 assert.ok(conflicts(started.values).has(i)&&conflicts(started.values).has(j));
 assert.equal(completed(started,solution),false);
 assert.equal(completed({values:solution},solution),true);
 started.values[j]=0;
 assert.deepEqual(restore(JSON.stringify(started),givens),freshRun(givens));
});
test('arrow navigation wraps and shared results omit board values',()=>{
 assert.equal(offsetCell(0,'ArrowLeft'),8);
 assert.equal(offsetCell(0,'ArrowUp'),72);
 assert.equal(offsetCell(80,'ArrowRight'),72);
 assert.match(shareText('2026-12-05'),/^Sudoku dagsins · 05\.12\.2026\n✓ Leyst\nhttps:\/\/solvihrafn\.is\/sudoku-dagsins\/$/);
});
