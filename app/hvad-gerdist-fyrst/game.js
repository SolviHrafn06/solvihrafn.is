'use client';
import {useCopy} from '../site-locale';
import {englishEvents} from './english-events.mjs';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { DailyShare, GiveUp, NextDaily } from '../daily-ui';
import { DailyResults } from '../daily-results';
import { chronologyRound, dayKey, grade, moveEvent, readOrder, roundKey, shareLine, timelineBonus } from './chronology.mjs';

export default function TimelineGame() {
  const t = useCopy();
  const [date, setDate] = useState(null);
  useEffect(() => {
    const update = () => setDate(dayKey());
    update();
    const timer = window.setInterval(update, 1000);
    document.addEventListener('visibilitychange', update);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', update); };
  }, []);
  const round = date && chronologyRound(date);
  return <>
    <h1>{t("Hvað gerðist fyrst?", "What Came First?")}</h1>
    <div className="timeline-intro">
      <p>{t("Raðaðu fimm atburðum frá þeim elsta til þess nýjasta. Að leik loknum sérðu ártölin og heimildirnar.", "Put five events in order from earliest to latest. Check the dates and sources after you play.")}</p>
      {round && <span>{t("Þraut #", "Puzzle #")}{round.number}</span>}
    </div>
    {round ? <Round key={date} round={round} /> : <p role="status">{t("Hleð þraut…", "Loading puzzle…")}</p>}
  </>;
}

function Round({ round }) {
  const t = useCopy();
  const en = t(false,true);
  const key = roundKey(round.date);
  const original = round.cards.map(event => event.id);
  const [order, setOrder] = useState(() => read(key));
  const [result, setResult] = useState(readResult);
  const [gaveUp, setGaveUp] = useState(readReveal);
  const [selected, select] = useState(null);
  const [dragged, setDragged] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const [message, setMessage] = useState('');
  const resultHeading = useRef(null);
  const list = useRef(null);
  const previousPositions = useRef(null);
  const reorderAnimations = useRef([]);
  const visibleOrder = result ?? order ?? original;
  const scored = result ? grade(result, round) : null;
  const bonus = result && timelineBonus(round);
  const cards = Object.fromEntries(round.cards.map(card => [card.id, card]));

  const eventText = event => en ? (englishEvents[event.id] ?? event.text) : event.text;

  function read(name) {
    try { return readOrder(window.localStorage.getItem(name), round); } catch { return null; }
  }

  function readResult() { return read(key + ':result'); }
  function readReveal() {
    try { return JSON.parse(window.localStorage.getItem(key + ':result'))?.gaveUp === true; } catch { return false; }
  }

  useLayoutEffect(() => {
    const before = previousPositions.current;
    previousPositions.current = null;
    if (!before || !list.current || document.documentElement.dataset.motion === 'off' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    reorderAnimations.current = [...list.current.children].flatMap(card => {
      const delta = before.get(card.dataset.event) - card.getBoundingClientRect().top;
      return delta ? [card.animate([{transform: 'translateY(' + delta + 'px)'}, {transform: 'translateY(0)'}], {
        duration: 180, easing: 'cubic-bezier(.2,.65,.35,1)'
      })] : [];
    });
  }, [visibleOrder]);
  useEffect(() => () => reorderAnimations.current.forEach(animation => animation.cancel()), []);

  useEffect(() => {
    const sync = event => {
      if (event?.type === 'storage' && event.key !== key && event.key !== key + ':result' && event.key !== null) return;
      const locked = read(key + ':result');
      if (locked) { setGaveUp(readReveal()); setResult(locked); select(null); return; }
      const saved = read(key);
      if (saved) setOrder(saved);
    };
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
    return () => { window.removeEventListener('storage', sync); window.removeEventListener('focus', sync); };
  }, [key, round]);

  function move(from, to) {
    const locked = read(key + ':result');
    if (locked) { setGaveUp(readReveal()); setResult(locked); return; }
    const next = moveEvent(visibleOrder, from, to);
    if (next === visibleOrder || result) return;
    if (list.current) {
      previousPositions.current = new Map([...list.current.children].map(card => [card.dataset.event, card.getBoundingClientRect().top]));
      reorderAnimations.current.forEach(animation => animation.cancel());
    }
    setOrder(next);
    select(null);
    setMessage(eventText(cards[visibleOrder[from]]) + t(" Sæti ", " Position ") + (to + 1) + '.');
    try { window.localStorage.setItem(key, JSON.stringify(next)); } catch {}
  }

  function tap(id, index) {
    if (selected && selected !== id) move(visibleOrder.indexOf(selected), index);
    else select(selected === id ? null : id);
  }

  function lock(reveal = false) {
    const saved = read(key + ':result');
    const next = saved ?? visibleOrder;
    setGaveUp(saved ? readReveal() : reveal);
    setResult(next);
    select(null);
    if (!saved) try { window.localStorage.setItem(key + ':result', JSON.stringify({ order: next, score: reveal ? null : grade(next, round).score, gaveUp: reveal })); } catch {}
    window.requestAnimationFrame(() => resultHeading.current?.focus());
  }

  if (result) return <section className="timeline-result daily-feedback" aria-labelledby="timeline-result-title">
    <h2 id="timeline-result-title" ref={resultHeading} tabIndex={-1}>{gaveUp ? t("Lausnin", "Solution") : scored.score === 5 ? t("Allt rétt!", "All correct!") : scored.score + t(" af 5 í réttum sætum", " out of 5 in the right position")}</h2>
    <div className="daily-chess-actions">{!gaveUp && <DailyShare value={shareLine(result, round, en)} />}<NextDaily current="fyrst" /></div>
    <DailyResults id="fyrst" day={round.date} solved={!gaveUp && scored.score === 5} />
    <h3 className="timeline-solution-title">{t("Rétt röð", "Correct order")}</h3>
    <ol className="timeline-solution" aria-label={t("Rétt röð", "Correct order")}>
      {round.solution.map((event, i) => <li key={event.id}><time dateTime={String(event.year)}>{event.year}</time><span>{eventText(event)}
        {i > 0 && <small className="timeline-gap">{t('Áramunur frá síðasta atburði', 'Year gap from previous event')} · {event.year - round.solution[i-1].year}</small>}
      </span>
        <a href={event.source} target="_blank" rel="noreferrer" aria-label={t("Heimild: ", "Source: ") + eventText(event)}>{t("Heimild", "Source")}</a></li>)}
    </ol>
    {bonus && <section className="timeline-bonus">
      <h3>{t("Hvar passar sjötti atburðurinn?", "Where does a sixth event fit?")}</h3>
      <p>{eventText(bonus.event)}</p>
      <details>
        <summary>{t("Sjá ártal og stað í röðinni", "Show year and position")}</summary>
        <p>{bonus.before.year} → <strong>{bonus.event.year}</strong> → {bonus.after.year}</p>
        <a href={bonus.event.source} target="_blank" rel="noreferrer">{t("Skoða heimild", "Check the source")}</a>
      </details>
    </section>}
    <details className="timeline-order-details">
      <summary>{t("Röðin þín", "Your order")}</summary>
      <ol className="timeline-cards">
        {result.map((id, i) => <li key={id}>
          <span className="timeline-rank" aria-hidden="true">{i + 1}</span>
          <span>{eventText(cards[id])}</span>
          <span className="timeline-mark" data-correct={scored.correct[i]}>{scored.correct[i] ? t("Rétt sæti", "Right position") : t("Rangt sæti", "Wrong position")}</span>
        </li>)}
      </ol>
    </details>
    <p className="timeline-note">{t("Ný þraut á miðnætti.", "New puzzle at midnight UTC.")}</p>
  </section>;

  return <>
    <section className="timeline-play" aria-label={t("Röðin þín", "Your order")} aria-describedby="timeline-move-help">
      <p className="timeline-move-help" id="timeline-move-help">{selected ? t("Veldu sætið sem þú vilt færa spjaldið í.", "Choose where to move the card.") : t("Notaðu ↑ og ↓, dragðu spjaldið eða ýttu fyrst á það og svo á sætið.", "Use the arrows, drag a card, or tap the card and then its new position.")}</p>
      <div className="timeline-direction"><span aria-hidden="true">↓</span><span>{t("Gerðist fyrst", "Earliest")}</span></div>
      <ol className="timeline-cards" ref={list}>
        {visibleOrder.map((id, i) => <li key={id} data-event={id}
          data-drop={dropTarget === id && dragged !== id ? (visibleOrder.indexOf(dragged) < i ? 'after' : 'before') : undefined}
          onDragOver={e => { if (dragged) { e.preventDefault(); setDropTarget(id); } }}
          onDrop={e => {
            e.preventDefault();
            if (dragged) move(visibleOrder.indexOf(dragged), i);
            setDragged(null); setDropTarget(null);
          }}>
          <span className="timeline-rank" aria-hidden="true">{i + 1}</span>
          <button type="button" className="timeline-text" aria-pressed={selected === id} draggable
              onClick={() => tap(id, i)}
              onDragStart={e => { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'; setDragged(id); }}
              onDragEnd={() => { setDragged(null); setDropTarget(null); }}><span className="timeline-grip" aria-hidden="true">⠿</span>{eventText(cards[id])}</button>
            <div className="timeline-adjust">
              <button type="button" aria-label={t("Færa upp: ", "Move up: ") + eventText(cards[id])} disabled={i === 0} onClick={() => move(i, i - 1)}>↑</button>
              <button type="button" aria-label={t("Færa niður: ", "Move down: ") + eventText(cards[id])} disabled={i === visibleOrder.length - 1} onClick={() => move(i, i + 1)}>↓</button>
            </div>
        </li>)}
      </ol>
      <div className="timeline-direction timeline-direction-end"><span aria-hidden="true">↓</span><span>{t("Gerðist síðast", "Most recent")}</span></div>
      <div className="timeline-controls">
        <GiveUp onConfirm={() => lock(true)} />
        <button className="timeline-submit" type="button" onClick={() => lock()}>{t("Athuga röð", "Check order")}</button>
      </div>
      <span className="sr-only" role="status">{message}</span>
    </section>
  </>;
}
