'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { API, loadSong, todayKey, isCorrect, hintGroups, ENDLESS_HINTS, ENDLESS_TRIES, maskTitle, suggest, duration, cleanTitle, normalize, compareGuess, resolveGuess, MAX_GUESS_LENGTH, MAX_TRIES, FIRST_DATE, isPlayableDate, formatShareResult, lookupGuess, trackSuggestion } from './song-game.mjs';
import { NextDaily } from '../daily-ui';
import dailySongs from './daily-songs.json';

const empty = { guesses: [], shown: 0, solved: false, gaveUp: false, actions: [] };
const withAction = (progress, action) => [
  ...(progress.actions ?? [...progress.guesses.map(() => 'guess'), ...(progress.shown ? [`legacy:${progress.shown}`] : [])]),
  action,
];
const guessKey = (title, artist) => `${normalize(title)}|${normalize(artist || '')}`;
const storageKey = date => `lag-dagsins:${date}`;
function savedOutcome(date) {
  try {
    const p = JSON.parse(localStorage.getItem(storageKey(date)) || 'null');
    if (!p) return '';
    return p.solved ? 'won' : p.gaveUp || p.guesses.length + p.shown >= MAX_TRIES ? 'lost' : '';
  } catch { return ''; }
}
let jsonpCount = 0;
// Deezer's API sends no CORS header; JSONP is its supported way to call it from a browser.
function jsonp(url, { signal } = {}) {
  return new Promise((resolve, reject) => {
    const name = `deezerCallback${++jsonpCount}`;
    const script = document.createElement('script');
    const finish = () => { clearTimeout(timer); window[name] = () => {}; /* a late reply after abort lands here harmlessly */ script.remove(); signal?.removeEventListener('abort', abort); };
    const abort = () => { finish(); reject(new DOMException('Aborted', 'AbortError')); };
    const timer = setTimeout(() => { finish(); reject(new Error('Timeout')); }, 10000);
    window[name] = data => { finish(); resolve({ ok: true, json: async () => data }); };
    script.onerror = () => { finish(); reject(new Error('Network error')); };
    signal?.addEventListener('abort', abort);
    script.src = `${url}${url.includes('?') ? '&' : '?'}output=jsonp&callback=${name}`;
    document.head.append(script);
  });
}
function focusInView(element) {
  if (!element) return;
  element.focus({ preventScroll: true });
  const box = element.getBoundingClientRect();
  const top = Math.max(0, document.querySelector('.header')?.getBoundingClientRect().bottom ?? 0) + 12;
  if (box.top < top) window.scrollBy({ top: box.top - top, behavior: 'instant' });
  else if (box.bottom > window.innerHeight - 12) window.scrollBy({ top: box.bottom - window.innerHeight + 12, behavior: 'instant' });
}
const months = ['janúar', 'febrúar', 'mars', 'apríl', 'maí', 'júní', 'júlí', 'ágúst', 'september', 'október', 'nóvember', 'desember'];
// Browsers often lack Icelandic locale data, so the month names are spelled out here.
const formatDate = date => { const [y, m, d] = date.split('-').map(Number); return `${d}. ${months[m - 1]} ${y}`; };

const describeMask = mask => mask.split(' ').map(w => [...w].map(c => c === '_' ? 'autt' : c).join(' ')).join(', ');
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const marks = { match: ['✓ ', 'rétt'], close: ['≈ ', 'nálægt'], miss: ['', 'rangt'], unknown: ['', 'óþekkt'] };

function Cell({ label, state, children }) {
  return <li className={`is-${state}`}><span className="song-cell-label">{label}</span>
    <span aria-hidden="true">{marks[state][0]}</span>{children}<span className="song-sr-only">, {marks[state][1]}</span></li>;
}

// One wrong guess compared with the answer. Arrows say which way the answer lies.
function GuessRow({ entry }) {
  const { meta, result } = entry;
  if (entry.pending) return <li className="song-guess"><span className="song-guess-title">{entry.text}</span><span className="song-guess-note">Sæki gögn…</span></li>;
  if (!meta || !result) return <li className="song-guess"><span className="song-guess-title">{entry.text}</span>
    {meta === null && <span className="song-guess-note">Vantar upplýsingar um lagið.</span>}</li>;
  const way = (r, up, down) => r.dir ? <span className="song-way"> {r.dir === 'up' ? `↑ ${up}` : `↓ ${down}`}</span> : null;
  return <li className="song-guess">
    <span className="song-guess-title">{meta.title} <span className="song-guess-artist">{meta.artist}</span></span>
    <ul className="song-cells">
      <Cell label="Flytjandi" state={result.artist}>{result.artist === 'match' ? 'Sami' : result.artist === 'unknown' ? '?' : 'Annar'}</Cell>
      <Cell label="Ár" state={result.year.state}>{meta.year ?? '?'}{way(result.year, 'nýrra', 'eldra')}</Cell>
      <Cell label="Lengd" state={result.seconds.state}>{meta.seconds != null ? duration(meta.seconds) : '?'}{way(result.seconds, 'lengra', 'styttra')}</Cell>
      <Cell label="Tegund" state={result.genre}>{meta.genre ?? '?'}</Cell>
    </ul>
  </li>;
}

function ShareResult({ text, primary, children }) {
  const dialogRef = useRef(null);
  const textRef = useRef(null);
  const [status, setStatus] = useState('');
  const [nativeShare, setNativeShare] = useState(false);

  useEffect(() => { setNativeShare(typeof navigator.share === 'function'); }, []);

  function openShare() {
    setStatus('');
    dialogRef.current?.showModal();
  }

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Afritað!');
    } catch {
      textRef.current?.focus();
      textRef.current?.select();
      setStatus('Afritaðu valda textann.');
    }
  }

  async function share() {
    try {
      await navigator.share({ text });
      dialogRef.current?.close();
    } catch (error) {
      if (error.name !== 'AbortError') setStatus('Tókst ekki að deila. Prófaðu að afrita textann.');
    }
  }

  return <div className="song-share">
    <div className="song-result-actions">
      {children}
      <button type="button" className={primary ? 'song-button' : 'song-secondary'} aria-haspopup="dialog" onClick={openShare}>Deila</button>
    </div>
    <dialog className="song-rules song-share-dialog" ref={dialogRef} aria-labelledby="song-share-title">
      <div className="song-rules-body">
        <h2 id="song-share-title">Deila</h2>
        <textarea ref={textRef} aria-label="Texti til að deila" readOnly value={text} rows={Math.min(8, text.split('\n').length)} />
        <div className="song-result-actions">
          <button type="button" className="song-button" onClick={copyResult} autoFocus>Afrita texta</button>
          {nativeShare && <button type="button" className="song-secondary" onClick={share}>Deila áfram</button>}
          <button type="button" className="song-secondary" onClick={() => dialogRef.current?.close()}>Loka</button>
        </div>
        <p className="song-share-status" role="status">{status}</p>
      </div>
    </dialog>
  </div>;
}

// `endless` rounds use a random seed date and keep no saved progress.
function DayGame({ date, pool, endless = null, onContinue, onFinish, onHint, onArchive }) {
  const [song, setSong] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [progress, setProgress] = useState(empty);
  const [guess, setGuess] = useState('');
  const [selection, setSelection] = useState(null);
  const [checking, setChecking] = useState(false);
  const lookupController = useRef(null);
  const giveUpRef = useRef(null);
  const [feedback, setFeedback] = useState('');
  const [remote, setRemote] = useState([]);
  const [remoteState, setRemoteState] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [navigated, setNavigated] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const finishedHere = useRef(false);
  const audioRef = useRef(null);
  const guessRef = useRef(null);
  const rulesRef = useRef(null);
  const stopAt = useRef(Infinity);
  const wrong = progress.guesses.filter(g => !g.correct).length;
  const maxTries = endless ? ENDLESS_TRIES : MAX_TRIES;
  const triesLeft = maxTries - wrong - (endless ? 0 : progress.shown); // daily hints cost a try; endless hints come from the run's budget
  const lost = !progress.solved && !progress.gaveUp && triesLeft <= 0;
  const done = progress.solved || progress.gaveUp || lost;

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    loadSong(date, { fetchImpl: jsonp, signal: controller.signal, snapshot: !endless && dailySongs[date] }).then(loaded => {
      setSong(loaded);
      if (endless) { setProgress(empty); return; }
      try {
        const raw = JSON.parse(localStorage.getItem(storageKey(date)) || 'null');
        const saved = raw ? { ...empty, ...raw, actions: raw.actions ?? null } : empty;
        if (!raw) { setProgress(empty); return; }
        // Older saves kept plain strings; a lookup cut off by a reload is shown without comparison.
        saved.guesses = saved.guesses.map(g => typeof g === 'string' ? { text: g } : {
          ...g, pending: false, result: g.pending && g.meta ? compareGuess(g.meta, loaded) : g.result,
        });
        setProgress(saved);
      } catch { setProgress(empty); }
    }).catch(err => { if (err.name !== 'AbortError') setError('Lagið hlóðst ekki.'); });
    return () => { controller.abort(); lookupController.current?.abort(); };
  }, [attempt, date]); // endless changes are handled by the keyed round

  useEffect(() => {
    if (done || selection || normalize(guess).length < 3) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      jsonp(`${API}/search?q=${encodeURIComponent(guess.trim())}&limit=25`, { signal: controller.signal })
        .then(r => r.json()).then(d => {
          if (controller.signal.aborted) return;
          if (d.error) throw new Error(d.error.message || 'Deezer error');
          setRemote((d.data || []).filter(track => track.artist?.name).map(trackSuggestion));
          setRemoteState('ready');
          // New results can change the indexes; don't leave another result selected for Enter.
          setActive(0); setNavigated(false);
        })
        .catch(() => { if (!controller.signal.aborted) setRemoteState('offline'); });
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [guess, done, selection]);

  useEffect(() => {
    if (!done || !finishedHere.current) return;
    focusInView(document.getElementById('song-answer'));
    onFinish?.(progress.solved);
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps -- runs once per finished round

  useEffect(() => {
    if (endless && song && !done) focusInView(guessRef.current);
  }, [song]); // Focus the input when the next song loads.

  // Takes a new state or an updater, so late guess lookups don't overwrite newer progress.
  function save(update) {
    setProgress(prev => {
      const next = typeof update === 'function' ? update(prev) : update;
      if (!endless) try { localStorage.setItem(storageKey(date), JSON.stringify(next)); } catch { /* private mode: progress just isn't kept */ }
      return next;
    });
  }

  // Called straight from click/Enter handlers so the browser counts it as user-started playback.
  function play(seconds = Infinity) {
    const audio = audioRef.current;
    if (!audio) return;
    stopAt.current = seconds;
    audio.currentTime = 0;
    audio.play().then(() => setBlocked(false)).catch(() => setBlocked(true));
  }

  const suggestions = useMemo(() => open && !done && !selection ? suggest(guess, pool.concat(remote)) : [],
    [open, done, selection, guess, pool, remote]);
  const groups = song ? hintGroups(song, Boolean(endless)) : [];
  const hintLocked = progress.shown >= groups.length || (endless ? endless.hintsLeft <= 0 : triesLeft <= 1);

  function closeList() { setOpen(false); setNavigated(false); setActive(0); }

  async function submit(event) {
    event.preventDefault();
    if (done || checking) return;
    let pick = navigated && suggestions[active] ? suggestions[active] : selection;
    const value = (pick?.title || guess).trim();
    closeList();
    if (!normalize(value)) { setFeedback('Sláðu inn lag eða flytjanda.'); return; }

    const win = () => {
      finishedHere.current = true;
      save(p => ({ ...p, solved: true, actions: withAction(p, 'guess'), guesses: [...p.guesses, { text: value, correct: true }] }));
      setFeedback('');
      play();
    };
    if (isCorrect(value, song, pick)) { win(); return; }

    // Only real, unambiguous songs spend a try. Selected versions retain their metadata.
    let controller = lookupController.current;
    if (!controller || controller.signal.aborted) {
      controller = new AbortController();
      lookupController.current = controller;
    }
    const signal = controller.signal;
    if (!pick) {
      setChecking(true);
      setFeedback('Leita…');
      try {
        const match = await lookupGuess(value, remote.concat(pool), { fetchImpl: jsonp, signal });
        if (signal.aborted) return;
        pick = match.candidate;
        if (!pick) {
          if (match.options.length) {
            setRemote(match.options.map(x => [x.title, x.artist, x.year, x.seconds, x.albumId, x.trackId, x.artistId]));
            setOpen(true);
          }
          setFeedback(match.options.length ? 'Veldu lag af listanum.' : 'Fann ekki lagið. Prófaðu nafn flytjandans.');
          return;
        }
      } catch {
        if (!signal.aborted) setFeedback('Leitin virkaði ekki. Prófaðu aftur.');
        return;
      } finally { if (!signal.aborted) setChecking(false); }
    }
    if (isCorrect(pick.title, song, pick)) { win(); return; }
    const key = guessKey(pick.title, pick.artist);
    if (progress.guesses.some(g => g.key ? g.key === key : normalize(g.text) === normalize(value))) {
      setFeedback(`Þú hefur þegar giskað á „${value}“.`);
      return;
    }
    if (triesLeft <= 1) {
      finishedHere.current = true;
      stopAt.current = Infinity;
    }
    save(p => ({ ...p, actions: withAction(p, 'guess'), guesses: [...p.guesses, { key, text: value, meta: pick, pending: true }] }));
    setFeedback(triesLeft <= 1 ? '' : `Rangt: „${value}“.`);
    setGuess('');
    setSelection(null);
    setRemote([]);
    const settle = meta => {
      if (signal.aborted) return;
      const details = meta || pick;
      save(p => ({ ...p, guesses: p.guesses.map(g => g.key === key && g.pending
        ? { key, text: value, meta: details, result: compareGuess(details, song) } : g) }));
    };
    resolveGuess(pick.title, pick, [], { fetchImpl: jsonp, signal }).then(settle).catch(() => settle(null));
  }

  function onKeyDown(event) {
    const count = suggestions.length;
    if (event.key === 'ArrowDown' && count) { event.preventDefault(); setActive(navigated ? (active + 1) % count : 0); setNavigated(true); }
    else if (event.key === 'ArrowUp' && count && navigated) { event.preventDefault(); if (active === 0) setNavigated(false); else setActive(active - 1); }
    else if (event.key === 'Escape' && count) { event.preventDefault(); closeList(); }
    else if (event.key === 'Tab' && !event.shiftKey && count) {
      const pick = suggestions[Math.min(active, count - 1)];
      // Only take Tab when it completes something; otherwise it moves focus as usual.
      if (pick && (pick.title !== guess || (navigated && pick !== selection))) {
        event.preventDefault(); setGuess(pick.title); setSelection(pick); closeList();
      }
    }
  }

  function nextHint() {
    const group = groups[progress.shown];
    if (!group || hintLocked || checking) return; // daily keeps the last try for a guess; endless needs budget left
    save(p => ({ ...p, shown: p.shown + 1, actions: withAction(p, 'hint') }));
    if (endless) onHint?.();
    const clip = group.items.find(i => i.kind === 'audio');
    if (clip) play(clip.seconds);
  }

  function giveUp() { giveUpRef.current?.close(); finishedHere.current = true; save(p => ({ ...p, gaveUp: true })); closeList(); play(); }

  if (error) return <div className="song-panel"><p className="song-error" role="alert">{error}</p>
    <button type="button" className="song-button" onClick={() => setAttempt(n => n + 1)}>Reyna aftur</button></div>;
  if (!song) return <div className="song-panel" aria-busy="true"><p className="song-status" role="status">Sæki lagið…</p></div>;

  const revealed = groups.slice(0, progress.shown).flatMap(g => g.items);
  const lastBoard = revealed.findLastIndex(s => s.kind === 'board');
  const coverStep = revealed.findLast(s => s.kind === 'cover');
  const coverImage = (blur, alt) => <div className="song-cover-frame">
    <img src={song.cover} width="500" height="500" className={blur ? 'is-blurred' : undefined}
      alt={alt} style={blur ? { filter: `blur(${blur}px)` } : undefined} />
  </div>;
  const cover = done && song.cover && <figure>
    {coverImage(0, song.album ? `Plötuumslag: ${song.album}` : 'Plötuumslag')}
    {song.album && <figcaption>{song.album}</figcaption>}
  </figure>;
  const youtube = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${song.artist} ${cleanTitle(song.title)}`)}`;
  const listOpen = suggestions.length > 0;
  const clues = <dl className="song-clues">
      <div><dt>Útgáfuár</dt><dd>{song.year}</dd></div>
      <div><dt>Lengd</dt><dd>{duration(song.seconds)}</dd></div>
      {song.genre && <div><dt>Tegund</dt><dd>{song.genre}</dd></div>}
    </dl>;
  const hints = revealed.length > 0 && <ol className="song-hints" aria-label="Vísbendingar">{revealed.map((step, i) => {
      if (step.kind === 'board' && i !== lastBoard) return null;
      if (step.kind === 'cover') {
        if (done || step !== coverStep) return null;
        return <li key="cover-hint" className="song-hint-cover">
          {coverImage(step.blur, 'Óskýrt plötuumslag')}
        </li>;
      }
      const mask = step.kind === 'board' ? maskTitle(song.title, step.level) : '';
      return <li key={i}><span className="song-hint-label">{step.label}</span>
        {step.kind === 'audio' && !done && <button type="button" className="song-secondary song-hint-play" onClick={() => play(step.seconds)}>Spila aftur</button>}
        {step.kind === 'board' && <span className="song-board" role="img" aria-label={describeMask(mask)}>{mask}</span>}
        {step.kind === 'text' && <strong className="song-hint-value">{step.value}</strong>}
      </li>;
    })}</ol>;
  const history = wrong > 0 && <ol className="song-guesses" aria-label="Rangar giskanir">{progress.guesses.filter(g => !g.correct).map((g, i) => <GuessRow key={i} entry={g} />).reverse()}</ol>;

  return <div className="song-layout"><div className="song-panel">
    <p className="song-date">{endless ? `Endalaust · lag ${endless.round}` : formatDate(song.date)}</p>
    {endless && <dl className="song-score">
      <div><dt>Stig</dt><dd>{endless.solved}</dd></div>
      <div><dt>{endless.record ? 'Nýtt met' : 'Met'}</dt><dd>{endless.best}</dd></div>
      <div><dt>Vísbendingar eftir</dt><dd>{endless.hintsLeft}/{ENDLESS_HINTS}</dd></div>
    </dl>}
    {!done && clues}
    {!done && <div className="song-listen">
      {song.preview ? <button type="button" className="song-secondary song-free-clip" onClick={() => play(1)}>
        <span aria-hidden="true">▶</span> Spila 1 sek. <small>Frítt</small>
      </button> : <p className="song-status">Ekkert hljóðbrot. Prófaðu vísbendingu.</p>}
      {blocked && <p className="song-status" role="status">Hljóðið spilaðist ekki.</p>}
    </div>}

    {done ? <section className="song-result" aria-labelledby="song-answer">
      <div className="song-reveal">
        <div className="song-reveal-text">
          <p className={progress.solved ? 'song-label song-win' : 'song-label'}>{progress.solved
            ? 'Rétt!'
            : lost ? 'Engar tilraunir eftir' : 'Rétta lagið'}</p>
          <h2 id="song-answer" tabIndex={-1}>{cleanTitle(song.title)}</h2>
          <p className="song-artist">{song.artist}</p>
          {progress.shown > 0 && <p className="song-status">{plural(progress.shown, 'vísbending', 'vísbendingar')}</p>}
        </div>
        {cover && <div className="song-reveal-cover">{cover}</div>}
      </div>
      <ShareResult text={formatShareResult({ ...progress, date, endlessRound: endless?.round })} primary={!endless}>
        {endless && <button type="button" className="song-button" onClick={onContinue}>
          {progress.solved ? 'Næsta lag' : 'Nýr leikur'}
        </button>}
        {!endless && date === todayKey() && <NextDaily current="lag" />}
      </ShareResult>
      {!song.preview && <p className="song-status">Ekkert hljóðbrot fyrir þetta lag.</p>}
      {blocked && <p className="song-status" role="status">Ýttu á spila til að hlusta.</p>}
    </section> : <form className="song-form" onSubmit={submit} noValidate>
      <label htmlFor="song-guess">Lag eða flytjandi</label>
      <div className="song-row">
        <div className="song-combo">
          <input ref={guessRef} id="song-guess" value={guess} readOnly={checking}  maxLength={MAX_GUESS_LENGTH} autoComplete="off" spellCheck="false"
            role="combobox" aria-expanded={listOpen} aria-controls="song-suggestions" aria-autocomplete="list"
            aria-activedescendant={listOpen && navigated ? `song-option-${active}` : undefined} aria-describedby="song-feedback song-combo-help"
            onChange={e => { setGuess(e.target.value); setSelection(null); setRemote([]); setRemoteState(normalize(e.target.value).length >= 3 ? 'loading' : ''); setFeedback(''); setOpen(true); setActive(0); setNavigated(false); }}
            onFocus={() => setOpen(true)} onBlur={closeList} onKeyDown={onKeyDown} />
          <ul id="song-suggestions" role="listbox" aria-label="Tillögur" className="song-suggestions" hidden={!listOpen}>
            {suggestions.map((s, i) => <li key={`${s.title}|${s.artist}`} id={`song-option-${i}`} role="option" aria-selected={navigated && i === active}
              className={i === active ? (navigated ? 'is-active is-chosen' : 'is-active') : undefined} onMouseDown={e => e.preventDefault()}
              onClick={() => { setGuess(s.title); setSelection(s); closeList(); }}>
              <span className="song-option-title">{s.title}</span><span className="song-option-artist">{s.artist}</span>
              {i === active && <kbd aria-hidden="true">Tab</kbd>}
            </li>)}
          </ul>
        </div>
        <button type="submit" className="song-button" disabled={checking}>{checking ? 'Leita…' : 'Giska'}</button>
      </div>
      <p id="song-combo-help" className="song-sr-only">Tillögur birtast þegar þú skrifar. Tab fyllir inn valda tillögu og örvar færa á milli.</p>
      {open && !selection && !listOpen && !feedback && remoteState && <p className="song-status" role="status">
        {remoteState === 'loading' ? 'Leita…' : remoteState === 'offline'
          ? 'Deezer svarar ekki. Prófaðu aftur.'
          : 'Ekkert fannst.'}
      </p>}
      {selection && <p className="song-status song-picked">Valið: {selection.title} · {selection.artist}</p>}
      <p id="song-feedback" className="song-feedback" aria-live="polite">{feedback}</p>
      <div className="song-actions">
        <button type="button" className="song-secondary" aria-disabled={hintLocked || checking} onClick={nextHint}>
          {progress.shown >= groups.length ? 'Engar fleiri vísbendingar fyrir þetta lag'
            : endless ? (endless.hintsLeft <= 0 ? 'Engar vísbendingar eftir í leiknum' : `${groups[progress.shown].label}`)
            : triesLeft <= 1 ? 'Ein tilraun eftir'
            : `${groups[progress.shown].label} · 1 tilraun`}
        </button>
        <button type="button" className="song-secondary" disabled={checking} aria-haspopup="dialog" onClick={() => giveUpRef.current?.showModal()}>Sjá svarið</button>
      </div>
      <div className="song-status">
        <p className="song-hint-count"><strong>{endless ? 'Giskanir' : 'Tilraunir'} eftir: {triesLeft}</strong>
        </p>
        <button type="button" className="song-rules-open" aria-haspopup="dialog" onClick={() => rulesRef.current?.showModal()}>
          <span aria-hidden="true">i</span>Reglur
        </button>
      </div>
    </form>}
    {!done && hints}

    <dialog ref={giveUpRef} className="song-rules" aria-labelledby="song-give-up-title">
      <div className="song-rules-body">
        <h2 id="song-give-up-title">Sjá svarið?</h2>
        <p>{endless ? 'Þá er leikurinn búinn.' : 'Eftir það geturðu ekki giskað á lagið.'}</p>
        <div className="song-result-actions">
          <button type="button" className="song-button" autoFocus onClick={() => giveUpRef.current?.close()}>Giska áfram</button>
          <button type="button" className="song-secondary" onClick={giveUp}>Sjá svarið</button>
        </div>
      </div>
    </dialog>
    {/* Native dialog: keeps focus inside, Escape closes it and focus returns to the button. */}
    <dialog ref={rulesRef} className="song-rules" aria-labelledby="song-rules-title" onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="song-rules-body">
        <h2 id="song-rules-title">{endless ? 'Endalaust' : 'Reglur'}</h2>
        {endless ? <>
          <p>Giskaðu á eins mörg lög í röð og þú getur. Þú færð eitt stig fyrir hvert lag sem þú nærð.</p>
          <ul>
            <li>Þú mátt giska {ENDLESS_TRIES} sinnum á hvert lag.</li>
            <li>Leikurinn er búinn ef þú nærð ekki lagi eða velur „Sjá svarið“.</li>
            <li>Þú færð {ENDLESS_HINTS} vísbendingar í leiknum. Þær teljast ekki sem gisk. Þú getur notað allt að þrjár á hvert lag.</li>
            <li>Metið geymist í vafranum.</li>
          </ul>
        </> : <>
          <p>Það kemur nýtt lag á hverjum degi.</p>
          <ul>
            <li>Þú færð að heyra 1 sekúndu frítt.</li>
            <li>Þú færð {MAX_TRIES} tilraunir. Hvort sem þú giskar eða biður um vísbendingu fer ein tilraun. Þú þarft að giska í síðustu tilraun.</li>
            <li>Vísbendingarnar gefa þér meðal annars meira hljóð, stafi úr titlinum og nafn flytjandans.</li>
            <li>Veldu „Eldri lög“ til að spila fyrri daga.</li>
          </ul>
        </>}
        <h3>Samanburður</h3>
        <p>Eftir rangt gisk sérðu hvað passar við rétta lagið:</p>
        <ul>
          <li><strong>✓</strong> eins og í rétta laginu.</li>
          <li><strong>≈</strong> nálægt: innan 3 ára eða 20 sekúndna.</li>
          <li><strong>↑ ↓</strong> rétta lagið er nýrra eða eldra, lengra eða styttra.</li>
        </ul>
        <h3>Að giska</h3>
        <p>T.d. ABBA eða flytjanda. Þú getur valið með örvunum, notað Tab til að fylla inn og Enter til að giska. Sama gisk kostar ekki aðra tilraun.</p>
        <button type="button" className="song-button" onClick={() => rulesRef.current?.close()}>Loka</button>
      </div>
    </dialog>

    {!done && history}

    {/* Same slot whether or not the game is finished, so playback started by the winning guess keeps going. */}
    {song.preview && <audio ref={audioRef} src={song.preview} preload="auto" controls={done} hidden={!done} className="song-audio" aria-label="Hljóðbrot úr laginu"
      onTimeUpdate={e => { if (e.currentTarget.currentTime >= stopAt.current) e.currentTarget.pause(); }} />}

    {done && !endless && <div className="song-result-actions song-after-game">
      <button type="button" className="song-secondary" onClick={onArchive}>Velja annan dag</button>
      <button type="button" className="song-secondary" onClick={onContinue}>Spila endalaust</button>
    </div>}
    {done && <details className="song-disclosure song-round-details">
      <summary>Lagið og giskin</summary>
      {clues}
      {hints}
      {history}
      <p className="song-links"><a href={song.link} target="_blank" rel="noopener noreferrer">Hlusta á Deezer <span aria-hidden="true">↗</span></a>
        <a href={youtube} target="_blank" rel="noopener noreferrer">Finna á YouTube <span aria-hidden="true">↗</span></a></p>
    </details>}
  </div>
  </div>;
}

const BEST_KEY = 'lag-dagsins:endalaust-besta';
const readBest = () => { try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; } };
const num = (value, fallback) => Number.isFinite(value) ? value : fallback;
// Fills anything missing from a run (e.g. state kept across a code reload) so counts never show NaN.
const fixRun = e => e && { ...e, round: num(e.round, 1), solved: num(e.solved, 0), hintsLeft: num(e.hintsLeft, ENDLESS_HINTS), best: num(e.best, readBest()), startBest: num(e.startBest, readBest()), over: Boolean(e.over) };
const shiftDate = (date, days) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10);

export default function SongGame() {
  const [today, setToday] = useState('');
  const [date, setDate] = useState('');
  const [pool, setPool] = useState([]);
  const [endless, setEndless] = useState(null);
  const [, refreshArchive] = useState(0);
  const archiveRef = useRef(null);

  useEffect(() => {
    // Date is read in the browser: the page is prerendered once at build time.
    const now = todayKey();
    setToday(now);
    const sharedDate = new URLSearchParams(window.location.search).get('date');
    setDate(isPlayableDate(sharedDate, now) ? sharedDate : now);
    // Suggestions are optional: without the list, guessing still works.
    fetch('/lag-dagsins/song-pool.json').then(r => r.ok ? r.json() : []).then(setPool).catch(() => {});
    const updateToday = () => setToday(todayKey());
    const timer = setInterval(updateToday, 30000);
    window.addEventListener('focus', updateToday);
    return () => { clearInterval(timer); window.removeEventListener('focus', updateToday); };
  }, []);

  if (!date) return <div className="song-panel" aria-busy="true"><p className="song-status" role="status">Sæki lagið…</p></div>;

  // Future dates stay locked so nobody can look ahead.
  const pick = value => { if (isPlayableDate(value, today)) { setEndless(null); setDate(value); } };
  // Any date from 1900 to 2199 hashes to a random chart song; nothing ties it to the calendar.
  const randomSeed = () => shiftDate('1900-01-01', Math.floor(Math.random() * 109572));
  const newRun = () => { const best = readBest(); setEndless({ seed: randomSeed(), round: 1, solved: 0, hintsLeft: ENDLESS_HINTS, over: false, best, startBest: best, record: false }); };
  const nextRound = () => setEndless(e => { const run = fixRun(e); return { ...run, seed: randomSeed(), round: run.round + 1 }; });
  // A missed song ends the run.
  const finishRound = solved => setEndless(old => {
    const e = fixRun(old);
    if (!e) return e;
    const score = e.solved + (solved ? 1 : 0);
    if (score > e.best) try { localStorage.setItem(BEST_KEY, String(score)); } catch { /* best just isn't kept */ }
    return { ...e, solved: score, over: !solved, best: Math.max(e.best, score), record: score > e.startBest };
  });
  const spendHint = () => setEndless(old => { const e = fixRun(old); return e && { ...e, hintsLeft: Math.max(0, e.hintsLeft - 1) }; });

  let streak = 0;
  let streakDate = savedOutcome(today) ? today : shiftDate(today, -1);
  while (streakDate >= FIRST_DATE && savedOutcome(streakDate) === 'won') {
    streak++;
    streakDate = shiftDate(streakDate, -1);
  }
  const recent = Array.from({ length: 7 }, (_, i) => shiftDate(today, -i)).filter(day => day >= FIRST_DATE);
  const openArchive = () => {
    if (archiveRef.current) {
      archiveRef.current.open = true;
      focusInView(archiveRef.current.querySelector('summary'));
    }
  };

  return <>
    {endless
      ? <div className="song-toolbar"><button type="button" className="song-secondary" onClick={() => pick(today)}>Aftur í Lag dagsins</button></div>
      : <details className="song-disclosure song-archive" ref={archiveRef}>
      <summary>Eldri lög{streak > 0 ? ` · ${plural(streak, 'dagur', 'dagar')} í röð` : ''}</summary>
      <div className="song-dates" role="group" aria-label="Dagsetning">
      <button type="button" className="song-secondary" onClick={() => pick(shiftDate(date, -1))} aria-disabled={date <= FIRST_DATE}>
        <span aria-hidden="true">‹</span> Fyrri dagur</button>
      <label className="song-sr-only" htmlFor="song-date">Veldu dag</label>
      <input id="song-date" type="date" value={date} min={FIRST_DATE} max={today} onChange={e => pick(e.target.value)} />
      <button type="button" className="song-secondary" onClick={() => pick(shiftDate(date, 1))} aria-disabled={date >= today}>
        Næsti dagur <span aria-hidden="true">›</span></button>
      {date !== today && <button type="button" className="song-secondary" onClick={() => pick(today)}>Í dag</button>}
    </div>
      <ul>{recent.map(day => {
        const state = savedOutcome(day);
        return <li key={day}><button type="button" className="song-secondary" aria-current={date === day ? 'date' : undefined} onClick={() => pick(day)}>
          {formatDate(day)} · {state === 'won' ? '✓ Leyst' : state === 'lost' ? '× Ekki leyst' : 'Ólokið'}
        </button></li>;
      })}</ul>
    </details>}
    {endless
      ? <DayGame key={`${endless.seed}:${endless.round}`} date={endless.seed} pool={pool} endless={fixRun(endless)} onContinue={endless.over ? newRun : nextRound} onFinish={finishRound} onHint={spendHint} />
      : <DayGame key={date} date={date} pool={pool} onContinue={newRun} onArchive={openArchive}
        onFinish={() => refreshArchive(n => n + 1)} />}
  </>;
}
