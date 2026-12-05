'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { DailyShare, NextDaily } from '../daily-ui';
import { BALL, CUP, HEIGHT, WIDTH, challenge, inside, pullAim, shot } from './engine.mjs';

const today = () => new Date().toISOString().slice(0, 10);
const key = date => 'daily-game:putt:' + date;
const fresh = (hole, best = 0) => ({ status: best ? 'solved' : 'started', best, strokes: 0, point: hole.tee, finished: false });

function load(date) {
  const hole = challenge(date);
  try {
    const saved = JSON.parse(localStorage.getItem(key(date)));
    if (saved && Array.isArray(saved.point) && inside(saved.point, hole) &&
      Number.isSafeInteger(saved.strokes) && saved.strokes >= 0 && Number.isSafeInteger(saved.best) &&
      saved.best >= 0 && typeof saved.finished === 'boolean') return saved;
  } catch {}
  return fresh(hole);
}
function save(date, progress) {
  try { localStorage.setItem(key(date), JSON.stringify(progress)); } catch {}
}

export default function Golf() {
  const [day, setDay] = useState('');
  useEffect(() => {
    const update = () => setDay(today());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);
  return <section className="golf" aria-labelledby="golf-title">
    <header className="golf-header">
      <h1 id="golf-title">Pútt dagsins</h1>
      <p>Komdu boltanum í holuna í sem fæstum höggum.</p>
    </header>
    {day ? <Round date={day} key={day} /> : <p role="status">Sæki holu dagsins…</p>}
  </section>;
}

function Round({ date }) {
  const hole = challenge(date);
  const [game, setGame] = useState(() => load(date));
  const [point, move] = useState(game.point);
  const [angle, setAngle] = useState(0);
  const [power, setPower] = useState(52);
  const [pull, setPull] = useState(null);
  const [rolling, setRolling] = useState(false);
  const [controls, setControls] = useState(false);
  const board = useRef(null), frame = useRef(0), dragging = useRef(null), busy = useRef(false);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const aim = pull ?? (controls ? { angle, power } : null);
  const locked = game.finished || rolling;
  const heading = aim?.angle;
  const strength = aim?.power;
  const preview = useMemo(() => {
    if (locked || !strength || strength < 4 || heading === undefined) return [];
    const { frames } = shot(hole, game.point, heading, strength);
    const dots = [];
    let distance = 0, gap = 0;
    for (let i = 1; i < frames.length && distance < 128; i++) {
      const delta = Math.hypot(frames[i][0] - frames[i - 1][0], frames[i][1] - frames[i - 1][1]);
      distance += delta;
      gap += delta;
      if (gap >= 8 || i === frames.length - 1) {
        dots.push(frames[i]);
        gap = 0;
      }
    }
    return dots;
  }, [hole, game.point, locked, heading, strength]);

  function swing(heading, strength) {
    if (game.finished || busy.current || strength < 4) return;
    busy.current = true;
    const { frames, point: end, hit } = shot(hole, game.point, heading, strength);
    const strokes = game.strokes + 1;
    const best = hit ? Math.min(game.best || strokes, strokes) : game.best;
    const next = { strokes, best, point: end, finished: hit, status: best ? 'solved' : 'started' };
    save(date, next);
    const finish = () => {
      move(end);
      setGame(next);
      setRolling(false);
      busy.current = false;
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
    setRolling(true);
    const duration = Math.min(1550, Math.max(140, (frames.length - 1) * 7));
    let start;
    const animate = time => {
      start ??= time;
      const index = Math.min(frames.length - 1, Math.floor((time - start) * (frames.length - 1) / duration));
      if (index === frames.length - 1) return finish();
      move(frames[index]);
      frame.current = requestAnimationFrame(animate);
    };
    frame.current = requestAnimationFrame(animate);
  }

  function pointer(e) {
    const svg = board.current;
    const bounds = svg.getBoundingClientRect();
    return [
      (e.clientX - bounds.left) * WIDTH / bounds.width,
      (e.clientY - bounds.top) * HEIGHT / bounds.height,
    ];
  }
  function begin(e) {
    if (locked || busy.current || dragging.current !== null || e.button !== 0) return;
    dragging.current = { id: e.pointerId, start: pointer(e), screenX: e.clientX, screenY: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
    setPull({ angle: 0, power: 0 });
  }
  function update(e) {
    if (dragging.current?.id === e.pointerId) setPull(pullAim(dragging.current.start, pointer(e)));
  }
  function release(e, cancel = false) {
    if (dragging.current?.id !== e.pointerId) return;
    const { start, screenX, screenY } = dragging.current;
    dragging.current = null;
    setPull(null);
    if (!cancel && Math.hypot(e.clientX - screenX, e.clientY - screenY) >= (e.pointerType === 'touch' ? 8 : 4)) {
      const { angle, power } = pullAim(start, pointer(e));
      swing(angle, power);
    }
  }
  function reset() {
    if (busy.current) return;
    dragging.current = null;
    setPull(null);
    const next = fresh(hole, game.best);
    setGame(next);
    move(next.point);
    if (game.best || game.strokes) save(date, next);
  }
  return <>
    <div className="golf-top">
      <h2>{hole.name}</h2>
      <p><b>{game.strokes + Number(rolling)}</b> högg</p>
    </div>
    <div className="golf-course">
      <svg ref={board} viewBox={'0 0 ' + WIDTH + ' ' + HEIGHT} role="img" aria-label={'Golfvöllur: ' + hole.name}>
        <defs>
          <pattern id="putt-grass" width="36" height="36" patternUnits="userSpaceOnUse">
            <rect width="36" height="36" fill="#2a6948" /><rect width="18" height="36" fill="#ffffff" opacity=".05" />
          </pattern>
        </defs>
        <rect width={WIDTH} height={HEIGHT} fill="url(#putt-grass)" />
        <rect x="1" y="1" width={WIDTH-2} height={HEIGHT-2} rx="9" fill="none" stroke="#163a2b" strokeWidth="4" />
        {hole.walls.map((w, i) => <g key={i}>
          <rect {...w} rx="2" fill="#4a2929" />
          <rect x={w.x} y={w.y} width={w.w} height={5} rx="2" fill="#e0a16c" />
        </g>)}
        <circle cx={hole.tee[0]} cy={hole.tee[1]} r="8" fill="none" stroke="#c2eed0" strokeOpacity=".55" />
        <circle cx={hole.cup[0]} cy={hole.cup[1]} r={CUP} fill="#152920" stroke="#97d8a0" strokeWidth="2" />
        <path d={'M'+hole.cup[0]+','+hole.cup[1]+' v-24 l17,5 l-17,6'} fill="#f4c17f" stroke="#f4c17f" strokeWidth="1.5" strokeLinejoin="round" />
        {preview.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === preview.length - 1 ? 2.6 : 1.8} fill="#fff5cc" opacity={Math.max(.45, 1 - i * .035)} />)}
        {!game.finished && <g>
          <circle cx={point[0]} cy={point[1] + 2} r={BALL + 1} fill="#072a1f" opacity=".58" />
          <circle cx={point[0]} cy={point[1]} r={BALL} fill="#fffafa" />
        </g>}
      </svg>
      {!locked && <button type="button" className="golf-target" aria-label="Bolti. Opna stillingar fyrir högg"
        style={{ left: (point[0] / WIDTH * 100) + '%', top: (point[1] / HEIGHT * 100) + '%' }}
        onPointerDown={begin} onPointerMove={update} onPointerUp={e => release(e)}
        onPointerCancel={e => release(e, true)} onLostPointerCapture={e => release(e, true)}
        onClick={e => { if (e.detail === 0) setControls(true); }} />}
      {pull && <span className="golf-pull" aria-hidden="true">{pull.power}%</span>}
    </div>
    <p className="golf-live" role="status">{game.finished ? <>Í holu! <strong>{game.strokes} högg.</strong></> : rolling ? 'Boltinn rúllar…' : 'Dragðu boltann aftur og slepptu.'}</p>
    {game.best > 0 && <p className="golf-best">Best í dag: {game.best} högg.</p>}
    <div className="golf-actions">
      {game.finished || game.strokes > 0 ? <button type="button" onClick={reset} disabled={rolling}>{game.finished ? 'Spila aftur' : 'Byrja upp á nýtt'}</button> : null}
      {game.best > 0 && <DailyShare value={'⛳ Pútt dagsins · ' + date + '\n' + game.best + ' högg\nhttps://solvihrafn.is/putt-dagsins/'} />}
      {!game.finished && <button type="button" aria-expanded={controls} aria-controls="golf-keyboard" onClick={() => setControls(!controls)}>Stilla högg</button>}
    </div>
    {!game.finished && controls && <fieldset className="golf-controls" id="golf-keyboard" disabled={rolling}>
      <legend>Stilla högg</legend>
      <label htmlFor="golf-angle">Stefna: {angle}°</label>
      <input id="golf-angle" type="range" min="0" max="359" value={angle} onChange={e => setAngle(+e.target.value)} />
      <p>0° upp, 90° til hægri, 180° niður, 270° til vinstri.</p>
      <label htmlFor="golf-power">Kraftur: {power}%</label>
      <input id="golf-power" type="range" min="4" max="100" value={power} onChange={e => setPower(+e.target.value)} />
      <button type="button" onClick={() => swing(angle, power)}>Slá</button>
      <p>Staða á velli (frá efra vinstra horni): bolti {point.map(Math.round).join(', ')}; hola {hole.cup.join(', ')}. {hole.walls.map((w,i) => 'Veggur ' + (i+1) + ': ' + w.x + ', ' + w.y + ', ' + w.w + ' × ' + w.h + '.').join(' ')}</p>
    </fieldset>}
    {game.best > 0 && <NextDaily current="putt" />}
  </>;
}


