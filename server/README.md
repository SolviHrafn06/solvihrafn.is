# Live game answers

The page at `/leikjasvor/` fetches answers on request. Its production API is configured in `app/leikjasvor/connection.json`:

`https://solvihrafn-stjornuhlaup-scores.solvi06hrafn.chatgpt.site/api/games`

This extends the site's existing public leaderboard service. Leaderboard routes and its database remain unchanged. The static frontend still uses GitHub Pages; it does not need a Node.js host or an API key of its own.

## Local preview

```powershell
node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3010
```

Open `http://127.0.0.1:3010/leikjasvor/`. Development requests use the same-origin `/api/games/` rewrite, so previews and forwarded browser URLs do not need to reach a separate localhost port. The rewrite forwards to the configured hosted service.

For local API development instead, run `node server/game-api.mjs` in one terminal, then set `$env:GAME_API_UPSTREAM='http://127.0.0.1:8787/api/games'` before starting Next.js. This is an explicit development override, not an automatic fallback.

## Source and hosting

- `public/leikjasvor/downloads/games.js` is the shared solver engine and downloadable command-line tool.
- `server/game-api.mjs` is the standalone Node.js version.
- `node server/build-hosted-answers.mjs` regenerates `server/hosted-answers.mjs`, the portable hosted route with no Node runtime imports.
- The hosted service is Sites project `appgprj_6aea1340965c8191b916ae42f74b9ceb`, kept public under its existing access policy. Its source lives in the existing Sites repository. Copy the regenerated module to `worker/answers.mjs` there; its build includes that module before the original leaderboard handler.
- No new hosting account, billing setting, paid credential, inference API, database migration, or scheduled task is required.
- `NEXT_PUBLIC_GAME_API_URL` can override the frontend API URL at build time; do not put secrets in a public setting.

## Behavior

Only allow-listed game IDs are accepted, never arbitrary URLs. Older dates are validated and unsupported archive requests are rejected. Answers may be reused for one minute, with their original retrieval time shown. Errors are not retried. Concurrency and request limits protect the public upstreams.

The engine still depends on the game sites. Their outages or changes can break individual fetchers. Waffle returns the solved target, PuzzGrid uses a featured public grid, and Chronophoto reconstructs old puzzles with its current published algorithm. Slump's existing anonymous reveal request remains unchanged.

## Checks

```powershell
node --test server/game-api.test.mjs
node node_modules/next/dist/bin/next build
```

The hosted source also has a regression test for game routing, invalid requests, cache reuse, and preservation of leaderboard behavior. Browser checks cover real current-day and archive lookups, enabled controls, removed lower text, and narrow-screen overflow.
