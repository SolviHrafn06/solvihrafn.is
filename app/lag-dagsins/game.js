'use client';

import { useEffect, useRef, useState } from 'react';
import { API, loadSong, todayKey, isCorrect, hintGroups, ENDLESS_HINTS, ENDLESS_TRIES, maskTitle, suggest, duration, cleanTitle, normalize, compareGuess, resolveGuess, MAX_GUESS_LENGTH, MAX_TRIES, FIRST_DATE, isPlayableDate, formatShareResult } from './song-game.mjs';

const empty = { guesses: [], shown: 0, solved: false, gaveUp: false };
const storageKey = date => `lag-dagsins:${date}`;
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
  if (entry.pending) return <li className="song-guess"><span className="song-guess-title">{entry.text}</span><span className="song-guess-note">Ber saman…</span></li>;
  if (!meta || !result) return <li className="song-guess"><span className="song-guess-title">{entry.text}</span>
    {meta === null && <span className="song-guess-note">Fann ekki lagið til samanburðar.</span>}</li>;
  const way = (r, up, down) => r.dir ? <span className="song-way"> {r.dir === 'up' ? `↑ ${up}` : `↓ ${down}`}</span> : null;
  return <li className="song-guess">
    <span className="song-guess-title">{meta.title} <span className="song-guess-artist">{meta.artist}</span></span>
    <ul className="song-cells">
      <Cell label="Flytjandi" state={result.artist}>{result.artist === 'match' ? 'Sami' : 'Annar'}</Cell>
      <Cell label="Ár" state={result.year.state}>{meta.year ?? '?'}{way(result.year, 'nýrra', 'eldra')}</Cell>
      <Cell label="Lengd" state={result.seconds.state}>{meta.seconds != null ? duration(meta.seconds) : '?'}{way(result.seconds, 'lengra', 'styttra')}</Cell>
      <Cell label="Tegund" state={result.genre}>{meta.genre ?? '?'}</Cell>
    </ul>
  </li>;
}

function ShareResult({ text }) {
  const [status, setStatus] = useState('');

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  }

  return <div className="song-share">
    <button type="button" className="song-secondary" onClick={copyResult}>Afrita niðurstöðu</button>
    <span className="song-status" role="status">{status === 'copied' ? 'Niðurstaða afrituð.'
      : status === 'manual' ? 'Afritaðu textann hér fyrir neðan.' : ''}</span>
    {status === 'manual' && <textarea aria-label="Niðurstaða til að deila" readOnly value={text}
      rows={Math.min(8, text.split('\n').length)} onFocus={e => e.currentTarget.select()} />}
  </div>;
}

// `endless` rounds use a random seed date and keep no saved progress.
function DayGame({ date, pool, endless = null, onContinue, onFinish, onHint }) {
  const [song, setSong] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [progress, setProgress] = useState(empty);
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState('');
  const [remote, setRemote] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [navigated, setNavigated] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const finishedHere = useRef(false);
  const audioRef = useRef(null);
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
    loadSong(date, { fetchImpl: jsonp, signal: controller.signal }).then(loaded => {
      setSong(loaded);
      if (endless) { setProgress(empty); return; }
      try {
        const saved = { ...empty, ...JSON.parse(localStorage.getItem(storageKey(date)) || '{}') };
        // Older saves kept plain strings; a lookup cut off by a reload is shown without comparison.
        saved.guesses = saved.guesses.map(g => typeof g === 'string' ? { text: g } : { ...g, pending: false });
        setProgress(saved);
      } catch { setProgress(empty); }
    }).catch(err => { if (err.name !== 'AbortError') setError('Ekki tókst að sækja lag dagsins. Athugaðu nettenginguna og reyndu aftur.'); });
    return () => controller.abort();
  }, [attempt, date]);

  useEffect(() => {
    if (done || guess.trim().length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      jsonp(`${API}/search?q=${encodeURIComponent(guess.trim())}&limit=25`, { signal: controller.signal })
        .then(r => r.json()).then(d => setRemote((d.data || []).map(t => [cleanTitle(t.title_short || t.title), t.artist.name, null, t.duration, t.album?.id])))
        .catch(() => {});
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [guess, done]);

  useEffect(() => {
    if (!finishedHere.current) return;
    document.getElementById('song-answer')?.focus();
    onFinish?.(progress.solved);
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps -- runs once per finished round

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

  const suggestions = open && !done ? suggest(guess, pool.concat(remote)) : [];
  const groups = song ? hintGroups(song, Boolean(endless)) : [];
  const hintLocked = progress.shown >= groups.length || (endless ? endless.hintsLeft <= 0 : triesLeft <= 1);

  function closeList() { setOpen(false); setNavigated(false); setActive(0); }

  function submit(event) {
    event.preventDefault();
    const value = (navigated && suggestions[active] ? suggestions[active].title : guess).trim();
    closeList();
    if (!value) { setFeedback('Skrifaðu heiti lags.'); return; }
    if (progress.guesses.some(g => normalize(g.text) === normalize(value))) { setFeedback(`Þú hefur þegar giskað á „${value}“.`); return; }
    if (isCorrect(value, song)) {
      finishedHere.current = true;
      save(p => ({ ...p, solved: true, guesses: [...p.guesses, { text: value, correct: true }] }));
      setFeedback('');
      play();
      return;
    }
    const pick = suggest(value, pool.concat(remote), 50).find(s => normalize(s.title) === normalize(value));
    save(p => ({ ...p, guesses: [...p.guesses, { text: value, pending: true }] }));
    if (triesLeft <= 1) { finishedHere.current = true; play(); }
    setFeedback(triesLeft <= 1 ? '' : `Rangt: „${value}“.`);
    setGuess('');
    const settle = (meta, result) => save(p => ({ ...p, guesses: p.guesses.map(g => g.text === value && g.pending ? { text: value, meta, result } : g) }));
    resolveGuess(value, pick, pool, { fetchImpl: jsonp })
      .then(meta => settle(meta, meta ? compareGuess(meta, song) : undefined))
      .catch(() => settle(null));
  }

  function onKeyDown(event) {
    const count = suggestions.length;
    if (event.key === 'ArrowDown' && count) { event.preventDefault(); setActive(navigated ? (active + 1) % count : 0); setNavigated(true); }
    else if (event.key === 'ArrowUp' && count && navigated) { event.preventDefault(); if (active === 0) setNavigated(false); else setActive(active - 1); }
    else if (event.key === 'Escape' && count) { event.preventDefault(); closeList(); }
    else if (event.key === 'Tab' && !event.shiftKey && count) {
      const pick = suggestions[Math.min(active, count - 1)];
      // Only take Tab when it completes something; otherwise it moves focus as usual.
      if (pick && pick.title !== guess) { event.preventDefault(); setGuess(pick.title); setActive(0); setNavigated(false); }
    }
  }

  function nextHint() {
    const group = groups[progress.shown];
    if (!group || hintLocked) return; // daily keeps the last try for a guess; endless needs budget left
    save(p => ({ ...p, shown: p.shown + 1 }));
    if (endless) onHint?.();
    const clip = group.items.find(i => i.kind === 'audio');
    if (clip) play(clip.seconds);
  }

  function giveUp() { finishedHere.current = true; save(p => ({ ...p, gaveUp: true })); closeList(); play(); }

  if (error) return <div className="song-panel"><p className="song-error" role="alert">{error}</p>
    <button type="button" className="song-button" onClick={() => setAttempt(n => n + 1)}>Reyna aftur</button></div>;
  if (!song) return <div className="song-panel" aria-busy="true"><p className="song-status" role="status">Sæki lag dagsins…</p></div>;

  const revealed = groups.slice(0, progress.shown).flatMap(g => g.items);
  const lastBoard = revealed.findLastIndex(s => s.kind === 'board');
  const coverStep = revealed.findLast(s => s.kind === 'cover');
  const coverBlur = done ? 0 : coverStep?.blur;
  const coverShown = song.cover && coverBlur !== undefined;
  const cover = coverShown && <figure>
    <div className="song-cover-frame">
      {/* Blur sits on the image inside a clipped frame so soft edges don't spill out. */}
      <img src={song.cover} width="500" height="500" className={coverBlur ? "is-blurred" : undefined} alt={done ? `Plötuumslag: ${song.album || cleanTitle(song.title)}` : 'Óskýrt plötuumslag'} style={{ filter: coverBlur ? `blur(${coverBlur}px)` : 'none' }} />
    </div>
    <figcaption>{done ? (song.album || '') : coverStep.label}</figcaption>
  </figure>;
  const youtube = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${song.artist} ${cleanTitle(song.title)}`)}`;
  const listOpen = suggestions.length > 0;

  return <div className="song-layout"><div className="song-panel">
    <p className="song-date">{endless ? `Endalaus spilun · lag ${endless.round}` : formatDate(song.date)}</p>
    {endless && <div className="song-score">
      <div className="song-score-now"><span>Stig</span><strong>{endless.solved}</strong></div>
      <div className={endless.record ? 'song-score-best is-record' : 'song-score-best'}><span>{endless.record ? 'Nýtt met' : 'Besta'}</span><strong>{endless.best}</strong></div>
      <div><span>Vísbendingar</span><strong>{endless.hintsLeft}<small>/{ENDLESS_HINTS}</small></strong></div>
    </div>}
    <dl className="song-clues">
      <div><dt>Útgáfuár</dt><dd>{song.year}</dd></div>
      <div><dt>Lengd</dt><dd>{duration(song.seconds)}</dd></div>
      {song.genre && <div><dt>Tegund</dt><dd>{song.genre}</dd></div>}
    </dl>
    {song.preview && !done && <button type="button" className="song-secondary song-free-clip" onClick={() => play(1)}>Hlusta á 1 sekúndu <span aria-hidden="true">▶</span></button>}

    {revealed.length > 0 && <ol className="song-hints" aria-label="Vísbendingar">{revealed.map((step, i) => {
      if (step.kind === 'board' && i !== lastBoard) return null; // a newer title board replaces older ones
      const mask = step.kind === 'board' ? maskTitle(song.title, step.level) : '';
      return <li key={i}><span className="song-hint-label">{step.label}</span>
        {step.kind === 'audio' && <button type="button" className="song-secondary song-hint-play" onClick={() => play(step.seconds)}>Spila <span aria-hidden="true">▶</span></button>}
        {step.kind === 'board' && <span className="song-board" role="img" aria-label={describeMask(mask)}>{mask}</span>}
        {step.kind === 'text' && <strong className="song-hint-value">{step.value}</strong>}
        {step.kind === 'cover' && <span className="song-hint-value">Sjá myndina</span>}
      </li>;
    })}</ol>}

    {/* Narrow screens show the cover here, right above the guess field; wide screens use the side column. */}
    {cover && <div className="song-cover-inline">{cover}</div>}

    {done ? <section className="song-result" aria-labelledby="song-answer">
      <p className="song-label">{progress.solved
        ? `Rétt eftir ${plural(progress.guesses.length, 'gisk', 'giskanir')}${progress.shown ? ` og ${plural(progress.shown, 'vísbendingu', 'vísbendingar')}` : ', án vísbendinga'}`
        : endless ? 'Leik lokið. Svarið var'
        : lost ? 'Tilraunirnar kláruðust. Svarið var' : 'Svarið var'}</p>
      <h2 id="song-answer" tabIndex={-1}>{cleanTitle(song.title)}</h2>
      <p className="song-artist">{song.artist}</p>
      {endless && !progress.solved && <p className={endless.record ? 'song-final is-record' : 'song-final'} role="status">
        <strong>{plural(endless.solved, 'stig', 'stig')}</strong>{endless.record ? ' Nýtt met!' : ` Metið þitt er ${endless.best}.`}</p>}
      <button type="button" className="song-button song-continue" onClick={onContinue}>{!endless ? 'Spila áfram' : progress.solved ? 'Næsta lag' : 'Nýr leikur'} <span aria-hidden="true">→</span></button>
      {progress.solved && <ShareResult text={formatShareResult({
        date, guesses: progress.guesses, shown: progress.shown, endlessRound: endless?.round,
      })} />}
      {!song.preview && <p className="song-status">Ekkert hljóðbrot til fyrir þetta lag.</p>}
      {blocked && <p className="song-status" role="status">Vafrinn leyfði ekki sjálfvirka spilun. Ýttu á spila.</p>}
      <p className="song-links"><a href={song.link} target="_blank" rel="noopener noreferrer">Hlusta á allt lagið á Deezer <span aria-hidden="true">↗</span></a>
        <a href={youtube} target="_blank" rel="noopener noreferrer">Leita á YouTube <span aria-hidden="true">↗</span></a></p>
    </section> : <form className="song-form" onSubmit={submit} noValidate>
      <label htmlFor="song-guess">Heiti lags</label>
      <div className="song-row">
        <div className="song-combo">
          <input id="song-guess" value={guess} autoFocus={Boolean(endless)} maxLength={MAX_GUESS_LENGTH} autoComplete="off" spellCheck="false"
            role="combobox" aria-expanded={listOpen} aria-controls="song-suggestions" aria-autocomplete="list"
            aria-activedescendant={listOpen && navigated ? `song-option-${active}` : undefined} aria-describedby="song-feedback song-combo-help"
            onChange={e => { setGuess(e.target.value); setOpen(true); setActive(0); setNavigated(false); }}
            onFocus={() => setOpen(true)} onBlur={closeList} onKeyDown={onKeyDown} />
          <ul id="song-suggestions" role="listbox" aria-label="Tillögur" className="song-suggestions" hidden={!listOpen}>
            {suggestions.map((s, i) => <li key={`${s.title}|${s.artist}`} id={`song-option-${i}`} role="option" aria-selected={navigated && i === active}
              className={i === active ? (navigated ? 'is-active is-chosen' : 'is-active') : undefined} onMouseDown={e => e.preventDefault()}
              onClick={() => { setGuess(s.title); closeList(); }}>
              <span className="song-option-title">{s.title}</span><span className="song-option-artist">{s.artist}</span>
              {i === active && <kbd aria-hidden="true">Tab</kbd>}
            </li>)}
          </ul>
        </div>
        <button type="submit" className="song-button">Giska</button>
      </div>
      <p id="song-combo-help" className="song-sr-only">Tillögur birtast þegar þú skrifar. Tab fyllir inn valda tillögu og örvar færa á milli.</p>
      <p id="song-feedback" className="song-feedback" aria-live="polite">{feedback}</p>
      <div className="song-actions">
        <button type="button" className="song-secondary" aria-disabled={hintLocked} onClick={nextHint}>
          {progress.shown >= groups.length ? 'Allar vísbendingar notaðar'
            : endless ? (endless.hintsLeft <= 0 ? 'Engar vísbendingar eftir í leiknum' : `Vísbending: ${groups[progress.shown].label}`)
            : triesLeft <= 1 ? 'Síðasta tilraunin er fyrir giskun'
            : `Vísbending (kostar tilraun): ${groups[progress.shown].label}`}
        </button>
        <button type="button" className="song-secondary" onClick={giveUp}>Sýna svar</button>
      </div>
      <div className="song-status">
        <p className="song-hint-count"><strong>{endless ? plural(triesLeft, 'giskun', 'giskanir') : plural(triesLeft, 'tilraun', 'tilraunir')} eftir</strong></p>
        <button type="button" className="song-rules-open" aria-haspopup="dialog" onClick={() => rulesRef.current?.showModal()}>
          <span aria-hidden="true">i</span>Leikreglur
        </button>
      </div>
    </form>}

    {/* Native dialog: keeps focus inside, Escape closes it and focus returns to the button. */}
    <dialog ref={rulesRef} className="song-rules" aria-labelledby="song-rules-title" onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="song-rules-body">
        <h2 id="song-rules-title">{endless ? 'Endalaus spilun' : 'Leikreglur'}</h2>
        {endless ? <>
          <p>Giskaðu á eins mörg lög í röð og þú getur. Hvert lag sem næst gefur eitt stig.</p>
          <ul>
            <li>Þú hefur {ENDLESS_TRIES} giskanir fyrir hvert lag.</li>
            <li>Leiknum lýkur ef lag næst ekki eða þú velur „Sýna svar“.</li>
            <li>Þú færð {ENDLESS_HINTS} vísbendingar fyrir allan leikinn. Þær kosta ekki giskanir. Hvert lag hefur þrjár: flytjanda og 5 sekúndur, upphafsstafi og plötuumslag, fleiri stafi og 10 sekúndur.</li>
            <li>Besta skorið þitt er geymt í vafranum.</li>
          </ul>
        </> : <>
          <p>Nýtt lag á hverjum degi. Finndu heiti lagsins.</p>
          <ul>
            <li>Þú sérð útgáfuár, lengd og tegund lagsins. Hlustaðu á fyrstu sekúnduna án kostnaðar.</li>
            <li>Þú hefur {MAX_TRIES} tilraunir. Röng giskun og vísbending kosta eina tilraun hvor. Síðasta tilraunin er alltaf fyrir giskun.</li>
            <li>Vísbendingar birtast ein af annarri: lengri hljóðbútar, stafir úr heitinu, óskýrt plötuumslag og flytjandinn.</li>
            <li>Veldu eldri dag með dagsetningunni og spilaðu lög sem þú misstir af.</li>
          </ul>
        </>}
        <h3>Samanburður</h3>
        <p>Hver röng giskun er borin saman við rétta lagið:</p>
        <ul>
          <li><strong>✓</strong> eins og í rétta laginu.</li>
          <li><strong>≈</strong> nálægt: innan 3 ára eða 20 sekúndna.</li>
          <li><strong>↑ ↓</strong> rétta lagið er nýrra eða eldra, lengra eða styttra.</li>
        </ul>
        <h3>Að giska</h3>
        <p>Tillögur birtast þegar þú skrifar heiti eða flytjanda. Örvar velja tillögu, Tab fyllir hana inn og Enter giskar. Sama giskun tvisvar kostar ekkert.</p>
        <button type="button" className="song-button" onClick={() => rulesRef.current?.close()}>Loka</button>
      </div>
    </dialog>

    {wrong > 0 && <ol className="song-guesses" aria-label="Rangar giskanir">{progress.guesses.filter(g => !g.correct).map((g, i) => <GuessRow key={i} entry={g} />).reverse()}</ol>}

    {/* Same slot whether or not the game is finished, so playback started by the winning guess keeps going. */}
    {song.preview && <audio ref={audioRef} src={song.preview} preload="auto" controls={done} hidden={!done} className="song-audio"
      onTimeUpdate={e => { if (e.currentTarget.currentTime >= stopAt.current) e.currentTarget.pause(); }} />}

  </div>
    <aside className={`song-cover${coverShown ? ' is-shown' : ''}`} aria-label="Plötuumslag">
      {coverShown
        ? cover
        : <div className="song-cover-empty" aria-hidden="true">?</div>}
    </aside>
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

  useEffect(() => {
    // Date is read in the browser: the page is prerendered once at build time.
    const now = todayKey();
    setToday(now);
    const sharedDate = new URLSearchParams(window.location.search).get('date');
    setDate(isPlayableDate(sharedDate, now) ? sharedDate : now);
    // Suggestions are optional: without the list, guessing still works.
    fetch('/lag-dagsins/song-pool.json').then(r => r.ok ? r.json() : []).then(setPool).catch(() => {});
  }, []);

  if (!date) return <div className="song-panel" aria-busy="true"><p className="song-status" role="status">Sæki lag dagsins…</p></div>;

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

  return <>
    <div className="song-dates" role="group" aria-label="Dagsetning">
      <button type="button" className="song-secondary" onClick={() => pick(shiftDate(date, -1))} aria-disabled={date <= FIRST_DATE}>
        <span aria-hidden="true">‹</span> Fyrri dagur</button>
      <label className="song-sr-only" htmlFor="song-date">Veldu dag</label>
      <input id="song-date" type="date" value={date} min={FIRST_DATE} max={today} onChange={e => pick(e.target.value)} />
      <button type="button" className="song-secondary" onClick={() => pick(shiftDate(date, 1))} aria-disabled={date >= today}>
        Næsti dagur <span aria-hidden="true">›</span></button>
      {(date !== today || endless) && <button type="button" className="song-secondary" onClick={() => pick(today)}>{endless ? 'Aftur í lag dagsins' : 'Í dag'}</button>}
    </div>
    {endless
      ? <DayGame key={endless.seed} date={endless.seed} pool={pool} endless={fixRun(endless)} onContinue={endless.over ? newRun : nextRound} onFinish={finishRound} onHint={spendHint} />
      : <DayGame key={date} date={date} pool={pool} onContinue={newRun} />}
  </>;
}
