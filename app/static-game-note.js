'use client';

import Link from 'next/link';
import {gamesFor} from './daily-catalog.js';
import {gameNotes} from './game-notes.mjs';
import {staticGameRules} from './static-game-rules.mjs';
import {useCopy, useLocale} from './site-locale';

export default function GameNote({id}) {
  const locale = useLocale(), t = useCopy();
  const note = gameNotes[id];
  const [title, question, solution] = note.example?.[locale] ?? [];
  const diagram = note.example?.diagram;
  const related = gamesFor(locale).find(item => item.id === note.related);
  const rules = staticGameRules[id]?.[locale];
  const about = note.about?.[locale]?.trim();
  return <aside className="game-note wrap" aria-labelledby="game-tip">
    {rules && <section className="game-rules-static" aria-labelledby="game-rules">
      <h2 id="game-rules">{t('Reglur','How to play')}</h2>
      <p>{rules}</p>
    </section>}
    <h2 id="game-tip">{t('Ábending','Playing tip')}</h2>
    <p>{note[locale]}</p>
    {note.example && <section className="game-example">
      <h3>{t('Dæmi', 'Example')} · {title}</h3>
      <p>{question}</p>
      <p className={typeof diagram === 'string' && diagram.includes('\n') ? 'example-diagram example-grid' : 'example-diagram'}>
        {typeof diagram === 'string' ? diagram : diagram[locale]}
      </p>
      <details>
        <summary>{t('Skoða lausn', 'Show solution')}</summary>
        <p>{solution}</p>
      </details>
    </section>}
    {about && <section aria-labelledby="game-about">
      <h2 id="game-about">{t('Um þrautina','About this puzzle')}</h2>
      <p>{about}</p>
    </section>}
    <Link href={related.href} prefetch={false}>{t('Prófaðu líka','Try next')} · {related.name} →</Link>
    <noscript><p>{t('Virkjaðu JavaScript til að spila.','Enable JavaScript to play.')}</p></noscript>
  </aside>;
}
