import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gamesFor,gameVersions,gameMetadata} from './daily-catalog.js';
import {readDailyStatuses} from './daily-progress.mjs';
import {slangAnswer,slangClues} from './ord-dagsins/slang.mjs';
import {share} from './ord-dagsins/logic.mjs';
import {puzzleFor,storageKey} from './tengingar/logic.mjs';
import {englishBoards} from './tengingar/english-boards.mjs';
import {pools} from './hvad-gerdist-fyrst/events.mjs';
import {englishEvents} from './hvad-gerdist-fyrst/english-events.mjs';

test('all twenty-five dailies use distinct language URLs with reciprocal search metadata', () => {
  const en = gamesFor('en'), is = gamesFor('is');
  assert.equal(en.length, 25);
  assert.equal(is.length, 25);
  assert.equal(new Set([...en,...is].map(g=>g.href)).size,50);
  for (const {id,href} of en) {
    assert.deepEqual(gameMetadata(id,'en').alternates.languages,gameMetadata(id,'is').alternates.languages);
    assert.equal(gameMetadata(id,'en').alternates.canonical,href);
    assert.equal(gameMetadata(id,'is').alternates.canonical,gameVersions[id].is);
  }
});

test('English word games keep their progress separate from the Icelandic versions', () => {
  const date='2026-12-07';
  const values=new Map([
    ['daily-game:slang:'+date,JSON.stringify({status:'solved'})],
    [storageKey(date,true),JSON.stringify({status:'ended'})],
  ]);
  const result=readDailyStatuses({length:0,getItem:k=>values.get(k)??null},date);
  assert.equal(result.slang,'solved');
  assert.equal(result['word-groups'],'ended');
  assert.equal(result.ord,'new');
  assert.equal(result.tengingar,'new');
});

test('slang puzzle picks valid five-letter answers; sharing does not expose the answer', () => {
  const date='2026-12-07', answer=slangAnswer(date);
  for (const [word,clue] of Object.entries(slangClues)) {
    assert.match(word,/^[a-z]{5}$/);
    assert.ok(clue.length>10);
  }
  const words=JSON.parse(readFileSync(new URL('./ord-dagsins/english-guesses.json',import.meta.url)));
  assert.ok(words.length>12000 && words.includes('apple'));
  const result=share(date,[answer],answer,true);
  assert.match(result,/daily-slang\/$/);
  assert.ok(!result.toLowerCase().includes(answer));
});

test('English word boards have 16 distinct entries and timeline cards all have translations', () => {
  for (const board of englishBoards) {
    assert.equal(board.length,4);
    assert.ok(board.every(group=>group.words.length===4));
    assert.equal(new Set(board.flatMap(group=>group.words)).size,16);
  }
  assert.match(puzzleFor('2026-12-07',null,true).id,/^en-/);
  for (const event of pools.flat()) assert.ok(englishEvents[event.id],event.id);
});
test('Wiktionary expands accepted guesses without making every imported term an answer', () => {
  const base = JSON.parse(readFileSync(new URL('./ord-dagsins/english-guesses.json', import.meta.url)));
  const data = JSON.parse(readFileSync(new URL('./ord-dagsins/wiktionary-slang-guesses.json', import.meta.url)));
  const added = data.words.filter(word => !base.includes(word));
  assert.ok(added.length > 600);
  assert.equal(new Set(data.words).size, data.words.length);
  assert.ok(data.words.every(word => /^[a-z]{5}$/.test(word)));
  assert.ok(data.words.includes('pwned'));
  assert.ok(Object.keys(slangClues).length >= 64);
  assert.ok(added.some(word => !Object.hasOwn(slangClues, word)));
});

test('Daily Slang preserves existing puzzle dates and does not repeat within the new rotation', () => {
  const before = ['2026-12-05','2026-12-06','2026-12-07'];
  assert.deepEqual(before.map(slangAnswer), ['sussy','based','salty']);
  const start = Date.parse('2026-12-08');
  const date = i => new Date(start + i * 86400000).toISOString().slice(0,10);
  const answers = Object.keys(slangClues);
  const rotation = answers.map((_,i) => slangAnswer(date(i)));
  assert.deepEqual([...rotation].sort(), [...answers].sort());
  assert.ok(!before.map(slangAnswer).includes(rotation[0]));
  assert.equal(slangAnswer(date(answers.length)), rotation[0]);
});
