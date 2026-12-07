# Standalone game-answers service

The public daily-games site no longer serves the former game-answers page or CLI downloads. This standalone service can still run locally with `node server/game-api.mjs`. This change does not alter any separately hosted service.

- `server/games-cli.cjs` is the shared solver engine and command-line tool.
- `server/game-api.mjs` is the standalone Node.js endpoint.
- Run `node server/build-hosted-answers.mjs` to regenerate the portable hosted route.

## Behavior

Only allow-listed game IDs are accepted, never arbitrary URLs. Older dates are validated and unsupported archive requests are rejected. Answers may be reused for one minute, with their original retrieval time shown. Errors are not retried. Concurrency and request limits protect the public upstreams.

The engine still depends on the game sites. Their outages or changes can break individual fetchers. Waffle returns the solved target, PuzzGrid uses a featured public grid, and Chronophoto reconstructs old puzzles with its current published algorithm. Slump's existing anonymous reveal request remains unchanged.

## Checks

```powershell
node --test server/game-api.test.mjs
node node_modules/next/dist/bin/next build
```

The hosted source also has its own regression tests.
