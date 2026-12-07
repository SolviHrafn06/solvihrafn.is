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

## English and Icelandic versions

- English is at `/`. Icelandic is at `/is/`, and the original Icelandic game URLs still work. The language toggle takes you to the corresponding game. Both versions share daily progress where the puzzle is the same; Daily Slang and Daily Word Groups use separate saves.
- Add new game pairs in `app/daily-catalog.js` so navigation, localized metadata, and the sitemap stay in sync. Stable game URLs are listed in `/sitemap.xml`.
- Daily Slang uses a reviewed answer list and original clues. The accepted guesses combine the MIT-licensed `word-list` v4.1.0 (license included) with a separate snapshot of English Wiktionary five-letter headwords under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See [Daily Slang data notes](app/ord-dagsins/README.md) for attribution and refresh instructions. Nothing is fetched while a player guesses.

### Hosting and AdSense

- The GitHub Pages workflow still exports to `out/`. For a Netlify preview, import this repository; `netlify.toml` runs the pnpm build and Netlify's environment leaves Next.js static-export mode disabled. Test the preview before changing the domain DNS. The games site does not expose the separate game-answers frontend or download files. The existing standalone API is unchanged.
- After deploying to the real domain, verify ownership in Search Console and submit `https://solvihrafn.is/sitemap.xml`. Request indexing for the English homepage and key games.
- No ads or analytics are enabled. To apply for AdSense, verify the real domain with your Google-provided `ads.txt` record or verification meta tag. After approval, configure consent, update Privacy to describe actual providers, and load ads only on English pages with suitable content. Do not put ad code in the shared layout. Skip Daily Slang in the initial ad rollout; linked definitions may be explicit.
