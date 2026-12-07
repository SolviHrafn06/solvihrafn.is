import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {hundredDailies} from './catalog.mjs';
import {gameCategory, gamesFor} from '../daily-catalog.js';

test('refreshed lineup keeps 100 games, with two real pages and artwork per refreshed title',()=>{
  assert.equal(hundredDailies.length,48);
  assert.equal(gamesFor('en').length,100);
  assert.equal(gamesFor('is').length,100);
  assert.equal(hundredDailies.filter(g=>gameCategory(g.id)==='quiz').length,9);
  for(const game of hundredDailies){
    const img=new URL('../../public/game-art/'+game.id+'.svg',import.meta.url);
    assert.ok(readFileSync(img,'utf8').includes('<svg'),game.id);
    for(const locale of ['en','is']){
      assert.ok(existsSync(new URL('../('+locale+')'+game.routes[locale]+'page.js',import.meta.url)),game.routes[locale]);
    }
  }
});


test('the three retired games point to replacements in both languages',()=>{
  const pairs=[
    ['case-files','malid-leyst','ink-battle'],
    ['museum-heist','safnranid','password-puzzle'],
    ['cargo-ferry','ferjan-dagsins','rare-answers'],
  ];
  for(const [old,isSlug,id] of pairs){
    const game=hundredDailies.find(g=>g.id===id);
    assert.ok(game,id);
    assert.ok(!hundredDailies.some(g=>g.id===old),old);
    for(const [locale,slug] of [['en','daily-'+old],['is',isSlug]]){
      const oldPage=new URL('../('+locale+')/'+slug+'/page.js',import.meta.url);
      const oldSource=readFileSync(oldPage,'utf8');
      assert.ok(oldSource.includes('LegacyGameLink'),slug);
      assert.ok(oldSource.includes(game.routes[locale]),slug);
      assert.equal(gamesFor(locale).filter(g=>g.id===id).length,1,locale+': '+id);
    }
  }
});
