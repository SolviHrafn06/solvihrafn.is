'use client';

import { useCopy } from '../site-locale';

import { createElement, useEffect, useMemo, useRef, useState } from 'react';
import { articleUrl, dailyRace, formatTime, isBetter, linkedTitle, loadArticle, loadPreviews, randomRace, raceShare, filterLinks, titleKey, WIKI_ORIGIN } from './race.mjs';
import { GiveUp, NextDaily } from '../daily-ui';
import { DailyResults } from '../daily-results';
import { readWikiRun, packWikiRun, runElapsed, wikiResumeKey } from './resume.mjs';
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
  const t = useCopy();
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
    <button type="button" className="wiki-btn" aria-haspopup="dialog" onClick={() => { dialog.current?.showModal(); load(); }}>{t("Um greinarnar", "About the articles")}</button>
    <dialog className="wiki-dialog wiki-info" ref={dialog} aria-labelledby="wiki-info-title">
      <h2 id="wiki-info-title">{t("Um greinarnar", "About the articles")}</h2>
      {loading && <p className="wiki-note" role="status">{t("Sæki lýsingar…", "Loading descriptions…")}</p>}
      {failed && <p className="wiki-error" role="alert">{t("Náði ekki að sækja lýsingarnar.", "Couldn’t load the article descriptions.")}</p>}
      {previews && <>
        {[from, to].map((title, i) => <section className="wiki-preview" key={title}>
          <p className="wiki-note">{i === 0 ? t("Byrjun", "Start") : t("Mark", "Target")}</p>
          <h3 lang="en">{title}</h3>
          {previews[i] ? <p lang="en">{previews[i]}</p> : <p className="wiki-note">{t("Engin stutt lýsing fannst.", "No short description available.")}</p>}
        </section>)}
        {previews.some(Boolean) && <p className="wiki-source">Wikipedia · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></p>}
      </>}
      <div className="wiki-actions">
        {failed && <button type="button" className="wiki-btn" onClick={load}>{t("Reyna aftur", "Try again")}</button>}
        <button type="button" className="wiki-btn" autoFocus onClick={() => dialog.current?.close()}>{t("Loka", "Close")}</button>
      </div>
    </dialog>
  </>;
}

function Share({ value }) {
  const t = useCopy();
  const ref = useRef(null);
  const text = useRef(null);
  const [status, setStatus] = useState('');
  async function copy() {
    try { await navigator.clipboard.writeText(value); setStatus(t("Afritað!", "Copied!")); }
    catch { text.current?.focus(); text.current?.select(); setStatus(t("Afritaðu valda textann.", "Copy the selected text.")); }
  }
  return <>
    <button type="button" className="wiki-btn" aria-haspopup="dialog" onClick={() => { setStatus(''); ref.current?.showModal(); }}>{t("Deila", "Share")}</button>
    <dialog className="wiki-dialog" ref={ref} aria-labelledby="wiki-share-title">
      <h2 id="wiki-share-title">{t("Deila", "Share")}</h2>
      <textarea ref={text} readOnly value={value} rows={5} aria-label={t("Texti til að deila", "Text to share")} />
      <div className="wiki-actions">
        <button type="button" className="wiki-btn wiki-primary" autoFocus onClick={copy}>{t("Afrita texta", "Copy text")}</button>
        <button type="button" className="wiki-btn" onClick={() => ref.current?.close()}>{t("Loka", "Close")}</button>
      </div>
      <p role="status">{status}</p>
    </dialog>
  </>;
}

export default function WikiRace() {
  const t = useCopy();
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
  const solutionRequest = useRef(null);
  const surrenderTop = useRef(null);
  const switchMode = useRef(null);
  const raceTop = useRef(null);

  const active = useRef(null);

  function persist() {
    try {
      if (active.current) localStorage.setItem(wikiResumeKey, packWikiRun(active.current, performance.now()));
      else localStorage.removeItem(wikiResumeKey);
    } catch {}
  }

  useEffect(() => {
    let saved = null;
    try { saved = readWikiRun(localStorage.getItem(wikiResumeKey), new Date().toISOString().slice(0, 10)); } catch {}
    if (saved) {
      active.current = {...saved, started: document.hidden ? null : performance.now()};
      if (saved.practice) {
        setEndless(saved.race);
        setPractice(true);
      } else {
        setToday(saved.race);
        setBest(readBest(saved.race));
        try { setDailyRevealed(localStorage.getItem(bestKey(saved.race) + ':revealed') === '1'); } catch {}
      }
      cache.current.set(titleKey(saved.article.title), saved.article);
      setRun({...active.current, result:null});
      setElapsed(saved.ms);
    }

    function pause() {
      if (!active.current) return;
      const ms = runElapsed(active.current, performance.now());
      active.current = {...active.current, ms, started:null};
      persist();
    }
    function resume(event) {
      if (event?.persisted) {
        active.current = null;
        window.location.reload();
        return;
      }
      if (active.current?.started === null && !controller.current && !document.hidden) {
        active.current = {...active.current, started:performance.now()};
      }
    }
    function visibility() { if (document.hidden) pause(); else resume(); }
    window.addEventListener('pagehide', pause);
    window.addEventListener('pageshow', resume);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      pause();
      controller.current?.abort();
      solutionRequest.current?.abort();
      window.removeEventListener('pagehide', pause);
      window.removeEventListener('pageshow', resume);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  useEffect(() => {
    if (active.current && !active.current.practice) return;
    let current = true;
    const request = new AbortController();
    const deadline = setTimeout(() => request.abort(), 20000);
    setDailyError(false);
    dailyRace(new Date(), { signal: request.signal }).then(next => {
      if (!current) return;
      setToday(next);
      setBest(readBest(next));
      try { setDailyRevealed(localStorage.getItem(bestKey(next) + ':revealed') === '1'); } catch {}
    }).catch(() => { if (current) setDailyError(true); }).finally(() => clearTimeout(deadline));
    return () => { current = false; clearTimeout(deadline); request.abort(); };
  }, [dailyAttempt]);

  useEffect(() => {
    if (!race || practice || active.current) return;
    try {
      const path = JSON.parse(localStorage.getItem(bestKey(race) + ':solution'));
      if (Array.isArray(path) && path.length > 1 && path.every(title => typeof title === 'string') &&
          titleKey(path[0]) === titleKey(race.from) && titleKey(path.at(-1)) === titleKey(race.to)) {
        setSurrender({status:'found', path, restored:true});
      }
    } catch {}
  }, [race, practice]);

  const won = run?.result;
  const playing = Boolean(run && !won && !surrender);
  useEffect(() => {
    if (!run || won || surrender || pending) return;
    const update = () => { if (active.current && !controller.current) setElapsed(runElapsed(active.current, performance.now())); };
    update();
    const timer = setInterval(update, 200);
    return () => clearInterval(timer);
  }, [run, won, surrender, pending]);

  const gaveUp = Boolean(surrender);
  useEffect(() => { if (gaveUp && !surrender.restored) surrenderTop.current?.focus(); }, [gaveUp]);

  const actualTitle = run?.article.title;
  useEffect(() => {
    if (!actualTitle) return;
    const heading = won ? resultsTop.current : articleTop.current;
    heading?.focus({ preventScroll: true });
    if (!won && window.matchMedia('(max-width: 720px)').matches) {
      // Bring the target, search, and opening links into view together.
      window.scrollTo({top:0, behavior:'instant'});
    } else {
      heading?.scrollIntoView({block:'nearest'});
    }
  }, [actualTitle, won]);

  const article = run?.article;
  const blocks = useMemo(() => article && !won && !gaveUp ? articleBlocks(article) : [], [article, won, gaveUp]);
  const visibleLinks = useMemo(() => article ? filterLinks(article.links.values(), filter) : [], [article, filter]);

  async function travel(title, starting = false) {
    if (!race || controller.current || (!starting && (!run || won || surrender || !run.article.links.has(titleKey(title))))) return;
    const request = new AbortController();
    controller.current = request;
    const previousMs = active.current ? runElapsed(active.current, performance.now()) : 0;
    if (active.current) {
      active.current = {...active.current, ms:previousMs, started:null};
      setElapsed(previousMs);
      persist();
    }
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
      if (starting) setSurrender(null);
      const nextRun = { article:next, path, ms, started:document.hidden ? null : performance.now(), result };
      active.current = result ? null : {...nextRun, race, practice};
      persist();
      setRun(nextRun);
      setElapsed(ms);
      setFilter('');
      setLimit(PAGE_SIZE);
      setArticleLimit(ARTICLE_SIZE);
      if (!practice && !dailyRevealed && result && isBetter(result, best)) {
        setBest(result);
        try { localStorage.setItem(bestKey(race), JSON.stringify(result)); } catch {}
      }
    } catch {
      if (active.current) active.current = {...active.current, started:document.hidden ? null : performance.now()};
      setError(t("Náði ekki að sækja greinina „", "Couldn’t load the article “") + title + '“.');
    } finally {
      clearTimeout(deadline);
      if (controller.current === request) {
        controller.current = null;
        setPending('');
      }
    }
  }

  function resetRun() {
    active.current = null;
    persist();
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
    const deadline = setTimeout(() => request.abort(), 20000);
    try {
      const next = await randomRace({ recent, signal: request.signal });
      request.signal.throwIfAborted();
      recentTitles.current = [...recent, next.from, next.to].slice(-10);
      try { localStorage.setItem(endlessKey, JSON.stringify(recentTitles.current)); } catch {}
      setEndless(next);
    } catch {
      setError(t("Náði ekki að sækja nýjar greinar.", "Couldn’t load new articles."));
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
    requestAnimationFrame(() => raceTop.current?.focus());
  }

  function replaceDailyRoute() {
    resetRun();
    setToday(null);
    setDailyAttempt(attempt => attempt + 1);
  }

  async function revealRoute(extended = false) {
    if (!race || controller.current || won || solutionRequest.current) return;
    active.current = null;
    persist();
    const request = new AbortController();
    solutionRequest.current = request;
    setError('');
    setSurrender({ status: 'searching', extended });
    const timeout = setTimeout(() => request.abort(), extended ? 90000 : 45000);
    try {
      const path = race.solution ?? await findWikiRoute(race.from, race.to, { signal: request.signal, maxRequests: extended ? 240 : 100 });
      if (solutionRequest.current !== request) return;
      request.signal.throwIfAborted();
      setSurrender(path ? { status: 'found', path } : { status: 'not-found' });
      if (path && !practice) {
        setDailyRevealed(true);
        try {
          localStorage.setItem(bestKey(race) + ':revealed', '1');
          localStorage.setItem(bestKey(race) + ':solution', JSON.stringify(path));
        } catch {}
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
    <header className="wiki-intro" data-playing={playing}><h1>{t("Wiki-hlaup", "Daily Wikipedia Race")}</h1>{!playing && <p>{t("Frá einni Wikipedia-grein í aðra. Fæstir smellir vinna.", "Get from one Wikipedia article to another. Fewest clicks wins.")}</p>}</header>
      {!playing && <>
      <div className="wiki-modes" role="group" aria-label={t("Veldu leik", "Choose a mode")}>
        <button type="button" className="wiki-btn" aria-pressed={!practice} disabled={Boolean(pending) || drawing} onClick={() => { if (practice) changeMode(); }}>{t("Wiki-hlaup dagsins", "Daily race")}</button>
        <button type="button" className="wiki-btn" aria-pressed={practice} disabled={Boolean(pending) || drawing} onClick={() => { if (!practice) changeMode(); }}>{t("Endalaust spil", "Endless play")}</button>
      </div>
      <section className="wiki-race" aria-label={practice ? t("Endalaust spil", "Endless play") : t("Hlaup dagsins", "Today’s race")}>
        <div className="wiki-race-top">
          <p className="wiki-day" tabIndex={-1} ref={raceTop}>{practice ? t("Endalaust spil", "Endless play") : race ? t("Hlaup #", "Race #") + race.day : t("Hlaup dagsins", "Today’s race")}</p>
          {race && <RaceInfo key={JSON.stringify([race.from, race.to])} from={race.from} to={race.to} />}
        </div>
        {!race && !practice ? (dailyError ? <>
          <p role="alert" className="wiki-error">{t("Náði ekki að sækja hlaup dagsins.", "Couldn’t load today’s race.")}</p>
          <button type="button" className="wiki-btn wiki-primary" onClick={() => setDailyAttempt(n => n + 1)}>{t("Reyna aftur", "Try again")}</button>
        </> : <p role="status" className="wiki-note">{t("Sæki hlaup dagsins…", "Loading today’s race…")}</p>) : !race ? (drawing ? <p role="status" className="wiki-note">{t("Sæki tvær greinar…", "Looking for two articles…")}</p> :
          <button className="wiki-btn wiki-primary" type="button" onClick={newRoute}>{t("Reyna aftur", "Try again")}</button>) : <>
        <dl className="wiki-ends">
          <div><dt>{t("Byrjun", "Start")}</dt><dd>{race.from}</dd></div>
          <div><dt>{t("Mark", "Target")}</dt><dd>{race.to}</dd></div>
        </dl>
        {!run && !surrender && <>
          <p className="wiki-note">{t("Smelltu á hlekki í greininni til að komast í mark. Ef smellirnir eru jafn margir ræður tíminn.", "Follow links in the article to reach the target. If two runs take the same number of clicks, the faster run wins.")}</p>
          <div className="wiki-actions"><button className="wiki-btn wiki-primary" type="button" disabled={Boolean(pending)} onClick={start}>
            {pending ? t("Sæki greinina…", "Loading article…") : t("Byrja", "Start")}
          </button>{practice && <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={newRoute}>{t("Ný leið", "New route")}</button>}<GiveUp className="wiki-btn" disabled={Boolean(pending)} onConfirm={() => revealRoute()} description={t("Hlaupinu lýkur og við leitum að stystu leiðinni.", "This ends your race and starts a search for the shortest route.")} />{!practice && best && <span className="wiki-note">{t("Met: ", "Best: ")}{best.clicks}{t(" smellir · ", " clicks · ")}{formatTime(best.ms)}</span>}</div>
        </>}
        </>}
        {error && <p className="wiki-error" role="alert">{error} {run && !surrender ? t("Veldu hlekkinn aftur eða prófaðu annan.", "Select the link again or try a different one.") : race ? t("Prófaðu aftur.", "Try again.") : ''}</p>}
      </section></>}

      {playing && <section className="wiki-live-panel" aria-label={t('Hlaup í gangi', 'Race in progress')}>
        <div className="wiki-live-target">
          <span>{t('Mark', 'Target')}</span>
          <strong lang="en">{race.to}</strong>
        </div>
        <div className="wiki-live-meta">
          <span>{run.path.length - 1} {run.path.length === 2 ? t('smellur','click') : t('smellir','clicks')}</span>
          <time aria-label={t('Tími', 'Time')}>{formatTime(elapsed)}</time>
        </div>
        <div className="wiki-live-actions">
          <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={() => restart.current?.showModal()}>{t('Byrja aftur', 'Restart')}</button>
          <GiveUp className="wiki-btn" disabled={Boolean(pending)} onConfirm={() => revealRoute()} description={t("Hlaupinu lýkur og við leitum að stystu leiðinni.", "This ends your race and starts a search for the shortest route.")} />
          <details className="wiki-live-options">
            <summary>{t('Meira', 'More')}</summary>
            <div className="wiki-options-body">
              {practice && <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={newRoute}>{t('Sleppa leið', 'Skip route')}</button>}
              <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={changeMode}>
                {practice ? t('Hlaup dagsins', 'Daily race') : t('Endalaust spil', 'Endless play')}
              </button>
              <RaceInfo key={JSON.stringify([race.from, race.to])} from={race.from} to={race.to} />
              <div className="wiki-progress" aria-label={t('Leiðin þín', 'Your route')}>
                <ol>{run.path.map((title, i) => <li key={i} lang="en" aria-current={i === run.path.length - 1 ? 'step' : undefined}>{title}</li>)}</ol>
              </div>
            </div>
          </details>
        </div>
        {error && <p className="wiki-error" role="alert">{error} {t('Veldu hlekkinn aftur eða prófaðu annan.', 'Select the link again or try a different one.')}</p>}
      </section>}

      {run && !playing && <section className="wiki-progress" aria-label={t("Leiðin þín", "Your route")}>
        <ol>{run.path.map((title, i) => <li key={i} aria-current={i === run.path.length - 1 ? 'step' : undefined}>
          <a lang="en" href={articleUrl(title)} target="_blank" rel="noreferrer"><u>{title}</u></a>
        </li>)}</ol>
      </section>}

      {surrender ? <section className="wiki-result daily-feedback">
        <h2 tabIndex={-1} ref={surrenderTop}>{t("Gafst upp", "Gave up")}</h2>
        {surrender.status === 'searching' && <p className="wiki-note" role="status">{t("Leita að leið…", "Looking for a route…")}</p>}
        {surrender.status === 'found' && <>
          <p className="wiki-note">{t("Möguleg leið: ", "One playable route: ")}{surrender.path.length - 1} {surrender.path.length === 2 ? t('smellur','click') : t('smellir','clicks')}</p>
          <ol className="wiki-solution daily-feedback" lang="en">{surrender.path.map((title, i) => <li key={i}><a href={articleUrl(title)} target="_blank" rel="noreferrer"><u>{title}</u></a></li>)}</ol>
        </>}
        {surrender.status === 'not-found' && <p className="wiki-note">{t("Ekki er hægt að komast að lokagreininni í þessari eldri þraut. Þú getur sótt nýja þraut með staðfestri leið.", "The target in this older puzzle is unreachable. You can load a new puzzle with a verified route.")}</p>}
        {surrender.status === 'limited' && <p className="wiki-note">{t("Leit lauk áður en leið fannst.", "The search stopped before finding a route.")}</p>}
        {surrender.status === 'error' && <p className="wiki-error" role="alert">{t("Náði ekki að sækja hlekkina frá Wikipedia.", "Couldn’t load the links from Wikipedia.")}</p>}
        <div className="wiki-actions">
          {practice && <button type="button" className="wiki-btn wiki-primary" onClick={newRoute}>{t("Næsta leið", "Next route")}</button>}
          {surrender.status === 'searching' && <button type="button" className="wiki-btn" onClick={() => solutionRequest.current?.abort()}>{t("Stöðva leit", "Stop searching")}</button>}
          {surrender.status === 'limited' && <button type="button" className="wiki-btn" onClick={() => revealRoute(true)}>{t("Leita lengur", "Keep searching")}</button>}
          {surrender.status === 'error' && <button type="button" className="wiki-btn" onClick={() => revealRoute(surrender.extended)}>{t("Reyna leitina aftur", "Try the search again")}</button>}
          {!practice && ['not-found', 'limited', 'error'].includes(surrender.status) && <button type="button" className="wiki-btn" onClick={replaceDailyRoute}>{t("Sækja þraut með staðfestri leið", "Load a puzzle with a verified route")}</button>}
          {!['searching', 'not-found'].includes(surrender.status) && <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={start}>{!practice && dailyRevealed ? t("Æfa sig", "Practise") : t("Spila aftur", "Play again")}</button>}
          {!practice && surrender.status !== 'searching' && <NextDaily current="wiki" />}
        </div>
      </section> : won ? <section className="wiki-result daily-feedback">
        <h2 tabIndex={-1} ref={resultsTop}>{t("Komst í mark!", "You made it!")}</h2>
        <p className="wiki-score">{won.clicks} {won.clicks === 1 ? t('smellur','click') : t('smellir','clicks')} <span>·</span> {formatTime(won.ms)}</p>
        {run.path.length > 3 && <p className="wiki-note">
          {t('Síðasta tengingin', 'Your last connection')} · <bdi>{run.path.at(-2)}</bdi> → <bdi>{run.path.at(-1)}</bdi>.{' '}
          {t('Opnaðu greinarnar í leiðinni þinni og athugaðu hvort þú hefðir getað komist fyrr í næstsíðustu greinina.', 'Open the articles in your route and see if an earlier page links straight to that last stop before the target.')}
        </p>}
        {!practice && best && <p className="wiki-note">{t("Met: ", "Best: ")}{best.clicks}{t(" smellir · ", " clicks · ")}{formatTime(best.ms)}</p>}
        <div className="wiki-actions">{(practice || !dailyRevealed) && <Share value={raceShare(race, won, t(false,true))} />}
          {practice && <button type="button" className="wiki-btn wiki-primary" disabled={Boolean(pending)} onClick={newRoute}>{t("Næsta leið", "Next route")}</button>}
          <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={start}>{t("Spila aftur", "Play again")}</button>
          {!practice && <NextDaily current="wiki" />}
        </div>
      </section> : article && <article className="wiki-article" aria-busy={Boolean(pending)}>
        <div className="wiki-article-head daily-feedback" key={article.title}>
          <h2 tabIndex={-1} ref={articleTop} lang="en">{article.title}</h2>
          {pending && <p className="wiki-note" role="status">{t("Sæki ", "Loading ")}{pending}…</p>}
        </div>
        <div className="wiki-find">
          <label htmlFor="wiki-filter">{t("Leita í hlekkjum", "Search links")}</label>
          <input id="wiki-filter" type="search" value={filter} autoComplete="off"
            onChange={e => { setFilter(e.target.value); setLimit(PAGE_SIZE); }} />
        </div>
        <section className="wiki-link-section" aria-labelledby="wiki-link-title">
          <h3 id="wiki-link-title">{t("Hlekkir í greininni", "Links in this article")}</h3>
          {visibleLinks.length ? <ul lang="en">{visibleLinks.slice(0, limit).map(title =>
            <li key={title}><button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={() => follow(title)}>{title}</button></li>)}</ul>
            : <p className="wiki-note">{t("Engir hlekkir fundust.", "No links found.")}</p>}
          {visibleLinks.length > limit && <button type="button" className="wiki-btn" onClick={() => setLimit(n => n + PAGE_SIZE)}>{t("Sjá fleiri hlekki", "Show more links")}</button>}
        </section>
        <div className="wiki-article-copy" lang="en">
          {blocks.slice(0, articleLimit).map((block, i) => renderBlock(block, i, follow, Boolean(pending)))}
          {blocks.length > articleLimit && <button type="button" lang={t("is","en")} className="wiki-btn wiki-read-more" disabled={Boolean(pending)} onClick={() => setArticleLimit(n => n + ARTICLE_SIZE)}>{t("Lesa meira", "Read more")}</button>}
        </div>
        <p className="wiki-source">{t("Stytt útgáfa af ", "Excerpt from ")}<a href={article.revision ? WIKI_ORIGIN + '/w/index.php?oldid=' + article.revision : articleUrl(article.title)} target="_blank" rel="noreferrer">{t("greininni á Wikipedia", "on Wikipedia")}</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></p>
      </article>}
    {!practice && today && !playing && (best || dailyRevealed) && <DailyResults id="wiki" day={today.date} solved={Boolean(best)} />}
    <dialog className="wiki-dialog" ref={switchMode} aria-labelledby="wiki-mode-title">
      <h2 id="wiki-mode-title">{t("Skipta um leik?", "Switch modes?")}</h2>
      <p>{t("Hlaupinu sem þú ert í lýkur.", "Your current race will end.")}</p>
      <div className="wiki-actions">
        <button className="wiki-btn" type="button" autoFocus onClick={() => switchMode.current?.close()}>{t("Hætta við", "Cancel")}</button>
        <button className="wiki-btn wiki-primary" type="button" onClick={changeMode}>{t("Skipta", "Switch")}</button>
      </div>
    </dialog>
    <dialog className="wiki-dialog" ref={restart} aria-labelledby="wiki-restart-title">
      <h2 id="wiki-restart-title">{t("Byrja aftur?", "Restart?")}</h2>
      <p>{t("Leiðin og tíminn í þessu hlaupi núllstillast.", "Your route and time for this race will reset.")}</p>
      <div className="wiki-actions">
        <button className="wiki-btn" type="button" autoFocus onClick={() => restart.current?.close()}>{t("Hætta við", "Cancel")}</button>
        <button className="wiki-btn wiki-primary" type="button" onClick={() => { restart.current?.close(); start(); }}>{t("Byrja aftur", "Restart")}</button>
      </div>
    </dialog>
  </>;
}
