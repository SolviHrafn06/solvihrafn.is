import assert from 'node:assert/strict';
import test from 'node:test';
import {existsSync} from 'node:fs';
import {hundredDailies} from './catalog.mjs';
import {puzzleFor,mosaicSolutions,applySwitches,bestFence,relayOptions,ringSolutions,deepSolved} from './puzzles.mjs';
import {canReachFinish,legalMoves} from './routes.mjs';

test('legal moves can strand the player, but Undo returns to a route to the flag',()=>{
  const cell=name=>(Number(name[1])-1)*6+'ABCDEF'.indexOf(name[0]);
  for(const [id,day,start,bad,good] of [
    ['arrow-trail','2026-12-16','E6','F6','E5'],
    ['color-hop','2026-12-17','A4','A3','B4'],
  ]){
    const board=puzzleFor(id,day);
    assert.equal(board.start,cell(start));
    const moves=legalMoves(board,board.start);
    assert.ok(moves.some(move=>move.to===cell(bad)));
    assert.ok(moves.some(move=>move.to===cell(good)));
    assert.equal(canReachFinish(board,cell(bad)),false);
    assert.equal(canReachFinish(board,cell(good)),true);
    assert.equal(canReachFinish(board,board.start),true);
    assert.equal(canReachFinish(board,board.end),true);
  }
});

test('Compound Words has ten days of separate prompts per language and keeps legacy boards',()=>{
  for(const is of [false,true]){
    const old=puzzleFor('compound','2026-12-16',is);
    assert.deepEqual(old,puzzleFor('compound','2026-12-16',is,true));
    const legacy=puzzleFor('compound','2026-12-17',is,true);
    assert.notDeepEqual(legacy,puzzleFor('compound','2026-12-17',is));
    const prompts=new Set();
    for(let i=0;i<10;i++){
      const day='2026-12-'+(17+i);
      for(const q of puzzleFor('compound',day,is).questions){
        assert.ok(!prompts.has(q.prompt),q.prompt);
        prompts.add(q.prompt);
        assert.equal(q.options[q.correct],q.answer);
        assert.equal(new Set(q.options).size,4);
      }
    }
    assert.equal(prompts.size,50);
  }
});

const labels=value=>JSON.stringify(value);
const replacements = new Set(["market-rush","laser-lab","rare-answers","water-lab","robot-program","lock-and-key","shape-fit","thermometers","train-sort","food-atlas","wild-talents","iceland-uncovered","game-worlds","space-files","invention-desk","soundcheck","fact-or-fox","password-puzzle","hidden-fleet","black-box","ink-battle","corner-tactics","last-edge","parcel-run"]);
for (const game of hundredDailies.filter(game=>!replacements.has(game.id))) {
  test(game.id+' rotates and produces playable daily puzzles',()=>{
    const seen=new Set();
    for (let i=0;i<120;i++) {
      const day=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
      for (const lang of ['en','is']) {
        const p=puzzleFor(game.id,day,lang==='is');
        if(lang==='en')seen.add(labels(p));
        if(p.mode==='quiz') {
          assert.equal(p.questions.length,5,day);
          for(const q of p.questions) {
            assert.notEqual(q.prompt,undefined);
            assert.equal(new Set(q.options.map(labels)).size,4,labels(q));
            assert.equal(labels(q.options[q.correct]),labels(q.answer));
          }
        } else if(p.mode==='mark'){
          assert.ok(p.answer.length>0);
          assert.equal(new Set(p.answer).size,p.answer.length);
          assert.ok(p.answer.every(i=>i>=0&&i<p.tiles.length));
        } else if(p.mode==='mosaic'){
          assert.ok(p.givens.filter(x=>x<0).length>=10,day);
          assert.deepEqual(mosaicSolutions(p.givens),[p.answer]);
          assert.ok(deepSolved(p,{fill:p.answer}));
          assert.equal(deepSolved(p,{fill:p.givens}),false);
        } else if(p.mode==='switches'){
          assert.deepEqual(applySwitches(p.source,p.rows,p.cols),p.target);
          assert.ok(deepSolved(p,{rows:p.rows,cols:p.cols}));
          const rows=p.rows.map(x=>!x),cols=p.cols.map(x=>!x);
          assert.deepEqual(applySwitches(p.source,rows,cols),p.target);
          assert.equal(deepSolved(p,{rows,cols}),false);
        } else if(p.mode==='garden'){
          assert.equal(bestFence(p).cost,p.best);
          assert.ok(Number.isFinite(p.best)&&p.answer.length>=6,day);
          assert.ok(deepSolved(p,{cells:p.answer}));
          assert.equal(deepSolved(p,{cells:[...p.answer,p.rocks[0]]}),false);
        } else if(p.mode==='relays'){
          assert.equal(relayOptions(p)[0].radius,p.best);
          assert.ok(deepSolved(p,{cells:p.answer}));
          assert.equal(deepSolved(p,{cells:[p.answer[0],p.answer[0]]}),false);
        } else if(p.mode==='ring'){
          assert.ok(p.alternates.length>=2&&p.alternates.length<=4,day);
          assert.deepEqual(ringSolutions(p.tiles),p.alternates);
          assert.ok(deepSolved(p,{order:p.answer}));
          assert.ok(deepSolved(p,{order:[p.answer[0],...p.answer.slice(1).reverse()]}));
          assert.equal(deepSolved(p,{order:[...p.answer,p.answer[0]]}),false);
        } else if(p.mode==='order'){
          assert.equal(p.answer.length,p.labels.length);
          assert.equal(new Set(p.answer).size,p.answer.length);
          assert.equal(new Set(p.labels.map(labels)).size,p.labels.length);
        } else {
          let from=p.start;
          for(const move of p.path){
            assert.ok(legalMoves(p,from).some(m=>m.click===move.click&&m.to===move.to),day);
            from=move.to;
          }
          assert.notEqual(p.start,p.end);
          assert.equal(from,p.end,day);
          let frontier=new Set([p.start]);
          for(let j=0;j<p.path.length;j++){
            assert.ok(!frontier.has(p.end),'The listed route must be shortest');
            frontier=new Set([...frontier].flatMap(i=>legalMoves(p,i).map(m=>m.to)));
          }
        }
      }
    }
    assert.ok(seen.size>=110,game.id+' repeated '+(120-seen.size)+' rounds');
    for(const lang of ['en','is']){
      assert.ok(existsSync(new URL('../('+lang+')'+game.routes[lang]+'page.js',import.meta.url)));
    }
    assert.ok(existsSync(new URL('../../public/game-art/'+game.id+'.svg',import.meta.url)));
  });
}

