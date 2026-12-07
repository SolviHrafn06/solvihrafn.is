'use client';
import { useRef, useEffect } from 'react';
import { DailyShare, NextDaily } from '../daily-ui';
import { gamesFor } from '../daily-catalog';
import { useLocale } from '../site-locale';

const keyFor = (id, day) => 'daily-game:' + id + ':' + day;

export function read(id, day) {
  try { return JSON.parse(localStorage.getItem(keyFor(id, day))); } catch { return null; }
}
export function record(id, day, state) {
  try {
    if (state) localStorage.setItem(keyFor(id, day), JSON.stringify(state));
    else localStorage.removeItem(keyFor(id, day));
  } catch { /* Play remains available if browser storage is blocked. */ }
}

export function Result({ id, day, title, text, share }) {
  const locale = useLocale();
  const target = useRef(null);
  useEffect(() => { target.current?.focus(); }, []);
  const game = gamesFor(locale).find(g => g.id === id);
  return <section className="logic-result" aria-label={title}>
    <h2 ref={target} tabIndex={-1}>{title}</h2>
    <p role="status">{text}</p>
    <div className="logic-actions">
      <DailyShare value={game.name + ' · ' + day + '\n' + share + '\n\nhttps://solvihrafn.is' + game.href} />
      <NextDaily current={id} />
    </div>
  </section>;
}

