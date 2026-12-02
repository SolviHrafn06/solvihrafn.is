// Daily Game Menu — Node.js 18+, no packages or account credentials required.
// Run: node games.js       List: node games.js --list       Help: node games.js --help
const assert = require('node:assert/strict');
const readline = require('node:readline');

async function getJSON(url, request = fetch) {
  const response = await request(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Request failed: HTTP ${response.status}`);
  return response.json();
}

function globalPath(mode, lang) {
  if (mode === 'wordle') return `/api/${lang}/data?minimal=1`;
  if (mode === 'bee') return `/api/bee/reveal?lang=${lang}&play=daily`;
  if (mode === 'waffle') return `/api/${lang}/waffle/daily?playType=daily`;
  if (mode === 'strands' || mode === 'squaredle') return `/api/${lang}/${mode}/reveal?play=daily`;
  assert.ok(mode === 'ladder' || mode === 'quartets', 'Unknown puzzle type');
  return `/api/${lang}/${mode}/reveal?playType=daily`;
}

function validateGlobal(mode, data, lang) {
  assert.ok(data && typeof data === 'object', 'Missing puzzle data');
  const words = value => Array.isArray(value) && value.length > 0
    && value.every(word => typeof word === 'string' && word.length > 0);
  if (mode === 'wordle') {
    assert.ok(typeof data.todays_word === 'string' && data.todays_word.length > 0
      && Number.isInteger(data.todays_idx) && data.config?.language_code === lang, 'Missing daily word');
  } else if (mode === 'waffle') {
    assert.ok(typeof data.solution === 'string' && data.solution.length > 0
      && typeof data.scramble === 'string' && words(data.words), 'Missing Waffle solution');
  } else if (mode === 'bee') {
    assert.ok(words(data.requiredWords) && typeof data.centerLetter === 'string'
      && words(data.letters) && Array.isArray(data.pangrams), 'Missing Spelling Bee answers');
  } else if (mode === 'squaredle') {
    assert.ok(words(data.required) && data.lang === lang, 'Missing Squaredle answers');
  } else if (mode === 'strands') {
    assert.ok(Array.isArray(data.themeWords) && words(data.themeWords.map(item => item.word))
      && typeof data.spangram?.word === 'string'
      && [data.spangram, ...data.themeWords].every(item => Array.isArray(item.path)
        && item.path.length > 0 && item.path.every(cell => Array.isArray(cell) && cell.length === 2
          && cell.every(n => Number.isInteger(n) && n >= 0))), 'Missing Strands paths');
  } else if (mode === 'quartets') {
    assert.ok(Array.isArray(data.groups) && data.groups.length === 4
      && data.groups.every(group => typeof group.label === 'string'
        && words(group.words) && group.words.length === 4), 'Missing Quartets groups');
  } else if (mode === 'ladder') {
    assert.ok(words(data.solution) && Number.isInteger(data.optimalSteps)
      && data.solution.length - 1 === data.optimalSteps, 'Missing word ladder solution');
  } else throw new Error('Unknown puzzle type');
  return data;
}

function globalLines(mode, data) {
  if (mode === 'wordle') return [`Puzzle #${data.todays_idx}`, `Answer: ${data.todays_word}`];
  if (mode === 'bee') return [
    `Letters: ${data.letters.join(' ')}; required center: ${data.centerLetter}`,
    `Pangrams: ${data.pangrams.join(', ') || 'none'}`,
    `Required answers (${data.requiredWords.length}): ${data.requiredWords.join(', ')}`,
    `Bonus answers (${data.bonusWords?.length ?? 0}): ${(data.bonusWords ?? []).join(', ')}`,
  ];
  if (mode === 'waffle') {
    const letters = Array.from(data.solution);
    const lines = [`Words: ${data.words.join(', ')}`];
    if (letters.length === 21) {
      const rows = [letters.slice(0, 5), [letters[5], ' ', letters[6], ' ', letters[7]],
        letters.slice(8, 13), [letters[13], ' ', letters[14], ' ', letters[15]], letters.slice(16, 21)];
      lines.push('Target grid:', ...rows.map(row => row.join(' ')));
    } else lines.push(`Target tiles: ${data.solution}`);
    lines.push(`Par: ${data.parSwaps ?? 'unknown'} swaps. This shows the target, not a minimum-swap plan.`);
    return lines;
  }
  if (mode === 'squaredle') return [
    `Required answers (${data.required.length}): ${data.required.join(', ')}`,
    `Bonus answers (${data.bonus?.length ?? 0}): ${(data.bonus ?? []).join(', ')}`,
  ];
  if (mode === 'strands') return [
    `Theme: ${data.theme ?? ''}`, 'Coordinates below use row,column starting at 1.',
    ...[data.spangram, ...data.themeWords].map((word, i) => `${i === 0 ? 'Spangram: ' : ''}${word.word}: `
      + word.path.map(([row, col]) => `${row + 1},${col + 1}`).join(' -> ')),
  ];
  if (mode === 'quartets') return data.groups.map(group => `${group.label}: ${group.words.join(' / ')}`);
  return [data.solution.join(' -> '), `${data.optimalSteps} steps (site's optimal solution)`];
}


const skuggabaldur = (() => {
// Node.js 18+: node skuggabaldur.js [YYYY-MM-DD]
// Reads public puzzle data once; does not submit guesses or scores.
const assert = require('node:assert/strict');

function points(answer, featured) {
  if (answer.clever) return 15;
  if (featured.includes(answer.id)) return 100;
  // shortcut: scoring matches the site on 2026-11-30; update if its rules change.
  return answer.rarity >= 71 ? 85 : answer.rarity >= 51 ? 60 : answer.rarity >= 31 ? 30 : 10;
}

function bestAnswers(puzzle, date) {
  assert.equal(puzzle.date, date, 'Server returned a different puzzle date');
  assert.ok(Array.isArray(puzzle.questions) && puzzle.questions.length > 0, 'Missing questions');
  return puzzle.questions.map(question => {
    const { answers, prompt } = question;
    const featured = typeof question.featured === 'string' ? [question.featured] : question.featured;
    assert.ok(typeof prompt === 'string' && Array.isArray(featured), 'Invalid question');
    assert.ok(Array.isArray(answers) && answers.length > 0, 'Missing answers');
    assert.ok(!question.answerCount || question.answerCount <= answers.length, 'Answer list is incomplete');
    for (const id of featured) {
      assert.ok(answers.some(answer => answer.id === id), 'A featured answer is missing');
    }
    for (const answer of answers) {
      assert.ok(typeof answer.id === 'string' && typeof answer.display === 'string'
        && Number.isInteger(answer.rarity) && answer.rarity >= 1 && answer.rarity <= 100
        && (answer.clever === undefined || typeof answer.clever === 'boolean'), 'Invalid answer');
    }
    const max = Math.max(...answers.map(answer => points(answer, featured)));
    return { question: prompt, points: max,
      words: answers.filter(answer => points(answer, featured) === max).map(answer => answer.display) };
  });
}


return { points, bestAnswers };
})();


const slump = (() => {
// Node.js 18+: node slump.js [YYYY-MM-DD]
// Sends one placeholder guess per question to the public reveal endpoint, without a player ID.
const assert = require('node:assert/strict');

async function fetchAnswers(date, request = fetch) {
  if (date !== undefined) {
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date))
      && new Date(date).toISOString().slice(0, 10) === date, 'Use a valid date: YYYY-MM-DD');
  }
  async function api(path, body) {
    const response = await request(`https://slump.is${path}`, {
      signal: AbortSignal.timeout(20000),
      ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body) } : {}),
    });
    if (!response.ok) throw new Error(`Slump request failed: HTTP ${response.status}`);
    return response.json();
  }
  let puzzle = await api('/api/puzzle');
  if (date && date !== puzzle.date) {
    const offset = (Date.parse(date) - Date.parse(puzzle.date)) / 86400000;
    const number = puzzle.puzzle + offset;
    assert.ok(Number.isInteger(number) && number >= 1 && offset <= 0, 'Date is outside the available puzzles');
    puzzle = await api(`/api/puzzle?puzzle=${number}`);
  }
  assert.ok(Number.isInteger(puzzle.puzzle) && typeof puzzle.date === 'string'
    && Array.isArray(puzzle.questions) && puzzle.questions.length > 0, 'Invalid puzzle data');
  if (date) assert.equal(puzzle.date, date, 'Server returned a different puzzle date');
  const answers = [];
  for (const question of puzzle.questions) {
    assert.ok(typeof question.id === 'string' && typeof question.prompt === 'string'
      && typeof question.unit === 'string', 'Invalid question data');
    const reveal = await api('/api/reveal', { puzzle: puzzle.puzzle, question: question.id, guess: 1 });
    assert.ok(reveal.puzzle === puzzle.puzzle && reveal.question === question.id
      && Number.isFinite(reveal.answer) && reveal.answer > 0 && reveal.answer <= 1e15
      && (reveal.answerMax == null || (Number.isFinite(reveal.answerMax)
        && reveal.answerMax >= reveal.answer)), 'Invalid answer data');
    // shortcut: the lower endpoint is used for ranges; revisit if Slump changes its scoring.
    answers.push({ question: question.prompt, unit: question.unit, answer: reveal.answer,
      answerMax: reveal.answerMax ?? reveal.answer });
  }
  return { date: puzzle.date, answers };
}


return { fetchAnswers };
})();


const krillion = (() => {
// Node.js 18+: node krillion.js
// Reads today's public answer viewer; does not submit guesses or complete games.
const assert = require('node:assert/strict');

function bestAnswers(stream) {
  let answers;
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value.answers)) answers = value.answers;
    else for (const child of Object.values(value)) visit(child);
  }
  // shortcut: reads the viewer's current JSON records, not the full React Flight protocol.
  for (const line of stream.split('\n')) {
    const record = /^[\da-f]+:([\[{][\s\S]*)$/i.exec(line);
    if (record) visit(JSON.parse(record[1]));
  }
  assert.ok(answers?.length, 'Answer viewer changed or is unavailable');
  for (const answer of answers) {
    assert.ok(typeof answer.answer === 'string' && answer.answer.length > 0
      && Number.isFinite(answer.score) && answer.score >= 0 && answer.score <= 100,
    'Invalid answer data');
  }
  const score = Math.max(...answers.map(answer => answer.score));
  return { score, words: answers.filter(answer => answer.score === score).map(answer => answer.answer) };
}

async function fetchAnswers(request = fetch) {
  async function get(path, options = {}) {
    const response = await request(new URL(path, 'https://krillion.io'), {
      ...options, signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error(`Krillion request failed: HTTP ${response.status}`);
    return response;
  }
  const puzzle = await (await get('/api/today')).json();
  assert.ok(typeof puzzle.date === 'string' && Array.isArray(puzzle.prompts)
    && puzzle.prompts.length > 0, 'Invalid puzzle data');
  const html = await (await get('/')).text();
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"<>]+)"/g)]
    .map(match => match[1]).filter(path => path.startsWith('/_next/static/chunks/'));
  let action;
  for (const path of scripts.reverse()) {
    const script = await (await get(path)).text();
    action = /createServerReference\)\("([a-f\d]+)",[^)]*"renderDailyAnswerRound"\)/.exec(script)?.[1];
    if (action) break;
  }
  assert.ok(action, 'Could not locate the public answer viewer');
  const results = [];
  for (const prompt of puzzle.prompts) {
    assert.ok(typeof prompt.id === 'string' && typeof prompt.text === 'string', 'Invalid prompt');
    const response = await get('/', { method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/x-component', 'Next-Action': action },
      body: JSON.stringify([puzzle.date, prompt.id, null, 'web']),
    });
    results.push({ question: prompt.text, ...bestAnswers(await response.text()) });
  }
  return { date: puzzle.date, results };
}


return { bestAnswers, fetchAnswers };
})();


const poople = (() => {
// Node.js 18+: node poople.js [YYYY-MM-DD]
// Downloads public game data and solves locally; does not submit moves.
const assert = require('node:assert/strict');

function parseData(source) {
  const tables = [...source.matchAll(/=`([A-Z]{4},\d+[\s\S]*?)`/g)].map(match => {
    const rows = match[1].replace(/\\r/g, '').trim().split(/\r?\n/);
    assert.ok(rows.every(row => /^[A-Z]{4},\d+$/.test(row)), 'Word table format changed');
    return rows.map(row => { const [word, value] = row.split(','); return [word, Number(value)]; });
  });
  const dictionary = tables.find(rows => rows.some(([word, distance]) => word === 'POOP' && distance === 0));
  assert.ok(dictionary, 'Could not find the public word dictionary');
  const distances = new Map(dictionary);
  const schedules = tables.filter(rows => rows !== dictionary
    && rows.every(([word, distance]) => distances.get(word) === distance));
  assert.equal(schedules.length, 1, 'Could not identify the daily puzzle schedule');
  return { distances, schedule: schedules[0].map(([word]) => word) };
}

function shortestPath(start, distances) {
  assert.ok(/^[A-Z]{4}$/.test(start) && Number.isInteger(distances.get(start))
    && distances.get(start) >= 0, 'Starting word is missing from the dictionary');
  const path = [start];
  while (path.at(-1) !== 'POOP') {
    const word = path.at(-1);
    let next;
    for (let i = 0; i < word.length && !next; i++) {
      for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
        if (letter === word[i]) continue;
        const candidate = word.slice(0, i) + letter + word.slice(i + 1);
        if (distances.get(candidate) === distances.get(word) - 1) { next = candidate; break; }
      }
    }
    assert.ok(next, `No shortest step found from ${word}; game data may have changed`);
    path.push(next);
  }
  assert.equal(path.length - 1, distances.get(start), 'Inconsistent word distances');
  return path;
}

function puzzleIndex(now) {
  // shortcut: matches Poople's 2025-08-15 epoch and 08:00 UTC reset; revisit if its schedule changes.
  return Math.ceil((now - Date.parse('2025-08-15T08:00:00Z')) / 86400000);
}


return { parseData, shortestPath, puzzleIndex };
})();


const PROFILES = {
  "languages": {
    "en": {
      "language_name": "English"
    },
    "is": {
      "language_name": "Icelandic"
    }
  },
  "modes": {
    "wordle": [
      "en",
      "is"
    ],
    "waffle": [
      "en",
      "is"
    ],
    "bee": [
      "en"
    ],
    "strands": [
      "en"
    ],
    "squaredle": [
      "en",
      "is"
    ],
    "quartets": [
      "en"
    ],
    "ladder": [
      "en",
      "is"
    ]
  }
};

async function getText(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Request failed: HTTP ${response.status}`);
  return response.text();
}

function dateInZone(zone, now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone,
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
  }).formatToParts(now).map(part => [part.type, part.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
}

function validateDate(date, today = dateInZone('Atlantic/Reykjavik').date) {
  assert.ok(typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
    && !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date,
  'Use a valid date: YYYY-MM-DD');
  assert.ok(date <= today, 'Choose today or an older date; future puzzles are not supported');
  return date;
}

function semantleDate(now = new Date()) {
  const current = dateInZone('America/New_York', now);
  return current.hour < 20 ? new Date(Date.parse(current.date) - 86400000).toISOString().slice(0, 10) : current.date;
}

function pimantleDay(date) {
  return Math.floor(((date ? Date.parse(`${date}T12:00:00Z`) : Date.now())
    - Date.parse('2022-02-22T03:00:00Z')) / 86400000);
}

function nextData(html) {
  const match = /<script\b[^>]*\bid="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/.exec(html);
  assert.ok(match, 'The site no longer exposes its public puzzle data in this format');
  return JSON.parse(match[1]).props?.pageProps;
}

function decodeLiteral(text) {
  assert.ok((text[0] === '"' || text[0] === "'") && text.at(-1) === text[0], 'Invalid text literal');
  let out = '';
  const escapes = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', v: '\v', '0': '\0' };
  for (let i = 1; i < text.length - 1; i++) {
    if (text[i] !== '\\') { out += text[i]; continue; }
    const escape = text[++i];
    if (escape === 'x' || escape === 'u') {
      const width = escape === 'x' ? 2 : 4;
      const hex = text.slice(i + 1, i + 1 + width);
      assert.ok(new RegExp(`^[a-f\\d]{${width}}$`, 'i').test(hex), 'Invalid text escape');
      out += String.fromCharCode(parseInt(hex, 16)); i += width;
    } else {
      assert.ok(escape in escapes || ['\\', "'", '"', '/'].includes(escape), 'Unsupported text escape');
      out += escapes[escape] ?? escape;
    }
  }
  return out;
}

function framedAnswer(source, date) {
  const marker = source.indexOf('Us:function(){return r}');
  assert.ok(marker >= 0, 'Framed answer table changed');
  const start = source.indexOf('var r=[', marker);
  assert.ok(start >= 0, 'Framed answer table missing');
  let depth = 0, quote = '', end;
  for (let i = start + 6; i < source.length; i++) {
    const char = source[i];
    if (quote) { if (char === '\\') i++; else if (char === quote) quote = ''; }
    else if (char === '"' || char === "'") quote = char;
    else if (char === '[') depth++;
    else if (char === ']' && --depth === 0) { end = i + 1; break; }
  }
  assert.ok(end, 'Incomplete Framed answer table');
  const titles = [...source.slice(start + 6, end).matchAll(/\{title:("(?:\\.|[^"\\])*"),id:(\d+)/g)];
  // shortcut: Framed Classic's public client uses this epoch and indexes the title list by day.
  const day = Math.floor((Date.parse(date) - Date.parse('2022-03-12')) / 86400000) + 1;
  assert.ok(day >= 1 && titles[day - 1], 'Framed date is outside the available table');
  return { day, title: decodeLiteral(titles[day - 1][1]) };
}

function costcodleAnswer(catalog, date) {
  // shortcut: mirrors the official daily-ids.js mapping introduced for Checkout at puzzle 1148.
  const day = Math.floor((Date.parse(date) - Date.parse('2023-09-21')) / 86400000) + 2;
  const sku = day < 1148 ? day : 1148 + (day - 1148) * 6;
  const product = catalog[`game-${sku}`];
  const price = Number(String(product?.price ?? '').replace(/^\$/, ''));
  assert.ok(typeof product?.name === 'string' && product.name.length > 0
    && Number.isFinite(price) && price > 0, 'Costcodle product data is missing');
  return { day, name: product.name, price };
}

function puzzgridAnswers(props) {
  assert.ok(typeof props?.groups_o === 'string', 'PuzzGrid answer data changed');
  // This is the same reversible text encoding used by the public grid viewer, not authentication.
  const groups = JSON.parse(Array.from(props.groups_o, char => String.fromCharCode(char.charCodeAt(0) - 3)).join(''));
  assert.ok(Array.isArray(groups) && groups.length === 4 && groups.every(group =>
    typeof group.description === 'string' && Array.isArray(group.tiles) && group.tiles.length === 4
    && group.tiles.every(tile => typeof tile === 'string')), 'Invalid PuzzGrid groups');
  return groups;
}

function chronophotoYears(date) {
  // shortcut: reproduces the site's daily.js year selection; check the live script before using it.
  let hash = 0;
  for (const char of date) hash = ((hash << 5) - hash + char.charCodeAt(0)) | 0;
  const seed = hash, years = new Set();
  while (years.size < 5) {
    let value = hash += 0x6D2B79F5;
    value = Math.imul(value ^ value >>> 15, value | 1);
    value ^= value + Math.imul(value ^ value >>> 7, value | 61);
    years.add(1900 + Math.floor(((value ^ value >>> 14) >>> 0) / 4294967296 * 126));
  }
  return { seed, years: [...years].sort((a, b) => a - b) };
}

function nytLines(kind, data, date) {
  assert.equal(data.print_date ?? data.printDate, date, 'NYT returned a different puzzle date');
  if (kind === 'wordle') {
    assert.ok(typeof data.solution === 'string' && /^[a-z]{5}$/i.test(data.solution), 'Missing NYT Wordle answer');
    return [`${date} — puzzle #${data.days_since_launch}`, `Answer: ${data.solution}`];
  }
  if (kind === 'connections') {
    assert.ok(Array.isArray(data.categories) && data.categories.length === 4
      && data.categories.every(group => typeof group.title === 'string' && group.cards?.length === 4
        && group.cards.every(card => typeof card.content === 'string')), 'Missing Connections groups');
    return [date, ...data.categories.map(group => `${group.title}: ${group.cards.map(card => card.content).join(' / ')}`)];
  }
  assert.ok(typeof data.spangram === 'string' && Array.isArray(data.themeWords)
    && data.themeWords.every(word => typeof word === 'string') && data.themeCoords, 'Missing NYT Strands answers');
  const path = cells => {
    assert.ok(Array.isArray(cells) && cells.every(cell => Array.isArray(cell) && cell.length === 2
      && cell.every(n => Number.isInteger(n) && n >= 0)), 'Invalid Strands coordinates');
    return cells.map(([row, col]) => `${row + 1},${col + 1}`).join(' -> ');
  };
  return [date, `Theme: ${data.clue}`, 'Coordinates use row,column starting at 1.',
    `Spangram: ${data.spangram}: ${path(data.spangramCoords)}`,
    ...data.themeWords.map(word => `${word}: ${path(data.themeCoords[word])}`)];
}

const REQUESTED_SOLVERS = [
  { id: 'nyt-wordle', name: 'Wordle (NYT)', url: 'https://www.nytimes.com/games/wordle/index.html', nyt: 'wordle', dates: true, category: 'Vocabulary' },
  { id: 'nyt-connections', name: 'Connections (NYT)', url: 'https://www.nytimes.com/games/connections', nyt: 'connections', dates: true, category: 'Vocabulary' },
  { id: 'nyt-strands', name: 'Strands (NYT)', url: 'https://www.nytimes.com/games/strands', nyt: 'strands', dates: true, category: 'Vocabulary' },
  { id: 'semantle', name: 'Semantle', url: 'https://semantle.com/', dates: true, category: 'Vocabulary' },
  { id: 'pimantle', name: 'Pimantle', url: 'https://semantle.pimanrul.es/', dates: true, category: 'Vocabulary' },
  { id: 'puzzgrid', name: 'PuzzGrid — featured public grid', url: 'https://puzzgrid.com/', category: 'Vocabulary' },
  { id: 'worldle', name: 'Worldle', url: 'https://worldle.teuteuf.fr/', dates: true, category: 'Geography' },
  { id: 'chronophoto', name: 'Chronophoto', url: 'https://www.chronophoto.app/', dates: true, category: 'Chronological' },
  { id: 'costcodle', name: 'Costcodle', url: 'https://costcodle.com/', dates: true, category: 'Prices' },
  { id: 'framed', name: 'Framed — Classic', url: 'https://framed.wtf/', dates: true, category: 'Movies' },
];

async function solveRequested(game, suppliedDate) {
  let date = suppliedDate ?? dateInZone('Atlantic/Reykjavik').date;
  if (game.nyt) return nytLines(game.nyt, await getJSON(`https://www.nytimes.com/svc/${game.nyt}/v2/${date}.json`), date);
  if (game.id === 'worldle') {
    const puzzle = await getJSON(`https://cdn-assets.teuteuf.fr/data/worldle/games/${date.slice(0, 4)}/${date}.json`);
    assert.ok(/^[A-Z]{2}$/.test(puzzle.countryCode), 'Missing Worldle country');
    const country = await getJSON(`https://cdn-assets.teuteuf.fr/data/common/countries/${puzzle.countryCode.toLowerCase()}.json`);
    assert.ok(country.code === puzzle.countryCode && typeof country.name === 'string', 'Wrong Worldle country data');
    return [date, `Answer: ${country.name} (${country.code})`];
  }
  if (game.id === 'semantle') {
    const latest = semantleDate();
    date = suppliedDate ?? latest;
    assert.ok(date <= latest, `Semantle's latest released puzzle date is ${latest}`);
    const number = Math.floor((Date.parse(date) - Date.parse('2022-01-29')) / 86400000) + 1;
    const data = await getJSON(`https://server.semantle.com/semantle/game/${number}/en`);
    assert.ok(typeof data.secretWord === 'string' && data.secretWord.length > 0, 'Missing Semantle answer');
    return [`Puzzle #${number} (${date}; resets at 20:00 New York time)`, `Answer: ${data.secretWord}`];
  }
  if (game.id === 'costcodle') {
    const result = costcodleAnswer(await getJSON('https://costcodle.com/games.json'), date);
    return [`${date} — puzzle #${result.day}`, result.name, `Answer: $${result.price.toFixed(2)}`];
  }
  if (game.id === 'puzzgrid') {
    const html = await getText(game.url);
    const gridId = /href="\/grid\/(\d+)"/.exec(html)?.[1];
    assert.ok(gridId, 'No featured public PuzzGrid grid found');
    const props = nextData(await getText(`${game.url}grid/${gridId}`));
    return [`Featured grid #${gridId} (not a daily puzzle)`, ...puzzgridAnswers(props)
      .map(group => `${group.description}: ${group.tiles.join(' / ')}`)];
  }
  if (game.id === 'chronophoto') {
    const source = await getText('https://www.chronophoto.app/daily.js');
    assert.ok(source.includes('0x6D2B79F5') && source.includes('y = 1900; y <= 2025')
      && source.includes('selectedYears.sort((a, b) => a - b)'), 'Chronophoto daily algorithm changed');
    const { seed, years } = chronophotoYears(date);
    const lines = [date];
    for (let i = 0; i < years.length; i++) {
      const year = years[i];
      const photo = await getJSON(`https://us-west1-geographygame-462904.cloudfunctions.net/chrono-random-photo?year=${year}&seed=${seed + year}`);
      assert.ok(typeof photo.url === 'string' && photo.url.startsWith('https://'), 'Missing daily photo');
      lines.push(`Photo ${i + 1}: ${year}`, photo.url);
    }
    return lines;
  }
  const html = await getText(game.url);
  const paths = [...html.matchAll(/<script\b[^>]*\bsrc="([^"<>]+\.js[^"<>]*)"/g)].map(match => match[1]);
  if (game.id === 'pimantle') {
    const asset = paths.find(path => /^\/static\/js\/main\.[\w]+\.js$/.test(path));
    assert.ok(asset, 'Pimantle bundle changed');
    const source = await getText(new URL(asset, game.url));
    const match = /p=JSON\.parse\(('(?:\\.|[^'\\])*')\)/.exec(source);
    assert.ok(match, 'Pimantle public word table changed');
    const words = JSON.parse(decodeLiteral(match[1]));
    const day = pimantleDay(suppliedDate);
    assert.ok(day >= 0, 'Pimantle starts on 2022-02-22');
    const response = await fetch(`${game.url}secret_words/secret_word_${day}.bin?6`, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`Pimantle request failed: HTTP ${response.status}`);
    const binary = await response.arrayBuffer();
    assert.ok(binary.byteLength >= 18, 'Incomplete Pimantle puzzle');
    const word = words[new DataView(binary).getUint32(4, true)]?.[0];
    assert.ok(typeof word === 'string' && /^[a-z]+$/.test(word), 'Missing Pimantle answer');
    return [`Puzzle #${day}`, `Answer: ${word}`];
  }
  assert.equal(game.id, 'framed');
  for (const asset of paths.filter(path => path.startsWith('/_next/') && path.includes('/_app-'))) {
    const result = framedAnswer(await getText(new URL(asset, game.url)), date);
    return [`${date} — puzzle #${result.day}`, `Answer: ${result.title}`];
  }
  throw new Error('Could not locate the Framed public answer table');
}

const EXTRA_MODES = {
  wordsearch: { name: 'Word Search', path: '/api/en/wordsearch/daily?play=daily' },
  unscramble: { name: 'Unscramble', path: '/api/en/unscramble/reveal?playType=daily' },
  boxwords: { name: 'Box Words', path: '/api/en/boxwords/reveal?playType=daily' },
  minicross: { name: 'Mini Crossword', path: '/api/en/minicross/reveal?play=daily' },
  mathle: { name: 'Mathle', path: '/api/mathle/reveal?playType=daily' },
  outline: { name: 'Outline', path: '/api/outline/reveal?lang=en&playType=daily' },
  flagle: { name: 'Flagle', path: '/api/flagle/reveal?lang=en&playType=daily' },
  capitals: { name: 'Capitals', path: '/api/capitals/reveal?lang=en&playType=daily' },
  globe: { name: 'Globle', path: '/api/globe/reveal?lang=en&playType=daily' },
  travle: { name: 'Travle', path: '/api/travle/reveal?lang=en&playType=daily' },
  binary: { name: 'Binary', path: '/api/binary/reveal?play=daily' },
  queens: { name: 'Queens', path: '/api/queens/reveal?play=daily' },
  nonogram: { name: 'Nonogram', path: '/api/nonogram/reveal?play=daily' },
  suguru: { name: 'Suguru', path: '/api/suguru/reveal?play=daily' },
  kakuro: { name: 'Kakuro', path: '/api/kakuro/reveal?play=daily' },
  shikaku: { name: 'Shikaku', path: '/api/shikaku/reveal?play=daily' },
  trace: { name: 'Trace', path: '/api/trace/reveal?play=daily' },
  classicsudoku: { name: 'Sudoku', path: '/api/classicsudoku/reveal?play=daily' },
};

function wordSearchPaths(data) {
  assert.ok(Number.isInteger(data.rows) && Number.isInteger(data.cols) && data.rows > 0 && data.cols > 0
    && data.rows <= 50 && data.cols <= 50 && Array.isArray(data.cells)
    && data.cells.length === data.rows * data.cols && data.cells.every(cell => typeof cell === 'string'), 'Invalid word search board');
  assert.ok(Array.isArray(data.words) && data.words.length > 0, 'Missing word search answers');
  return data.words.map(entry => {
    assert.ok(typeof entry.key === 'string' && entry.key.length > 0, 'Invalid word search answer');
    const word = Array.from(entry.key.toUpperCase());
    for (let row = 0; row < data.rows; row++) for (let col = 0; col < data.cols; col++) {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const path = word.map((_, i) => [row + dr * i, col + dc * i]);
        if (path.every(([r, c], i) => r >= 0 && r < data.rows && c >= 0 && c < data.cols
          && data.cells[r * data.cols + c].toUpperCase() === word[i])) return { word: entry.display ?? entry.key, path };
      }
    }
    throw new Error(`Could not find ${entry.key} on the current board`);
  });
}

function extraLines(mode, data) {
  const nonempty = value => typeof value === 'string' && value.length > 0;
  const coords = path => path.map(([r, c]) => `${r + 1},${c + 1}`).join(' -> ');
  if (mode === 'wordsearch') return ['Coordinates use row,column starting at 1.',
    ...wordSearchPaths(data).map(item => `${item.word}: ${coords(item.path)}`)];
  if (mode === 'unscramble' || mode === 'mathle') {
    const answer = mode === 'unscramble' ? data.word : data.target;
    assert.ok(nonempty(answer), 'Missing daily answer');
    return [`Answer: ${answer}`];
  }
  if (mode === 'boxwords') {
    assert.ok(Array.isArray(data.parSolution) && data.parSolution.length > 0
      && data.parSolution.every(nonempty) && data.par === data.parSolution.length, 'Missing Box Words solution');
    return [data.parSolution.join(' -> '), `${data.par} words (site's par solution)`];
  }
  if (mode === 'minicross') {
    assert.ok(Array.isArray(data.entries) && data.entries.length > 0
      && data.entries.every(entry => nonempty(entry.answer) && nonempty(entry.direction)), 'Missing crossword answers');
    return data.entries.map(entry => `${entry.number} ${entry.direction}: ${entry.answer} — ${entry.clue}`);
  }
  if (['outline', 'flagle', 'globe'].includes(mode)) {
    assert.ok(nonempty(data.name) && /^[A-Z]{2}$/.test(data.iso2), 'Missing country answer');
    return [`Answer: ${data.name} (${data.iso2})`, `Capital: ${data.capital ?? 'not provided'}`];
  }
  if (mode === 'capitals') {
    assert.ok(Array.isArray(data.answers) && data.answers.length > 0 && data.answers.every(item => nonempty(item.country)
      && Array.isArray(item.capitals) && item.capitals.length > 0 && item.capitals.every(nonempty)), 'Missing capital answers');
    return data.answers.map(item => `${item.country}: ${item.capitals.join(' / ')}`);
  }
  if (mode === 'travle') {
    assert.ok(Array.isArray(data.solution) && data.solution.length >= 2 && data.solution.every(item => nonempty(item.name)), 'Missing route');
    return [data.solution.map(item => item.name).join(' -> '), `${data.par} intermediate countries (site's par)`];
  }
  if (mode === 'queens') {
    const answer = data.solution;
    assert.ok(Array.isArray(answer) && answer.length > 0 && answer.every(col => Number.isInteger(col)
      && col >= 0 && col < answer.length), 'Missing queen positions');
    return ['Place queens at row,column (starting at 1):', coords(answer.map((col, row) => [row, col]))];
  }
  if (mode === 'shikaku') {
    assert.ok(Array.isArray(data.solution) && data.solution.length > 0 && data.solution.every(rect =>
      ['r', 'c', 'w', 'h'].every(key => Number.isInteger(rect[key])) && rect.r >= 0 && rect.c >= 0
      && rect.w > 0 && rect.h > 0 && rect.r + rect.h <= data.height && rect.c + rect.w <= data.width), 'Missing Shikaku rectangles');
    return ['Rectangles: top-left row,column (starting at 1); width × height',
      ...data.solution.map((rect, i) => `${i + 1}: ${rect.r + 1},${rect.c + 1}; ${rect.w} × ${rect.h}`)];
  }
  if (mode === 'trace') {
    assert.ok(Array.isArray(data.solution) && data.solution.length > 0 && data.solution.every(cell => Array.isArray(cell)
      && cell.length === 2 && cell.every(n => Number.isInteger(n) && n >= 0)), 'Missing Trace path');
    return ['Follow row,column coordinates (starting at 1):', coords(data.solution)];
  }
  assert.ok(['binary', 'nonogram', 'suguru', 'kakuro', 'classicsudoku'].includes(mode), 'Unknown puzzle type');
  assert.ok(nonempty(data.solution), 'Missing grid solution');
  const size = data.size ?? Math.sqrt(data.solution.length);
  assert.ok(Number.isInteger(size) && size > 0 && data.solution.length === size * size, 'Invalid solved grid size');
  const alphabet = mode === 'binary' ? /^[SM]+$/ : mode === 'nonogram' ? /^[.#]+$/ : /^[0-9]+$/;
  assert.ok(alphabet.test(data.solution), 'Invalid solved grid symbols');
  const lines = [];
  if (mode === 'binary') lines.push('S = sun; M = moon.');
  if (mode === 'nonogram') lines.push('# = filled; . = empty.');
  if (mode === 'kakuro') lines.push('# = blocked or clue cell.');
  for (let row = 0; row < size; row++) {
    let text = data.solution.slice(row * size, (row + 1) * size);
    if (mode === 'kakuro') text = text.replace(/0/g, '#');
    lines.push(Array.from(text).join(' '));
  }
  return lines;
}

const REQUESTED_CATALOG = Object.entries({
  General: ['Sporcle', 'The Daily Dozen Trivia', 'Thrice', 'Google Feud', 'Eruptle'],
  Vocabulary: ['Wordle', 'Quordle', 'Semantle', 'Spellcheck', 'Pimantle', 'Connections', 'PuzzGrid', 'Strands'],
  Geography: ['Globle', 'Worldle', 'Travle', 'GeoGuessr', 'City Guesser', 'Neighborle', 'GeoGrid', 'Juxtastat', 'OEC Tradle', 'FoodGuessr', 'OEC Pick 5'],
  Chronological: ['Chronophoto', 'TimeGuessr', 'Disorderly'],
  Prices: ['Housle', 'Listed', 'Costcodle'],
  Movies: ['Daily Tomato Movie Trivia', 'Movie to Movie', 'Cine2Nerdle', 'Acted', 'Actorle', 'Box Office Game', 'The Cinematrix', 'Movie Grid', 'Framed', 'Moviedle', 'Flicle', 'Stick Figure Movie Trivia'],
  Videogames: ['Guess The Game', 'Gamedle', 'Rankdle', 'Loldle', 'PokeDoku', 'Isaacle'],
  Music: ['Bandle', 'Relatle', 'VG Bandle', 'Mario Heardle'],
  Miscellaneous: ['Tiermaker', 'Nerdle', 'Egdle', 'Forsle', 'Puckdoku', 'Birdle', 'Fishdle'],
}).flatMap(([category, names]) => names.map(name => {
  const key = name.toLowerCase();
  const id = ({ wordle: 'nyt-wordle', connections: 'nyt-connections', strands: 'nyt-strands' })[key] ?? key;
  const solver = REQUESTED_SOLVERS.find(game => game.id === id);
  return { name, category, solver: solver?.id,
    note: name === 'Tiermaker' ? 'Ranking tool; no single correct solution'
      : name === 'Sporcle' ? 'Needs a specific quiz URL and an adapter'
        : solver ? 'Working answer fetcher' : 'No adapter yet' };
}));

function showRequested() {
  console.log(`Your requested list: ${REQUESTED_CATALOG.filter(game => game.solver).length}/${REQUESTED_CATALOG.length} have answer fetchers.`);
  let category;
  for (const game of REQUESTED_CATALOG) {
    if (category !== game.category) { category = game.category; console.log(`\n${category}`); }
    console.log(`${game.solver ? '[READY] ' : '[TODO]  '}${game.name}: ${game.solver ?? game.note}`);
  }
  console.log('\nWordle Global editions do not count as support for other publishers\' similarly named games.');
}

const ORIGINALS = [
  { id: 'skuggabaldur', name: 'Skuggabaldur — Icelandic', url: 'https://www.skuggabaldur.is', dates: true, lang: 'is' },
  { id: 'slump', name: 'Slump — Icelandic', url: 'https://slump.is', dates: true, lang: 'is' },
  { id: 'krillion', name: 'Krillion — English', url: 'https://krillion.io', lang: 'en' },
  { id: 'poople', name: 'Poople — English', url: 'https://poople.io', dates: true, lang: 'en' },
];
const LABELS = { wordle: 'Wordle', waffle: 'Waffle', bee: 'Spelling Bee', strands: 'Strands',
  squaredle: 'Squaredle', quartets: 'Quartets', ladder: 'Word Ladder' };
const GAMES = [...ORIGINALS, ...REQUESTED_SOLVERS.map(game => ({ ...game, requested: true, lang: 'en' })),
  ...Object.entries(EXTRA_MODES).map(([mode, config]) => ({
    id: `global-${mode}-en`, name: `${config.name} — English (Wordle Global)`,
    url: `https://wordle.global/en/${mode === 'classicsudoku' ? 'sudoku' : mode}`, extra: mode, lang: 'en',
  })), ...Object.entries(PROFILES.modes).flatMap(([mode, languages]) => languages.map(lang => ({
  id: `global-${mode}-${lang}`, name: `${LABELS[mode]} — ${PROFILES.languages[lang].language_name} (Wordle Global)`,
  url: `https://wordle.global/${lang}${mode === 'wordle' ? '' : '/' + mode}`, mode, lang,
})))];
const GAME_COUNT = new Set(GAMES.map(game => game.nyt === 'wordle' || game.mode === 'wordle' ? 'wordle'
  : game.nyt === 'strands' || game.mode === 'strands' ? 'strands'
    : game.mode ? `global-${game.mode}` : game.id)).size;
assert.ok(GAMES.every(game => ['en', 'is'].includes(game.lang)), 'Only English and Icelandic are allowed');

async function solve(game, date) {
  if (date) {
    validateDate(date);
    assert.ok(game.dates, `${game.name} supports the current daily puzzle only; use d today or choose an [archive] game`);
  }
  if (game.requested) return solveRequested(game, date);
  if (game.extra) return extraLines(game.extra, await getJSON('https://wordle.global' + EXTRA_MODES[game.extra].path));
  if (game.mode) {
    const data = validateGlobal(game.mode, await getJSON('https://wordle.global' + globalPath(game.mode, game.lang)), game.lang);
    return globalLines(game.mode, data);
  }
  if (game.id === 'skuggabaldur') {
    date ??= new Date().toISOString().slice(0, 10);
    const puzzle = await getJSON(`https://www.skuggabaldur.is/api/puzzle?date=${date}`);
    return [date, ...skuggabaldur.bestAnswers(puzzle, date).flatMap(result => [result.question,
      `${result.points} points: ${result.words.join(' / ')}`, ''])];
  }
  if (game.id === 'slump') {
    const result = await slump.fetchAnswers(date);
    const number = new Intl.NumberFormat('is-IS', { useGrouping: false, maximumSignificantDigits: 15 });
    return [result.date, ...result.answers.flatMap(answer => [answer.question,
      `Best guess: ${number.format(answer.answer)} ${answer.unit}`,
      ...(answer.answerMax === answer.answer ? [] : [`Accepted range: ${number.format(answer.answer)}–${number.format(answer.answerMax)}`]), ''])];
  }
  if (game.id === 'krillion') {
    const result = await krillion.fetchAnswers();
    return [result.date, ...result.results.flatMap(answer => [answer.question,
      `${answer.score} points: ${answer.words.join(' / ')}`, ''])];
  }
  assert.equal(game.id, 'poople', 'Unknown game');
  const response = await fetch('https://poople.io', { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Poople request failed: HTTP ${response.status}`);
  const asset = /<script\b[^>]*\bsrc="(\/assets\/index-[^"<>]+\.js)"/.exec(await response.text())?.[1];
  assert.ok(asset, 'Could not locate the public game bundle');
  const bundle = await fetch('https://poople.io' + asset, { signal: AbortSignal.timeout(20000) });
  if (!bundle.ok) throw new Error(`Poople request failed: HTTP ${bundle.status}`);
  const { distances, schedule } = poople.parseData(await bundle.text());
  const index = poople.puzzleIndex(date ? Date.parse(`${date}T12:00:00Z`) : Date.now());
  assert.ok(index >= 0 && index < schedule.length, 'Date is outside the puzzle schedule');
  const path = poople.shortestPath(schedule[index], distances);
  return [`Poople #${index}`, path.join(' -> '), `${path.length - 1} guesses (shortest possible)`];
}

function search(query = '') {
  query = query.trim().toLocaleLowerCase();
  return GAMES.filter(game => `${game.id} ${game.name}`.toLocaleLowerCase().includes(query));
}

function showHelp() {
  console.log(`Daily Game Menu — ${GAME_COUNT} games, ${GAMES.length} English/Icelandic choices.
Language variants are not counted as additional games. Publisher versions are named explicitly.

node games.js                              Interactive menu
node games.js --list [search words]        List game IDs
node games.js --requested                  Status of every game you suggested
node games.js --archives                   List games with date support
node games.js GAME_ID [YYYY-MM-DD]          Fetch one solution
node games.js --help                       Show this help

Examples:
node games.js skuggabaldur
node games.js slump 2026-11-30
node games.js global-wordle-en
node games.js global-strands-en

In the menu: d YYYY-MM-DD selects an archive date; d today returns to current puzzles.
The date stays selected while you choose games. [archive] marks games supporting old dates.
h filters the menu to archive-capable games. Future dates are rejected.

No packages, accounts, purchases, or paid AI APIs. Requests stop on errors without retrying.
Slump sends a placeholder guess without a player ID. Other adapters read public puzzle/answer data.
Waffle returns target words/grid; it does not calculate a minimum-swap plan.
Sites may change or remove endpoints. These are daily-puzzle fetchers, not automatic players.`);
}

async function main(args = process.argv.slice(2)) {
  if (args[0] === '--help') return showHelp();
  if (args[0] === '--requested') return showRequested();
  if (args[0] === '--archives') {
    for (const game of GAMES.filter(game => game.dates)) console.log(`${game.id.padEnd(25)} ${game.name}`);
    return;
  }
  if (args[0] === '--list') {
    const games = search(args.slice(1).join(' '));
    console.log(games.map(game => `${game.id.padEnd(25)} ${game.name}${game.dates ? ' [archive]' : ''}`).join('\n') || 'No matches.');
    console.log(`${games.length} choices`);
    return;
  }
  async function run(game, date) {
    console.log(`\n${game.name}\n${game.url}\nDate: ${date ?? 'current puzzle'}\nFetching solution…`);
    const lines = await solve(game, date);
    console.log(lines.join('\n'));
  }
  if (args.length) {
    const game = GAMES.find(game => game.id === args[0]);
    assert.ok(game, 'Unknown game ID. Use --list to see available choices.');
    assert.ok(args.length <= 2, 'Use: node games.js GAME_ID [YYYY-MM-DD]');
    return run(game, args[1]);
  }
  console.log(`Daily Game Menu — ${GAME_COUNT} games, ${GAMES.length} choices. English and Icelandic only.`);
  console.log('Fetches one selected puzzle at a time. No accounts or purchases.');
  console.log('Slump sends a placeholder guess; Waffle shows the target grid, not optimal swaps.');
  let matches = GAMES, page = 0, selectedDate;
  const size = 16;
  function render() {
    console.log(`\nDate: ${selectedDate ?? 'current puzzle'} | Page ${page + 1}/${Math.max(1, Math.ceil(matches.length / size))} — ${matches.length} matches`);
    for (let i = page * size; i < Math.min(matches.length, (page + 1) * size); i++) {
      console.log(`${String(i + 1).padStart(3)}. ${matches[i].name} [${matches[i].id}]${matches[i].dates ? ' [archive]' : ''}`);
    }
    console.log('Number or ID to solve | s WORDS search | a all | n/p pages | r requested list | q quit');
    console.log('d YYYY-MM-DD set date | d today reset date | h archive-capable games');
    process.stdout.write('> ');
  }
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  render();
  try {
    for await (const input of rl) {
      const choice = input.trim();
      if (/^(q|quit|exit)$/i.test(choice)) break;
      if (choice === 'r') { showRequested(); render(); continue; }
      if (/^d(?:\s|$)/i.test(choice)) {
        const value = choice.slice(1).trim();
        try { selectedDate = /^today$/i.test(value) ? undefined : validateDate(value); }
        catch (error) { console.error(error.message); }
        render(); continue;
      }
      if (choice.startsWith('s ')) { matches = search(choice.slice(2)); page = 0; }
      else if (choice === 'a') { matches = GAMES; page = 0; }
      else if (choice === 'h') { matches = GAMES.filter(game => game.dates); page = 0; }
      else if (choice === 'n') page = Math.min(page + 1, Math.max(0, Math.ceil(matches.length / size) - 1));
      else if (choice === 'p') page = Math.max(0, page - 1);
      else {
        const game = /^\d+$/.test(choice) ? matches[Number(choice) - 1] : GAMES.find(game => game.id === choice);
        if (!game) {
          const requested = REQUESTED_CATALOG.find(item => item.name.toLowerCase() === choice.toLowerCase());
          console.log(requested && !requested.solver ? `${requested.name}: ${requested.note}. It is not counted as a working solver.`
            : 'No matching game. Enter a listed number or search with s WORDS.');
        }
        else try { await run(game, selectedDate); } catch (error) { console.error(`Stopped: ${error.message}`); }
      }
      render();
    }
  } finally { rl.close(); }
}

if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { GAMES, GAME_COUNT, getJSON, globalPath, validateGlobal, globalLines, search, solve, main,
  EXTRA_MODES, extraLines, wordSearchPaths, REQUESTED_SOLVERS, nytLines, framedAnswer,
  costcodleAnswer, puzzgridAnswers, chronophotoYears, decodeLiteral, dateInZone, REQUESTED_CATALOG,
  validateDate, semantleDate, pimantleDay };
