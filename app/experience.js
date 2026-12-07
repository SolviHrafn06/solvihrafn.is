'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { gameVersions, localeHome } from './daily-catalog.js';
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
  const other = locale === 'en' ? 'is' : 'en';
  const alternate = paired?.[other] || (info && informationRoutes[other][info]) || localeHome(other);
  useEffect(() => {
    if (current !== '/') return;
    try {
      if (localStorage.getItem('sh-language') === 'is' && !location.hash && !location.search) location.replace('/is/');
    } catch {}
  }, [current]);
  return <>
    <a className="skip" href="#main">{t('Fara í efni','Skip to content')}</a>
    <header className="header games-header wrap">
      <Link href={home} className="brand" aria-label={t('Forsíða leikjanna','Daily games home')}>solvihrafn<span className="brand-dot">.</span>is</Link>
      <nav className="games-nav" aria-label={t('Aðalvalmynd','Main navigation')}>
        {current !== home && <Link className="games-home-link" href={home}>{t('Allir leikir','All games')}</Link>}
        <div className="site-language" role="group" aria-label={t('Tungumál','Language')}>
          <span aria-current="true" lang={locale}>{locale === 'en' ? 'EN' : 'ÍS'}</span>
          <a href={alternate} lang={other} hrefLang={other} aria-label={other === 'en' ? 'English' : 'Íslenska'}
            onClick={event => {
              try { localStorage.setItem('sh-language', other); } catch {}
              if (paired?.[other] && location.search) event.currentTarget.href = alternate + location.search;
            }}>{other === 'en' ? 'EN' : 'ÍS'}</a>
        </div>
      </nav>
    </header>
  </>;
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
  return <footer className="footer games-footer wrap">
    <nav aria-label={t('Um vefinn','Site information')}>
      <Link href={info.about}>{t('Um vefinn','About')}</Link>
      <Link href={info.privacy}>{t('Persónuvernd','Privacy')}</Link>
    </nav>
    <button className="motion-toggle" onClick={toggleMotion} aria-pressed={enabled}>{t('Hreyfingar','Animations')}</button>
  </footer>;
}
