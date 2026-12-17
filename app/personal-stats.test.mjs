import test from 'node:test';
import assert from 'node:assert/strict';
import {personalStats, shiftDay} from './personal-stats.mjs';

test('personal stats reuse saved results and count shared boards once', () => {
  const fixtures = new Map([
    ['daily-game:ord:2026-12-01', '{"status":"solved"}'],
    ['daily-game:slang:2026-12-01', '{"status":"ended"}'],
    ['daily-game:sudoku:2026-12-02', '{"status":"solved"}'],
    ['lag-dagsins:2026-12-02', '{"solved":true}'],
    ['wiki-hlaup:2026-12-04:12-34', '{"clicks":2,"ms":900}'],
    ['skak-dagsins:2026-12-04:first', '{"result":"revealed"}'],
    ['skak-dagsins:2026-12-04:second', '{"result":"solved"}'],
    ['fyrst:2026-12-05:result', '{"gaveUp":true,"order":["a","b","c","d","e"]}'],
    ['daily-game:pipes:2026-12-05', '{"status":"started"}'],
    ['daily-game:bridges:2026-12-05', '{malformed'],
    ['daily-game:ord:2026-12-05:practice', '{"status":"solved"}'],
    ['daily-game:ord:2026-02-30', '{"status":"solved"}'],
    ['daily-game:ord:2026-12-07', '{"status":"solved"}'],
    ['daily-result:2026-12-05:ord:is', '{"sent":true}'],
  ]);
  const keys = [...fixtures.keys()];
  const storage = {length:keys.length, key:i=>keys[i], getItem:key=>fixtures.get(key)};
  const report = personalStats(storage, '2026-12-06');
  assert.equal(report.finished, 7);
  assert.equal(report.solved, 5);
  assert.equal(report.current, 2);
  assert.equal(report.longest, 2);
  assert.equal(report.record, 2);
  assert.deepEqual([...report.days.keys()], ['2026-12-01','2026-12-02','2026-12-04','2026-12-05']);
  assert.deepEqual([...report.days.get('2026-12-01')], [['ord','solved'],['slang','ended']]);
});

test('streaks reset after a missed UTC day and handle calendar rollover', () => {
  const old = 'daily-game:sudoku:2026-12-31';
  const storage = {length:1, key:()=>old, getItem:key=>key===old ? '{"status":"solved"}' : null};
  assert.equal(personalStats(storage, '2027-01-01').current, 1);
  assert.equal(personalStats(storage, '2027-01-02').current, 0);
  assert.equal(personalStats(storage, '2027-01-02').longest, 1);
  assert.equal(shiftDay('2027-01-01', -1), '2026-12-31');
  assert.equal(personalStats({length:0}, '2027-01-01').finished, 0);
});
