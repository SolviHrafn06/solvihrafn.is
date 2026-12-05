# Dómínó dagsins

Original daily domino layouts inspired by the [NYT Pips mechanics](https://thenewyorktimeshelpcenter.helpjuice.com/pips). No NYT puzzles, styling, or artwork are bundled. Each difficulty has its own deterministic UTC-date puzzle and saved play state. Newly generated boards are checked for a unique solution by a limited backtracking solver; the fallback retains a proven solution. The validator accepts any placement that satisfies the rules.

`node --test app/domino-dagsins/logic.test.mjs` verifies 180 dates across all three difficulty levels, along with inequality and placement rules.
