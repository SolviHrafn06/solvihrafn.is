'use client';

import { createElement, useEffect, useMemo, useRef, useState } from 'react';
import { articleUrl, dailyRace, formatTime, isBetter, linkedTitle, loadArticle, loadPreviews, randomRace, raceShare, activeTime, filterLinks, titleKey, WIKI_ORIGIN } from './race.mjs';
import { NextDaily } from '../daily-ui';
import { findWikiRoute, RouteSearchLimit } from './route-solver.mjs';

const bestKey = race => 'wiki-hlaup:' + race.date + ':' + race.ids.join('-');
const endlessKey = 'wiki-hlaup:endless-history';
const PAGE_SIZE = 40;
const ARTICLE_SIZE = 22;

function readBest(race) {
  try {
    const result = JSON.parse(localStorage.getItem(bestKey(race)));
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

function RaceInfo({ from, to }) {
  const dialog = useRef(null);
  const request = useRef(null);
  const [previews, setPreviews] = useState(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => () => { request.current?.abort(); request.current = null; }, []);

  async function load() {
    if (request.current || previews) return;
    const next = new AbortController();
    request.current = next;
    setLoading(true);
    setFailed(false);
    const deadline = setTimeout(() => next.abort(), 9000);
    try {
      const info = await loadPreviews([from, to], { signal: next.signal });
      if (request.current === next) setPreviews(info);
    } catch {
      if (request.current === next) setFailed(true);
    } finally {
      clearTimeout(deadline);
      if (request.current === next) { request.current = null; setLoading(false); }
    }
  }

  return <>
    <button type="button" className="wiki-btn" aria-haspopup="dialog" onClick={() => { dialog.current?.showModal(); load(); }}>Um greinarnar</button>
    <dialog className="wiki-dialog wiki-info" ref={dialog} aria-labelledby="wiki-info-title">
      <h2 id="wiki-info-title">Um greinarnar</h2>
      {loading && <p className="wiki-note" role="status">Sæki lýsingar…</p>}
      {failed && <p className="wiki-error" role="alert">Náði ekki að sækja lýsingarnar.</p>}
      {previews && <>
        {[from, to].map((title, i) => <section className="wiki-preview" key={title}>
          <p className="wiki-note">{i === 0 ? 'Byrjun' : 'Mark'}</p>
          <h3 lang="en">{title}</h3>
          {previews[i] ? <p lang="en">{previews[i]}</p> : <p className="wiki-note">Engin stutt lýsing fannst.</p>}
        </section>)}
        {previews.some(Boolean) && <p className="wiki-source">Wikipedia · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></p>}
      </>}
      <div className="wiki-actions">
        {failed && <button type="button" className="wiki-btn" onClick={load}>Reyna aftur</button>}
        <button type="button" className="wiki-btn" autoFocus onClick={() => dialog.current?.close()}>Loka</button>
      </div>
    </dialog>
  </>;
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
  const [dailyAttempt, setDailyAttempt] = useState(0);
  const [dailyError, setDailyError] = useState(false);
  const [endless, setEndless] = useState(null);
  const [practice, setPractice] = useState(false);
  const race = practice ? endless : today;
  const [drawing, setDrawing] = useState(false);
  const [surrender, setSurrender] = useState(null);
  const [dailyRevealed, setDailyRevealed] = useState(false);
  const recentTitles = useRef([]);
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
  const giveUp = useRef(null);
  const solutionRequest = useRef(null);
  const surrenderTop = useRef(null);
  const switchMode = useRef(null);
  const raceTop = useRef(null);

  useEffect(() => () => { controller.current?.abort(); solutionRequest.current?.abort(); }, []);

  useEffect(() => {
    let current = true;
    const request = new AbortController();
    const deadline = setTimeout(() => request.abort(), 11000);
    setDailyError(false);
    dailyRace(new Date(), { signal: request.signal }).then(next => {
      if (!current) return;
      setToday(next);
      setBest(readBest(next));
      try { setDailyRevealed(localStorage.getItem(bestKey(next) + ':revealed') === '1'); } catch {}
    }).catch(() => { if (current) setDailyError(true); }).finally(() => clearTimeout(deadline));
    return () => { current = false; clearTimeout(deadline); request.abort(); };
  }, [dailyAttempt]);

  const won = run?.result;
  useEffect(() => {
    if (!run || won || surrender || pending) return;
    const update = () => { if (!controller.current) setElapsed(activeTime(run, performance.now())); };
    update();
    const timer = setInterval(update, 200);
    return () => clearInterval(timer);
  }, [run, won, surrender, pending]);

  const gaveUp = Boolean(surrender);
  useEffect(() => { if (gaveUp) surrenderTop.current?.focus(); }, [gaveUp]);

  const actualTitle = run?.article.title;
  useEffect(() => {
    if (!actualTitle) return;
    const heading = won ? resultsTop.current : articleTop.current;
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: !won && window.matchMedia('(max-width: 720px)').matches ? 'start' : 'nearest' });
  }, [actualTitle, won]);

  const article = run?.article;
  const blocks = useMemo(() => article && !won && !gaveUp ? articleBlocks(article) : [], [article, won, gaveUp]);
  const visibleLinks = useMemo(() => article ? filterLinks(article.links.values(), filter) : [], [article, filter]);

  async function travel(title, starting = false) {
    if (!race || controller.current || (!starting && (!run || won || surrender || !run.article.links.has(titleKey(title))))) return;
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
      if (starting) {
        setSurrender(null);
        if (!practice && race.date) try { localStorage.setItem('wiki-hlaup:started:' + race.date, '1'); } catch {}
      }
      setRun({ article: next, path, ms, started: performance.now(), result });
      setElapsed(ms);
      setFilter('');
      setLimit(PAGE_SIZE);
      setArticleLimit(ARTICLE_SIZE);
      if (!practice && !dailyRevealed && result && isBetter(result, best)) {
        setBest(result);
        try { localStorage.setItem(bestKey(race), JSON.stringify(result)); } catch {}
      }
    } catch {
      if (run && !won && !surrender) setRun({ ...run, ms: previousMs, started: performance.now() });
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
    solutionRequest.current?.abort();
    solutionRequest.current = null;
    setSurrender(null);
    setRun(null);
    setElapsed(0);
    setError('');
  }

  async function drawPractice() {
    if (controller.current) return;
    const request = new AbortController();
    controller.current = request;
    setDrawing(true);
    setEndless(null);
    setError('');
    let recent = recentTitles.current;
    try {
      const saved = JSON.parse(localStorage.getItem(endlessKey));
      if (Array.isArray(saved)) recent = saved.slice(-10);
    } catch {}
    const deadline = setTimeout(() => request.abort(), 11000);
    try {
      const next = await randomRace({ recent, signal: request.signal });
      request.signal.throwIfAborted();
      recentTitles.current = [...recent, next.from, next.to].slice(-10);
      try { localStorage.setItem(endlessKey, JSON.stringify(recentTitles.current)); } catch {}
      setEndless(next);
    } catch {
      setError('Náði ekki að sækja nýjar greinar.');
    } finally {
      clearTimeout(deadline);
      if (controller.current === request) { controller.current = null; setDrawing(false); }
    }
  }

  function changeMode() {
    if (controller.current) return;
    if (run && !won && !surrender && !switchMode.current?.open) {
      switchMode.current?.showModal();
      return;
    }
    switchMode.current?.close();
    if (!practice && !endless) drawPractice();
    resetRun();
    setPractice(!practice);
  }

  function newRoute() {
    if (controller.current) return;
    drawPractice();
    resetRun();
    raceTop.current?.focus();
  }

  async function revealRoute(extended = false) {
    if (!race || controller.current || won || solutionRequest.current) return;
    giveUp.current?.close();
    const request = new AbortController();
    solutionRequest.current = request;
    setError('');
    setSurrender({ status: 'searching', extended });
    const timeout = setTimeout(() => request.abort(), extended ? 28000 : 14000);
    try {
      const path = await findWikiRoute(race.from, race.to, { signal: request.signal, maxRequests: extended ? 90 : 45 });
      if (solutionRequest.current !== request) return;
      request.signal.throwIfAborted();
      setSurrender(path ? { status: 'found', path } : { status: 'not-found' });
      if (path && !practice) {
        setDailyRevealed(true);
        try { localStorage.setItem(bestKey(race) + ':revealed', '1'); } catch {}
      }
    } catch (failure) {
      if (solutionRequest.current !== request) return;
      setSurrender({ status: request.signal.aborted || failure instanceof RouteSearchLimit ? 'limited' : 'error', extended });
    } finally {
      clearTimeout(timeout);
      if (solutionRequest.current === request) solutionRequest.current = null;
    }
  }

  function start() { travel(race.from, true); }
  function follow(title) { if (!pending) travel(title); }

  return <>
    <header className="wiki-intro"><h1>Wiki-hlaup</h1><p>Frá einni Wikipedia-grein í aðra. Fæstir smellir vinna.</p></header>
      <div className="wiki-modes" role="group" aria-label="Veldu leik">
        <button type="button" className="wiki-btn" aria-pressed={!practice} disabled={Boolean(pending) || drawing} onClick={() => { if (practice) changeMode(); }}>Wiki-hlaup dagsins</button>
        <button type="button" className="wiki-btn" aria-pressed={practice} disabled={Boolean(pending) || drawing} onClick={() => { if (!practice) changeMode(); }}>Endalaust spil</button>
      </div>
      <section className="wiki-race" aria-label={practice ? 'Endalaust spil' : 'Hlaup dagsins'}>
        <div className="wiki-race-top">
          <p className="wiki-day" tabIndex={-1} ref={raceTop}>{practice ? 'Endalaust spil' : race ? 'Hlaup #' + race.day : 'Hlaup dagsins'}</p>
          {race && <RaceInfo key={JSON.stringify([race.from, race.to])} from={race.from} to={race.to} />}
        </div>
        {!race && !practice ? (dailyError ? <>
          <p role="alert" className="wiki-error">Náði ekki að sækja hlaup dagsins.</p>
          <button type="button" className="wiki-btn wiki-primary" onClick={() => setDailyAttempt(n => n + 1)}>Reyna aftur</button>
        </> : <p role="status" className="wiki-note">Sæki hlaup dagsins…</p>) : !race ? (drawing ? <p role="status" className="wiki-note">Sæki tvær greinar…</p> :
          <button className="wiki-btn wiki-primary" type="button" onClick={newRoute}>Reyna aftur</button>) : <>
        <dl className="wiki-ends">
          <div><dt>Byrjun</dt><dd>{race.from}</dd></div>
          <div><dt>Mark</dt><dd>{race.to}</dd></div>
        </dl>
        {run && !won && !surrender ? <div className="wiki-live">
          <span>{run.path.length - 1} smellir</span>
          <time aria-label="Tími">{formatTime(elapsed)}</time>
          <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={() => restart.current?.showModal()}>Byrja aftur</button>
          <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={() => giveUp.current?.showModal()}>Gefast upp</button>
          {practice && <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={newRoute}>Sleppa leið</button>}
        </div> : !run && !surrender && <>
          <p className="wiki-note">Smelltu á hlekki í greininni til að komast í mark. Ef smellirnir eru jafn margir ræður tíminn.</p>
          <div className="wiki-actions"><button className="wiki-btn wiki-primary" type="button" disabled={Boolean(pending)} onClick={start}>
            {pending ? 'Sæki greinina…' : 'Byrja'}
          </button>{practice && <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={newRoute}>Ný leið</button>}<button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={() => giveUp.current?.showModal()}>Gefast upp</button>{!practice && best && <span className="wiki-note">Met: {best.clicks} smellir · {formatTime(best.ms)}</span>}</div>
        </>}
        </>}
        {error && <p className="wiki-error" role="alert">{error} {run && !surrender ? 'Veldu hlekkinn aftur eða prófaðu annan.' : race ? 'Prófaðu aftur.' : ''}</p>}
      </section>

      {run && <section className="wiki-progress" aria-label="Leiðin þín">
        <ol>{run.path.map((title, i) => <li key={i} aria-current={i === run.path.length - 1 ? 'step' : undefined}>{title}</li>)}</ol>
      </section>}

      {surrender ? <section className="wiki-result">
        <h2 tabIndex={-1} ref={surrenderTop}>Gafst upp</h2>
        {surrender.status === 'searching' && <p className="wiki-note" role="status">Leita að stystu leið…</p>}
        {surrender.status === 'found' && <>
          <p className="wiki-note">Stysta leið: {surrender.path.length - 1} {surrender.path.length === 2 ? 'smellur' : 'smellir'}</p>
          <ol className="wiki-solution" lang="en">{surrender.path.map((title, i) => <li key={i}>{title}</li>)}</ol>
        </>}
        {surrender.status === 'not-found' && <p className="wiki-note">Engin leið fannst á milli greinanna.</p>}
        {surrender.status === 'limited' && <p className="wiki-note">Leitin tók of langan tíma. Ekki tókst að finna stystu leiðina.</p>}
        {surrender.status === 'error' && <p className="wiki-error" role="alert">Náði ekki að sækja hlekkina frá Wikipedia.</p>}
        <div className="wiki-actions">
          {practice && <button type="button" className="wiki-btn wiki-primary" onClick={newRoute}>Næsta leið</button>}
          {surrender.status === 'limited' && !surrender.extended && <button type="button" className="wiki-btn" onClick={() => revealRoute(true)}>Leita lengur</button>}
          {surrender.status === 'error' && <button type="button" className="wiki-btn" onClick={() => revealRoute(surrender.extended)}>Reyna leitina aftur</button>}
          {surrender.status !== 'searching' && <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={start}>{!practice && dailyRevealed ? '\u00c6fa sig' : 'Spila aftur'}</button>}
          {!practice && surrender.status !== 'searching' && <NextDaily current="wiki" />}
        </div>
      </section> : won ? <section className="wiki-result">
        <h2 tabIndex={-1} ref={resultsTop}>Komst í mark!</h2>
        <p className="wiki-score">{won.clicks} {won.clicks === 1 ? 'smellur' : 'smellir'} <span>·</span> {formatTime(won.ms)}</p>
        {!practice && best && <p className="wiki-note">Met: {best.clicks} smellir · {formatTime(best.ms)}</p>}
        <div className="wiki-actions">{(practice || !dailyRevealed) && <Share value={raceShare(race, won)} />}
          {practice && <button type="button" className="wiki-btn wiki-primary" disabled={Boolean(pending)} onClick={newRoute}>Næsta leið</button>}
          <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={start}>Spila aftur</button>
          {!practice && <NextDaily current="wiki" />}
        </div>
      </section> : article && <article className="wiki-article" aria-busy={Boolean(pending)}>
        <div className="wiki-article-head">
          <h2 tabIndex={-1} ref={articleTop} lang="en">{article.title}</h2>
          {pending && <p className="wiki-note" role="status">Sæki {pending}…</p>}
        </div>
        <div className="wiki-find">
          <p className="wiki-target"><strong>Mark:</strong> <span lang="en">{race.to}</span></p>
          <label htmlFor="wiki-filter">Leita í hlekkjum</label>
          <input id="wiki-filter" type="search" value={filter} autoComplete="off"
            onChange={e => { setFilter(e.target.value); setLimit(PAGE_SIZE); }} />
        </div>
        <section className="wiki-link-section" aria-labelledby="wiki-link-title">
          <h3 id="wiki-link-title">Hlekkir í greininni</h3>
          {visibleLinks.length ? <ul lang="en">{visibleLinks.slice(0, limit).map(title =>
            <li key={title}><button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={() => follow(title)}>{title}</button></li>)}</ul>
            : <p className="wiki-note">Engir hlekkir fundust.</p>}
          {visibleLinks.length > limit && <button type="button" className="wiki-btn" onClick={() => setLimit(n => n + PAGE_SIZE)}>Sjá fleiri hlekki</button>}
        </section>
        <div className="wiki-article-copy" lang="en">
          {blocks.slice(0, articleLimit).map((block, i) => renderBlock(block, i, follow, Boolean(pending)))}
          {blocks.length > articleLimit && <button type="button" lang="is" className="wiki-btn wiki-read-more" disabled={Boolean(pending)} onClick={() => setArticleLimit(n => n + ARTICLE_SIZE)}>Lesa meira</button>}
        </div>
        <p className="wiki-source">Stytt útgáfa af <a href={article.revision ? WIKI_ORIGIN + '/w/index.php?oldid=' + article.revision : articleUrl(article.title)} target="_blank" rel="noreferrer">greininni á Wikipedia</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></p>
      </article>}
    <dialog className="wiki-dialog" ref={switchMode} aria-labelledby="wiki-mode-title">
      <h2 id="wiki-mode-title">Skipta um leik?</h2>
      <p>Hlaupinu sem þú ert í lýkur.</p>
      <div className="wiki-actions">
        <button className="wiki-btn" type="button" autoFocus onClick={() => switchMode.current?.close()}>Hætta við</button>
        <button className="wiki-btn wiki-primary" type="button" onClick={changeMode}>Skipta</button>
      </div>
    </dialog>
    <dialog className="wiki-dialog" ref={giveUp} aria-labelledby="wiki-give-up-title">
      <h2 id="wiki-give-up-title">Gefast upp?</h2>
      <p>Hlaupinu lýkur og við leitum að stystu leiðinni.</p>
      <div className="wiki-actions">
        <button className="wiki-btn" type="button" autoFocus onClick={() => giveUp.current?.close()}>Hætta við</button>
        <button className="wiki-btn wiki-primary" type="button" onClick={() => revealRoute()}>Gefast upp og sjá leiðina</button>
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
