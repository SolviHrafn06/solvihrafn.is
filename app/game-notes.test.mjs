import test from 'node:test';
import assert from 'node:assert/strict';
import { gameCategory, gamesFor } from './daily-catalog.js';
import { gameNotes } from './game-notes.mjs';

for (const locale of ['en', 'is']) {
  test(`each game has its own tip and a different playable recommendation in ${locale}`, () => {
    const games = gamesFor(locale);
    const ids = games.map(game => game.id);
    assert.equal(ids.length, 100);
    assert.deepEqual(Object.keys(gameNotes).sort(), [...ids].sort());
    const seen = new Set();
    for (const { id, description } of games) {
      const note = gameNotes[id];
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
