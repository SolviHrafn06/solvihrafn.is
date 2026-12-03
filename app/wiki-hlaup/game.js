'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { articleUrl, dailyRace, formatTime, isBetter, linkedTitle, loadArticle, raceShare, searchKey, titleKey, WIKI_ORIGIN } from './race.mjs';

const bestKey = date => 'wiki-hlaup:' + date;
const PAGE_SIZE = 40;

function readBest(date) {
  try {
    const result = JSON.parse(localStorage.getItem(bestKey(date)));
    if (Number.isInteger(result?.clicks) && result.clicks > 0 && Number.isFinite(result.ms) && result.ms >= 0) return result;
  } catch {}
  return null;
}

function articleBlocks(article) {
  // Keep only text and verified article links; never insert Wikipedia HTML into the page.
  const template = document.createElement('template');
  template.innerHTML = article.html;
  const ignore = 'style, script, sup, .mw-editsection, .reference, .sortkey';
  const read = (node, tokens) => {
    if (node.nodeType === 3) { tokens.push({ text: node.nodeValue }); return; }
    if (node.nodeType !== 1 || node.matches(ignore)) return;
    if (node.matches('a')) {
      const text = node.textContent;
      const slug = linkedTitle(node.getAttribute('href'));
      const title = slug ? article.links.get(titleKey(slug)) : null;
      if (text.trim()) tokens.push({ text, title });
      return;
    }
    node.childNodes.forEach(child => read(child, tokens));
  };
  return [...template.content.querySelectorAll('p, h2, h3')]
    .filter(node => !node.closest('table, aside, .navbox, .reflist, .hatnote, .metadata, .sidebar, .mw-empty-elt') && node.textContent.trim())
    .slice(0, 22)
    .map(node => {
      const tokens = [];
      read(node, tokens);
      return { heading: /^H[23]$/.test(node.tagName), tokens };
    }).filter(row => row.tokens.some(token => token.text.trim()));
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
  const [race, setRace] = useState(null);
  const [run, setRun] = useState(null);
  const [best, setBest] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const controller = useRef(null);
  const cache = useRef(new Map());
  const articleTop = useRef(null);
  const resultsTop = useRef(null);
  const restart = useRef(null);

  useEffect(() => {
    const today = dailyRace();
    setRace(today);
    setBest(readBest(today.date));
    return () => controller.current?.abort();
  }, []);

  const started = run?.started;
  const won = run?.result;
  useEffect(() => {
    if (started == null || won) return;
    const update = () => setElapsed(Date.now() - started);
    update();
    const timer = setInterval(update, 200);
    return () => clearInterval(timer);
  }, [started, won]);

  const actualTitle = run?.article.title;
  useEffect(() => {
    if (!actualTitle) return;
    const heading = won ? resultsTop.current : articleTop.current;
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'nearest' });
  }, [actualTitle, won]);

  const article = run?.article;
  const blocks = useMemo(() => article && !won ? articleBlocks(article) : [], [article, won]);
  const visibleLinks = useMemo(() => {
    const q = searchKey(filter);
    return article ? [...article.links.values()].filter(title => !q || searchKey(title).includes(q)) : [];
  }, [article, filter]);

  async function travel(title, starting = false) {
    if (!race || controller.current || (!starting && (!run || won || !run.article.links.has(titleKey(title))))) return;
    const request = new AbortController();
    controller.current = request;
    setPending(title);
    setError('');
    const deadline = setTimeout(() => request.abort(), 11000);
    try {
      const key = titleKey(title);
      const next = cache.current.get(key) || await loadArticle(title, { signal: request.signal });
      cache.current.set(key, next);
      cache.current.set(titleKey(next.title), next);
      if (request.signal.aborted) return;
      const now = Date.now();
      const path = starting ? [next.title] : [...run.path, next.title];
      const startedAt = starting ? now : run.started;
      const result = titleKey(next.title) === titleKey(race.to)
        ? { clicks: path.length - 1, ms: Math.max(0, now - startedAt) } : null;
      setRun({ article: next, path, started: startedAt, result });
      setElapsed(starting ? 0 : now - startedAt);
      setFilter('');
      setLimit(PAGE_SIZE);
      if (result && isBetter(result, best)) {
        setBest(result);
        try { localStorage.setItem(bestKey(race.date), JSON.stringify(result)); } catch {}
      }
    } catch {
      setError('Náði ekki að sækja greinina „' + title + '“.');
    } finally {
      clearTimeout(deadline);
      if (controller.current === request) {
        controller.current = null;
        setPending('');
      }
    }
  }

  function start() { travel(race.from, true); }
  function follow(title) { if (!pending) travel(title); }

  return <>
    <header className="wiki-intro"><h1>Wiki-hlaup</h1><p>Frá einni Wikipedia-grein í aðra. Fæstir smellir vinna.</p></header>
    {!race ? <p role="status">Sæki hlaup dagsins…</p> : <>
      <section className="wiki-race" aria-label="Hlaup dagsins">
        <p className="wiki-day">Hlaup #{race.day}</p>
        <dl className="wiki-ends">
          <div><dt>Byrjun</dt><dd>{race.from}</dd></div>
          <div><dt>Mark</dt><dd>{race.to}</dd></div>
        </dl>
        {run && !won ? <div className="wiki-live">
          <span>{run.path.length - 1} smellir</span>
          <time aria-label="Tími">{formatTime(elapsed)}</time>
          <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={() => restart.current?.showModal()}>Byrja aftur</button>
        </div> : !run && <>
          <p className="wiki-note">Smelltu á hlekki í greininni til að komast í mark. Ef smellirnir eru jafn margir ræður tíminn.</p>
          <div className="wiki-actions"><button className="wiki-btn wiki-primary" type="button" disabled={Boolean(pending)} onClick={start}>
            {pending ? 'Sæki greinina…' : 'Byrja'}
          </button>{best && <span className="wiki-note">Met: {best.clicks} smellir · {formatTime(best.ms)}</span>}</div>
        </>}
        {error && <p className="wiki-error" role="alert">{error} {run ? 'Veldu hlekkinn aftur eða prófaðu annan.' : 'Prófaðu aftur.'}</p>}
      </section>

      {run && <section className="wiki-progress" aria-label="Leiðin þín">
        <ol>{run.path.map((title, i) => <li key={i} aria-current={i === run.path.length - 1 ? 'step' : undefined}>{title}</li>)}</ol>
      </section>}

      {won ? <section className="wiki-result">
        <h2 tabIndex={-1} ref={resultsTop}>Komst í mark!</h2>
        <p className="wiki-score">{won.clicks} {won.clicks === 1 ? 'smellur' : 'smellir'} <span>·</span> {formatTime(won.ms)}</p>
        {best && <p className="wiki-note">Met: {best.clicks} smellir · {formatTime(best.ms)}</p>}
        <div className="wiki-actions"><Share value={raceShare(race, won)} />
          <button type="button" className="wiki-btn" disabled={Boolean(pending)} onClick={start}>Spila aftur</button>
        </div>
      </section> : article && <article className="wiki-article" aria-busy={Boolean(pending)}>
        <div className="wiki-article-head">
          <h2 tabIndex={-1} ref={articleTop} lang="en">{article.title}</h2>
          <a href="#wiki-link-title" className="wiki-jump">Sjá hlekki ↓</a>
        </div>
        {pending && <p className="wiki-note" role="status">Sæki {pending}…</p>}
        <div className="wiki-article-copy" lang="en">
          {blocks.map(({ heading, tokens }, i) => {
            const Tag = heading ? 'h3' : 'p';
            return <Tag key={i}>{tokens.map(({ text, title }, j) => title
              ? <button key={j} type="button" className="wiki-inline" disabled={Boolean(pending)} title={title} onClick={() => follow(title)}>{text}</button>
              : text)}</Tag>;
          })}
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
