import test from 'node:test';
import assert from 'node:assert/strict';
import { chronologyRound, dayKey, grade, moveEvent, readOrder, shareLine, timelineBonus } from './chronology.mjs';
import { englishEvents } from './english-events.mjs';

const start = Date.UTC(2026,11,5);
const day = 86400000;
test('the bonus fits between adjacent dates without changing the scored round', () => {
  for (let i=0; i<365; i++) {
    const round = chronologyRound(dayKey(start + i * day));
    const saved = structuredClone(round);
    const {event, before, after} = timelineBonus(round);
    assert.ok(before.year < event.year && event.year < after.year);
    assert.equal(round.solution.indexOf(before) + 1, round.solution.indexOf(after));
    assert.ok(englishEvents[event.id] && event.text && event.source.startsWith('https://'));
    assert.deepEqual(round, saved);
  }
});
test('one shared daily round, no tied years or repeated sets in the first year', () => {
  const sets = new Set();
  for(let i=0;i<365;i++) {
    const date=dayKey(start+i*day);
    const round=chronologyRound(date);
    assert.deepEqual(chronologyRound(dayKey(start+i*day+day-1)),round);
    assert.equal(round.number,i+1);
    assert.equal(round.cards.length,5);
    assert.equal(new Set(round.cards.map(c=>c.year)).size,5);
    assert.equal(round.solution.every((c,i)=>i===0||round.solution[i-1].year<c.year),true);
    assert.notDeepEqual(round.cards,round.solution);
    assert.ok(round.cards.every(c=>c.source.startsWith('https://')));
    sets.add(round.solution.map(c=>c.id).join('|'));
  }
  assert.equal(sets.size,365);
});

test('reordering, grading, restoring and sharing do not leak any event names', () => {
  const round=chronologyRound(dayKey(start));
  const ids=round.solution.map(c=>c.id);
  const swapped=moveEvent(ids,0,1);
  assert.deepEqual(grade(swapped,round),{correct:[false,false,true,true,true],score:3});
  assert.equal(grade(ids,round).score,5);
  assert.deepEqual(readOrder(JSON.stringify({order:ids,score:5}),round),ids);
  assert.deepEqual(readOrder(JSON.stringify(swapped),round),swapped);
  assert.equal(readOrder(JSON.stringify(ids.fill(ids[0])),round),null);
  const share=shareLine(swapped,round);
  assert.match(share,/3\/5\n⬜⬜🟩🟩🟩/);
  assert.ok(round.solution.every(c=>!share.includes(c.text)));
});

