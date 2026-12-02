# Live game answers

The `/leikjasvor/` page keeps the existing Next.js static export and GitHub Pages deployment. The included Node.js service fetches answers on demand; browsers cannot fetch most of the game sites directly because those sites do not allow cross-origin requests.

## Local preview

Requires Node.js 18 or newer. No extra packages or paid API keys.

Run in two terminals from this project:

```powershell
node server/game-api.mjs
node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3010
```

Open `http://127.0.0.1:3010/leikjasvor/`. Localhost previews automatically connect to port 8787. The service uses the same self-contained engine offered in the page's download, at `public/leikjasvor/downloads/games.js`.

## Production connection

The service must run on a Node.js host. GitHub Pages serves files and cannot run it. This change does not provision or publish any hosting, change the existing Pages workflow, or attach paid credentials.

1. Run `node server/game-api.mjs` on an approved existing Node.js host. It listens on `127.0.0.1:8787` by default. Put an HTTPS reverse proxy in front of it, or set `GAME_API_HOST` and `GAME_API_PORT` to the values required by that host.
2. Set `NEXT_PUBLIC_GAME_API_URL` to its public HTTPS endpoint ending in `/api/games` **before building the frontend**. For example, in the build environment, set it to the actual service URL; do not use a placeholder URL.
3. Build and deploy the static site through the existing workflow. Without that URL, the production page honestly shows that live answers are not connected, and offers the downloadable tool instead.

`GAME_ALLOWED_ORIGINS` is an optional comma-separated list of allowed browser origins. It defaults to `https://solvihrafn.is`, `https://www.solvihrafn.is`, and the two localhost preview origins on port 3010. Do not put secret keys in any `NEXT_PUBLIC_` setting.

## Behavior and limits

- 43 selectable English/Icelandic entries, covering 37 game titles/types under the existing counting rules.
- 12 entries support explicit older dates; the page prevents unsupported date requests and the server validates them again.
- Fetches only an allow-listed game ID, never an arbitrary user-supplied URL.
- No accounts, score submissions, purchases, paid AI APIs, or access-control bypasses. Slump sends its existing anonymous placeholder guess to obtain the answer.
- Responses can be reused for one minute, with the original retrieval time displayed. Errors are not retried automatically. At most three different lookups run concurrently, and uncached requests are limited per network address.
- PuzzGrid uses a featured public grid, not one daily puzzle. Publisher variants are explicit. Waffle shows the solved target rather than a minimum-swap plan. Chronophoto reconstructs old puzzles with the site's current public daily algorithm.
- The engine depends on upstream sites. A changed or unavailable endpoint produces an error rather than a made-up answer. This is a public read-only service, not a general-purpose proxy; CORS is not authentication.

## Checks

```powershell
node --test server/game-api.test.mjs
node node_modules/next/dist/bin/next build
```
