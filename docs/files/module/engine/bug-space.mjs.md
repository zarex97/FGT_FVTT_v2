---
file: module/engine/bug-space.mjs
sha: d77c81993e10755f
runs: client (the GM's)
---
# module/engine/bug-space.mjs

Kazuradrop's Bug Space: holds a Unit off the board and brings it back.

## Does

`system.heldIn` is the one fact. The token is hidden where it stood. On release every clock of its effects moves on by the Turns held, as if they
had stood still. All come out when the holder falls for good. A Unit with an ability for it may strike from inside, once the gate is asked again.

## Holds

- `heldBy(holderId)`, `captureUnit(holder, target)`, `forceOut(holder, actors, around)`, `onHolderDefeated(holder)`, `openForStrike(holder)`.
- `pressRelease(holder)` : rows for the card. `offerFromInside(factionId)`, `useFromInside(actor, item)`.

## Connects

- import module/rules/bug-space.mjs, module/domain/token-place.mjs : where one lands, where a token stands
- import module/engine/{applier,board,intents,press-gate,public-identity}.mjs : the writes, the gate, names
- late-import module/rules/platforms.mjs : a mount's riders are set down first
- late-import module/engine/{ask,attack,attack-preflight}.mjs : asks, strikes, words a refusal
