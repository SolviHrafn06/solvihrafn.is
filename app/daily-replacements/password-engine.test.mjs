import test from 'node:test';
import assert from 'node:assert/strict';
import {passwordChecks,passwordPuzzle} from './password-engine.mjs';

test('every daily example works and the challenges vary for a full year',()=>{
  const all=new Set(),words=new Set(),symbols=new Set(),lengths=new Set();
  for(let i=0;i<365;i++){
    const day=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
    const p=passwordPuzzle(day);
    assert.deepEqual(passwordChecks(p.example,p),Array(10).fill(true),day);
    assert.deepEqual(p,passwordPuzzle(day));
    all.add(p.example);words.add(p.word);symbols.add(p.symbol);lengths.add(p.length);
  }
  assert.ok(all.size>300);assert.equal(words.size,12);assert.equal(symbols.size,4);assert.equal(lengths.size,4);
});

test('digit placement, symbol counts and the mirrored suffix cannot be bypassed',()=>{
 const p=passwordPuzzle('2026-12-07');
 const answer=p.example;
 assert.equal(passwordChecks('wrong entry',p)[1],false);
 assert.equal(passwordChecks(answer.replace(p.word,'other'),p)[4],false);
 assert.equal(passwordChecks(answer.replace(p.word,'x'+p.word),p)[6],false);
 assert.equal(passwordChecks(answer+p.symbol,p)[7],false);
 assert.equal(passwordChecks(answer.slice(0,-2)+'bb',p)[8],false);
 assert.equal(passwordChecks(answer+'x',p)[9],false);
});
