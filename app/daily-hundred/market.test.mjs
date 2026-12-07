import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OPENING_CASH,SESSION_MS,TICK_MS,CLOSE_TICK,companies,marketFor,tickAt,newPortfolio,
  fee,maxBuy,buySize,sellSize,trade,equity,closePortfolio,buyAndHold,
} from './market.mjs';

test('same daily market and prices for everyone, with a new schedule the next day',()=>{
  const a=marketFor('2026-12-07');
  assert.deepEqual(a,marketFor('2026-12-07'));
  assert.notDeepEqual(a,marketFor('2026-12-08'));
  assert.equal(a.rows.length,121);
  assert.equal(a.headlines.length,9);
  assert.equal(new Set(a.headlines.map(e=>e.index)).size,companies.length);
  assert.ok(a.rows.every(row=>row.length===companies.length&&row.every(x=>Number.isInteger(x)&&x>=200)));
  assert.ok(a.rows.slice(1).every((row,i)=>row.some((v,j)=>v!==a.rows[i][j])));
});

test('exactly five minutes; elapsed time survives backgrounding and loading onto last quote',()=>{
  const then=100_000;
  assert.equal(tickAt(then,then-10),0);
  assert.equal(tickAt(then,then+TICK_MS-1),0);
  assert.equal(tickAt(then,then+TICK_MS),1);
  assert.equal(tickAt(then,then+SESSION_MS-1),CLOSE_TICK-1);
  assert.equal(tickAt(then,then+SESSION_MS),CLOSE_TICK);
  assert.equal(tickAt(then,then+100*SESSION_MS),CLOSE_TICK);
});

test('buys cannot overspend and sells cannot short; trade accounting uses the real tick and fees',()=>{
  const market=marketFor('2026-12-07'),then=1000,a=newPortfolio(then,'2026-12-07');
  assert.equal(trade(a,market,then,'sell',0),null);
  assert.equal(trade(a,market,then,'buy',-1),null);
  const b=trade(a,market,then+TICK_MS,'buy',0,1);
  const px=market.rows[1][0],qty=maxBuy(OPENING_CASH,px);
  assert.equal(b.holdings[0],qty);
  assert.equal(b.cash,OPENING_CASH-qty*px-fee(qty*px));
  assert.ok(b.cash>=0&&b.cash<px+fee(px));
  assert.equal(b.journal[0].tick,1);
  assert.equal(trade(b,market,then+TICK_MS,'buy',0,1),null);
  assert.equal(buySize(OPENING_CASH,px,2),maxBuy(OPENING_CASH/2,px));
  assert.equal(sellSize(1,4),1);
  const c=trade(b,market,then+TICK_MS*2,'sell',0,2);
  const gross=Math.ceil(qty/2)*market.rows[2][0];
  assert.equal(c.cash,b.cash+gross-fee(gross));
  assert.equal(c.holdings[0],Math.floor(qty/2));
  const d=trade(c,market,then+TICK_MS*2,'sell',0,1);
  assert.equal(d.holdings[0],0);
  assert.equal(trade(d,market,then+TICK_MS*2,'sell',0,1),null);
  assert.equal(d.trades,3);
});

test('a completed session settles all holdings exactly once; final quote is not tradable',()=>{
  const market=marketFor('2026-12-07'),then=1000,open=newPortfolio(then,'2026-12-07');
  const bought=trade(open,market,then,'buy',1);
  assert.equal(trade(bought,market,then+SESSION_MS,'sell',1),null);
  const final=closePortfolio(bought,market,CLOSE_TICK);
  assert.equal(final.final,equity(bought,market.rows[CLOSE_TICK]));
  assert.equal(final.final,buyAndHold(market,CLOSE_TICK)[1]);
  assert.equal(closePortfolio(final,market,1),final);
  assert.equal(trade(final,market,then,'sell',1),null);
  assert.deepEqual(JSON.parse(JSON.stringify(final)),final);
});

test('fictional headlines meaningfully move shares while other prices continue to shift',()=>{
  let correct=0,count=0;
  for(let i=0;i<80;i++){
    const market=marketFor('2027-'+i);
    for(const e of market.headlines){
      const before=market.rows[e.at][e.index],after=market.rows[e.at+e.length][e.index];
      if((after>before)===e.up)correct++;
      count++;
      assert.notEqual(after,before);
    }
  }
  assert.ok(correct/count>.88);
});

