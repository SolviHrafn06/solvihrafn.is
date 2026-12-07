'use client';

import {useEffect,useMemo,useRef,useState} from 'react';
import {useCopy,useLocale} from '../site-locale';
import {useDailyRound} from '../daily-fifty/shared';
import {GiveUp} from '../daily-ui';
import {
  OPENING_CASH,SESSION_MS,TICK_MS,CLOSE_TICK,companies,marketFor,tickAt,newPortfolio,
  buySize,sellSize,trade,equity,closePortfolio,buyAndHold,
} from './market.mjs';
import './market.css';

const BEST_KEY='market-rush:daily-best:v1';
const signed=(value,text)=>value>0?'+'+text:text;
const sign=value=>value<0?'down':value>0?'up':'flat';
const clock=ms=>{
  const seconds=Math.ceil(ms/1000);
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
};

function Sparkline({points,color,big=false}){
  const width=big?600:100,height=big?154:36;
  const lo=Math.min(...points),hi=Math.max(...points),span=Math.max(1,hi-lo);
  const xy=points.map((p,i)=>[i/(Math.max(1,points.length-1))*width,height-7-(p-lo)/span*(height-14)]);
  const path=xy.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ');
  return <svg className={big?'market-big-line':'market-mini-line'} viewBox={'0 0 '+width+' '+height} preserveAspectRatio="none" aria-hidden="true">
    {big&&[.25,.5,.75].map(y=><path key={y} d={'M0 '+height*y+'H'+width} stroke="currentColor" strokeOpacity=".16" vectorEffect="non-scaling-stroke"/>)}
    {big&&points.length>1&&<path d={path+'L'+width+' '+height+'H0Z'} fill={color} opacity=".13"/>}
    {points.length===1?<path d={'M0 '+(height-7)+'H'+width} stroke={color} strokeWidth="2"/>:<path d={path} stroke={color} strokeWidth="2" fill="none" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>}
  </svg>;
}

export default function MarketRush({id,day}){
  const t=useCopy(),locale=useLocale();
  const {ready,value:daily,status,save}=useDailyRound(id,day,null);
  const [now,setNow]=useState(0),[selected,setSelected]=useState(0),[size,setSize]=useState(2);
  const [note,setNote]=useState(''),[best,setBest]=useState(null),[practice,setPractice]=useState(null);
  const current=practice??daily,casual=practice!==null;
  const latest=useRef(current);
  const ledger=useRef(null);
  useEffect(()=>{latest.current=current;},[current]);
  const series=useMemo(()=>marketFor(current?.seed??day),[current?.seed,day]);
  const live=ready&&current?.startedAt!=null&&current.closedTick===null;
  const mark=live?Math.max(now,current.startedAt):now;
  const tick=current?.startedAt!=null?(current.closedTick??tickAt(current.startedAt,mark)):0;
  const quotes=series.rows[tick];
  const remaining=live?Math.max(0,SESSION_MS-(mark-current.startedAt)):SESSION_MS;
  const money=(cents)=>new Intl.NumberFormat(locale==='is'?'is-IS':'en-US',{style:'currency',currency:'USD',currencyDisplay:'narrowSymbol'}).format(cents/100);
  const per=(bp)=>signed(bp,new Intl.NumberFormat(locale==='is'?'is-IS':'en-US',{style:'percent',minimumFractionDigits:1,maximumFractionDigits:1}).format(bp/10_000));

  useEffect(()=>{
    try {
      const n=Number(localStorage.getItem(BEST_KEY));
      if(n>0)setBest(n);
    }catch{}
  },[]);
  useEffect(()=>{
    if(!live)return;
    const update=()=>setNow(Date.now());
    update();
    const timer=setInterval(update,180);
    window.addEventListener('focus',update);
    document.addEventListener('visibilitychange',update);
    return ()=>{clearInterval(timer);window.removeEventListener('focus',update);document.removeEventListener('visibilitychange',update);};
  },[live]);
  useEffect(()=>{
    if(!live||tick!==CLOSE_TICK||ledger.current===current?.startedAt)return;
    ledger.current=current.startedAt;
    const final=closePortfolio(latest.current,series,CLOSE_TICK);
    if(casual)setPractice(final);
    else {
      save(final,'solved');
      setBest(prev=>{
        let stored=0;
        try{stored=Number(localStorage.getItem(BEST_KEY))||0;}catch{}
        const high=Math.max(prev??0,stored,final.final);
        try{localStorage.setItem(BEST_KEY,String(high));}catch{}
        return high;
      });
    }
  },[live,tick,series,casual,current,save]);

  if(!ready)return <p role="status">{t('Hleð markaðnum…','Loading the market…')}</p>;

  function start(casualRound=false){
    const time=Date.now();
    const seed=casualRound?day+':practice:'+time:day;
    const next=newPortfolio(time,seed);
    ledger.current=null; latest.current=next; setNow(time); setSelected(0); setNote('');
    if(casualRound)setPractice(next);else save(next);
  }
  function place(side){
    const time=Date.now(),before=latest.current;
    const next=trade(before,series,time,side,selected,size);
    if(!next){setNow(time);setNote(t('Viðskiptin gengu ekki í gegn. Athugaðu stöðuna eða tímann.','Trade not placed. Check your balance or the clock.'));return;}
    latest.current=next;
    if(casual)setPractice(next);else save(next);
    const fill=next.journal[0];
    setNow(time);
    setNote((side==='buy'?t('Keypt:','Bought:'):t('Selt:','Sold:'))+' '+fill.qty+' '+companies[selected].ticker+' @ '+money(fill.price));
  }
  function finishEarly(){
    const nowTick=tickAt(current.startedAt,Date.now()),final=closePortfolio(latest.current,series,nowTick);
    if(casual)setPractice(final);else save(final,nowTick===CLOSE_TICK?'solved':'ended');
    setNote('');
  }

  if(!current)return <section className="market-shell market-lobby">
    <p className="market-kicker">{t('Hlutabréf dagsins','Daily market')}</p>
    <h2>{t('1.000 dalir. Fimm mínútur.','$1,000. Five minutes.')}</h2>
    <p>{t('Kauptu og seldu í fimm uppspunnum fyrirtækjum. Fylgstu með fréttunum: verðið breytist á 2,5 sekúndna fresti og frétt getur hrint því af stað.','Buy and sell shares in five made-up companies. Prices move every 2.5 seconds, and a headline can send a stock running.')}</p>
    <div className="market-lobby-tape" aria-hidden="true">{companies.map(stock=><span key={stock.ticker} style={{color:stock.color}}>{stock.ticker}</span>)}</div>
    <p className="market-fine">{t('Allir fá sama markað dagsins. Klukkan heldur áfram þótt þú lokir síðunni. Þetta er leikur, ekki raunverulegir peningar.','Everyone gets the same daily market. The clock keeps going if you leave the page. Fictional prices and money only.')}</p>
    <button className="market-button market-primary" onClick={()=>start()}>{t('Hefja viðskipti','Open the market')}</button>
  </section>;

  const total=equity(current,quotes),result=total-OPENING_CASH;
  const finished=current.closedTick!==null;
  if(finished){
    const values=buyAndHold(series,tick);
    const winner=values.reduce((lead,n,i)=>n>values[lead]?i:lead,0);
    return <section className="market-shell market-results">
      <p className="market-kicker">{casual?t('Æfingu lokið','Practice complete'):status==='ended'?t('Þú lokaðir fyrr','You closed early'):t('Markaðurinn er lokaður','Market closed')}</p>
      <h2>{money(current.final)}</h2>
      <span className="market-score" data-trend={sign(result)}>{per(result)} · {signed(result,money(result))}</span>
      <p className="market-fine">{t('Allar stöður gerðar upp á lokaverði að frádregnum sölukostnaði.','All positions valued at their closing quotes, after sell fees.')}</p>
      <dl className="market-result-grid">
        <div><dt>{t('Viðskipti','Trades')}</dt><dd>{current.trades}</dd></div>
        <div><dt>{t('Besta kaup og hald','Best buy-and-hold')}</dt><dd>{companies[winner].ticker} <small data-trend={sign(values[winner]-OPENING_CASH)}>{per(values[winner]-OPENING_CASH)}</small></dd></div>
        <div><dt>{t('Daglegt met í þessum vafra','Daily best on this browser')}</dt><dd>{best===null?'—':money(best)}</dd></div>
      </dl>
      <div className="market-end-buttons">
        <button className="market-button market-primary" onClick={()=>start(true)}>{t('Prófa nýjan æfingamarkað','Play a new practice market')}</button>
        {casual&&<button className="market-button" onClick={()=>setPractice(null)}>{t('Niðurstaða dagsins','Daily result')}</button>}
      </div>
    </section>;
  }
  const active=companies[selected],history=series.rows.slice(Math.max(0,tick-20),tick+1);
  const news=series.headlines.filter(event=>event.at<=tick).reverse().slice(0,3);
  const first=series.rows[0];
  const max=buySize(current.cash,quotes[selected],size),salable=sellSize(current.holdings[selected],size);
  return <section className="market-shell">
    <p className="market-kicker">{casual?t('Æfingamarkaður','Practice market'):t('Markaður dagsins','Daily market')} <small>{t('Leikpeningar','Play money')}</small></p>
    <dl className="market-summary">
      <div><dt>{t('Verðmæti','Portfolio')}</dt><dd>{money(total)}</dd><small data-trend={sign(result)}>{per(result)}</small></div>
      <div><dt>{t('Laust fé','Cash')}</dt><dd>{money(current.cash)}</dd></div>
      <div data-urgent={remaining<=30_000}><dt>{t('Tími eftir','Time left')}</dt><dd aria-live="off">{clock(remaining)}</dd></div>
    </dl>
    <div className="market-time-track"><div style={{width:(remaining/SESSION_MS*100)+'%'}}/></div>
    <div className="market-layout">
      <div>
        <div className="market-watch" aria-label={t('Hlutabréf','Stocks')}>
          {companies.map((stock,i)=>{
            const delta=Math.round((quotes[i]/first[i]-1)*10_000);
            return <button key={stock.ticker} className="market-ticker" type="button" aria-pressed={selected===i} onClick={()=>{setSelected(i);setNote('');}}>
              <span><b style={{color:stock.color}}>{stock.ticker}</b><small>{stock.sector[locale]}</small></span>
              <Sparkline points={history.map(row=>row[i])} color={stock.color}/>
              <span className="market-quote"><b>{money(quotes[i])}</b><small data-trend={sign(delta)}>{per(delta)}</small></span>
            </button>;
          })}
        </div>
        <div className="market-chart">
          <div><strong>{active.name}</strong><span>{money(quotes[selected])}</span></div>
          <Sparkline points={history.map(row=>row[selected])} color={active.color} big/>
          <small>{t('Síðustu 50 sekúndur','Last 50 seconds')}</small>
        </div>
      </div>
      <div className="market-side">
        <section className="market-ticket" aria-label={t('Viðskipti','Trade')}>
          <div className="market-ticket-title"><b style={{color:active.color}}>{active.ticker}</b><span>{t('Í eigu: ','You own: ')}{current.holdings[selected]}</span></div>
          <div className="market-size" role="group" aria-label={t('Hlutfall lauss fjár eða bréfa','Share of cash or holdings')}>
            {[4,2,1].map((slice)=><button type="button" key={slice} className="market-button" aria-pressed={slice===size} onClick={()=>setSize(slice)}>{slice===1?t('Allt','Max'):100/slice+'%'}</button>)}
          </div>
          <div className="market-trade-buttons">
            <button type="button" className="market-button market-primary" disabled={!max||tick>=CLOSE_TICK} onClick={()=>place('buy')}>{t('Kaupa','Buy')} {max||''}</button>
            <button type="button" className="market-button market-sell" disabled={!salable||tick>=CLOSE_TICK} onClick={()=>place('sell')}>{t('Selja','Sell')} {salable||''}</button>
          </div>
          <small>{t('0,25% gjald í hverjum viðskiptum.','0.25% fee per trade.')}</small>
          <p className="market-receipt" role="status">{note||' '}</p>
        </section>
        <aside className="market-news" aria-label={t('Markaðsfréttir','Market news')}>
          <h2>{t('Fréttir','News wire')}</h2>
          <div aria-live="polite">{news.length?news.map((event)=><p key={event.at}>
            <time>{clock(SESSION_MS-event.at*TICK_MS)}</time> <b style={{color:companies[event.index].color}}>{companies[event.index].ticker}</b> <span>{event.text[locale]}</span>
          </p>):<p>{t('Engar fréttir enn.','No headlines yet.')}</p>}</div>
        </aside>
      </div>
    </div>
    <details className="market-log"><summary>{t('Viðskiptasaga','Trade history')} ({current.trades})</summary>
      {current.journal.length?<ol>{current.journal.map((fill,i)=><li key={i}>{clock(SESSION_MS-fill.tick*TICK_MS)} · {fill.side==='buy'?t('Keypt','Bought'):t('Selt','Sold')} {fill.qty} {companies[fill.index].ticker} @ {money(fill.price)}</li>)}</ol>:<p>{t('Engin viðskipti enn.','No trades yet.')}</p>}
    </details>
    <GiveUp description={t('Þú gerir upp á núverandi verði. Niðurstaðan telur ekki sem kláraður leikur dagsins.','Your portfolio will settle at current prices. This won’t count as finishing the daily round.')} onConfirm={finishEarly}/>
  </section>;
}

