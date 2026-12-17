'use client';

const englishHoles={'Krókurinn':'The Hook','Sikksakk':'Zigzag','Eyjan':'The Island','Mjóa leiðin':'The Narrow Path','Hinum megin':'The Other Side','Tvær eyjar':'Two Islands','Hornið':'The Corner','Sundið':'The Passage','Boginn':'The Bend','Rennan':'The Chute','Framhjá':'Around the Edges','Hliðin':'The Gate'};

import { useCopy } from '../site-locale';

import { useEffect, useMemo, useRef, useState } from 'react';
import { DailyShare, GiveUp, NextDaily, SolutionReveal } from '../daily-ui.js';
import { DailyResults } from '../daily-results';
import { BALL, CUP, HEIGHT, WIDTH, challenge, inside, pullAim, shot, solution } from './engine.mjs';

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
  const t = useCopy();
  const [day, setDay] = useState('');
  useEffect(() => {
    const update = () => setDay(today());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);
  return <section className="golf" aria-labelledby="golf-title">
    <header className="golf-header">
      <h1 id="golf-title">{t("Pútt dagsins", "Daily Mini Golf")}</h1>
      <p>{t("Komdu boltanum í holuna í sem fæstum höggum.", "Get the ball in the hole in as few strokes as possible.")}</p>
    </header>
    {day ? <Round date={day} key={day} /> : <p role="status">{t("Sæki holu dagsins…", "Loading today’s hole…")}</p>}
  </section>;
}

function Round({ date }) {
  const t = useCopy();
  const hole = challenge(date);
  const holeName = t(hole.name, englishHoles[hole.name] ?? hole.name);
  const [game, setGame] = useState(() => load(date));
  const [point, move] = useState(game.point);
  const [angle, setAngle] = useState(0);
  const [power, setPower] = useState(52);
  const [pull, setPull] = useState(null);
  const [rolling, setRolling] = useState(false);
  const [controls, setControls] = useState(false);
  const [focusSolution, setFocusSolution] = useState(false);
  const board = useRef(null), frame = useRef(0), dragging = useRef(null), busy = useRef(false);
  const controlsPanel = useRef(null), angleInput = useRef(null), controlsToggle = useRef(null);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  useEffect(() => {
    const panel = controlsPanel.current;
    if (!controls || !panel) return;
    angleInput.current?.focus({ preventScroll: true });
    const viewportBottom = (window.visualViewport?.height ?? window.innerHeight) + (window.visualViewport?.offsetTop ?? 0);
    if (panel.getBoundingClientRect().bottom + 16 > viewportBottom) {
      panel.scrollIntoView({ block: 'end', behavior: 'instant' });
    }
  }, [controls]);

  function closeControls() {
    setControls(false);
    controlsToggle.current?.focus({ preventScroll: true });
  }
  const aim = pull ?? (controls ? { angle, power } : null);
  const ended = game.finished || game.revealed;
  const locked = ended || rolling;
  const guide = useMemo(() => game.revealed ? solution(hole) : [], [game.revealed, hole]);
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
    if (ended || busy.current || strength < 4) return;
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
    if (document.documentElement.dataset.motion === 'off' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
    setRolling(true);
    const duration = Math.min(1550, Math.max(140, (frames.length - 1) * 7));
    let start;
    const animate = time => {
      start ??= time;
      const cursor = (time - start) * (frames.length - 1) / duration;
      const index = Math.floor(cursor);
      if (index >= frames.length - 1) return finish();
      const fraction = cursor - index;
      move(frames[index].map((coordinate, axis) => coordinate + (frames[index + 1][axis] - coordinate) * fraction));
      frame.current = requestAnimationFrame(animate);
    };
    frame.current = requestAnimationFrame(animate);
  }

  function pointer(e) {
    const svg = board.current;
    const inverse = svg.getScreenCTM().inverse();
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(inverse);
    return [p.x, p.y];
  }
  function begin(e) {
    if (locked || busy.current || dragging.current !== null || e.button !== 0) return;
    dragging.current = { id: e.pointerId, start: pointer(e), screenX: e.clientX, screenY: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
    setPull({ angle: 0, power: 0, end: game.point });
  }
  function update(e) {
    if (dragging.current?.id !== e.pointerId) return;
    const end = pointer(e);
    const aim = pullAim(dragging.current.start, end);
    const radians = aim.angle * Math.PI / 180;
    const length = Math.min(85, Math.hypot(end[0] - dragging.current.start[0], end[1] - dragging.current.start[1]));
    setPull({ ...aim, end: [game.point[0] - Math.sin(radians)*length, game.point[1] + Math.cos(radians)*length] });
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
  function giveUp() {
    if (locked || busy.current) return;
    dragging.current = null;
    setPull(null);
    setControls(false);
    setFocusSolution(true);
    const next = { ...game, revealed: true, status: game.best ? 'solved' : 'ended' };
    setGame(next);
    save(date, next);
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
      <h2>{holeName}</h2>
      <p><b>{game.strokes + Number(rolling)}</b>{t(" högg", " strokes")}</p>
    </div>
    <div className="golf-course" id="golf-course" tabIndex={game.revealed ? -1 : undefined}>
      <svg ref={board} viewBox={'0 0 ' + WIDTH + ' ' + HEIGHT} role="img" aria-label={t("Golfvöllur: ", "Golf course: ") + holeName}>
        <defs>
          <clipPath id="putt-hedge-bounds"><rect x="3" y="3" width={WIDTH - 6} height={HEIGHT - 6} rx="7" /></clipPath>
          <pattern id="putt-grass" width="36" height="36" patternUnits="userSpaceOnUse">
            <rect width="36" height="36" fill="#2a6948" /><rect width="18" height="36" fill="#ffffff" opacity=".05" />
          </pattern>
          <linearGradient id="putt-hedge-top" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#578846" />
            <stop offset="52%" stopColor="#42763e" />
            <stop offset="100%" stopColor="#305d33" />
          </linearGradient>
          <pattern id="putt-hedge-leaves" width="11" height="9" patternUnits="userSpaceOnUse">
            <path d="M1 2q1.4-1.5 3 .1M7 6q1.2-1.6 2.7-.4" fill="none" stroke="#c0d482" strokeOpacity=".23" strokeWidth=".8" strokeLinecap="round" />
            <path d="M4 6q.8 1.5 2.3 1M8 2q1 1.2 2.3 .7" fill="none" stroke="#173e2a" strokeOpacity=".45" strokeWidth=".9" strokeLinecap="round" />
          </pattern>
        </defs>
        <rect width={WIDTH} height={HEIGHT} fill="url(#putt-grass)" />
        <g clipPath="url(#putt-hedge-bounds)" aria-hidden="true">
        {hole.walls.map((w, i) => <g key={i}>
          <rect data-wall-body="" x={w.x} y={w.y} width={w.w} height={w.h} fill="#143b29" />
          <rect x={w.x + 1} y={w.y + 1} width={w.w - 2} height={w.h - 2} rx="2.5" fill="url(#putt-hedge-top)" />
          <rect x={w.x + 2} y={w.y + 2} width={w.w - 4} height={w.h - 4} rx="2" fill="url(#putt-hedge-leaves)" />
          <path d={`M${w.x + 1.5},${w.y + w.h - 2}V${w.y + 3}Q${w.x + 1.5},${w.y + 1.5} ${w.x + 3},${w.y + 1.5}H${w.x + w.w - 2}`}
            fill="none" stroke="#a1bd69" strokeOpacity=".62" strokeWidth=".85" />
        </g>)}
        </g>
        <rect data-course-rim="" x="2" y="2" width={WIDTH - 4} height={HEIGHT - 4} rx="8" fill="none" stroke="#163a2b" strokeWidth="4" />
        <circle cx={hole.tee[0]} cy={hole.tee[1]} r="8" fill="none" stroke="#c2eed0" strokeOpacity=".55" />
        <circle cx={hole.cup[0]} cy={hole.cup[1]} r={CUP} fill="#152920" stroke="#97d8a0" strokeWidth="2" />
        <path d={'M'+hole.cup[0]+','+hole.cup[1]+' v-24 l17,5 l-17,6'} fill="#f4c17f" stroke="#f4c17f" strokeWidth="1.5" strokeLinejoin="round" />
        {pull?.power > 0 && <line x1={point[0]} y1={point[1]} x2={pull.end[0]} y2={pull.end[1]} stroke="#ffefbd" strokeWidth="2" strokeOpacity=".75" strokeDasharray="4 4" aria-hidden="true" />}
        {preview.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === preview.length - 1 ? 2.6 : 1.8} fill="#fff5cc" opacity={Math.max(.45, 1 - i * .035)} />)}
        {game.revealed && <g className="golf-guide" aria-hidden="true">
          {guide.map(({ frames }, i) => <polyline key={i} points={frames.map(p => p.map(n => n.toFixed(1)).join(",")).join(" ")} />)}
          <circle className="golf-guide-start" cx={hole.tee[0]} cy={hole.tee[1]} r="7" />
          {guide.map(({ point: [x,y] }, i) => <g key={i}>
            <circle cx={x} cy={y} r="9" />
            <text x={x} y={y} dy=".35em" textAnchor="middle">{i + 1}</text>
          </g>)}
        </g>}
        {!ended && <g>
          <circle cx={point[0]} cy={point[1] + 2} r={BALL + 1} fill="#072a1f" opacity=".58" />
          <circle cx={point[0]} cy={point[1]} r={BALL} fill="#fffafa" />
        </g>}
      </svg>
      {!locked && <button type="button" className="golf-target" aria-label={t("Bolti. Opna stillingar fyrir högg", "Ball. Open shot controls")}
        style={{ left: (point[0] / WIDTH * 100) + '%', top: (point[1] / HEIGHT * 100) + '%' }}
        onPointerDown={begin} onPointerMove={update} onPointerUp={e => release(e)}
        onPointerCancel={e => release(e, true)} onLostPointerCapture={e => release(e, true)}
        onClick={e => { if (e.detail === 0) {
          if (controls) angleInput.current?.focus();
          else setControls(true);
        } }} />}
      {pull && <span className="golf-pull" aria-hidden="true">{pull.power}%</span>}
    </div>
    <p className="golf-live" role="status">{game.revealed ? t("Lausnin er sýnd á vellinum.", "The solution is shown on the course.") : game.finished ? <>{t("Í holu! ", "In the hole! ")}<strong>{game.strokes}{t(" högg.", " strokes.")}</strong></> : rolling ? t("Boltinn rúllar…", "Ball rolling…") : t("Dragðu boltann aftur og slepptu.", "Pull back from the ball and release.")}</p>
    {game.best > 0 && <p className="golf-best">{t("Best í dag: ", "Best today: ")}{game.best}{t(" högg.", " strokes.")}</p>}
    {!ended && <div className="golf-actions">
      <button type="button" ref={controlsToggle} aria-expanded={controls} aria-controls="golf-keyboard" onClick={() => controls ? closeControls() : setControls(true)}>{t("Stilla högg", "Shot controls")}</button>
    </div>}
    {!ended && controls && <fieldset ref={controlsPanel} className="golf-controls" id="golf-keyboard" disabled={rolling}
      onKeyDown={e => { if (e.key === 'Escape') {
        e.stopPropagation();
        closeControls();
      } }}>
      <legend>{t("Stilla högg", "Shot controls")}</legend>
      <div className="golf-sliders">
        <label htmlFor="golf-angle">{t("Stefna: ", "Angle: ")}{angle}°</label>
        <input ref={angleInput} id="golf-angle" aria-describedby="golf-angle-help" type="range" min="0" max="359" value={angle} onChange={e => setAngle(+e.target.value)} />
        <p id="golf-angle-help">{t("0° upp, 90° til hægri, 180° niður, 270° til vinstri.", "0° up, 90° right, 180° down, 270° left.")}</p>
        <label htmlFor="golf-power">{t("Kraftur: ", "Power: ")}{power}%</label>
        <input id="golf-power" type="range" min="4" max="100" value={power} onChange={e => setPower(+e.target.value)} />
      </div>
      <button type="button" onClick={() => swing(angle, power)}>{t("Slá", "Putt")}</button>
      <p className="golf-sr-only">{t("Staða á velli (frá efra vinstra horni): bolti ", "Course positions (from the top-left corner): ball ")}{point.map(Math.round).join(', ')}{t("; hola ", "; hole ")}{hole.cup.join(', ')}. {hole.walls.map((w,i) => t("Veggur ", "Wall ") + (i+1) + ': ' + w.x + ', ' + w.y + ', ' + w.w + ' × ' + w.h + '.').join(' ')}</p>
    </fieldset>}
    {(!ended || game.finished || game.best > 0) && <div className="golf-actions">
      {!game.revealed && (game.finished || game.strokes > 0) ? <button type="button" onClick={reset} disabled={rolling}>{game.finished ? t("Spila aftur", "Play again") : t("Byrja upp á nýtt", "Start over")}</button> : null}
      {!ended && <GiveUp onConfirm={giveUp} disabled={rolling} />}
      {game.best > 0 && <DailyShare value={t("⛳ Pútt dagsins · ", "⛳ Daily Mini Golf · ") + date + '\n' + game.best + t(' högg\nhttps://solvihrafn.is/putt-dagsins/', (game.best === 1 ? ' stroke' : ' strokes') + '\nhttps://solvihrafn.is/daily-mini-golf/')} />}
    </div>}
    {game.revealed && <SolutionReveal focus={focusSolution}>
      <p>{t("Svona má koma boltanum í holuna frá upphafsreit. Tölurnar á vellinum sýna hvar boltinn stoppar eftir hvert högg.", "One way to putt from the tee. The numbers on the course mark where each shot ends.")}</p>
      <p><a href="#golf-course">{t("Sjá leiðina á vellinum", "See the route on the course")}</a></p>
      <ol className="golf-solution-list">
        {guide.map(({ angle, power }, i) => <li key={i}>{t("Stefna: ", "Angle: ")}{angle}° · {t("Kraftur: ", "Power: ")}{power}%</li>)}
      </ol>
    </SolutionReveal>}
    {(game.best > 0 || game.revealed) && <NextDaily current="putt" />}
    {(game.best > 0 || game.revealed) && <DailyResults id="putt" day={date} solved={game.best > 0} attempts={game.best} measure="strokes" />}
  </>;
}


