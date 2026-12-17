import {icelandMap} from './iceland-map.mjs';
import {icelandNotes} from './iceland-notes.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {topics,triviaFor,triviaPoints} from './trivia-puzzles.mjs';

test('all eight games have substantial bilingual banks with no duplicate answers',()=>{
  assert.equal(Object.keys(topics).length,8);
  for (const [id,topic] of Object.entries(topics)) {
    assert.ok(topic.cards.length>=18,id);
    for (const locale of ['is','en']) {
      assert.equal(new Set(topic.cards.map(card=>card.answer[locale])).size,topic.cards.length,id);
      for (const card of topic.cards) {
        assert.ok(card.answer[locale].length>1,id);
        if (card.options) {
          assert.equal(new Set(card.options.map(option=>option[locale])).size,3,id);
          assert.ok(card.prompt[locale].length>1&&card.explanation[locale].length>20,id);
        } else {
          assert.ok(card.first[locale].length>8&&card.second[locale].length>15,id);
          assert.notEqual(card.first[locale],card.second[locale],id);
        }
      }
    }
  }
});

test('UTC rounds are stable, contain no repeats from yesterday, and show exactly one correct choice',()=>{
  for (const id of Object.keys(topics)) {
    let previous=new Set();
    for (let i=0;i<365;i++) {
      const date=new Date(Date.UTC(2026,11,7+i)).toISOString().slice(0,10);
      const questions=triviaFor(id,date);
      assert.deepEqual(questions,triviaFor(id,date));
      assert.equal(questions.length,5);
      assert.equal(new Set(questions.map(q=>q.answer.en)).size,5);
      for (const q of questions) {
        assert.ok(!previous.has(q.answer.en),id+' '+date+' '+q.answer.en);
        for (const locale of ['is','en']) {
          assert.equal(q.options.length,id==='fact-or-fox'?3:4);
          assert.equal(q.options.filter(a=>a[locale]===q.answer[locale]).length,1,id);
          assert.equal(q.options[q.correct]?.[locale],q.answer[locale],id);
        }
      }
      previous=new Set(questions.map(q=>q.answer.en));
    }
  }
});

test('Iceland Uncovered keeps the existing answer indices and plays eight repeat-free days',()=>{
  const old=triviaFor('iceland-uncovered','2026-12-16');
  assert.equal(createHash('sha256').update(JSON.stringify(old)).digest('hex'),'3922b9cd47a540a457c8eb6f08c1973b4580658334e67e7bedde69d4a3a70937');
  const week=Array.from({length:8},(_,i)=>triviaFor('iceland-uncovered','2026-12-'+(17+i),2));
  assert.equal(new Set(week.flat().map(q=>q.answer.en)).size,40);
  assert.deepEqual(triviaFor('iceland-uncovered','2026-12-17'),week[0]);
  assert.ok(triviaFor('iceland-uncovered','2026-12-17',1).every(q=>topics['iceland-uncovered'].cards.some(card=>card.answer.en===q.answer.en)));
  assert.ok(week[0].every(q=>!topics['iceland-uncovered'].cards.some(card=>card.answer.en===q.answer.en)));
});

test('Iceland Uncovered deck 3 plays sixteen repeat-free days with a note for every answer',()=>{
  const days=Array.from({length:16},(_,i)=>new Date(Date.UTC(2026,11,18+i)).toISOString().slice(0,10));
  const rounds=days.map(day=>triviaFor('iceland-uncovered',day));
  assert.equal(new Set(rounds.flat().map(q=>q.answer.en)).size,80);
  assert.ok(rounds.slice(0,8).flat().every(q=>!topics['iceland-uncovered'].cards.some(card=>card.answer.en===q.answer.en)));
  assert.ok(rounds.flat().every(q=>Object.hasOwn(icelandNotes,q.answer.en)&&Object.hasOwn(icelandMap,q.answer.en)));
  // A round saved on deck 2 still gets the deck 2 cards later.
  assert.notDeepEqual(triviaFor('iceland-uncovered','2026-12-18',2),rounds[0]);
});

test('a second clue trades away one point but never rewards an incorrect answer',()=>{
  assert.equal(triviaPoints(true,false),3);
  assert.equal(triviaPoints(true,true),2);
  assert.equal(triviaPoints(false,true),0);
  assert.equal(triviaPoints(false,false),0);
});

