# Sölvi Hrafn — solvihrafn.is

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
