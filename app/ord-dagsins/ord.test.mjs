import {test} from 'node:test';
import assert from 'node:assert/strict';
import bank from './words.json' with {type:'json'};
import dictionary from './ino-headwords.json' with {type:'json'};
import {headwords} from './import-ino.mjs';
import {dayKey,dailyAnswer,grade,restore,restoreRound,share,status,word} from './logic.mjs';
const lex=new Set([...bank.guesses,...Object.keys(dictionary.headwords)]);
test('five-letter Icelandic answer bank has broad indexed guesses',()=>{
 assert.ok(lex.size>24000&&bank.answers.length>300);
 assert.ok(bank.answers.every(answer=>answer.length===5&&lex.has(answer)));
});
test('offline lexicon keeps all eligible published headwords with attribution IDs',()=>{
 assert.equal(dictionary.edition,'2023-12-12');
 assert.equal(dictionary.entries,56148);
 assert.equal(Object.keys(dictionary.headwords).length,3379);
 assert.equal(lex.size,25039);
 assert.ok(!bank.guesses.includes('allir')&&lex.has('allir'));
 assert.deepEqual(restore(JSON.stringify({guesses:['allir']}),'borða',lex),['allir']);
 assert.ok(dictionary.headwords.allir.every(Number.isSafeInteger));
});
test('only Lemma headwords count; homographs retain all source IDs',()=>{
 const make=(id,lemma)=>'<LexicalEntry id="isord_'+id+'"><Lemma><feat att="writtenForm" val="'+lemma+'"/></Lemma><Sense><feat att="writtenForm" val="hafið"/></Sense></LexicalEntry>';
 assert.deepEqual(headwords(make(1,'ÁGÆTI')+make(2,'ágæti')+make(3,'á móti')+make(4,'hestar')),{entries:4,headwords:{'ágæti':[1,2]}});
});
test('daily words do not repeat until the bank is exhausted',()=>{
 const seen=new Set(bank.answers.map((_,i)=>dailyAnswer(dayKey(new Date(Date.UTC(2026,11,5+i))),bank.answers)));
 assert.equal(seen.size,bank.answers.length);
 assert.equal(dayKey(new Date('2026-12-06T00:00:00Z')),'2026-12-06');
});
test('duplicate feedback consumes matches and never strips accents',()=>{
 assert.deepEqual(grade('allir','villa'),['present','present','exact','present','absent']);
 assert.deepEqual(grade('lllll','villa'),['absent','absent','exact','exact','absent']);
 assert.deepEqual(grade('afael','áfátt'),['absent','exact','absent','absent','absent']);
 assert.equal(word(' A\u0301 '),'á');
});
test('valid progress resumes, and share strings contain no guesses or answer',()=>{
 const answer='borða';
 assert.equal(status([],answer),'new');
 assert.equal(status([answer],answer),'solved');
 assert.deepEqual(restore(JSON.stringify({guesses:[answer,'falla']}),answer,lex),[]);
 assert.deepEqual(restore(JSON.stringify({guesses:['falla']}),answer,lex),['falla']);
 assert.match(share('2026-12-05',['falla',answer],answer),/2\/6\n/);
 assert.doesNotMatch(share('2026-12-05',['falla',answer],answer),/falla|borða/);
 assert.match(share('2026-12-05',Array(6).fill('falla'),answer),/X\/6/);
});
test('giving up resumes as ended without fabricating guesses or leaking the answer',()=>{
 const answer='borða', day='2026-12-05';
 for (const guesses of [[],['falla']]) {
  const saved=restoreRound(JSON.stringify({guesses,gaveUp:true,status:'ended'}),answer,lex);
  assert.deepEqual(saved,{guesses,gaveUp:true});
  assert.equal(status(saved.guesses,answer,saved.gaveUp),'ended');
  assert.match(share(day,saved.guesses,answer,false,saved.gaveUp),/X\/6/);
  assert.doesNotMatch(share(day,saved.guesses,answer,false,saved.gaveUp),/borða|falla/);
 }
 assert.deepEqual(restoreRound(JSON.stringify({guesses:[answer],gaveUp:true}),answer,lex),{guesses:[answer],gaveUp:false});
});
