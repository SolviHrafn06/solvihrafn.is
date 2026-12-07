import test from 'node:test';
import assert from 'node:assert/strict';
import {DAILY_INK,dailyField,dailyOutcome,dailySolution,snapshot} from './battle-daily.mjs';
import {ink,strokeInk,stepField} from './battle-live-engine.mjs';

test('daily caps wide brush strokes and protects the preset opponent from paint and erasing',()=>{
  const w=dailyField('2026-12-07');
  const opponent=w.bodies.length;
  ink(w,80,75,7,'dash','blue');
  strokeInk(w,{x:400,y:250},{x:800,y:250},200,'erase','red');
  assert.equal(w.bodies.length,opponent);
  strokeInk(w,{x:60,y:80},{x:500,y:80},74,'dash','red');
  assert.equal(w.inkLeft,0);
  ink(w,50,420,74,'stone','red');
  assert.equal(w.terrain.length,0);
  assert.equal(w.bodies.length,opponent+DAILY_INK);
  strokeInk(w,{x:10,y:80},{x:550,y:80},150,'erase','red');
  assert.equal(w.inkLeft,DAILY_INK);
  ink(w,50,420,7,'stone','red');
  assert.equal(w.inkLeft,DAILY_INK-1);
  const restored=snapshot(w);
  assert.equal(restored.inkLeft,w.inkLeft);
  assert.deepEqual(restored,w);
});

test('the daily opponent is date-seeded and every sample solution wins at the ink cap',()=>{
  assert.deepEqual(dailyField('2026-12-07'),dailyField('2026-12-07'));
  assert.notDeepEqual(dailyField('2026-12-07'),dailyField('2026-12-08'));
  for(let i=0;i<366;i++){
    const date=new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10);
    const w=dailySolution(date);
    assert.equal(w.inkLeft,0,date);
    for(let steps=0;steps<2251&&!dailyOutcome(w);steps++)stepField(w,.02);
    assert.equal(dailyOutcome(w),'won',date);
  }
});
