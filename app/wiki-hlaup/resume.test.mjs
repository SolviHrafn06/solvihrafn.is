import test from 'node:test';
import assert from 'node:assert/strict';
import { packWikiRun, readWikiRun, runElapsed } from './resume.mjs';

const date = '2026-12-07';
const run = {race:{from:'Start',to:'Target',ids:[1,2],day:7,date},practice:false,
  path:['Start','Next'],ms:1400,started:100,
  article:{title:'Next',revision:27,html:'<p>Next</p>',links:new Map([['the target','The Target']])}};

test('resumes the same race, path and current article without counting time away',()=>{
  const saved=readWikiRun(packWikiRun(run,2600),date);
  assert.deepEqual(saved.race,run.race);
  assert.deepEqual(saved.path,run.path);
  assert.equal(saved.article.links.get('the target'),'The Target');
  assert.equal(saved.article.html,run.article.html);
  assert.equal(saved.ms,3900);
  assert.equal(runElapsed(saved,999999),3900);
  assert.equal(runElapsed({...saved,started:50},900),4750);
});

test('old daily, malformed and inconsistent runs do not resume; endless survives a new day',()=>{
  assert.equal(readWikiRun(packWikiRun(run,100),'2026-12-08'),null);
  assert.equal(readWikiRun('corrupt',date),null);
  assert.equal(readWikiRun(packWikiRun({...run,path:['Start','Other']},100),date),null);
  assert.equal(readWikiRun(packWikiRun({...run,race:{from:'Start',to:'Target'},practice:true},100),'2026-12-08').practice,true);
});
