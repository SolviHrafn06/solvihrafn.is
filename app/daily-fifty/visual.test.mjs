import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daysArt, differences, ordered, jigsawOrder, sequence } from './visual-engine.mjs';

const dates = Array.from({ length: 54 }, (_,i) => new Date(Date.UTC(2026, 11, 7+i)).toISOString().slice(0,10));
test('jigsaw contains every piece once, always starts unsolved, and changes daily', () => {
  const starts = dates.map(day => {
    const list = jigsawOrder(day);
    assert.deepEqual([...list].sort((a,b)=>a-b), ordered);
    assert.notDeepEqual(list, ordered);
    return list.join(',');
  });
  assert.equal(new Set(starts).size, dates.length);
});
test('spot scenes and five distinct altered landmarks are deterministic and varied', () => {
  assert.ok(new Set(dates.map(day => differences(day).join(','))).size >= 50);
  for (const day of dates) {
    const slots = differences(day);
    assert.equal(slots.length, 5);
    assert.equal(new Set(slots).size, 5);
    assert.ok(slots.every(n => ordered.includes(n)));
    const illustration = daysArt(day, 'spot-difference');
    assert.deepEqual(illustration, daysArt(day, 'spot-difference'));
    assert.equal(illustration.props.length, 12);
    assert.ok(illustration.props.every(n => n >= 0 && n < 8));
  }
});
test('the progressively longer memory levels use the same eight cues without adjacent duplicates', () => {
  assert.equal(new Set(dates.map(day => sequence(day).join(','))).size, dates.length);
  for (const day of dates) {
    const pattern = sequence(day);
    assert.deepEqual(pattern, sequence(day));
    assert.equal(pattern.length, 8);
    assert.ok(pattern.every((n,i) => n >= 0 && n < 9 && (i === 0 || n !== pattern[i-1])));
  }
});

