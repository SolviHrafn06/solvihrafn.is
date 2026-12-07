'use client';

import { useCopy } from '../site-locale';

import { useEffect, useMemo, useRef, useState } from 'react';
import { DailyShare as ChessShare, NextDaily } from '../daily-ui';
import { chessShareText } from '../daily-progress.mjs';
import { Chess } from 'chess.js';
import puzzles from './puzzles.json';
import { MarkLayer, MarkerTools } from './board-tools';
import { branchMove, branchPath, markColor, startLine, toggleMark } from './planning.mjs';
import Piece from './piece';
import { readDailyProgress, sameProgress, saveDailyProgress } from './daily-save.mjs';
import { explainSolution } from './review.mjs';
import { attempt, boardAt, dailyPuzzle, newProgress, takeHint } from './puzzle.mjs';

const names = { k: 'kóngur', q: 'drottning', r: 'hrókur', b: 'biskup', n: 'riddari', p: 'peð' };
const colors = { w: 'Hvítur', b: 'Svartur' };
const files = 'abcdefgh';
const arrows = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 };

export default function DailyChess() {
  const t = useCopy();
  const [date, setDate] = useState(null);
  useEffect(() => {
    const update = () => setDate(new Date().toISOString().slice(0, 10));
    update();
    const tick = window.setInterval(update, 1000);
    document.addEventListener('visibilitychange', update);
    return () => { window.clearInterval(tick); document.removeEventListener('visibilitychange', update); };
  }, []);
  const puzzle = date ? dailyPuzzle(puzzles, Date.parse(date)) : null;
  const dateLabel = date ? new Intl.DateTimeFormat(t('is','en-GB'), {dateStyle:'long',timeZone:'UTC'}).format(new Date(date)) : '';
  return <>
    <header className="skak-intro">
      <h1>{t("Skák dagsins", "Daily Chess Puzzle")}</h1>
      {date && <time dateTime={date}>{dateLabel}</time>}
    </header>
    {puzzle ? <Puzzle key={puzzle.date} puzzle={puzzle} /> : <p role="status">{t("Hleð þraut…", "Loading puzzle…")}</p>}
  </>;
}

function Puzzle({ puzzle }) {
  const t = useCopy();
  const localNames = t(names, {k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'});
  const localColors = t(colors, {w:'White',b:'Black'});
  const storageKey = 'skak-dagsins:' + puzzle.date + ':' + puzzle.id;
  const [dailyProgress, setDailyProgress] = useState(() => {
    try { return readDailyProgress(window.localStorage, storageKey, puzzle) ?? newProgress(); }
    catch { return newProgress(); }
  });
  const [practice, setPractice] = useState(null);
  const progress = practice ?? dailyProgress;
  const practicing = practice !== null;
  const dailyRef = useRef(dailyProgress);
  const storageDisabled = useRef(false);
  const [selected, setSelected] = useState(null);
  const [pending, setPending] = useState(null);
  const [wrong, setWrong] = useState(null);
  const [replay, setReplay] = useState(null);
  const [promotion, setPromotion] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const [focus, setFocus] = useState(0);
  const [ghost, setGhost] = useState(null);
  const [line, setLine] = useState(null);
  const [planning, setPlanning] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [dots, setDots] = useState(true);
  const [showTools, setShowTools] = useState(false);
  const [markMode, setMarkMode] = useState(null);
  const [markInk, setMarkInk] = useState('yellow');
  const [markStart, setMarkStart] = useState(null);
  const [marks, setMarks] = useState([]);
  const [preview, setPreview] = useState(null);
  const markGesture = useRef(null);
  const squaresRef = useRef([]);
  const confirmRef = useRef(null);
  const giveUpRef = useRef(null);
  const resultRef = useRef(null);
  const timeout = useRef(null);
  const drag = useRef(null);
  const skipClick = useRef(false);
  const player = puzzle.fen.split(' ')[1] === 'w' ? 'b' : 'w';
  const cursor = replay ?? pending ?? (progress.result === 'revealed' ? 1 : progress.cursor);
  const puzzleBoard = useMemo(() => boardAt(puzzle, cursor, progress.alternate), [puzzle, cursor, progress.alternate]);
  const node = planning ? line.nodes[line.at] : null;
  const board = useMemo(() => node ? new Chess(node.fen) : puzzleBoard, [node, puzzleBoard]);
  const turn = planning ? board.turn() : player;
  const blackBottom = (player === 'b') !== flipped;
  const legal = selected ? board.moves({ square: selected, verbose: true }) : [];
  const last = planning ? node : puzzleBoard.history({ verbose: true }).at(-1);
  const finished = progress.result !== 'playing';
  const explanation = useMemo(() => finished ? explainSolution(puzzle, progress.alternate, t(false,true)) : null,
    [finished, puzzle, progress.alternate, t]);
  const blocked = !planning && (finished || pending !== null || confirm);
  const canDrag = !blocked && !promotion && !markMode;
  const hintedMove = !planning && progress.hint && !finished && pending === null ? puzzle.moves[progress.cursor] : null;
  const hint = hintedMove?.slice(0, 2);
  const hintTarget = progress.hint === 2 ? hintedMove?.slice(2, 4) : null;
  const count = puzzle.moves.length / 2;
  const done = Math.floor(progress.cursor / 2);
  const squares = board.board().flat();
  if (blackBottom) squares.reverse();

  useEffect(() => {
    function sync(event) {
      if (storageDisabled.current || (event?.type === 'storage' && event.key !== null &&
          event.key !== storageKey && event.key !== storageKey + ':result')) return;
      try {
        const saved = readDailyProgress(window.localStorage, storageKey, puzzle);
        if (!saved || sameProgress(saved, dailyRef.current)) return;
        dailyRef.current = saved;
        setDailyProgress(saved);
        if (!practicing && !planning) {
          window.clearTimeout(timeout.current);
          setPending(null); setReplay(null); setConfirm(false);
          setSelected(null); setWrong(null); setPromotion(null); setMarkMode(null);
          setMarks([]); setMarkStart(null); setPreview(null); setGhost(null);
          markGesture.current = null; drag.current = null;
        }
      } catch {}
    }
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
    sync();
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('focus', sync);
    };
  }, [planning, practicing, puzzle, storageKey]);
  useEffect(() => () => window.clearTimeout(timeout.current), []);

  function clearMarks() {
    setMarks([]); setMarkStart(null); setPreview(null);
  }

  function resetBoardInput() {
    setSelected(null); setPromotion(null); setWrong(null);
    clearMarks();
  }

  function setProgress(next) {
    if (practice) { setPractice(next); return true; }
    let saved = { applied: true, progress: next };
    if (!storageDisabled.current) {
      try { saved = saveDailyProgress(window.localStorage, storageKey, puzzle, dailyProgress, next); }
      catch { storageDisabled.current = true; }
    }
    dailyRef.current = saved.progress;
    setDailyProgress(saved.progress);
    if (!saved.applied) {
      window.clearTimeout(timeout.current);
      setPending(null); setReplay(null); setConfirm(false);
      setMode(null);
      resetBoardInput();
    }
    return saved.applied;
  }

  function goToReplay(step) {
    setMode(null);
    resetBoardInput();
    setReplay(step);
  }

  function changePractice(next) {
    window.clearTimeout(timeout.current);
    setPending(null);
    setReplay(null);
    setConfirm(false);
    setPlanning(false);
    setLine(null);
    setMarkMode(null);
    resetBoardInput();
    setPractice(next);
    resultRef.current?.focus({ preventScroll: true });
  }

  function changePlanning() {
    resetBoardInput();
    setMarkMode(null);
    if (!planning && line?.nodes[0].fen !== puzzleBoard.fen()) setLine(startLine(puzzleBoard.fen()));
    setPlanning(!planning);
  }

  function jump(index) {
    resetBoardInput();
    setLine(current => ({ ...current, at: index }));
  }

  function setMode(mode) {
    setSelected(null); setMarkStart(null); setPreview(null); setMarkMode(mode);
    markGesture.current = null;
  }

  function addMark(from, to, color) {
    setMarks(items => toggleMark(items, { from, to, color }));
  }

  function submit(uci) {
    if (planning) {
      setLine(current => branchMove(current, uci));
      resetBoardInput();
      return;
    }
    const next = attempt(puzzle, progress, uci);
    if (next === progress) return;
    if (!setProgress(next)) return;
    setPromotion(null);
    if (next.mistakes > progress.mistakes) {
      setSelected(uci.slice(0, 2));
      setWrong(uci.slice(2, 4));
      return;
    }
    setSelected(null);
    setWrong(null);
    if (next.result === 'playing' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
        document.documentElement.dataset.motion !== 'off') {
      setPending(progress.cursor + 1);
      timeout.current = window.setTimeout(() => setPending(null), 240);
    }
  }
  function move(from, to) {
    if (!from || !to || !canDrag) return false;
    const choices = board.moves({ square: from, verbose: true }).filter(m => m.to === to);
    if (!choices.length) return false;
    if (choices[0].promotion) setPromotion({ from, to });
    else submit(from + to);
    return true;
  }
  function choose(square) {
    if (markMode && !promotion) {
      if (markMode === 'square') addMark(square, square, markInk);
      else if (!markStart) setMarkStart(square);
      else {
        if (markStart !== square) addMark(markStart, square, markInk);
        setMarkStart(null);
      }
      return;
    }
    if (marks.length) clearMarks();
    if (!canDrag) return;
    if (square === selected) { setSelected(null); setWrong(null); return; }
    if (move(selected, square)) return;
    setSelected(board.get(square)?.color === turn ? square : null);
    setWrong(null);
  }

  function startDrag(event) {
    skipClick.current = false;
    const button = event.target.closest('[data-square]');
    if (!button || !event.isPrimary) return;
    const from = button.dataset.square;
    if (!promotion && (event.button === 2 || (event.button === 0 && markMode === 'arrow'))) {
      markGesture.current = { id: event.pointerId, button, from, ink: event.button === 2 ? null : markInk };
      button.setPointerCapture(event.pointerId);
      return;
    }
    if (!canDrag || event.button !== 0) return;
    const piece = board.get(from);
    if (piece?.color !== turn) return;
    if (marks.length) clearMarks();
    const rect = button.getBoundingClientRect();
    drag.current = { id: event.pointerId, button, from, piece, x: event.clientX, y: event.clientY, size: rect.width, active: false };
  }
  function boardSquareAt(event) {
    const square = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-square]');
    return square && event.currentTarget.contains(square) ? square.dataset.square : null;
  }

  function trackDrag(event) {
    const pen = markGesture.current;
    if (pen?.id === event.pointerId) {
      const to = boardSquareAt(event);
      setPreview(to && to !== pen.from ? { from: pen.from, to, color: pen.ink ?? markColor(event, true) } : null);
      return;
    }
    const data = drag.current;
    if (!data || event.pointerId !== data.id) return;
    if (!data.active && Math.hypot(event.clientX - data.x, event.clientY - data.y) < 7) return;
    if (!data.active) {
      data.button.setPointerCapture(data.id);
      data.active = true;
      setSelected(data.from);
      setWrong(null);
    }
    const over = boardSquareAt(event);
    setGhost({ from: data.from, piece: data.piece, size: data.size, x: event.clientX, y: event.clientY, over });
  }
  function endDrag(event, canceled = false) {
    const pen = markGesture.current;
    if (pen?.id === event.pointerId) {
      markGesture.current = null;
      setPreview(null);
      const to = canceled ? null : boardSquareAt(event);
      if (to && (!pen.ink || to !== pen.from)) {
        const color = pen.ink ?? markColor(event, to !== pen.from);
        addMark(pen.from, to, color);
        if (pen.ink) { skipClick.current = true; setMarkStart(null); }
      }
      return;
    }
    const data = drag.current;
    if (!data || event.pointerId !== data.id) return;
    drag.current = null;
    if (!data.active) return;
    setGhost(null);
    skipClick.current = true;
    const to = boardSquareAt(event);
    if (!canceled && to !== data.from) move(data.from, to);
  }
  function onSquareKey(event, i) {
    if (event.key === 'Escape') { setMarkMode(null); resetBoardInput(); return; }
    if (!(event.key in arrows)) return;
    event.preventDefault();
    const target = i + arrows[event.key];
    if (target < 0 || target > 63 || (event.key === 'ArrowLeft' && i % 8 === 0) ||
        (event.key === 'ArrowRight' && i % 8 === 7)) return;
    squaresRef.current[target]?.focus();
  }
  function reveal() {
    setProgress({ ...progress, cursor: puzzle.moves.length, result: 'revealed', hint: 0 });
    setConfirm(false);
    setMode(null);
    resetBoardInput();
    resultRef.current?.focus();
  }

  const status = planning ? (board.isCheckmate() ? t("Mát", "Checkmate") : board.isStalemate() ? t("Patt", "Stalemate") : localColors[turn] + t(" á leik", " to move")) :
    progress.result === 'solved' ? (practice ? t("Æfingu lokið", "Practice complete") : t("Rétt hjá þér!", "You got it!")) :
    progress.result === 'revealed' ? t("Lausnin", "Solution") :
    pending !== null ? t("Rétt! Svörum…", "Correct! Opponent to move…") :
    wrong ? t("Ekki besti leikurinn. Reyndu aftur.", "Not the best move. Try again.") :
    hintTarget ? t("Leiktu frá ", "Move from ") + hint + t(" á ", " to ") + hintTarget :
    hint ? t("Prófaðu manninn á ", "Try the piece on ") + hint :
    localColors[player] + t(" á leik", " to move");

  function replyStyle(square) {
    if (planning || finished || cursor < 3 || cursor % 2 !== 1 || last?.to !== square) return undefined;
    const direction = blackBottom ? -1 : 1;
    return {
      '--skak-x': direction * (files.indexOf(last.from[0]) - files.indexOf(last.to[0])) * 100 + '%',
      '--skak-y': direction * (Number(last.to[1]) - Number(last.from[1])) * 100 + '%',
    };
  }

  return <section className="skak-play" aria-label={t("Þraut dagsins", "Today’s puzzle")}>
    <div className="skak-turn" data-state={finished ? progress.result : wrong ? 'wrong' : 'playing'}>
      <span className={'skak-side ' + turn} aria-hidden="true" />
      <h2 ref={resultRef} tabIndex={-1} aria-live="polite" aria-atomic="true">{status}</h2>
      {markMode && <span className="skak-draw-label" role="status">{t("Teikning", "Draw")}</span>}
      {(planning || practice) && <span className="skak-plan-label">{planning ? t("Prufuborð", "Analysis board") : t("Æfing", "Practice")}</span>}
      {!finished && !planning && <div className="skak-steps" role="progressbar" aria-label={t("Réttir leikir", "Correct moves")}
        aria-valuemin={0} aria-valuemax={count} aria-valuenow={done} title={done + t(' af ', ' of ') + count}>
        {Array.from({ length: count }, (_, i) => <i key={i} data-done={i < done} />)}
      </div>}
      <button className="skak-draw-toggle" type="button" aria-label={t("Teikna á borð", "Draw on board")} aria-pressed={!!markMode}
        title={t("Teikna á borð", "Draw on board")} disabled={!!promotion || confirm || pending !== null} onClick={() => setMode(markMode ? null : 'arrow')}>
        <svg width="19" height="19" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M4 15.8l.8-3.8L13.9 3l3.1 3.1-9.1 9.1-3.9.6zM12.4 4.6l3.1 3.1"
            fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
    <div className="skak-board-frame">
      <div className={'skak-board' + (ghost ? ' dragging' : '') + (markMode ? ' marking' : '')} role="group"
        onContextMenu={event => event.preventDefault()}
        aria-label={t("Skákborð. Notaðu örvatakkana til að fara á milli reita.", "Chessboard. Use the arrow keys to move between squares.")}
        onPointerDown={startDrag} onPointerMove={trackDrag} onPointerUp={endDrag}
        onPointerCancel={event => endDrag(event, true)} onLostPointerCapture={event => endDrag(event, true)}>
        {squares.map((piece, i) => {
          const pos = blackBottom ? 63 - i : i;
          const square = files[pos % 8] + (8 - Math.floor(pos / 8));
          const own = piece?.color === turn;
          const target = dots && legal.some(m => m.to === square);
          const reply = replyStyle(square);
          const state = [(selected === square || markStart === square) && 'selected', hint === square && 'hint', hintTarget === square && 'hint-target', wrong === square && 'wrong',
            (last?.from === square || last?.to === square) && 'last', target && (piece ? 'capture' : 'target'),
            own && canDrag && 'draggable', ghost?.from === square && 'lifted', ghost?.over === square && 'over',
            reply && 'reply'].filter(Boolean).join(' ');
          return <button key={square} data-square={square} type="button" ref={el => { squaresRef.current[i] = el; }}
            className={'skak-square ' + ((i + Math.floor(i / 8)) % 2 ? 'dark ' : 'light ') + state}
            tabIndex={i === focus ? 0 : -1} onFocus={() => setFocus(i)}
            aria-label={square + (piece ? ', ' + (piece.color === 'w' ? t("hvítur", "white") : t('svartur', 'black')) + ': ' + localNames[piece.type] : t(", auður", ", empty"))}
            aria-pressed={selected === square} onClick={event => {
              if (skipClick.current && event.detail) { skipClick.current = false; return; }
              choose(square);
            }} onKeyDown={event => onSquareKey(event, i)}>
            {piece && <span key={cursor + ':' + square} className="skak-man" style={reply}><Piece type={piece.type} color={piece.color} /></span>}
            {i % 8 === 0 && <small className="skak-rank" aria-hidden="true">{square[1]}</small>}
            {i >= 56 && <small className="skak-file" aria-hidden="true">{square[0]}</small>}
          </button>;
        })}
        <MarkLayer marks={preview ? [...marks.filter(mark => mark.from !== preview.from || mark.to !== preview.to), preview] : marks} flipped={blackBottom} />
      </div>
      {ghost && <div className="skak-ghost" aria-hidden="true"
        style={{ left: ghost.x, top: ghost.y, width: ghost.size, height: ghost.size }}>
        <Piece type={ghost.piece.type} color={ghost.piece.color} />
      </div>}
      {promotion && <div className="skak-promotion" role="group" aria-label={t("Veldu mann fyrir peðið", "Choose a promotion piece")}
        onKeyDown={event => { if (event.key === 'Escape') { setPromotion(null); squaresRef.current[focus]?.focus(); } }}>
        {['q', 'r', 'b', 'n'].map((kind, i) => <button key={kind} type="button" autoFocus={i === 0} aria-label={localNames[kind]}
          onClick={() => { submit(promotion.from + promotion.to + kind); squaresRef.current[focus]?.focus(); }}>
          <Piece type={kind} color={turn} />
        </button>)}
        <button type="button" onClick={() => { setPromotion(null); squaresRef.current[focus]?.focus(); }}>{t("Hætta við", "Cancel")}</button>
      </div>}
    </div>
    {markMode && <div className="skak-draw-strip">
      <div className="skak-mark-buttons" role="group" aria-label={t("Teikna á borð", "Draw on board")}>
        <button type="button" aria-pressed={markMode === 'arrow'} onClick={() => setMode('arrow')}>{t("Ör", "Arrow")}</button>
        <button type="button" aria-pressed={markMode === 'square'} onClick={() => setMode('square')}>{t("Reitur", "Square")}</button>
        <button type="button" onClick={() => setMode(null)}>{t("Hætta að teikna", "Stop drawing")}</button>
      </div>
      <span className="skak-draw-guide" aria-live="polite">{markMode === 'square' ? t("Veldu reit.", "Choose a square.") :
        markStart ? t("Veldu endareit.", "Choose the end square.") : t("Dragðu ör eða veldu tvo reiti.", "Drag an arrow or choose two squares.")}</span>
    </div>}
    {planning ? <div className="skak-tools">
      <div className="skak-replay">
        <button type="button" disabled={line.at === 0 || !!promotion} onClick={() => jump(node.parent)} aria-label={t("Til baka um einn leik", "Back one move")}>←</button>
        <button type="button" disabled={!node.children.length || !!promotion} onClick={() => jump(node.children[0])} aria-label={t("Áfram um einn leik", "Forward one move")}>→</button>
        <button type="button" disabled={line.at === 0} onClick={() => jump(0)}>{t("Frá byrjun", "From the start")}</button>
      </div>
      <button type="button" onClick={changePlanning}>{t("Í þrautina", "Back to puzzle")}</button>
    </div> : finished ? <>
      <div className="skak-tools">
        <div className="skak-result">
          {progress.result === 'solved' ? (progress.mistakes || progress.hints ?
            t("Mistök: ", "Mistakes: ") + progress.mistakes + t(" · Vísbendingar: ", " · Hints: ") + progress.hints : t("Leyst án mistaka eða vísbendinga.", "Solved without mistakes or hints.")) :
            t("Farðu í gegnum leikina.", "Step through the moves.")}
        </div>
        <div className="skak-replay">
          <button type="button" disabled={cursor <= 1} onClick={() => goToReplay(cursor - 1)} aria-label={t("Fyrri leikur", "Previous move")}>←</button>
          <span aria-live="polite" className="skak-replay-position">
            {cursor === 1 ? t("Byrjun", "Start") : last?.san}
            <small aria-label={t("Leikur ", "Move ") + (cursor - 1) + t(' af ', ' of ') + (puzzle.moves.length - 1)}>{cursor - 1}/{puzzle.moves.length - 1}</small>
          </span>
          <button type="button" disabled={cursor >= puzzle.moves.length} onClick={() => goToReplay(cursor + 1)} aria-label={t("Næsti leikur", "Next move")}>→</button>
          <button type="button" disabled={cursor <= 1} onClick={() => goToReplay(1)}>{t("Frá byrjun", "From the start")}</button>
        </div>
      </div>
      {explanation && <p className="skak-explanation"><strong>{t("Af hverju virkar þetta?", "Why does this work?")}</strong> {explanation}</p>}
      {!practice && <div className="daily-chess-actions"><ChessShare value={chessShareText(puzzle.date, dailyProgress, t(false,true))} /><NextDaily current="skak" /></div>}
    </> : <>
      <div className="skak-tools">
        {confirm ? <>
          <span>{t("Sýna lausnina?", "Show the solution?")}</span>
          <div className="skak-actions" onKeyDown={event => { if (event.key === 'Escape') { setConfirm(false); requestAnimationFrame(() => giveUpRef.current?.focus()); } }}>
            <button ref={confirmRef} type="button" onClick={reveal}>{t("Sýna", "Show")}</button>
            <button type="button" onClick={() => { setConfirm(false); requestAnimationFrame(() => giveUpRef.current?.focus()); }}>{t("Spila áfram", "Keep playing")}</button>
          </div>
        </> : <>
          <button className="skak-hint-button" type="button" disabled={progress.hint >= 2 || pending !== null || !!promotion}
            onClick={() => { setMode(null); setWrong(null); setProgress(takeHint(progress)); }}>
            <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><path d="M7.5 15v-2a5 5 0 1 1 5 0v2m-5 0h5m-4 3h3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            {progress.hint === 0 ? t("Vísbending", "Hint") : progress.hint === 1 ? t("Sýna endareit", "Show destination") : t("Endareitur sýndur", "Destination shown")}
          </button>
          <button className="skak-quiet" ref={giveUpRef} type="button" disabled={pending !== null || !!promotion} onClick={() => {
            setMode(null);
            setConfirm(true);
            requestAnimationFrame(() => confirmRef.current?.focus());
          }}>{t("Gefast upp", "Give up")}</button>
        </>}
      </div>
    </>}
    {planning && <div className="skak-line-options">
      <p>{t("Leiktu fyrir báða. Leikir hér telja ekki í þrautinni.", "Play both sides. Moves here don’t count toward the puzzle.")}</p>
      <div className="skak-mark-buttons" aria-label={t("Leikjaröð", "Move list")}>
        <button type="button" aria-current={!line.at ? 'step' : undefined} onClick={() => jump(0)}>{t("Byrjun", "Start")}</button>
        {branchPath(line).map(index => <button key={index} type="button" onClick={() => jump(index)}
          aria-current={line.at === index ? 'step' : undefined}>{line.nodes[index].san}</button>)}
      </div>
      {!!node.children.length && <div className="skak-mark-buttons" aria-label={t("Framhald", "Variation")}>
        <span>{t("Framhald:", "Variation:")}</span>
        {node.children.map(index => <button key={index} type="button" onClick={() => jump(index)}>{line.nodes[index].san}</button>)}
      </div>}
    </div>}
    <div className="skak-secondary">
      {!planning && <button type="button" disabled={pending !== null || confirm || !!promotion} onClick={changePlanning}>{t("Prófa leiki", "Try moves")}</button>}
      {!planning && finished && <button type="button" onClick={() => changePractice(newProgress())}>{t("Reyna aftur", "Try again")}</button>}
      {!planning && practice && <button type="button" onClick={() => changePractice(null)}>{t("Í þraut dagsins", "Back to today’s puzzle")}</button>}
      <button type="button" aria-expanded={showTools} onClick={() => setShowTools(!showTools)}>{t("Borðstillingar", "Board settings")}</button>
    </div>
    {showTools && <MarkerTools color={markInk} setColor={setMarkInk}
      clear={clearMarks} hasMarks={!!marks.length || !!markStart} flip={() => setFlipped(!flipped)} dots={dots} setDots={setDots} />}
    <p className="skak-foot">{t("Ný þraut á miðnætti. ", "New puzzle at midnight UTC. ")}{finished ?
      <a href={'https://lichess.org/training/' + puzzle.id}>{t("Sjá á Lichess", "View on Lichess")}</a> :
      <a href="https://database.lichess.org/#puzzles">{t("Þrautir frá Lichess", "Puzzles from Lichess")}</a>}</p>
  </section>;
}

