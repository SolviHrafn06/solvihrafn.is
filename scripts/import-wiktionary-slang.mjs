import {writeFile} from 'node:fs/promises';

// Fetch only public category membership: no definitions, examples or user data.
const endpoint = 'https://en.wiktionary.org/w/api.php';
const categories = [
  'English slang', 'English internet slang', 'English colloquialisms', 'English informal terms',
  'English text messaging slang', 'English rhyming slang', 'English contractions',
  'English fandom slang', 'English student slang',
];
const words = new Set();
for (const category of categories) {
  let next = {};
  let entries = 0;
  const seenTokens = new Set();
  do {
    const params = new URLSearchParams({
      action: 'query', format: 'json', formatversion: '2', list: 'categorymembers',
      cmtitle: 'Category:' + category, cmlimit: '500', cmnamespace: '0', ...next,
    });
    const res = await fetch(endpoint + '?' + params, {
      headers: {'User-Agent':'SolvihrafnDailySlang/1.0 (https://solvihrafn.is/about/; public Wiktionary headword import)'},
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) throw new Error(category + ': HTTP ' + res.status);
    const data = await res.json();
    if (!Array.isArray(data.query?.categorymembers)) throw new Error(category + ': invalid response');
    for (const page of data.query.categorymembers) {
      entries++;
      if (page.ns === 0 && /^[a-z]{5}$/.test(page.title)) words.add(page.title);
    }
    next = data.continue;
    if (next) {
      if (!next.cmcontinue || seenTokens.has(next.cmcontinue) || seenTokens.size >= 100) {
        throw new Error(category + ': invalid pagination');
      }
      seenTokens.add(next.cmcontinue);
    }
  } while (next);
  console.log(category + ': ' + entries);
}
if (words.size < 300) throw new Error('Unexpectedly small result; leaving the existing snapshot untouched');
const snapshot = {source:'English Wiktionary', imported: new Date().toISOString().slice(0,10),
  license:'CC BY-SA 4.0', categories, words:[...words].sort()};
await writeFile(new URL('../app/ord-dagsins/wiktionary-slang-guesses.json', import.meta.url), JSON.stringify(snapshot) + '\n');
console.log(snapshot.words.length + ' distinct five-letter headwords');
