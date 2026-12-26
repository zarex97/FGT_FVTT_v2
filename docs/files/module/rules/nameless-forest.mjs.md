---
file: module/rules/nameless-forest.mjs
sha: 93c3eb8abfce0fd1
runs: pure (layer rules)
---
# module/rules/nameless-forest.mjs

Nursery Rhyme's Nameless Forest: the death roll, and the escape a caught Unit may try.

## Does

With three Tokens or more a d12 is rolled at the Turn's end, and a roll at or under the Tokens takes the Unit. At home the die is
rolled and shown, and takes nobody. An escape may be tried once in the Unit's own Turn, or its charmer's; its Luck Check is easier
at home and with a high MAG.

## Holds

- `deathRollOutcome({tokens, roll, inHomeBase})` : `{rolls, deleted, reason}`. `mayAttemptEscape(unit, board)` : `{ok, reason}`.
- `escapeModifiers(unit, lookupTable, parseRank)`, `DEATH_ROLL_THRESHOLD`, `DEATH_ROLL_FORMULA`.

## Connects

- import module/domain/tables.mjs : -3 at home
