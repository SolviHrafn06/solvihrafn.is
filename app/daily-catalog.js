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
    "Daily Word Groups",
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
  ]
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
