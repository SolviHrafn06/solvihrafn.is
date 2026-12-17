'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { gamesFor, gameVersions, localeHome } from './daily-catalog.js';
import { gameNotes } from './game-notes.mjs';
import { SiteLocale, useLocale, useCopy } from './site-locale';

const informationRoutes = {
  en: {about:'/about/', privacy:'/privacy/'},
  is: {about:'/is/um/', privacy:'/is/personuvernd/'},
};

export function SiteExperience({ children, locale }) {
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    function update() {
      let disabled = preference.matches;
      try { disabled ||= localStorage.getItem('sh-motion') === 'off'; } catch {}
      document.documentElement.dataset.motion = disabled ? 'off' : 'on';
    }
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
  return <SiteLocale.Provider value={locale}>{children}</SiteLocale.Provider>;
}

export function SiteHeader() {
  const t = useCopy(), locale = useLocale();
  const home = localeHome(locale), path = usePathname();
  const current = path?.replace(/\/?$/, '/') ?? '/';
  const paired = Object.values(gameVersions).find(game => current === game[locale]);
  const info = Object.keys(informationRoutes[locale]).find(key => informationRoutes[locale][key] === current);
  const [suffix, setSuffix] = useState('');
  useEffect(() => {
    const read = () => setSuffix(paired ? location.search + location.hash : '');
    read();
    window.addEventListener('popstate', read);
    window.addEventListener('hashchange', read);
    return () => {
      window.removeEventListener('popstate', read);
      window.removeEventListener('hashchange', read);
    };
  }, [current, paired]);
  useEffect(() => {
    if (current !== '/') return;
    try {
      if (localStorage.getItem('sh-language') === 'is' && !location.hash && !location.search) location.replace('/is/');
    } catch {}
  }, [current]);
  return <>
    <a className="skip" href="#main">{t('Fara í efni','Skip to content')}</a>
    <header className="games-masthead">
      <div className="header games-header wrap">
        <Link href={home} className="brand" aria-label={t('Forsíða leikjanna','Daily games home')}>solvihrafn<span className="brand-dot">.</span>is</Link>
        <nav className="games-nav" aria-label={t('Aðalvalmynd','Main navigation')}>
          {current !== home && <Link className="games-home-link" href={home}>{t('Allir leikir','All games')}</Link>}
          <div className="site-language" role="group" aria-label={t('Tungumál','Language')}>
            {['en', 'is'].map(language => {
              const name = language === 'en' ? 'English' : 'Íslenska';
              const short = language === 'en' ? 'EN' : 'ÍS';
              const href = (paired?.[language] || (info && informationRoutes[language][info]) || localeHome(language)) + suffix;
              return language === locale
                ? <span key={language} aria-current="true" lang={language} aria-label={name} title={name}>{short}</span>
                : <a key={language} href={href} lang={language} hrefLang={language} aria-label={name} title={name}
                    onClick={event => {
                      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
                      try { localStorage.setItem('sh-language', language); } catch {}
                    }}>{short}</a>;
            })}
          </div>
        </nav>
      </div>
    </header>
  </>;
}

function GameNote() {
  const locale = useLocale(), t = useCopy();
  const current = usePathname()?.replace(/\/?$/, '/');
  const games = gamesFor(locale);
  const game = games.find(item => item.href === current);
  if (!game) return null;
  const note = gameNotes[game.id];
  const [title, question, solution] = note.example?.[locale] ?? [];
  const diagram = note.example?.diagram;
  const related = games.find(item => item.id === note.related);
  return <aside className="game-note wrap" aria-labelledby="game-tip">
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
    <Link href={related.href} prefetch={false}>{t('Prófaðu líka','Try next')} · {related.name} →</Link>
    <noscript><p>{t('Virkjaðu JavaScript til að spila.','Enable JavaScript to play.')}</p></noscript>
  </aside>;
}

export function SiteFooter() {
  const t = useCopy(), locale = useLocale();
  const [enabled,setEnabled] = useState(true);
  useEffect(() => { try { setEnabled(localStorage.getItem('sh-motion') !== 'off'); } catch {} }, []);
  function toggleMotion() {
    const next = !enabled;
    try { localStorage.setItem('sh-motion', next ? 'on' : 'off'); } catch {}
    setEnabled(next);
    document.documentElement.dataset.motion = next && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'on' : 'off';
  }
  const info = informationRoutes[locale];
  return <><GameNote/><footer className="footer games-footer wrap">
    <nav aria-label={t('Um vefinn','Site information')}>
      <Link href={info.about}>{t('Um vefinn','About')}</Link>
      <a href={info.about + '#feedback'}>{t('Ábendingar','Feedback')}</a>
      <Link href={info.privacy}>{t('Persónuvernd','Privacy')}</Link>
    </nav>
    <button className="motion-toggle" onClick={toggleMotion} aria-pressed={enabled}>{t('Hreyfingar','Animations')}</button>
  </footer></>;
}
