import test from 'node:test';
import assert from 'node:assert/strict';
import {movieHint} from './quiz.mjs';
import {addGuess,countries,films,isAnswer,normalGuess,puzzleFor,quizKinds,quizShare,readTries,suggest,GUESS_LIMIT} from './quiz.mjs';

test('alternate names and translations do not spend a second guess',()=>{
  const answer=countries.find(c=>c.id==='SK');
  assert.equal(addGuess(['Iceland'],'Ísland',answer),null);
  assert.equal(addGuess(['USA'],'Bandaríkin',answer),null);
  assert.equal(addGuess(['Jaws'],'Ókindin',films.find(f=>f.id==='Alien')),null);
  assert.equal(addGuess(['Iceland'],'Slovakia',answer).status,'solved');
});
test('movie hints retain spacing and punctuation while hiding later letters and digits',()=>{
  assert.equal(movieHint('Toy Story 2'),'T•• ••••• •');
  assert.equal(movieHint('WALL-E'),'W•••-•');
});
test('entire country bank has unique offline Natural Earth paths and labels', () => {
  assert.ok(countries.length >= 120);
  assert.equal(new Set(countries.map(c=>c.id)).size,countries.length);
  assert.equal(new Set(countries.map(c=>c.clue)).size,countries.length);
  for (const c of countries) {
    assert.ok(c.is && c.en && c.id.length===2);
    assert.match(c.clue,/^M[0-9L MZ]+Z$/);
    const coordinates=c.clue.match(/\d+/g).map(Number);
    assert.ok(coordinates.length >= 6 && coordinates.every((n,i)=>n >= 0 && n <= (i%2?200:320)),c.id);
  }
});
test('movie bank has a unique title, unique original clue, and more than 110 rounds', () => {
  assert.ok(films.length >= 110);
  assert.equal(new Set(films.map(p=>normalGuess(p.en))).size,films.length);
  assert.equal(new Set(films.map(p=>p.clue)).size,films.length);
  assert.ok(films.every(p=>/\p{Extended_Pictographic}/u.test(p.clue)));
});
test('daily rotation visits the entire bank before repeating', () => {
  for (const [id,{entries}] of Object.entries(quizKinds)) {
    const origin=Date.UTC(2026,11,7);
    const day=i=>new Date(origin+i*86400000).toISOString().slice(0,10);
    const picks=Array.from({length:entries.length},(_,i)=>puzzleFor(id,day(i)).id);
    assert.equal(new Set(picks).size,entries.length);
    assert.equal(puzzleFor(id,day(entries.length)).id,picks[0]);
    assert.equal(puzzleFor(id,day(100)).id,picks[100]);
  }
});
test('guessing accepts locale names, accent variants, punctuation and common aliases', () => {
  const iceland=countries.find(c=>c.id==='IS'), us=countries.find(c=>c.id==='US');
  const movie=films.find(c=>c.en==='WALL-E');
  assert.ok(isAnswer('  island ',iceland) && isAnswer('Iceland',iceland));
  assert.ok(isAnswer('U.S.A.',us) && isAnswer('Bandariki',us));
  assert.ok(isAnswer('wall e', movie));
  assert.equal(suggest('usa',countries,'is')[0].label,us.is);
  assert.equal(suggest('wall e',films,'en')[0].label,'WALL-E');
});
test('duplicate attempts are free, six mistakes end the round, and success is shared without answers', () => {
  const answer=countries.find(c=>c.id==='IS');
  assert.equal(addGuess(['France'],' france! ',answer),null);
  assert.equal(addGuess(['France'],'ice land',answer).status,'solved');
  const previous=['France','Chile','Italy','Estonia','Norway'];
  assert.equal(addGuess(previous,'Japan',answer).status,'ended');
  assert.equal(GUESS_LIMIT,6);
  assert.deepEqual(readTries({answer:'FR',guesses:previous},answer),[]);
  assert.equal(quizShare('Game','2026-12-07',2,'solved','/games/'),'Game · 2026-12-07 2/6\n⬜🟩\nhttps://solvihrafn.is/games/');
});


test('every Country Outlines answer has a note in both languages',async()=>{
  const {countryNotes}=await import('./country-notes.mjs');
  for(const c of countries)assert.ok(countryNotes[c.id]?.en&&countryNotes[c.id]?.is,c.id);
});
