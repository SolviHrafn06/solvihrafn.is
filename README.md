# solvihrafn.is — Daily games

## Skák dagsins

The static route at /skak-dagsins/ rotates through 800 bundled [Lichess CC0 puzzles](https://database.lichess.org/#puzzles), one per UTC day. The first move in each record is the opponent's previous move, which is applied before play starts. No puzzle API or account is needed while playing.

Run the chess tests with node --test app/skak-dagsins/puzzle.test.mjs. The optional importer (node scripts/import-chess-puzzles.mjs, Node 22.15+) generates a fresh deck from the Lichess export. Keep the current deck's order if extending it so already-published dates are not accidentally reassigned.

Planning: right-click a square or right-drag an arrow on desktop. Shift, Alt and Ctrl change the color. Borðstillingar offers touch/keyboard-friendly markers, board flip and legal-move dots. Prófa leiki opens a separate two-sided board from the current position; it keeps alternate lines for that position until you leave the page and does not change the daily result. The browser-only planning tools do not run an engine.

## More daily games

- [Sudoku dagsins](/sudoku-dagsins/): a new 9×9 board each UTC day, with pencil notes and undo.
- [Orð dagsins](/ord-dagsins/): one Icelandic five-letter word per UTC day, with six guesses.
- [Dómínó dagsins](/domino-dagsins/): fill a domino board by matching the point rules in each region.

- Tengingar, Náðu tölunni, and Pútt dagsins are static routes. Their homepage badges read the daily-game records saved in the player's browser.
- To run all game tests in PowerShell: $tests = Get-ChildItem app,server -Recurse -File -Filter '*.test.mjs' | ForEach-Object FullName; node --test @tests

- Daily Codebreaker / Kóði dagsins: crack a four-digit code made of distinct digits from 1 to 6. Guesses show counts for correct positions and misplaced digits.
- Daily Lights Out / Slökktu ljósin: solve a new 5×5 board each UTC day. The displayed target is the mathematically shortest solution, computed locally.

- Daily Nonogram / Myndagáta dagsins: solve a 5×5 board from row and column clues. Each day’s clues have a unique solution.
- Daily Sliding Puzzle / Renniþraut dagsins: slide the 1–8 tiles into order. The daily shuffle uses legal moves, so the board is always solvable.

- Daily Maze / Völundarhús dagsins: a new maze with a connected path each UTC day. The step target is the shortest route to the flag.
- Daily Peg Solitaire / Pinnaþraut dagsins: jump over pegs until exactly one remains. Each board is made by reversing legal jumps from a one-peg finish.

## Nine more daily puzzles

- **Words:** Daily Anagrams, Daily Missing Letters, and Daily Word Ladder. Icelandic and English use separate boards and saves.
- **Numbers:** Daily Number Cross, Daily Balance, and Daily Binary Grid. Number Cross matches the row and column sums, Balance splits eight numbers evenly, and Binary Grid fills a six-by-six grid with zeros and ones.
- **Grid logic:** Daily Mini Mines, Daily Queens, and Daily Bridges. Mini Mines has a marked safe start, Queens uses a seven-by-seven board with blocked squares, and Bridges must connect every island without crossing.
- The library filters only change the homepage view, not daily progress or the public routes.

## 100-game library

The homepage lists all 100 games, with three daily picks, search, category filters, and a shortcut to unfinished play. All 100 games have English and Icelandic pages, UTC puzzle rotation, local browser saves, and a give-up flow that shows a solution without recording a win.

- **Quick puzzles:** Pipes, Sokoban, Tangram, Word Search, and Flag Quiz.
- **Logic:** Slitherlink, Nurikabe, Hitori, Tents & Trees, Star Battle, Unblock, and Color Flow.
- **Numbers:** Skyscrapers, Futoshiki, Magic Square, Number Path, and Sum Blocks.
- **Words:** Mini Crossword, Cryptogram, Word Hunt, Rebus, and Letter Box.
- **Picture and quiz games:** Jigsaw, Spot the Difference, Memory Sequence, Country Outlines, and Movie Emojis.

The clue-based word games use starter banks in both languages. Crossword, Word Hunt, and Letter Box start with eight base sets per language; Rebus starts with ten. Cryptogram rotates through sixteen sayings per language and varies the letter substitutions by date.

The new-game route names, instructions, and locale-specific save IDs are in `app/daily-fifty/catalog.mjs`. Each route imports only its own game pack. Puzzles are bundled or generated in the browser; they do not need an account or a runtime puzzle API.

## English and Icelandic versions

- English is at `/`. Icelandic is at `/is/`, and the original Icelandic game URLs still work. The language toggle takes you to the corresponding game. Both versions share daily progress where the puzzle is the same; Daily Slang and Daily Connections use separate saves.
- Add new game pairs in `app/daily-catalog.js` so navigation, localized metadata, and the sitemap stay in sync. Stable game URLs are listed in `/sitemap.xml`.
- Daily Slang uses a reviewed answer list and original clues. The accepted guesses combine the MIT-licensed `word-list` v4.1.0 (license included) with a separate snapshot of English Wiktionary five-letter headwords under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See [Daily Slang data notes](app/ord-dagsins/README.md) for attribution and refresh instructions. Nothing is fetched while a player guesses.

### Hosting and AdSense

- The GitHub Pages workflow still exports to `out/`. For a Netlify preview, import this repository; `netlify.toml` runs the pnpm build and Netlify's environment leaves Next.js static-export mode disabled. Test the preview before changing the domain DNS. The games site does not expose the separate game-answers frontend or download files. The existing standalone API is unchanged.
- After deploying to the real domain, verify ownership in Search Console and submit `https://solvihrafn.is/sitemap.xml`. Request indexing for the English homepage and key games.
- No ads or analytics are enabled. Start with [AdSense site verification](https://support.google.com/adsense/answer/12169212), not Auto ads:
  1. In AdSense, add the real domain and choose Meta tag. The site publisher ID is configured in app/(en)/page.js. Set the build variable ADSENSE_PUBLISHER_ID to override it or set it to an empty string to disable the tag.
  2. Deploy and inspect the English homepage source for the google-adsense-account tag. The tag is only on that homepage; it does not request ads, track visitors or change Privacy. Verify the site in AdSense, then request review. Do not deploy a placeholder ads.txt. When ready, publish the exact Google-provided record at /ads.txt and verify it resolves publicly.
  3. Before serving ads, configure [Google consent controls](https://support.google.com/adsense/answer/13554116), including the reject and change-preferences paths, and update both Privacy pages to match the actual providers and data use.
  4. Start with one manual placement below the English homepage game directory, clearly separated from game links. Leave Auto ads off. Do not load ad code on Icelandic pages, in a shared layout, or on gameplay pages. Leave ads off Daily Slang (linked definitions may be explicit) and Daily Song Guess unless the relevant content rights are cleared.

### The refreshed lineup

The catalog and bilingual instructions are in `app/daily-hundred/catalog.mjs`. The daily lineup includes original logic boards, themed trivia, word and visual puzzles, and Market Rush, a five-minute fictional stock-market game. Market Rush uses simulated prices and headlines only; there is no real money, market-data feed, or brokerage connection. The UTC seed gives everyone the same daily market. Practice is separate from the daily result. Word and trivia games use curated banks; full rounds rotate, but individual words and clues recur.

Run `node --test app/daily-hundred/puzzles.test.mjs` to check 120 dates per game in both languages, including correct answers, legal shortest routes, bilingual route files, and card art for the puzzle engine. The arcade, trivia, fresh puzzles and market each have their own test files.
