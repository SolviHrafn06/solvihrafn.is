'use client';

import { createElement, useEffect, useMemo, useRef, useState } from 'react';
import { articleUrl, dailyRace, formatTime, isBetter, linkedTitle, loadArticle, nextEndlessRace, raceShare, activeTime, filterLinks, titleKey, WIKI_ORIGIN } from './race.mjs';

const bestKey = date => 'wiki-hlaup:' + date;
const PAGE_SIZE = 40;
const ARTICLE_SIZE = 22;

function readBest(date) {
  try {
    const result = JSON.parse(localStorage.getItem(bestKey(date)));
    if (Number.isInteger(result?.clicks) && result.clicks > 0 && Number.isFinite(result.ms) && result.ms >= 0) return result;
  } catch {}
  return null;
}

const articleTags = new Set('p h2 h3 h4 h5 h6 ul ol li dl dt dd table caption thead tbody tfoot tr th td blockquote br em i strong b'.split(' '));
const blockTags = new Set('p h2 h3 h4 h5 h6 ul ol dl table blockquote'.split(' '));
const ignored = 'style, script, sup, aside, [hidden], .mw-editsection, .reference, .sortkey, .navbox, .reflist, .references, .hatnote, .metadata, .sidebar, .infobox, .ambox, .mw-empty-elt, .mw-hidden-catlinks';

function articleBlocks(article) {
  // Parse into an inert template, then rebuild only known elements and verified wiki links.
  const template = document.createElement('template');
  template.innerHTML = article.html;
  const read = (node, blocksOnly = false) => {
    if (node.nodeType === 3) return blocksOnly ? [] : [node.nodeValue];
    if (node.nodeType !== 1 || node.matches(ignored)) return [];
    const tag = node.localName;
    if (!blocksOnly && tag === 'a') {
      const slug = linkedTitle(node.getAttribute('href'));
      const title = slug && article.links.get(titleKey(slug));
      const text = node.textContent;
      return title && text.trim() ? [{ title, text }] : [text];
    }
    if (!(blocksOnly ? blockTags : articleTags).has(tag)) {
      return Array.from(node.childNodes).flatMap(child => read(child, blocksOnly));
    }
    if (blocksOnly && !node.textContent.trim()) return [];
    const props = {};
    if (tag === 'td' || tag === 'th') {
      if (node.colSpan > 1) props.colSpan = node.colSpan;
      if (node.rowSpan !== 1) props.rowSpan = node.rowSpan;
      if (tag === 'th' && ['row','col','rowgroup','colgroup'].includes(node.scope)) props.scope = node.scope;
    }
    let children = Array.from(node.childNodes).flatMap(child => read(child));
    if (['table','thead','tbody','tfoot','tr'].includes(tag)) {
      children = children.filter(child => typeof child !== 'string');
    }
    return [{ tag: /^h[2-5]$/.test(tag) ? 'h' + (Number(tag[1]) + 1) : tag, props, children }];
  };
  return Array.from(template.content.childNodes).flatMap(node => read(node, true));
}

function renderBlock(node, key, follow, pending) {
  if (typeof node === 'string') return node;
  if (node.title) return <button key={key} type="button" className="wiki-inline" disabled={pending} title={node.title} onClick={() => follow(node.title)}>{node.text}</button>;
  const children = node.children.map((child, i) => renderBlock(child, i, follow, pending));
  const element = createElement(node.tag, { ...node.props, key }, ...children);
  return node.tag === 'table' ? <div className="wiki-table" key={key} role="region" aria-label="Wikipedia table" tabIndex={0}>{element}</div> : element;
}

function Share({ value }) {
  const ref = useRef(null);
  const text = useRef(null);
  const [status, setStatus] = useState('');
  async function copy() {
    try { await navigator.clipboard.writeText(value); setStatus('Afritað!'); }
    catch { text.current?.focus(); text.current?.select(); setStatus('Afritaðu valda textann.'); }
  }
  return <>
    <button type="button" className="wiki-btn" aria-haspopup="dialog" onClick={() => { setStatus(''); ref.current?.showModal(); }}>Deila</button>
    <dialog className="wiki-dialog" ref={ref} aria-labelledby="wiki-share-title">
      <h2 id="wiki-share-title">Deila</h2>
      <textarea ref={text} readOnly value={value} rows={5} aria-label="Texti til að deila" />
      <div className="wiki-actions">
        <button type="button" className="wiki-btn wiki-primary" autoFocus onClick={copy}>Afrita texta</button>
        <button type="button" className="wiki-btn" onClick={() => ref.current?.close()}>Loka</button>
      </div>
      <p role="status">{status}</p>
    </dialog>
  </>;
}

export default function WikiRace() {
  const [today, setToday] = useState(null);
  const [endless, setEndless] = useState(null);
  const [practice, setPractice] = useState(false);
  const race = practice ? endless?.race : today;
  const [run, setRun] = useState(null);
  const [best, setBest] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [articleLimit, setArticleLimit] = useState(ARTICLE_SIZE);
  const controller = useRef(null);
  const cache = useRef(new Map());
  const articleTop = useRef(null);
  const resultsTop = useRef(null);
  const restart = useRef(null);
  const switchMode = useRef(null);
  const raceTop = useRef(null);

  useEffect(() => {
    const today = dailyRace();
    setToday(today);
    setBest(readBest(today.date));
    return () => controller.current?.abort();
  }, []);

  const won = run?.result;
  useEffect(() => {
    if (!run || won || pending) return;
    const update = () => { if (!controller.current) setElapsed(activeTime(run, performance.now())); };
    update();
    const timer = setInterval(update, 200);
    return () => clearInterval(timer);
  }, [run, won, pending]);

  const actualTitle = run?.article.title;
  useEffect(() => {
    if (!actualTitle) return;
    const heading = won ? resultsTop.current : articleTop.current;
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'nearest' });
  }, [actualTitle, won]);

  const article = run?.article;
  const blocks = useMemo(() => article && !won ? articleBlocks(article) : [], [article, won]);
  const visibleLinks = useMemo(() => article ? filterLinks(article.links.values(), filter) : [], [article, filter]);

  async function travel(title, starting = false) {
    if (!race || controller.current || (!starting && (!run || won || !run.article.links.has(titleKey(title))))) return;
    const request = new AbortController();
    controller.current = request;
    const previousMs = run && !won ? activeTime(run, performance.now()) : 0;
    if (run && !won) setElapsed(previousMs);
    setPending(title);
    setError('');
    const deadline = setTimeout(() => request.abort(), 11000);
    try {
      const key = titleKey(title);
      const next = cache.current.get(key) || await loadArticle(title, { signal: request.signal });
      if (request.signal.aborted) throw new Error('Article load timed out');
      cache.current.set(key, next);
      cache.current.set(titleKey(next.title), next);
      while (cache.current.size > 32) cache.current.delete(cache.current.keys().next().value);
      const path = starting ? [next.title] : [...run.path, next.title];
      const ms = starting ? 0 : previousMs;
      const result = titleKey(next.title) === titleKey(race.to)
        ? { clicks: path.length - 1, ms } : null;
      setRun({ article: next, path, ms, started: performance.now(), result });
      setElapsed(ms);
      setFilter('');
      setLimit(PAGE_SIZE);
      setArticleLimit(ARTICLE_SIZE);
      if (!practice && result && isBetter(result, best)) {
        setBest(result);
        try { localStorage.setItem(bestKey(race.date), JSON.stringify(result)); } catch {}
      }
    } catch {
      if (run && !won) setRun({ ...run, ms: previousMs, started: performance.now() });
      setError('Náði ekki að sækja greinina „' + title + '“.');
    } finally {
      clearTimeout(deadline);
      if (controller.current === request) {
        controller.current = null;
        setPending('');
      }
    }
  }

  function resetRun() {
    setRun(null);
    setElapsed(0);
    setError('');
  }

  function changeMode() {
    if (controller.current) return;
    if (run && !won && !switchMode.current?.open) {
      switchMode.current?.showModal();
      return;
    }
    switchMode.current?.close();
    if (!practice && !endless) setEndless(nextEndlessRace(today));
    resetRun();
    setPractice(!practice);
  }

  function newRoute() {
    if (controller.current) return;
    setEndless(nextEndlessRace(today, endless));
    resetRun();
    raceTop.current?.focus();
  }

  function start() { travel(race.from, true); }
  function follow(title) { if (!pending) travel(title); }

  return <>
    <header className="wiki-intro"><h1>Wiki-hlaup</h1><p>Frá einni Wikipedia-grein í aðra. Fæstir smellir vinna.</p></header>
    {!race ? <p role="status">Sæki hlaup dagsins…</p> : <>
      <div className="wiki-modes" role="group" aria-label="Veldu leik">
        <button type="button" className="wiki-btn" aria-pressed={!practice} disabled={Boolean(pending)} onClick={() => { if (practice) changeMode(); }}>Wiki-hlaup dagsins</button>
        <button type="button" className="wiki-btn" aria-pressed={practice} disabled={Boolean(pending)} onClick={() => { if (!practice) changeMode(); }}>Endalaust spil</button>
      </div>
      <section className="wiki-race" aria-label={practice ? 'Endalaust spil' : 'Hlaup dagsins'}>
        <p className="wiki-day" tabIndex={-1} ref={raceTop}>{practice ? 'Endalaust spil' : 'Hlaup #' + race.day}</p>
        <dl className="wiki-ends">
          <div><dt>Byrjun</dt><dd>{race.from}</dd></div>
          <div><dt>Mark</dt><dd>{race.to}</dd></div>
        </dl>
        {run && !won ? <div className="wiki-live">
          <span>{run.path.length - 1} smellir</span>
          <time aria-label="Tími">{formatTime(elapsed)}</time>
          <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={() => restart.current?.showModal()}>Byrja aftur</button>
          {practice && <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={newRoute}>Sleppa leið</button>}
        </div> : !run && <>
          <p className="wiki-note">Smelltu á hlekki í greininni til að komast í mark. Ef smellirnir eru jafn margir ræður tíminn.</p>
          <div className="wiki-actions"><button className="wiki-btn wiki-primary" type="button" disabled={Boolean(pending)} onClick={start}>
            {pending ? 'Sæki greinina…' : 'Byrja'}
          </button>{practice && <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={newRoute}>Ný leið</button>}{!practice && best && <span className="wiki-note">Met: {best.clicks} smellir · {formatTime(best.ms)}</span>}</div>
        </>}
        {error && <p className="wiki-error" role="alert">{error} {run ? 'Veldu hlekkinn aftur eða prófaðu annan.' : 'Prófaðu aftur.'}</p>}
      </section>

      {run && <section className="wiki-progress" aria-label="Leiðin þín">
        <ol>{run.path.map((title, i) => <li key={i} aria-current={i === run.path.length - 1 ? 'step' : undefined}>{title}</li>)}</ol>
      </section>}

      {won ? <section className="wiki-result">
        <h2 tabIndex={-1} ref={resultsTop}>Komst í mark!</h2>
        <p className="wiki-score">{won.clicks} {won.clicks === 1 ? 'smellur' : 'smellir'} <span>·</span> {formatTime(won.ms)}</p>
        {!practice && best && <p className="wiki-note">Met: {best.clicks} smellir · {formatTime(best.ms)}</p>}
        <div className="wiki-actions"><Share value={raceShare(race, won)} />
          {practice && <button type="button" className="wiki-btn wiki-primary" disabled={Boolean(pending)} onClick={newRoute}>Næsta leið</button>}
          <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={start}>Spila aftur</button>
        </div>
      </section> : article && <article className="wiki-article" aria-busy={Boolean(pending)}>
        <div className="wiki-article-head">
          <h2 tabIndex={-1} ref={articleTop} lang="en">{article.title}</h2>
          <a href="#wiki-link-title" className="wiki-jump">Sjá hlekki ↓</a>
        </div>
        {pending && <p className="wiki-note" role="status">Sæki {pending}…</p>}
        <div className="wiki-article-copy" lang="en">
          {blocks.slice(0, articleLimit).map((block, i) => renderBlock(block, i, follow, Boolean(pending)))}
          {blocks.length > articleLimit && <button type="button" lang="is" className="wiki-btn wiki-read-more" disabled={Boolean(pending)} onClick={() => setArticleLimit(n => n + ARTICLE_SIZE)}>Lesa meira</button>}
        </div>
        <section className="wiki-link-section" aria-labelledby="wiki-link-title">
          <h3 id="wiki-link-title">Hlekkir í greininni</h3>
          <label htmlFor="wiki-filter">Sía hlekki</label>
          <input id="wiki-filter" type="search" value={filter} onChange={e => { setFilter(e.target.value); setLimit(PAGE_SIZE); }} />
          {visibleLinks.length ? <ul lang="en">{visibleLinks.slice(0, limit).map(title =>
            <li key={title}><button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={() => follow(title)}>{title}</button></li>)}</ul>
            : <p className="wiki-note">Engir hlekkir fundust.</p>}
          {visibleLinks.length > limit && <button type="button" className="wiki-btn" onClick={() => setLimit(n => n + PAGE_SIZE)}>Sjá fleiri hlekki</button>}
        </section>
        <p className="wiki-source">Stytt útgáfa af <a href={article.revision ? WIKI_ORIGIN + '/w/index.php?oldid=' + article.revision : articleUrl(article.title)} target="_blank" rel="noreferrer">greininni á Wikipedia</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></p>
      </article>}
    </>}
    <dialog className="wiki-dialog" ref={switchMode} aria-labelledby="wiki-mode-title">
      <h2 id="wiki-mode-title">Skipta um leik?</h2>
      <p>Hlaupinu sem þú ert í lýkur.</p>
      <div className="wiki-actions">
        <button className="wiki-btn" type="button" autoFocus onClick={() => switchMode.current?.close()}>Hætta við</button>
        <button className="wiki-btn wiki-primary" type="button" onClick={changeMode}>Skipta</button>
      </div>
    </dialog>
    <dialog className="wiki-dialog" ref={restart} aria-labelledby="wiki-restart-title">
      <h2 id="wiki-restart-title">Byrja aftur?</h2>
      <p>Leiðin og tíminn í þessu hlaupi núllstillast.</p>
      <div className="wiki-actions">
        <button className="wiki-btn" type="button" autoFocus onClick={() => restart.current?.close()}>Hætta við</button>
        <button className="wiki-btn wiki-primary" type="button" onClick={() => { restart.current?.close(); start(); }}>Byrja aftur</button>
      </div>
    </dialog>
  </>;
}
