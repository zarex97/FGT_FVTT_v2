---
file: module/engine/defeat-card.mjs
sha: f698a77dd3c1643c
runs: client (the GM's)
---
# module/engine/defeat-card.mjs

The cards of a defeat: who fell and by whom, what it paid, and which summons left.

## Does

Names are the public ones. A feigned defeat posts the same card to all but its owner, so nobody can tell them apart by looking; a flag marks it for the GM.

## Holds

- `defeatCardContent({name, killer})`, `postDefeatCard(unitId, killerId, {whisper, feigned})`, `postLinesCard(lines)`.
- `postLeftWithSummonerCard(summonerId, summons)`, `countedNames(names)` : "6 × Horror, Elder Horror".

## Connects

- import module/engine/board.mjs : the Unit
- late-import module/engine/public-identity.mjs : its public name
