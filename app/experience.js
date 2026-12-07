'use client';

import Link from 'next/link';
import { gamesFor, gameVersions, localeHome } from './daily-catalog.js';
import { SiteLocale, useLocale, useCopy } from './site-locale';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { motion, MotionConfig, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

const Experience = createContext({});
export function useExperience() { return useContext(Experience); }
const colors = [
  { id: 'orange', value: '#ee754c', name: '01 — Appelsínugulur' },
  { id: 'blue', value: '#658ac0', name: '02 — Blár' },
  { id: 'green', value: '#87a16a', name: '03 — Grænn' },
];

export function SiteExperience({ children, locale }) {
  const [color, setColor] = useState('orange');
  const [enabled, setEnabled] = useState(true);
  const prefersReduced = useReducedMotion();
  const reduced = !enabled || prefersReduced;
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 150, damping: 30 });
  useEffect(() => {
    try {
      const saved = localStorage.getItem('sh-color');
      if (colors.some(item => item.id === saved)) setColor(saved);
      setEnabled(localStorage.getItem('sh-motion') !== 'off');
    } catch { /* Preferences are optional when browser storage is unavailable. */ }
  }, []);
  useEffect(() => {
    document.documentElement.style.setProperty('--accent', colors.find(item => item.id === color).value);
    document.documentElement.dataset.motion = reduced ? 'off' : 'on';
  }, [color, reduced]);
  const chooseColor = value => {
    setColor(value);
    try { localStorage.setItem('sh-color', value); } catch {}
  };
  const toggleMotion = () => {
    setEnabled(value => { try { localStorage.setItem('sh-motion', value ? 'off' : 'on'); } catch {} return !value; });
  };
  return <SiteLocale.Provider value={locale}><Experience.Provider value={{ color, chooseColor, reduced, enabled, toggleMotion }}>
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <motion.div className="reading-progress" aria-hidden="true" style={{ scaleX: reduced ? scrollYProgress : progress }} />
      {children}
    </MotionConfig>
  </Experience.Provider></SiteLocale.Provider>;
}

export function SiteHeader() {
  const t = useCopy(), locale = useLocale();
  const home = localeHome(locale), games = gamesFor(locale);
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [gamesOpen, setGamesOpen] = useState(false);
  const toggle = useRef(null);
  const gamesToggle = useRef(null);
  const current = path?.replace(/\/?$/, '/') ?? '/';
  const inGames = current === home || games.some(game => current === game.href);
  const paired = Object.values(gameVersions).find(game => current === game[locale]);
  const other = locale === 'en' ? 'is' : 'en';
  const alternate = paired?.[other] || localeHome(other);
  useEffect(() => {
    if (current !== '/') return;
    try {
      if (localStorage.getItem('sh-language') === 'is' && !location.hash && !location.search) location.replace('/is/');
    } catch {}
  }, [current]);
  useEffect(() => { setOpen(false); setGamesOpen(false); }, [path]);
  useEffect(() => {
    if (!open && !gamesOpen) return;
    // Escape closes the innermost open part first and puts focus back on its button.
    const onKey = e => {
      if (e.key !== 'Escape') return;
      if (gamesOpen) { setGamesOpen(false); gamesToggle.current?.focus(); }
      else { setOpen(false); toggle.current?.focus(); }
    };
    const onClick = e => {
      if (!e.target.closest('.header')) { setOpen(false); setGamesOpen(false); }
      else if (!e.target.closest('.nav-group')) setGamesOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('click', onClick); };
  }, [open, gamesOpen]);
  const closeAll = e => { if (e.target.closest('a')) { setOpen(false); setGamesOpen(false); } };
  return <><a className="skip" href="#main">{t('Fara í efni','Skip to content')}</a><header className="header wrap">
    <Link href={home} className="brand" aria-label={t('Sölvi Hrafn, forsíða','Solvihrafn home')}>sölvi hrafn<span className="brand-dot">.</span></Link>
    <div className="site-language" role="group" aria-label={t('Tungumál','Language')}>
      <span aria-current="true" lang={locale}>{locale === 'en' ? 'EN' : 'ÍS'}</span>
      <a href={alternate} lang={other} hrefLang={other} aria-label={other === 'en' ? 'English' : 'Íslenska'}
        onClick={event => {
          try { localStorage.setItem('sh-language', other); } catch {}
          if (paired?.[other] && location.search) event.currentTarget.href = alternate + location.search;
        }}>{other === 'en' ? 'EN' : 'ÍS'}</a>
    </div>
    <button ref={toggle} type="button" className="menu-toggle" aria-expanded={open} aria-controls="site-nav" aria-label={open ? t('Loka valmynd','Close menu') : t('Opna valmynd','Open menu')} onClick={() => setOpen(v => !v)}>
      <span className="menu-icon" aria-hidden="true"><span /><span /><span /></span>
    </button>
    <nav id="site-nav" className={`site-nav${open ? ' is-open' : ''}`} aria-label={t('Aðalvalmynd','Main navigation')} onClick={closeAll}>
      <div className="nav-group">
        <button ref={gamesToggle} type="button" className={`nav-group-toggle${inGames ? ' is-current' : ''}`} aria-expanded={gamesOpen} aria-controls="nav-games" onClick={() => setGamesOpen(v => !v)}>
          {t('Leikir','Games')} <svg className="nav-caret" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <div id="nav-games" className={`nav-submenu${gamesOpen ? ' is-open' : ''}`}>
          <Link href={home} aria-current={current === home ? 'page' : undefined}>{t('Allir daglegir leikir','All daily games')}</Link>
          {games.map(game => <Link key={game.id} href={game.href}
            aria-current={current === game.href ? 'page' : undefined}>{game.name}</Link>)}
        </div>
      </div>
      <Link href="/verkefni/" aria-current={['/verkefni', '/ferilskra', '/leikjasvor'].some(prefix => path.startsWith(prefix)) ? 'page' : undefined}>{t('Verkefni','Projects')}</Link>
    </nav>
  </header></>;
}

export function SiteFooter() {
  const t = useCopy(), locale = useLocale();
  const { enabled, toggleMotion } = useContext(Experience);
  return <footer className="footer wrap"><Link className="brand" href={localeHome(locale)}>sölvi hrafn<span className="brand-dot">.</span></Link>
    <span>Sölvi Hrafn Pétursson</span>
    <button className="motion-toggle" onClick={toggleMotion} aria-pressed={enabled}>{t('Hreyfingar:','Animations:')} {enabled ? t('á','on') : t('af','off')}</button>
    {locale === 'en' && <><Link href="/about/">About</Link><Link href="/privacy/">Privacy</Link></>}<a href="#">{t('Aftur upp','Back to top')} ↑</a>
  </footer>;
}

export function AnimatedPage({ children, className }) {
  const path = usePathname();
  const { reduced } = useContext(Experience);
  return <motion.main id="main" key={path} className={className} initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45 }}>{children}</motion.main>;
}

export function Reveal({ children, className, id, ...props }) {
  const { reduced } = useContext(Experience);
  return <motion.section className={className} id={id} {...props} initial={reduced ? false : { opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .08 }} transition={{ duration: .7, ease: [.22, 1, .36, 1] }}>{children}</motion.section>;
}

export function MagneticButton({ href, children }) {
  const { reduced } = useContext(Experience);
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18 }), sy = useSpring(y, { stiffness: 220, damping: 18 });
  function follow(event) {
    if (reduced || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - bounds.left - bounds.width / 2) * .16);
    y.set((event.clientY - bounds.top - bounds.height / 2) * .2);
  }
  return <motion.a className="button" href={href} style={{ x: sx, y: sy }} onPointerMove={follow} onPointerLeave={() => { x.set(0); y.set(0); }} whileTap={{ scale: .97 }}>{children}<span aria-hidden="true">↗</span></motion.a>;
}

export function Palette() {
  const { color, chooseColor } = useContext(Experience);
  return <div className="palette"><div className="swatches" role="group" aria-label="Veldu áherslulit síðunnar">{colors.map(item => <motion.button key={item.id} className={`swatch ${color === item.id ? 'selected' : ''}`} data-color={item.id} aria-label={item.name.split(' — ')[1]} aria-pressed={color === item.id} onClick={() => chooseColor(item.id)} whileHover={{ y: -6, scale: 1.08 }} whileTap={{ scale: .92 }}><span /></motion.button>)}</div><p aria-live="polite">{colors.find(item => item.id === color).name}</p></div>;
}

export function OrbitalArt() {
  const { reduced } = useContext(Experience);
  const x = useMotionValue(0), y = useMotionValue(0);
  const rotateY = useSpring(useTransform(x, [-.5, .5], [-9, 9]), { stiffness: 110, damping: 20 });
  const rotateX = useSpring(useTransform(y, [-.5, .5], [8, -8]), { stiffness: 110, damping: 20 });
  const { scrollY } = useScroll();
  const lift = useTransform(scrollY, [0, 800], [0, -55]);
  function tilt(event) {
    if (reduced || event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - box.left) / box.width - .5);
    y.set((event.clientY - box.top) / box.height - .5);
  }
  return <div className="art-stage" aria-hidden="true" onPointerMove={tilt} onPointerLeave={() => { x.set(0); y.set(0); }}>
    <motion.div className="art" style={{ rotateX: reduced ? 0 : rotateX, rotateY: reduced ? 0 : rotateY, y: reduced ? 0 : lift }}>
      <span className="art-label">HUGMYND Í MÓTUN / 001</span>
      <svg viewBox="0 0 560 560" className="orbital">
        <defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="currentColor" strokeOpacity=".09" /></pattern><radialGradient id="sun-light"><stop stopColor="white" stopOpacity=".22"/><stop offset="1" stopColor="white" stopOpacity="0"/></radialGradient></defs>
        <rect width="560" height="560" fill="url(#grid)" />
        <circle className="sun" cx="280" cy="280" r="161" /><circle cx="240" cy="240" r="190" fill="url(#sun-light)"/>
        <g className="orbit-spin" fill="none" stroke="currentColor" strokeWidth="1.3"><ellipse cx="280" cy="280" rx="232" ry="89" transform="rotate(-35 280 280)"/><ellipse cx="280" cy="280" rx="232" ry="89" transform="rotate(35 280 280)"/><ellipse cx="280" cy="280" rx="232" ry="89" transform="rotate(90 280 280)"/><circle cx="104" cy="316" r="9" fill="currentColor"/><circle cx="400" cy="133" r="6" fill="currentColor"/></g>
        <motion.g animate={reduced ? { y: 0, rotate: 0 } : { y: [0, -12, 0], rotate: [0, -3, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
          <path className="bird" d="M132 310C177 239 223 222 276 255C302 193 355 177 421 196C369 215 338 248 318 292L351 324L307 313C275 342 234 352 204 332L152 349L175 321Z"/><circle cx="323" cy="253" r="4" fill="var(--paper)"/>
        </motion.g>
        <path d="M448 404v22m-11-11h22M89 133v16m-8-8h16" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
      <div className="art-caption"><span>ALLT BYRJAR Á EINNI HUGMYND.</span><span>↗</span></div>
    </motion.div><div className="floating-note"><span>✳</span> Forvitnin ræður för.</div>
  </div>;
}

export function Marquee() {
  return <div className="marquee" aria-hidden="true"><div className="marquee-track">{[0, 1, 2, 3].map(i => <span key={i}>HUGMYNDIR <b>✳</b> FORRITUN <b>✳</b> FORVITNI <b>✳</b> SKÖPUN <b>✳</b> </span>)}</div></div>;
}
