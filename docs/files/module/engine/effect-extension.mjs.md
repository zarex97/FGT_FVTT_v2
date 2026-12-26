---
file: module/engine/effect-extension.mjs
sha: a0972a63742e40ef
runs: client (the GM's)
---
# module/engine/effect-extension.mjs

Offers to pay for more time when an effect is about to end, such as the Shisarot Form for a Command Spell.

## Does

It runs at a Turn's end before anything expires. The Master's player may pass, and is asked each time it is about to end. Paid, the expiry
moves and the effect's own `then` runs. Everybody reads that it was paid; what it did goes to the owners.

## Holds

- `offerEffectExtensions(board, ctx)` : was any extended.

## Connects

- import module/rules/registry.mjs, module/rules/cs-namespacing.mjs, module/domain/tick.mjs : the offer, the spells left, the span
- import module/engine/ask.mjs, module/engine/board.mjs, module/engine/public-identity.mjs : asks, and names
- import module/engine/scheduler.mjs, module/engine/intents.mjs, module/engine/applier.mjs : runs `then` and writes
