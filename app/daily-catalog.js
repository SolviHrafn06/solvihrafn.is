import {newDailies,newGameById} from './daily-fifty/catalog.mjs';

export const dailyGames = [
  { id: 'sudoku', href: '/sudoku-dagsins/', name: 'Sudoku dagsins', description: 'Fylltu út í reitina með tölunum 1–9.' },
  { id: 'ord', href: '/ord-dagsins/', name: 'Orð dagsins', description: 'Finndu fimm stafa orð í sex tilraunum.' },
  { id: 'domino', href: '/domino-dagsins/', name: 'Dómínó dagsins', description: 'Raðaðu kubbunum eftir vísbendingunum.' },
  { id: 'lag', href: '/lag-dagsins/', name: 'Lag dagsins', description: 'Þekkirðu lagið? Hlustaðu og giskaðu.' },
  { id: 'wiki', href: '/wiki-hlaup/', name: 'Wiki-hlaup', description: 'Farðu á milli Wikipedia-greina í sem fæstum smellum.' },
  { id: 'skak', href: '/skak-dagsins/', name: 'Skák dagsins', description: 'Finndu bestu leikina í nýrri skákþraut.' },
  { id: 'fyrst', href: '/hvad-gerdist-fyrst/', name: 'Hvað gerðist fyrst?', description: 'Raðaðu fimm atburðum frá elsta til nýjasta.' },
  { id: 'tengingar', href: '/tengingar/', name: 'Tengingar', description: 'Finndu fjóra hópa af fjórum orðum.' },
  { id: 'tolur', href: '/nadu-tolunni/', name: 'Náðu tölunni', description: 'Notaðu sex tölur til að ná markinu.' },
  { id: 'putt', href: '/putt-dagsins/', name: 'Pútt dagsins', description: 'Komdu boltanum í holuna í sem fæstum höggum.' },
  { id: "code", href: "/kodi-dagsins/", name: "Kóði dagsins", description: "Finndu fjögurra stafa kóðann í sex tilraunum." },
  { id: "lights", href: "/slokktu-ljosin/", name: "Slökktu ljósin", description: "Ýttu á reitina þar til slökkt er á öllum ljósunum." },
  {"id":"picture","href":"/myndagata-dagsins/","name":"Myndagáta dagsins","description":"Notaðu tölurnar við raðirnar og dálkana til að finna myndina."},
  {"id":"slide","href":"/rennithraut-dagsins/","name":"Renniþraut dagsins","description":"Færðu tölurnar inn á auða reitinn og raðaðu þeim frá 1 til 8."},
  {"id":"maze","href":"/volundarhus-dagsins/","name":"Völundarhús dagsins","description":"Finndu stystu leiðina að fánanum."},
  {"id":"pegs","href":"/pinnathraut-dagsins/","name":"Pinnaþraut dagsins","description":"Hoppaðu yfir pinnana þar til bara einn er eftir."},
  {"id":"scrambles","href":"/stafarugl-dagsins/","name":"Stafarugl dagsins","description":"Raðaðu stöfunum og finndu orðin."},
  {"id":"missing","href":"/stafir-sem-vantar/","name":"Hvaða stafi vantar?","description":"Notaðu vísbendingarnar til að fylla í eyðurnar."},
  {"id":"ladder","href":"/ordastigi-dagsins/","name":"Orðastigi dagsins","description":"Komdu þér á milli orða. Breyttu einum staf í einu."},
  {"id":"totals","href":"/talnakross-dagsins/","name":"Talnakross dagsins","description":"Finndu tölurnar sem passa við summurnar."},
  {"id":"balance","href":"/jafnvaegi-dagsins/","name":"Jafnvægi dagsins","description":"Skiptu tölunum þannig að báðar hliðar vegi jafnt."},
  {"id":"binary","href":"/tviundarthraut-dagsins/","name":"Tvíundarþraut dagsins","description":"Fylltu út í reitina með 0 og 1."},
  {"id":"mines","href":"/minasopur-dagsins/","name":"Mínasópur dagsins","description":"Opnaðu öruggu reitina og merktu mínurnar."},
  {"id":"queens","href":"/drottningar-dagsins/","name":"Drottningar dagsins","description":"Komdu drottningunum fyrir svo þær ógni ekki hver annarri."},
  {"id":"bridges","href":"/bryr-dagsins/","name":"Brýr dagsins","description":"Tengdu allar eyjarnar. Tölurnar segja til um fjölda brúa."},
  ...newDailies.map(game=>({id:game.id, href:game.routes.is, name:game.name.is, description:game.description.is})),
];

const versions = [
  [
    "sudoku",
    "sudoku-dagsins",
    "daily-sudoku",
    "Daily Sudoku",
    "Fit 1–9 in every row, column and box."
  ],
  [
    "ord",
    "ord-dagsins",
    "daily-slang",
    "Daily Slang",
    "Guess a five-letter English slang word in six tries."
  ],
  [
    "domino",
    "domino-dagsins",
    "daily-dominoes",
    "Daily Dominoes",
    "Place dominoes to match the clues."
  ],
  [
    "lag",
    "lag-dagsins",
    "daily-song",
    "Daily Song Guess",
    "Name the song from a short clip."
  ],
  [
    "wiki",
    "wiki-hlaup",
    "daily-wikipedia-race",
    "Daily Wikipedia Race",
    "Reach the target article in the fewest clicks."
  ],
  [
    "skak",
    "skak-dagsins",
    "daily-chess-puzzle",
    "Daily Chess Puzzle",
    "Find the best moves."
  ],
  [
    "fyrst",
    "hvad-gerdist-fyrst",
    "what-came-first",
    "What Came First?",
    "Put five events in order from earliest to most recent."
  ],
  [
    "tengingar",
    "tengingar",
    "daily-word-groups",
    "Daily Connections",
    "Find four groups of four related words."
  ],
  [
    "tolur",
    "nadu-tolunni",
    "daily-number-puzzle",
    "Daily Number Puzzle",
    "Use six numbers to reach the target."
  ],
  [
    "putt",
    "putt-dagsins",
    "daily-mini-golf",
    "Daily Mini Golf",
    "Sink the ball in as few strokes as possible."
  ],
  ["code","kodi-dagsins","daily-codebreaker","Daily Codebreaker","Crack a four-digit code in six guesses."],
  ["lights","slokktu-ljosin","daily-lights-out","Daily Lights Out","Flip the tiles and turn every light off."],
  ["picture","myndagata-dagsins","daily-nonogram","Daily Nonogram","Use the row and column clues to reveal the picture."],
  ["slide","rennithraut-dagsins","daily-sliding-puzzle","Daily Sliding Puzzle","Slide tiles into the empty space to put 1–8 in order."],
  ["maze","volundarhus-dagsins","daily-maze","Daily Maze","Find the shortest route through the maze."],
  ["pegs","pinnathraut-dagsins","daily-peg-solitaire","Daily Peg Solitaire","Jump over pegs until only one remains."],
  ["scrambles","stafarugl-dagsins","daily-anagrams","Daily Anagrams","Unscramble the letters to find the words."],
  ["missing","stafir-sem-vantar","daily-missing-letters","Daily Missing Letters","Use the clues to fill in the missing letters."],
  ["ladder","ordastigi-dagsins","daily-word-ladder","Daily Word Ladder","Change one letter at a time to reach the final word."],
  ["totals","talnakross-dagsins","daily-number-cross","Daily Number Cross","Fill the grid so the numbers match the totals."],
  ["balance","jafnvaegi-dagsins","daily-balance","Daily Balance","Split the numbers so both sides have the same total."],
  ["binary","tviundarthraut-dagsins","daily-binary-grid","Daily Binary Grid","Fill the grid with zeros and ones that follow the rules."],
  ["mines","minasopur-dagsins","daily-mini-mines","Daily Mini Mines","Use the clues to clear the safe tiles."],
  ["queens","drottningar-dagsins","daily-queens","Daily Queens","Place the queens so none can attack each other."],
  ["bridges","bryr-dagsins","daily-bridges","Daily Bridges","Connect all the islands with the right number of bridges."],
  ...newDailies.map(game=>[game.id,game.routes.is.slice(1,-1),game.routes.en.slice(1,-1),game.name.en,game.description.en]),
];
export const gameVersions = Object.fromEntries(versions.map(([id, is, en, name, description]) => [id, {is: '/' + is + '/', en: en && '/' + en + '/', name, description}]));
export function gamesFor(locale) {
  return locale === 'is' ? dailyGames : dailyGames.flatMap(game => {
    const localized = gameVersions[game.id];
    return localized.en ? [{...game, href: localized.en, name: localized.name, description: localized.description}] : [];
  });
}
export const localeHome = locale => locale === 'is' ? '/is/' : '/';
export function gameMetadata(id, locale) {
  const game = gamesFor(locale).find(game => game.id === id);
  const routes = gameVersions[id];
  const languages = routes.en ? {en: routes.en, is: routes.is, 'x-default': routes.en} : {is: routes.is};
  return {title: game.name, description: game.description, alternates: {canonical: game.href, languages}};
}

const categories = {quiz:['flags','country-outlines','movie-emoji','timeline'],words:['ord','tengingar','scrambles','missing','ladder'], numbers:['sudoku','tolur','code','totals','balance'], logic:['domino','wiki','lights','picture','slide','maze','pegs','binary','mines','queens','bridges']};
export const gameCategory = id => categories.quiz.includes(id) ? 'quiz' : newGameById[id]?.category ?? Object.keys(categories).find(group=>categories[group].includes(id)) ?? 'other';
