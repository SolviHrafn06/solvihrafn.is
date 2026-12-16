import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dailyLadder, dailyWords, normalizeWord, oneLetterApart, restorePath, shortestLadder } from './word-pack.mjs';

const day = offset => new Date(Date.UTC(2026,11,7 + offset)).toISOString().slice(0,10);

test('both letter modes have distinct daily boards through sixteen days in each language', () => {
  for (const locale of ['en','is']) {
    for (const mode of ['scrambles','missing']) {
      const boards = new Set();
      for (let i = 0; i < 16; i++) {
        const round = dailyWords(day(i),locale,mode);
        assert.equal(round.length,3);
        assert.deepEqual(round,dailyWords(day(i),locale,mode));
        assert.equal(new Set(round.map(p=>p.answer)).size,3);
        boards.add(round.map(p=>p.answer).join());
        assert.notDeepEqual(round.map(p=>p.answer), dailyWords(day(i), locale, mode === 'missing' ? 'scrambles' : 'missing').map(p=>p.answer));
        for (const p of round) {
          assert.ok(p.clue);
          if (mode === 'missing') {
            assert.equal(p.shown.filter(c=>c==='').length,2);
            let at=0;
            assert.equal(p.shown.map(c=>c||p.entry[at++]).join(''),p.answer);
          } else {
            assert.equal(p.entry,p.answer);
            assert.notEqual(p.shown.join(''),p.answer);
            assert.deepEqual(p.shown.slice().sort(),[...p.answer].sort());
          }
        }
      }
      assert.equal(boards.size,16);
    }
  }
  assert.equal(normalizeWord('  BI\u0301LA  '),'bíla');
});

test('every offered ladder has only same-length candidates and a legal nontrivial solution', () => {
  for (const locale of ['en','is']) {
    const routes = new Set();
    for (let i=0; i<36; i++) {
      const puzzle = dailyLadder(day(i),locale);
      assert.notEqual(puzzle.start,puzzle.goal);
      assert.ok(puzzle.words.every(w=>w.length === puzzle.start.length));
      assert.ok(puzzle.best >= 2, JSON.stringify(puzzle));
      const solution = shortestLadder(puzzle.start,puzzle.goal,puzzle.words);
      assert.equal(solution.length,puzzle.best+1);
      assert.deepEqual(restorePath(solution,puzzle),solution);
      routes.add(puzzle.start + ':' + puzzle.goal);
    }
    assert.ok(routes.size >= (locale === 'en' ? 24 : 16));
  }
});

test('saved paths stop before an illegal, repeated, or out-of-bank word', () => {
  const puzzle = {start:'cat', goal:'dog', words:['cat','cot','dot','dog']};
  assert.deepEqual(restorePath(['cat','dog'],puzzle),['cat']);
  assert.deepEqual(restorePath(['cat','cot','cog'],puzzle),['cat','cot']);
  assert.deepEqual(restorePath(['cat','cot','cat','dot'],puzzle),['cat','cot']);
  assert.deepEqual(restorePath(['cat','cot','dot','dog','dot'],puzzle),['cat','cot','dot','dog']);
  assert.equal(oneLetterApart('sól','sal'),true);
  assert.equal(oneLetterApart('sól','sak'),false);
});

test('letter rounds keep earlier dates and do not repeat a word for 45 days after the bigger lists', () => {
  assert.deepEqual(dailyWords('2026-12-16','en','scrambles').map(p=>p.answer), ['bread','olive','lemon']);
  for (const locale of ['en','is']) {
    for (const mode of ['scrambles','missing']) {
      const seen = [];
      for (let i = 10; i < 55; i++) seen.push(...dailyWords(day(i),locale,mode).map(p=>p.answer));
      assert.equal(new Set(seen).size, seen.length, locale + ' ' + mode);
    }
  }
});

test('ladders after the bigger decks are legal in both directions', () => {
  for (const locale of ['en','is']) {
    for (let i = 10; i < 80; i++) {
      const puzzle = dailyLadder(day(i),locale);
      assert.ok(puzzle.best >= 2, JSON.stringify(puzzle));
    }
  }
});
