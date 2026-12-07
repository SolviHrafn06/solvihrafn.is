'use client';
import {useEffect,useRef,useState} from 'react';
import {useCopy} from '../site-locale';
import {FIELD,BRUSHES,freshField,ink,strokeInk,stepField} from './battle-live-engine.mjs';
import {GiveUp} from '../daily-ui';
import {DAILY_INK,dailyOutcome,snapshot as clone} from './battle-daily.mjs';
import './battle-live.css';

const colors={red:{solid:'#b95148',dark:'#813831',pale:'#edb1a4'},blue:{solid:'#386b96',dark:'#2b4f70',pale:'#acc8df'}};
const radiusRange=[7,74];
function circle(ctx,x,y,r,fill){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();}
function layer(width,height){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  return canvas.getContext('2d',{alpha:width!==FIELD.w});
}
function drawGround(ctx,w){
  const {w:width,h:height}=FIELD;
  ctx.fillStyle='#f3ebd7';ctx.fillRect(0,0,width,height);
  ctx.fillStyle='#bba47c3b';
  for(let y=14;y<height;y+=24)for(let x=14;x<width;x+=24)ctx.fillRect(x,y,1.4,1.4);
  for(const o of w.terrain){
    const r=BRUSHES[o.kind].r;
    ctx.save();ctx.translate(o.x,o.y);
    if(o.kind==='stone'){
      ctx.beginPath();ctx.moveTo(-r*.93,r*.5);ctx.lineTo(-r*.61,-r*.58);ctx.lineTo(r*.44,-r*.86);ctx.lineTo(r*.98,-r*.08);ctx.lineTo(r*.68,r*.65);ctx.closePath();
      ctx.fillStyle='#a29682';ctx.fill();ctx.strokeStyle='#796d5e';ctx.lineWidth=1.4;ctx.stroke();
      ctx.beginPath();ctx.moveTo(-r*.68,r*.08);ctx.lineTo(-r*.4,-r*.39);ctx.lineTo(r*.37,-r*.61);ctx.strokeStyle='#d1c5ac';ctx.stroke();
    }else if(o.kind==='grove'){
      circle(ctx,-4,3,r*.65,'#6c815a');circle(ctx,3,-3,r*.75,'#879b69');circle(ctx,-2,-4,r*.36,'#a9b182');
    }else{
      circle(ctx,0,0,r,'#a4c2c9');ctx.beginPath();ctx.moveTo(-8,0);ctx.quadraticCurveTo(-4,-4,0,0);ctx.quadraticCurveTo(4,4,8,0);ctx.strokeStyle='#dbe8de';ctx.lineWidth=1.3;ctx.stroke();
    }
    ctx.restore();
  }
}
function draw(ctx,w,guide,cache){
  if(cache.terrain!==w.terrain||cache.terrainCount!==w.terrain.length){
    drawGround(cache.ground,w);
    cache.terrain=w.terrain;cache.terrainCount=w.terrain.length;
  }
  ctx.drawImage(cache.ground.canvas,0,0);
  for(const e of w.effects){
    const p=(w.now-e.start)/e.life,c=colors[e.team];
    ctx.save();ctx.globalAlpha=Math.max(0,1-p);
    if(e.long){
      ctx.beginPath();ctx.moveTo(e.x+(e.tx-e.x)*Math.max(0,p-.23),e.y+(e.ty-e.y)*Math.max(0,p-.23));
      ctx.lineTo(e.x+(e.tx-e.x)*Math.min(1,p+.13),e.y+(e.ty-e.y)*Math.min(1,p+.13));ctx.strokeStyle=c.dark;ctx.lineWidth=2.6;ctx.lineCap='round';ctx.stroke();
    }else{ctx.beginPath();ctx.arc(e.tx,e.ty,3+p*9,0,Math.PI*2);ctx.strokeStyle=c.dark;ctx.lineWidth=1.7;ctx.stroke();}
    ctx.restore();
  }
  for(const u of w.bodies){
    const t=BRUSHES[u.kind],c=colors[u.team],r=t.r;
    ctx.save();ctx.translate(u.x,u.y);ctx.rotate(u.angle);
    const key=u.team+u.kind;
    let sprite=cache.sprites.get(key);
    if(!sprite){sprite=makeSprite(u.kind,c);cache.sprites.set(key,sprite);}
    ctx.drawImage(sprite,-18,-18,36,36);
    ctx.restore();
    if(u.hp<t.hp&&u.kind!=='dash'){ctx.fillStyle='#66594c50';ctx.fillRect(u.x-r,u.y-r-4,2*r,2);ctx.fillStyle=c.solid;ctx.fillRect(u.x-r,u.y-r-4,2*r*u.hp/t.hp,2);}
  }
  if(guide){
   ctx.beginPath();ctx.arc(guide.x,guide.y,guide.radius,0,Math.PI*2);ctx.lineWidth=1.7;ctx.strokeStyle=guide.tone;ctx.setLineDash([5,3]);ctx.stroke();ctx.setLineDash([]);
   circle(ctx,guide.x,guide.y,2,guide.tone);
  }
}
function makeSprite(kind,c){
  const ctx=layer(72,72),r=BRUSHES[kind].r;
  ctx.translate(36,36);ctx.scale(2,2);
    circle(ctx,0,1.8,r+.9,'#362a222d');
    ctx.beginPath();
    if(kind==='guard'){ctx.moveTo(-r,-r);ctx.lineTo(r*.55,-r);ctx.lineTo(r,.0);ctx.lineTo(r*.55,r);ctx.lineTo(-r,r);ctx.closePath();}
    else if(kind==='bolt'||kind==='wisp'){ctx.moveTo(r*1.1,0);ctx.lineTo(0,r);ctx.lineTo(-r,0);ctx.lineTo(0,-r);ctx.closePath();}
    else if(kind==='ram'){ctx.moveTo(r,0);ctx.lineTo(-r*.72,r*.81);ctx.lineTo(-r*.45,0);ctx.lineTo(-r*.72,-r*.81);ctx.closePath();}
    else ctx.arc(0,0,r,0,Math.PI*2);
    ctx.fillStyle=c.solid;ctx.strokeStyle=c.dark;ctx.lineWidth=1.15;ctx.fill();ctx.stroke();
    circle(ctx,r*.27,-r*.14,kind==='ogre'?2:1.25,'#fff0cd');
  return ctx.canvas;
}
const brushNames={
 dash:['Skáti','Scout','●'],guard:['Skjöldur','Shield','⬟'],bolt:['Neisti','Spark','◆'],
 ram:['Hrútur','Ram','▲'],wisp:['Vættur','Wisp','✦'],ogre:['Tröll','Troll','⬢'],
 stone:['Steinar','Rocks','◇'],grove:['Tré','Trees','♠'],pool:['Tjörn','Pond','≈'],
};
const categories=[['crew','Lið','Crew','dash'],['wild','Verur','Creatures','ram'],['terrain','Landslag','Terrain','stone']];
export default function LiveInk({active,match}){
  const t=useCopy();const [team,setTeam]=useState('red'),[tool,setTool]=useState('dash'),[group,setGroup]=useState('crew');
  const [radius,setRadius]=useState(21),[paused,setPaused]=useState(false),[muted,setMuted]=useState(true),[options,setOptions]=useState(false),[speed,setSpeed]=useState(1),[full,setFull]=useState(false);
  const [totals,setTotals]=useState([0,0,0,DAILY_INK]),[canUndo,setCanUndo]=useState(false);
  const shell=useRef(null),world=useRef(null),canvas=useRef(null),pointer=useRef(null),guide=useRef(null),was=useRef(null),history=useRef([]),sound=useRef(null),lastSound=useRef(0),settings=useRef({});
  if(!world.current)world.current=match?.initial??freshField();
  const locked=Boolean(match?.result);
  const extraId=match?'ink-extra-daily':'ink-extra-sandbox';
  settings.current={team,tool,radius,paused,speed,muted,active,match};
  function note(){
    if(settings.current.muted||!sound.current||performance.now()-lastSound.current<120)return;
    const ac=sound.current;lastSound.current=performance.now();
    try{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(196,ac.currentTime);o.frequency.exponentialRampToValueAtTime(86,ac.currentTime+.045);g.gain.setValueAtTime(.036,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.055);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.06);}catch{}
  }
  useEffect(()=>{
    const surface=canvas.current,ctx=surface.getContext('2d',{alpha:false});
    let frame,prior=0,painted=0,stamp=0,lag=0,previous='';
    let lastWorld,lastGuide,lastRadius,lastTone,lastBodies,lastTerrain,lastBodyCount,lastTerrainCount,lastTime;
    const cache={ground:layer(FIELD.w,FIELD.h),sprites:new Map()};
    const wheel=e=>{e.preventDefault();setRadius(r=>Math.min(radiusRange[1],Math.max(radiusRange[0],r+(e.deltaY<0?4:-4))));};
    const syncFull=()=>setFull(document.fullscreenElement===shell.current);
    surface.addEventListener('wheel',wheel,{passive:false});document.addEventListener('fullscreenchange',syncFull);
    const loop=now=>{
      const o=settings.current,dt=prior?Math.min(50,now-prior)/1000:0;prior=now;
      if(!o.active){lag=0;frame=requestAnimationFrame(loop);return;}
      const w=world.current;
      if(!o.paused&&!o.match?.result){
        const live=w.effects.length||!w.bodies.every(u=>u.team===w.bodies[0].team);
        if(live){
          // Don't let a slow frame build up an ever-growing queue of simulation work.
          lag=Math.min(.08,lag+dt*o.speed);let hit=0;
          const started=performance.now();
          while(lag>=1/50){
            hit+=stepField(w,1/50);lag-=1/50;
            if(o.match&&dailyOutcome(w))break;
            if(performance.now()-started>=9)break;
          }
          if(hit)note();
        }else lag=0;
      }else lag=0;
      const result=o.match&&!o.match.result&&!pointer.current?dailyOutcome(w):null;
      if(result){
        // Apply game over immediately even if React hasn't painted the result yet.
        settings.current={...o,match:{...o.match,result}};
        o.match.save(clone(w),result);
      }
      const point=o.match?.result||result?null:guide.current,tone=(pointer.current?.kind??o.tool)==='erase'?'#625447':colors[o.team].dark;
      if(now-painted>13&&(lastWorld!==w||lastGuide!==point||lastRadius!==o.radius||lastTone!==tone||
        lastBodies!==w.bodies||lastTerrain!==w.terrain||lastBodyCount!==w.bodies.length||
        lastTerrainCount!==w.terrain.length||lastTime!==w.now)){
        draw(ctx,w,point?{...point,radius:o.radius,tone}:null,cache);painted=now;
        lastWorld=w;lastGuide=point;lastRadius=o.radius;lastTone=tone;
        lastBodies=w.bodies;lastTerrain=w.terrain;lastBodyCount=w.bodies.length;lastTerrainCount=w.terrain.length;lastTime=w.now;
      }
      if(now-stamp>115){
        let red=0;for(const u of w.bodies)if(u.team==='red')red++;
        const next=[red,w.bodies.length-red,w.terrain.length,w.inkLeft],key=next.join('/');
        if(key!==previous){setTotals(next);previous=key;}stamp=now;
      }
      frame=requestAnimationFrame(loop);
    };
    frame=requestAnimationFrame(loop);
    return ()=>{cancelAnimationFrame(frame);surface.removeEventListener('wheel',wheel);document.removeEventListener('fullscreenchange',syncFull);sound.current?.close().catch(()=>{});};
  },[]);
  function remember(){
    history.current=[...history.current,clone(world.current)].slice(-12);setCanUndo(true);
  }
  function undo(){
    if(locked)return;
    const last=history.current.pop();if(!last)return;
    world.current=last;setCanUndo(history.current.length>0);setPaused(true);match?.save(clone(last));
  }
  function clear(){
    if(match){
      if(locked&&match.result!=='lost')return;
      if(locked){history.current=[];setCanUndo(false);setPaused(false);}else remember();
      world.current=match.reset();
      match.save(clone(world.current));return;
    }
    if(!world.current.bodies.length&&!world.current.terrain.length)return;
    remember();world.current=freshField();
  }
  function giveUp(){
    pointer.current=null;was.current=null;guide.current=null;
    world.current=match.solution();
    match.save(null,'given-up');
  }
  function toggleSound(){
    if(muted){
      try{const Audio=window.AudioContext||window.webkitAudioContext;if(Audio){sound.current??=new Audio();sound.current.resume().catch(()=>{});}}catch{}
    }
    setMuted(!muted);
  }
  const coords=e=>{const b=canvas.current.getBoundingClientRect();return {x:Math.min(FIELD.w,Math.max(0,(e.clientX-b.left)*FIELD.w/b.width)),y:Math.min(FIELD.h,Math.max(0,(e.clientY-b.top)*FIELD.h/b.height))};};
  function down(e){
    if(locked||pointer.current||e.button===1||e.button>2)return;
    e.preventDefault();canvas.current.focus({preventScroll:true});remember();
    const at=coords(e),kind=e.button===2?'erase':tool;
    pointer.current={id:e.pointerId,kind,team};guide.current=at;was.current=at;
    canvas.current.setPointerCapture(e.pointerId);
    ink(world.current,at.x,at.y,radius,kind,team);
  }
  function move(e){
    const at=coords(e);guide.current=at;const p=pointer.current;
    if(!p||p.id!==e.pointerId)return;
    strokeInk(world.current,was.current,at,radius,p.kind,p.team);was.current=at;
  }
  function up(e){
    if(pointer.current?.id!==e.pointerId)return;
    pointer.current=null;was.current=null;if(e.pointerType!=='mouse')guide.current=null;
    if(match){const w=world.current;match.save(clone(w),dailyOutcome(w));}
  }
  function keys(e){
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const key=e.key.toLowerCase();
    if(key==='tab'){if(!e.shiftKey)setOptions(true);return;}
    if(key==='escape'){canvas.current.blur();return;}
    if([' ','m','c','1','2','e','enter','arrowup','arrowdown','arrowleft','arrowright'].includes(key))e.preventDefault();
    if(locked&&key!=='m')return;
    if(key===' ')setPaused(p=>!p);
    if(key==='m')toggleSound();
    if(key==='c')clear();
    if(!match&&(key==='1'||key==='2'))setTeam(key==='1'?'red':'blue');
    if(key==='e')setTool(o=>o==='erase'?categories.find(x=>x[0]===group)[3]:'erase');
    const dir={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}[key];
    const p=guide.current??{x:FIELD.w/2,y:FIELD.h/2};
    if(dir)guide.current={x:Math.max(0,Math.min(FIELD.w,p.x+dir[0]*14)),y:Math.max(0,Math.min(FIELD.h,p.y+dir[1]*14))};
    if(key==='enter'){remember();ink(world.current,p.x,p.y,radius,tool,team);guide.current=p;match?.save(clone(world.current));}
  }
  return <section ref={shell} className="ink-live" aria-label={match?t('Þraut dagsins','Daily battlefield'):t('Frjáls bardagi','Live drawing sandbox')}>
    <div className="ink-live-bar">
      <div className="ink-live-teams" aria-label={match?t('Liðin','Teams'):t('Litur pensils','Brush team')}>{['red','blue'].map((color,i)=>{
        const label=i?t('Blátt lið','Blue team'):t('Rautt lið','Red team');
        const content=<><i aria-hidden="true"/><span>{label}</span><strong>{totals[i]}</strong></>;
        return match?<span key={color} className="ink-team" data-color={color}>{content}</span>:
          <button type="button" key={color} className="ink-team" data-color={color} aria-pressed={team===color} onClick={()=>setTeam(color)}>{content}</button>;
      })}</div>
      {match&&!locked&&<span className="ink-daily-budget" title={t('Hver eining eða hindrun kostar eitt blek.','Each unit or terrain piece costs one ink.')}>{totals[3]??DAILY_INK}/{DAILY_INK} {t('blek','ink')}</span>}
      <button type="button" className="ink-pause" disabled={locked} aria-pressed={paused} onClick={()=>setPaused(v=>!v)}><span aria-hidden="true">{paused?'▶':'Ⅱ'}</span> {paused?t('Halda áfram','Resume'):t('Gera hlé','Pause')}</button>
    </div>
    <div className="ink-live-field" data-paused={paused}>
      <canvas ref={canvas} width={FIELD.w} height={FIELD.h} tabIndex={0} aria-label={t('Bardagavöllur. Notaðu örvarnar til að færa pensilinn og Enter til að teikna. Bil gerir hlé.','Battlefield. Use arrow keys to move the brush and Enter to paint. Space pauses.')}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up} onPointerLeave={()=>{if(!pointer.current)guide.current=null;}} onContextMenu={e=>e.preventDefault()} onKeyDown={keys}/>
      {!match&&!totals.some(Boolean)&&<div className="ink-canvas-hint" aria-hidden="true"><strong>{t('Teiknaðu bæði liðin','Draw both teams')}</strong><span>{t('Dragðu pensilinn yfir völlinn til að byrja.','Drag the brush across the field to start.')}</span></div>}
      {paused&&!locked&&<span className="ink-paused-label">{t('Í hléi','Paused')}</span>}
    </div>
    {!locked&&<div className="ink-live-dock">
      <div className="ink-brush-strip">
        <div className="ink-brush-tabs" aria-label={t('Flokkar pensla','Brush categories')}>{categories.map(([k,is,en,first])=><button key={k} type="button" aria-pressed={group===k} onClick={()=>{setGroup(k);setTool(first);}}>{t(is,en)}</button>)}</div>
        <div className="ink-brushes" aria-label={t('Penslar','Brushes')}>
          {Object.keys(BRUSHES).filter(k=>BRUSHES[k].group===group).map(k=><button key={k} type="button" aria-pressed={tool===k} onClick={()=>setTool(k)}><span aria-hidden="true">{brushNames[k][2]}</span>{t(brushNames[k][0],brushNames[k][1])}</button>)}
          <button type="button" aria-pressed={tool==='erase'} onClick={()=>setTool('erase')}><span aria-hidden="true">⟐</span>{t('Strokleður','Eraser')}</button>
        </div>
      </div>
      <div className="ink-live-controls">
        <label className="ink-radius">{t('Pensill','Brush size')}<input type="range" min={radiusRange[0]} max={radiusRange[1]} value={radius} onChange={e=>setRadius(Number(e.target.value))}/><output>{radius}</output></label>
        <div className="ink-live-actions">
          <button type="button" onClick={undo} disabled={!canUndo}>{t('Afturkalla','Undo')}</button>
          <button type="button" onClick={clear} disabled={match?(totals[3]??DAILY_INK)===DAILY_INK:!totals.some(Boolean)}>{match?t('Byrja aftur','Restart'):t('Hreinsa','Clear')}</button>
          <button type="button" aria-expanded={options} aria-controls={extraId} onClick={()=>setOptions(v=>!v)}>{t('Meira','More')}</button>
        </div>
      </div>
      {options&&<div className="ink-more" id={extraId}>
        <label>{t('Hraði','Speed')} <select value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value=".5">0.5×</option><option value="1">1×</option><option value="2">2×</option></select></label>
        <button type="button" aria-pressed={!muted} onClick={toggleSound}>{muted?t('Kveikja á hljóði','Unmute'):t('Slökkva á hljóði','Mute')}</button>
        <button type="button" onClick={()=>{const el=shell.current;if(document.fullscreenElement===el)document.exitFullscreen?.().catch(()=>{});else el.requestFullscreen?.().catch(()=>{});}}>{full?t('Loka skjáfylli','Exit fullscreen'):t('Skjáfylli','Fullscreen')}</button>
        <span>{totals[0]+totals[1]} {t('einingar','units')}</span>
      </div>}
    </div>}
    {match&&<div className="ink-daily-footer">
      <p role="status">{match.result==='won'?t('Rautt lið vann!','Red team wins!'):
        match.result==='lost'?t('Það gekk ekki í þetta sinn. Prófaðu aftur.','That didn’t work. Try another setup.'):
        match.result==='given-up'?t('Ein leið til að vinna: settu skildi fremst og neista þar fyrir aftan.','One way to win: put shields in front and sparks behind them.'):
        t('Teiknaðu rauða liðið og sigraðu bláa liðið. Hver eining og hindrun kostar eitt blek.','Draw the red team and defeat blue. Each unit or terrain piece costs one ink.')}</p>
      {!locked&&<GiveUp onConfirm={giveUp}/>}
      {match.result==='lost'&&<button type="button" onClick={clear}>{t('Reyna aftur','Try again')}</button>}
    </div>}
    {!locked&&<p className="ink-shortcuts">{t('Dragðu til að teikna · Hægri músarhnappur strokar út · Skroll stillir pensil · Bil gerir hlé','Drag to paint · Right-drag to erase · Scroll to resize · Space to pause')}</p>}
  </section>;
}

