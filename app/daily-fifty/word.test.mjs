import {test} from 'node:test';
import assert from 'node:assert/strict';
import {alphabet,clean,crossword,cryptogram,cipherMove,wordHunt,huntPath,near,rebus,letterBox,validBoxWord} from './word.mjs';
const locales=['en','is'];
const day=n=>new Date(Date.UTC(2026,11,7+n)).toISOString().slice(0,10);
test('a second cipher assignment cannot silently erase an earlier guess',()=>{
 for(const locale of locales){
   const p=cryptogram(day(9),locale);
   const [a,b]=Object.keys(p.solution).filter(c=>c!==p.given);
   const first=cipherMove({},a,p.solution[a],p);
   assert.equal(cipherMove(first,b,p.solution[a],p),first);
   const cleared=cipherMove(first,a,'',p);
   assert.deepEqual(cipherMove(cleared,b,p.solution[a],p),{[b]:p.solution[a]});
 }
});
test('letter box reports a broken chain or side rule before checking vocabulary',()=>{
 for(const locale of locales){
   const p=letterBox(day(9),locale),[a,b]=p.side.find(group=>group.length>1);
   assert.equal(validBoxWord(a+b+a,[],p),'side');
   assert.equal(validBoxWord(a+b+a,[b],p),'start');
   assert.equal(validBoxWord(a+'zzzz',[],p),'letter');
 }
});

test('across and down clues cover each board and point to legal letter strings',()=>{
 for(const l of locales)for(let n=0;n<8;n++){
   const p=crossword(day(n),l);
   assert.equal(p.grid.length,p.size);
   assert.ok(p.width>=3&&p.width<=4);
   for(const clues of [p.rowClues,p.colClues]){
     assert.equal(new Set(clues.flatMap(c=>c.cells)).size,p.size);
     for(const c of clues){assert.ok(c.clue);assert.equal(c.cells.length,p.width);}
   }
   const entries=[...p.rowClues,...p.colClues].map(c=>c.cells.map(i=>p.grid[i]).join(''));
   if(l==='is') assert.equal(new Set(entries).size,6);
   assert.ok(entries.every(w=>[...w].every(c=>alphabet(l).includes(c)||c==='x')));
 }
});

test('cipher is deterministic with one-to-one substitutions and a real decode',()=>{
 for(const l of locales)for(let n=0;n<32;n++){
   const p=cryptogram(day(n),l);
   assert.deepEqual(cryptogram(day(n),l),p);
   assert.equal(p.encoded.map(c=>p.solution[c]??c).join(''),p.quote.toLowerCase());
   assert.equal(new Set(Object.values(p.solution)).size,Object.keys(p.solution).length);
   assert.ok(Object.entries(p.solution).every(([a,b])=>a!==b));
   let map={};
   for(const [tile, letter] of Object.entries(p.solution))map=cipherMove(map,tile,letter,p);
   assert.deepEqual({...map,[p.given]:p.solution[p.given]},p.solution);
 }
});

test('word-hunt targets use only neighboring distinct tiles and every day can be won',()=>{
 for(const l of locales)for(let n=0;n<64;n++){
   const p=wordHunt(day(n),l);
   assert.equal(p.grid.length,16);
   assert.equal(p.goal,5);
   assert.ok(p.solutions.length>=p.goal);
   for(const w of p.solutions){
     const route=huntPath(p.grid,w);
     assert.equal(new Set(route).size,route.length);
     assert.equal(route.map(i=>p.grid[i]).join(''),w);
     assert.ok(route.every((cell,i)=>!i||near(route[i-1],cell)));
   }
 }
 assert.equal(near(3,4),false);
 assert.equal(near(1,6),true);
});

test('rebus offers an authored answer and accepts accent-safe normalized entries',()=>{
 for(const l of locales)for(let n=0;n<12;n++){
   const p=rebus(day(n),l);
   assert.ok(p.hint && !p.answers.some(a=>clean(p.hint).includes(clean(a))));
   assert.ok(p.tokens.length&&p.answers.every(a=>clean(a)));
   assert.ok(['stack','line','inside','small'].includes(p.mode));
 }
 assert.equal(clean('  Á Milli Tveggja Elda. '),'ámillitveggjaelda');
});

test('every letter-box layout has four populated sides and a winning legal chain',()=>{
 for(const l of locales)for(let n=0;n<366;n++){
   const p=letterBox(day(n),l);
   assert.ok(p.side.every(s=>s.length));
   assert.equal(new Set(p.side.flat()).size,p.side.flat().length);
   const chain=[];
   for(const w of p.solution){
     assert.equal(validBoxWord(w,chain,p),'',w+' '+day(n)+' '+l);
     chain.push(w);
   }
   assert.deepEqual([...new Set(chain.join(''))].sort(),p.side.flat().sort());
 }
});
