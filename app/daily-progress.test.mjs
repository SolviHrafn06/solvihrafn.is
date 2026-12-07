import {newDailies,newSeparateEnglish} from './daily-fifty/catalog.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chessShareText, nextDailyGame, readDailyStatuses, prioritizeGames, gameProgressId, dailyOverview } from './daily-progress.mjs';

const newStatuses = Object.fromEntries([...newDailies.map(game=>game.id), ...newSeparateEnglish.map(id=>id+'-en')].map(id=>[id,'new']));
const date = '2026-12-05';
const store = entries => {
  const map = new Map(Object.entries(entries));
  return { length:map.size, key:i=>[...map.keys()][i], getItem:k=>map.get(k)??null };
};
test('homepage reads real daily progress and ignores earlier days and endless play', () => {
  const statuses = readDailyStatuses(store({
    'lag-dagsins:2026-12-05': JSON.stringify({guesses:[{correct:false}],shown:0}),
    'wiki-hlaup:started:2026-12-05': '1',
    'wiki-hlaup:2026-12-05:14-18': JSON.stringify({clicks:2,ms:900}),
    'daily-game:sudoku:2026-12-05': '{"status":"solved"}',
    'daily-game:ord:2026-12-05': '{"status":"started"}',
    'daily-game:domino:2026-12-04': '{"status":"solved"}',
    'daily-game:sjaldsed:2026-12-05': '{"status":"ended"}',
    'daily-game:meira:2026-12-05:trends': '{"status":"ended"}',
    'wiki-hlaup:endless-history': '["x"]',
    'skak-dagsins:2026-12-04:abcdef:result': '{"result":"solved"}',
    'skak-dagsins:2026-12-05:abcdef:result': '{"result":"revealed"}',
    'skak-dagsins:2026-12-05:abcdef': '{"result":"playing","cursor":3}',
  }), date);
  assert.deepEqual(statuses,{...newStatuses,sudoku:'solved',ord:'started',domino:'new',lag:'started',wiki:'solved',skak:'ended',fyrst:'new',tengingar:'new',tolur:'new',putt:'new',code:'new',lights:'new',picture:'new',slide:'new',maze:'new',pegs:'new',"scrambles":'new',"missing":'new',"ladder":'new',"totals":'new',"balance":'new',"binary":'new',"mines":'new',"queens":'new',"bridges":'new',"scrambles-en":'new',"missing-en":'new',"ladder-en":'new',slang:'new','word-groups':'new'});
  assert.deepEqual(readDailyStatuses(store({}),date),{...newStatuses,sudoku:'new',ord:'new',domino:'new',lag:'new',wiki:'new',skak:'new',fyrst:'new',tengingar:'new',tolur:'new',putt:'new',code:'new',lights:'new',picture:'new',slide:'new',maze:'new',pegs:'new',"scrambles":'new',"missing":'new',"ladder":'new',"totals":'new',"balance":'new',"binary":'new',"mines":'new',"queens":'new',"bridges":'new',"scrambles-en":'new',"missing-en":'new',"ladder-en":'new',slang:'new','word-groups':'new'});
});
test('next game skips completed dailies and never links back to the current game', () => {
  assert.equal(nextDailyGame('lag',{wiki:'ended',skak:'started'}),'skak');
  assert.equal(nextDailyGame('skak',{...Object.fromEntries(newDailies.map(game=>[game.id,'ended'])),lag:'solved',wiki:'started',fyrst:'ended',tengingar:'ended',tolur:'ended',putt:'ended',sudoku:'ended',ord:'ended',domino:'ended',code:'ended',lights:'ended',picture:'ended',slide:'ended',maze:'ended',pegs:'ended',scrambles:'ended',missing:'ended',ladder:'ended',totals:'ended',balance:'ended',binary:'ended',mines:'ended',queens:'ended',bridges:'ended'}),'wiki');
  assert.equal(nextDailyGame('wiki',{...Object.fromEntries(newDailies.map(game=>[game.id,'ended'])),lag:'solved',skak:'ended',fyrst:'solved',tengingar:'ended',tolur:'solved',putt:'ended',sudoku:'ended',ord:'ended',domino:'ended',code:'ended',lights:'ended',picture:'ended',slide:'ended',maze:'ended',pegs:'ended',scrambles:'ended',missing:'ended',ladder:'ended',totals:'ended',balance:'ended',binary:'ended',mines:'ended',queens:'ended',bridges:'ended'}),null);
});
test('chess share includes outcome and counts but no position, moves, or answer', () => {
  const value = chessShareText(date,{result:'solved',mistakes:1,hints:2,alternate:'e2e4'});
  assert.match(value,/05\.12\.2026\n✅ Leyst\nMistök: 1 · Vísbendingar: 2/);
  assert.doesNotMatch(value,/e2e4|lichess/);
  assert.match(value,/https:\/\/solvihrafn\.is\/skak-dagsins\/$/);
  assert.equal(chessShareText(date,{result:'playing'}),'');
});


test('homepage surfaces started games without changing the order of the rest', () => {
  const keys = ['sudoku','slang','wiki','word-groups','putt'];
  const ordered = prioritizeGames(keys.map(id=>({id})),{wiki:'started',putt:'started',slang:'solved',sudoku:'new'});
  assert.deepEqual(ordered.map(entry=>entry.id), ['wiki','putt','sudoku','slang','word-groups']);
  assert.equal(gameProgressId('ord','en'),'slang');
  assert.equal(gameProgressId('ord','is'),'ord');
  assert.equal(gameProgressId('tengingar','en'),'word-groups');
});

test('Wiki card only says in progress when there is a resumable daily run', () => {
  assert.equal(readDailyStatuses(store({'wiki-hlaup:started:2026-12-05':'1'}),date).wiki,'new');
  const active = {race:{date,day:1,ids:[1,2],from:'One',to:'Two'},practice:false,
    ms:5,path:['One'],article:{title:'One',html:'',links:['Two']}};
  assert.equal(readDailyStatuses(store({'wiki-hlaup:active:v1':JSON.stringify(active)}),date).wiki,'started');
  assert.equal(readDailyStatuses(store({'wiki-hlaup:active:v1':JSON.stringify({...active,practice:true})}),date).wiki,'new');
});

test('homepage counts local daily results and recommends a resumable game', () => {
  const games = [{id:'ord'},{id:'tengingar'},{id:'sudoku'},{id:'lag'},{id:'putt'}];
  const statuses = {ord:'solved', slang:'started', tengingar:'started', 'word-groups':'ended', sudoku:'solved', lag:'new', putt:'ended'};
  assert.deepEqual(dailyOverview(games, 'en', statuses), {finished:3, total:5, resume:games[0], next:games[3]});
  assert.deepEqual(dailyOverview(games, 'is', statuses), {finished:3, total:5, resume:games[1], next:games[3]});
  assert.deepEqual(dailyOverview([], 'en', {}), {finished:0, total:0, resume:null, next:null});
});

test('new word dailies count only in the language played',()=>{
  const status=readDailyStatuses(store({['daily-game:ladder-en:'+date]:'{\"status\":\"solved\"}'}),date);
  assert.equal(status[gameProgressId('ladder','en')],'solved');
  assert.equal(status[gameProgressId('ladder','is')],'new');
});

test('revealing a solution finishes the daily without recording a win', () => {
  const statuses = readDailyStatuses(store({
    ['fyrst:' + date + ':result']: JSON.stringify({order:['a','b','c','d','e'],score:null,gaveUp:true}),
    ['daily-game:sudoku:' + date]: JSON.stringify({status:'ended',revealed:true}),
  }), date);
  assert.equal(statuses.fyrst,'ended');
  assert.equal(statuses.sudoku,'ended');
});

test('a new bilingual game shares progress unless the playable content changes by language',()=>{
 const statuses=readDailyStatuses(store({
  ['daily-game:pipes:'+date]:'{"status":"solved"}',
  ['daily-game:wordsearch-en:'+date]:'{"status":"ended"}'
 }),date);
 assert.equal(statuses[gameProgressId('pipes','is')],'solved');
 assert.equal(statuses[gameProgressId('wordsearch','is')],'new');
 assert.equal(statuses[gameProgressId('wordsearch','en')],'ended');
});
