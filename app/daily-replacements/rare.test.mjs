import test from 'node:test';
import assert from 'node:assert/strict';
import {rareFor,rareLookup,rareNormalize,rarePractice,rareStats,RARE_CATEGORIES,RARE_TURNS} from './rare-engine.mjs';

test('daily categories rotate without repetitions in each cycle and practice excludes the daily puzzle',()=>{
 const anchor=Date.UTC(2026,11,7);
 const seen=new Set();
 for(let i=0;i<RARE_CATEGORIES;i++){
  const p=rareFor(new Date(anchor+i*86400000).toISOString().slice(0,10));
  seen.add(p.index);assert.ok(p.entries.length>=20);assert.ok(p.gem.score>80);
  assert.notEqual(rarePractice(p,1).index,p.index);
  for(const e of p.entries)for(const word of [e.en,e.is])assert.equal(rareLookup(p,word)?.entry.id,e.id,word);
 }
 assert.equal(seen.size,RARE_CATEGORIES);
});

test('matches bilingual aliases and normalizes accents and punctuation',()=>{
 const p=rareFor('2026-12-07');
 assert.equal(rareNormalize('Íslensk orð: ÞÆÐ!'),'islenskordthaed');
 assert.equal(rareLookup(p,'lakewater'),null);
 assert.equal(rareLookup(p,'Ú.K.')?.entry.en,'United Kingdom');
 assert.equal(rareLookup(p,'Island')?.entry.en,'Iceland');
 assert.equal(rareLookup(p,'Madagacsar')?.entry.en,'Madagascar');
 assert.equal(rareLookup(p,'Madagacsar')?.adjusted,true);
 assert.equal(rareLookup(p,'asdfgg'),null);
});

test('an island-country round fits seven distinct answers and awards the gem bonus once',()=>{
 const p=rareFor('2026-12-07');
 const words=['Japan','Ísland','Malta','Jamaica','Cyprus','Cuba',p.gem.en];
 const ids=words.map(word=>rareLookup(p,word).entry.id);
 assert.equal(new Set(ids).size,RARE_TURNS);
 const stats=rareStats(p,ids);
 assert.equal(stats.gemFound,true);
 assert.equal(stats.points,30+stats.entries.reduce((n,e)=>n+e.score,0));
 assert.ok(rareLookup(p,'Japan').entry.score<rareLookup(p,'Nauru').entry.score);
});

test('a recurring daily category features a different gem while practice is stable',()=>{
  const first=rareFor('2026-12-07');
  const later=rareFor(new Date(Date.UTC(2026,11,7+RARE_CATEGORIES)).toISOString().slice(0,10));
  assert.equal(first.index,later.index);
  assert.notEqual(first.gem.id,later.gem.id);
  assert.equal(rarePractice(first,1).gem.id,rarePractice(later,1).gem.id);
});
