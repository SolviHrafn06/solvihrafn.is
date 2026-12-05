'use client';

import { useEffect, useRef, useState } from 'react';
import { DailyShare, NextDaily } from '../daily-ui';
import { chronologyRound, dayKey, grade, moveEvent, readOrder, roundKey, shareLine } from './chronology.mjs';

export default function TimelineGame() {
  const [date, setDate] = useState(null);
  useEffect(() => {
    const update = () => setDate(dayKey());
    update();
    const timer = window.setInterval(update, 1000);
    document.addEventListener('visibilitychange', update);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', update); };
  }, []);
  return <>
    <h1>Hvað gerðist fyrst?</h1>
    {date ? <Round key={date} round={chronologyRound(date)} /> : <p role="status">Hleð þraut…</p>}
  </>;
}

function Round({ round }) {
  const key = roundKey(round.date);
  const original = round.cards.map(event => event.id);
  const [order, setOrder] = useState(() => read(key));
  const [result, setResult] = useState(() => read(key + ':result'));
  const [selected, select] = useState(null);
  const [dragged, setDragged] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const [message, setMessage] = useState('');
  const resultHeading = useRef(null);
  const visibleOrder = result ?? order ?? original;
  const scored = result ? grade(result, round) : null;
  const cards = Object.fromEntries(round.cards.map(card => [card.id, card]));

  function read(name) {
    try { return readOrder(window.localStorage.getItem(name), round); } catch { return null; }
  }

  useEffect(() => {
    const sync = event => {
      if (event?.type === 'storage' && event.key !== key && event.key !== key + ':result' && event.key !== null) return;
      const locked = read(key + ':result');
      if (locked) { setResult(locked); select(null); return; }
      const saved = read(key);
      if (saved) setOrder(saved);
    };
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
    return () => { window.removeEventListener('storage', sync); window.removeEventListener('focus', sync); };
  }, [key, round]);

  function move(from, to) {
    const locked = read(key + ':result');
    if (locked) { setResult(locked); return; }
    const next = moveEvent(visibleOrder, from, to);
    if (next === visibleOrder || result) return;
    setOrder(next);
    select(null);
    setMessage(cards[visibleOrder[from]].text + ' Sæti ' + (to + 1) + '.');
    try { window.localStorage.setItem(key, JSON.stringify(next)); } catch {}
  }

  function tap(id, index) {
    if (selected && selected !== id) move(visibleOrder.indexOf(selected), index);
    else select(selected === id ? null : id);
  }

  function lock() {
    const saved = read(key + ':result');
    const next = saved ?? visibleOrder;
    setResult(next);
    select(null);
    if (!saved) try { window.localStorage.setItem(key + ':result', JSON.stringify({ order: next, score: grade(next, round).score })); } catch {}
    window.requestAnimationFrame(() => resultHeading.current?.focus());
  }

  return <>
    <div className="timeline-intro">
      <p>Settu það sem gerðist fyrst efst og það sem gerðist síðast neðst.</p>
      <span>Þraut #{round.number}</span>
    </div>
    <section className="timeline-play" aria-label="Röðin þín" aria-describedby={!result ? 'timeline-move-help' : undefined}>
      {!result && <p className="timeline-move-help" id="timeline-move-help">{selected ? 'Veldu sætið sem þú vilt færa spjaldið í.' : 'Notaðu ↑ og ↓, dragðu spjaldið eða ýttu fyrst á það og svo á sætið.'}</p>}
      <div className="timeline-direction"><span aria-hidden="true">↓</span><span>Gerðist fyrst</span></div>
      <ol className="timeline-cards">
        {visibleOrder.map((id, i) => <li key={id} data-event={id}
          data-drop={dropTarget === id && dragged !== id ? (visibleOrder.indexOf(dragged) < i ? 'after' : 'before') : undefined}
          onDragOver={e => { if (dragged && !result) { e.preventDefault(); setDropTarget(id); } }}
          onDrop={e => {
            e.preventDefault();
            if (dragged) move(visibleOrder.indexOf(dragged), i);
            setDragged(null); setDropTarget(null);
          }}>
          <span className="timeline-rank" aria-hidden="true">{i + 1}</span>
          {result ? <><span>{cards[id].text}</span>
            <span className="timeline-mark" data-correct={scored.correct[i]}>{scored.correct[i] ? 'Rétt sæti' : 'Rangt sæti'}</span></> :
            <><button type="button" className="timeline-text" aria-pressed={selected === id} draggable
              onClick={() => tap(id, i)}
              onDragStart={e => { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'; setDragged(id); }}
              onDragEnd={() => { setDragged(null); setDropTarget(null); }}><span className="timeline-grip" aria-hidden="true">⠿</span>{cards[id].text}</button>
            <div className="timeline-adjust">
              <button type="button" aria-label={'Færa upp: ' + cards[id].text} disabled={i === 0} onClick={() => move(i, i - 1)}>↑</button>
              <button type="button" aria-label={'Færa niður: ' + cards[id].text} disabled={i === visibleOrder.length - 1} onClick={() => move(i, i + 1)}>↓</button>
            </div></>}
        </li>)}
      </ol>
      <div className="timeline-direction timeline-direction-end"><span aria-hidden="true">↓</span><span>Gerðist síðast</span></div>
      {!result && <div className="timeline-controls">
        <button className="timeline-submit" type="button" onClick={lock}>Athuga röð</button>
      </div>}
      <span className="sr-only" role="status">{message}</span>
    </section>
    {result && <section className="timeline-result" aria-labelledby="timeline-result-title">
      <h2 id="timeline-result-title" ref={resultHeading} tabIndex={-1}>{scored.score === 5 ? 'Allt rétt!' : scored.score + ' af 5 í réttum sætum'}</h2>
      <ol className="timeline-solution" aria-label="Rétt röð">
        {round.solution.map(event => <li key={event.id}><time dateTime={String(event.year)}>{event.year}</time><span>{event.text}</span>
          <a href={event.source} target="_blank" rel="noreferrer" aria-label={'Heimild: ' + event.text}>Heimild</a></li>)}
      </ol>
      <div className="daily-chess-actions"><DailyShare value={shareLine(result, round)} /><NextDaily current="fyrst" /></div>
      <p className="timeline-note">Ný þraut á miðnætti.</p>
    </section>}
  </>;
}
