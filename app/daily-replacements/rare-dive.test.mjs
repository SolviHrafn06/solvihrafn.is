
import test from 'node:test';
import assert from 'node:assert/strict';
import {TURNS,ROUND_MS,PROMPT_COUNT,BASE_COUNT,dailyDive,dailyLineup,unlimitedDive,findAnswer,normalize,READ_MS,secondsLeft} from './rare-dive.mjs';
const today='2026-12-07';
const date=i=>new Date(Date.UTC(2026,11,7+i)).toISOString().slice(0,10);

test('shared daily lineups do not repeat across a century, with seven topics each',()=>{
 assert.ok(PROMPT_COUNT>=1500);
 assert.ok(BASE_COUNT>=100);
 const seen=new Set(),firstYear=new Set();
 for(let i=0;i<36525;i++){
  const lineup=dailyLineup(date(i));
  assert.equal(lineup.length,TURNS);
  assert.equal(new Set(lineup).size,TURNS);
  const k=lineup.join('/');
  assert.ok(!seen.has(k),date(i));
  seen.add(k);
  if(i<365)lineup.forEach(q=>firstYear.add(q));
 }
 assert.ok(firstYear.size>1000);
 assert.deepEqual(dailyLineup(today),dailyLineup(today));
});

test('rounds have playable, distinct answer lists and specific constraints',()=>{
 for(let i=0;i<365;i++){
  const dive=dailyDive(date(i));
  assert.equal(new Set(dive.map(q=>q.theme)).size,7);
  assert.equal(dive.filter(q=>q.pattern).length,3);
  for(const q of dive){
   assert.ok(q.entries.length>=7);
   assert.equal(q.gem.score,100);
   assert.equal(q.entries.filter(e=>e.score===100).length,1);
   assert.equal(findAnswer(q,q.gem.en)?.entry.score,100);
   assert.equal(q.entries[0].score,10);
   assert.ok(q.icePrompt.endsWith('.'));
  }
 }
});

test('Unlimited generates a fresh lineup without using today’s prompts',()=>{
 const daily=new Set(dailyLineup(today)),seen=new Set();
 for(let i=0;i<1000;i++){
  const q=unlimitedDive(today,'practice '+i);
  assert.equal(new Set(q.map(p=>p.theme)).size,TURNS);
  assert.ok(q.every(p=>!daily.has(p.id)));
  seen.add(q.map(p=>p.id).join('/'));
 }
 assert.equal(seen.size,1000);
});

test('exact aliases beat typos, programming symbols differ, and ambiguous typos fail',()=>{
 assert.notEqual(normalize('C'),normalize('C++'));
 assert.notEqual(normalize('C#'),normalize('C++'));
 const one={en:'London'},two={en:'Landon'};
 const question={lookup:new Map([['london',one],['landon',two]])};
 assert.deepEqual(findAnswer(question,'London'),{entry:one,adjusted:false});
 assert.equal(findAnswer(question,'Lindon'),null);
 assert.deepEqual(findAnswer(question,'Lodnon'),{entry:one,adjusted:true});
});

test('reading preview is separate from the 25-second answer clock',()=>{
 const promptShown=100000,opensAt=promptShown+READ_MS,deadline=opensAt+ROUND_MS;
 assert.equal(READ_MS,3000);
 assert.equal(secondsLeft(deadline,opensAt),25);
 assert.equal(secondsLeft(deadline,opensAt+3000),22);
 assert.equal(secondsLeft(deadline,deadline),0);
});
