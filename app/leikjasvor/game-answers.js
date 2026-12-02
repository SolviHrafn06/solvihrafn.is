'use client';

import { useEffect, useRef, useState } from 'react';
import catalog from './catalog.json';
import connection from './connection.json';

const labels = { is: 'Íslenska', en: 'Enska' };
function displayName(game) { return game.name.replace(/ — (English|Icelandic)( \(Wordle Global\))?$/, ''); }

export default function GameAnswers() {
  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState('all');
  const [gameId, setGameId] = useState('skuggabaldur');
  const [date, setDate] = useState('');
  const [archived, setArchived] = useState(false);
  const [today, setToday] = useState('');
  const api = process.env.NEXT_PUBLIC_GAME_API_URL || (process.env.NODE_ENV === 'development' ? '/api/games/' : connection.api);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const request = useRef(null);
  const copyTimer = useRef(null);
  const game = catalog.games.find(item => item.id === gameId);
  const matches = catalog.games.filter(item => (language === 'all' || item.lang === language)
    && `${item.name} ${item.id}`.toLocaleLowerCase('is').includes(query.trim().toLocaleLowerCase('is')));
  const unsupportedDate = archived && !game.dates;
  const needsDate = archived && !date;

  useEffect(() => {
    setToday(new Intl.DateTimeFormat('en-CA', { timeZone: 'Atlantic/Reykjavik' }).format(new Date()));
    return () => { request.current?.abort(); clearTimeout(copyTimer.current); };
  }, []);

  function clearAnswer() {
    request.current?.abort(); request.current = null;
    clearTimeout(copyTimer.current); setCopied(false); setResult(null); setError(''); setBusy(false);
  }
  async function fetchAnswer(event) {
    event.preventDefault();
    if (!api || unsupportedDate || needsDate || busy) return;
    clearAnswer();
    const controller = new AbortController(); request.current = controller;
    const timer = setTimeout(() => controller.abort(), 90000);
    setBusy(true);
    try {
      const url = new URL(api, location.origin);
      url.searchParams.set('game', game.id);
      if (archived) url.searchParams.set('date', date);
      const response = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      const data = await response.json().catch(() => { throw new Error('Svarþjónustan skilaði ógildu svari.'); });
      if (!response.ok) throw new Error(response.status === 429 ? 'Of margar beiðnir. Bíddu í eina mínútu og reyndu aftur.'
        : response.status === 503 ? 'Svarþjónustan er upptekin. Reyndu aftur eftir smástund.'
          : 'Ekki tókst að sækja svar. Dagsetningin gæti verið óaðgengileg eða leikurinn breyst.');
      if (data.game !== game.id || data.date !== (archived ? date : null) || !Array.isArray(data.lines)
        || !data.lines.length || data.lines.some(line => typeof line !== 'string')
        || !Number.isFinite(Date.parse(data.fetchedAt))) throw new Error('Svarþjónustan skilaði ógildum gögnum.');
      if (request.current === controller) setResult(data);
    } catch (failure) {
      if (request.current === controller) setError(failure.name === 'AbortError'
        ? 'Beiðnin tók of langan tíma. Reyndu aftur.' : failure.message === 'Failed to fetch'
          ? 'Næ ekki sambandi við svarþjónustuna. Prófaðu aftur eða sæktu tölvuútgáfuna.' : failure.message);
    } finally {
      clearTimeout(timer);
      if (request.current === controller) { setBusy(false); request.current = null; }
    }
  }
  async function copyAnswer() {
    try {
      await navigator.clipboard.writeText(result.lines.join('\n'));
      setCopied(true); clearTimeout(copyTimer.current); copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch { setError('Ekki tókst að afrita. Þú getur valið textann og afritað hann.'); }
  }

  return <>
    <div className="answers-workspace">
      <aside className="answers-picker" aria-label="Veldu leik">
        <div className="answers-picker-controls">
          <label htmlFor="game-search">Finna leik</label>
          <input id="game-search" type="search" placeholder="Leita að leik…" value={query} onChange={event => setQuery(event.target.value)} />
          <label className="answers-sr-only" htmlFor="game-language">Tungumál leikja</label>
          <select id="game-language" value={language} onChange={event => setLanguage(event.target.value)}>
            <option value="all">Íslenska og enska</option><option value="is">Aðeins íslenska</option><option value="en">Aðeins enska</option>
          </select>
          <p className="answers-match-count" role="status">{matches.length} af {catalog.games.length} útgáfum</p>
          <a className="answers-jump" href="#selected-game-title">Fara að völdum leik</a>
        </div>
        <ul className="answers-game-list">
          {matches.map(item => <li key={item.id}><button type="button" className={item.id === gameId ? 'is-selected' : ''}
            aria-pressed={item.id === gameId} onClick={() => { clearAnswer(); setGameId(item.id); }}>
            <span className="answers-game-name">{displayName(item)}</span>
            <span className="answers-game-detail">{labels[item.lang]}{item.name.includes('Wordle Global') ? ' · Wordle Global' : ''}{item.dates ? ' · Eldri leikir' : ''}</span>
          </button></li>)}
        </ul>
        {!matches.length && <p className="answers-empty-search">Enginn leikur fannst. Prófaðu annað leitarorð eða tungumál.</p>}
      </aside>

      <section className="answers-content" aria-labelledby="selected-game-title">
        <div className="answers-selected-heading"><div><p className="answers-language">{labels[game.lang]}{game.name.includes('Wordle Global') ? ' · Wordle Global' : ''}</p>
          <h2 id="selected-game-title" tabIndex={-1}>{displayName(game)}</h2></div>
          <a className="answers-original-link" href={game.url} target="_blank" rel="noopener noreferrer">Opna leik <span aria-hidden="true">↗</span></a>
        </div>
        <form onSubmit={fetchAnswer} className="answers-form">
          <label className="answers-archive-toggle"><input type="checkbox" checked={archived}
            onChange={event => { clearAnswer(); setArchived(event.target.checked); }} /> Velja eldri dagsetningu</label>
          {archived && <div className="answers-date-row"><label htmlFor="puzzle-date">Dagsetning leiks</label>
            <input id="puzzle-date" type="date" value={date} max={today || undefined} required disabled={unsupportedDate}
              onChange={event => { clearAnswer(); setDate(event.target.value); }} />
          </div>}
          {unsupportedDate && <p className="answers-message" role="status">Aðeins nýjasti leikurinn er studdur hér. Afveldu eldri dagsetningu til að halda áfram.</p>}
          <div className="answers-fetch-row"><button className="answers-fetch" type="submit" disabled={!api || unsupportedDate || needsDate || busy}>
            {busy ? 'Sæki svör…' : 'Sækja svör'}<span aria-hidden="true">↗</span></button></div>
        </form>
        <div className="answers-status" role="status" aria-live="polite">{busy ? 'Sæki svör frá leiknum. Þetta getur tekið smástund.' : copied ? 'Svör afrituð.' : ''}</div>
        {error && <p className="answers-error" role="alert">{error}</p>}
        {result ? <div className="answers-result" aria-label="Svör við leiknum">
          <div className="answers-result-heading"><h3>Svörin</h3><button type="button" onClick={copyAnswer}>{copied ? 'Afritað' : 'Afrita svör'}</button></div>
          <pre lang={game.lang}>{result.lines.join('\n')}</pre>
          <p className="answers-retrieved">Sótt {new Intl.DateTimeFormat('is-IS', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Atlantic/Reykjavik' }).format(new Date(result.fetchedAt))}. Beiðnir geta nýtt sama svar í allt að eina mínútu.</p>
        </div> : !busy && <p className="answers-no-result">Engin svör sótt.</p>}
      </section>
    </div>
  </>;
}
