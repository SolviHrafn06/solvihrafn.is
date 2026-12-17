import test from 'node:test';
import assert from 'node:assert/strict';
import { gameCategory, gamesFor } from './daily-catalog.js';
import { gameNotes } from './game-notes.mjs';
import { slideTile, slideFinished } from './daily-logic/grid-puzzles.mjs';
import { oneLetterApart } from './daily-logic/word-pack.mjs';
import { applyMoves } from './daily-logic/puzzles.mjs';

for (const locale of ['en', 'is']) {
  test(`each game has its own tip and a different playable recommendation in ${locale}`, () => {
    const games = gamesFor(locale);
    const ids = games.map(game => game.id);
    assert.equal(ids.length, 100);
    assert.deepEqual(Object.keys(gameNotes).sort(), [...ids].sort());
    const seen = new Set();
    for (const { id, description } of games) {
      const note = gameNotes[id];
      if (note.example) {
        const { diagram } = note.example;
        assert.ok((typeof diagram === 'string' ? diagram : diagram[locale]).trim(), id);
        assert.equal(note.example[locale].length, 3, id);
        assert.ok(note.example[locale].every(text => text.trim()), id);
      }
      assert.ok(note[locale]?.trim(), id);
      assert.notEqual(note[locale], description, id);
      assert.ok(!seen.has(note[locale]), id);
      seen.add(note[locale]);
      assert.notEqual(note.related, id);
      assert.ok(ids.includes(note.related), id);
    }
  });
}

test('the timeline quiz appears under quizzes', () => {
  assert.equal(gameCategory('fyrst'), 'quiz');
});

test('worked examples use legal moves and localized letter sets', () => {
  const board = gameNotes.slide.example.diagram.trim().split(/\s+/).map(n => n === '□' ? 0 : Number(n));
  assert.equal(board.length, 16);
  assert.ok(slideFinished(slideTile(slideTile(board, board.indexOf(11)), board.indexOf(15))));
  assert.equal(applyMoves((1 << 0) | (1 << 1) | (1 << 5), [0]), 0);
  for (const [locale, answer, chain] of [['en', 'TRAIN', 'COLD CORD CARD WARD'], ['is', 'STÓLL', 'SÓL SÁL MÁL MÁT']]) {
    const letters = gameNotes.scrambles.example.diagram[locale].split(/\s+/);
    assert.deepEqual(letters.sort(), [...answer].sort());
    const words = chain.split(' ');
    assert.ok(words.slice(1).every((word, i) => oneLetterApart(words[i], word)));
  }
});

test('about-this-puzzle text is complete in both languages where present', () => {
  const withAbout = Object.entries(gameNotes).filter(([, note]) => note.about);
  assert.ok(withAbout.length >= 20);
  for (const [id, {about}] of withAbout) {
    for (const locale of ['en', 'is']) {
      assert.equal(typeof about[locale], 'string', id + ' ' + locale);
      assert.ok(about[locale].split(/\s+/).length >= 40, id + ' ' + locale + ' is too short');
    }
  }
});
