---
file: module/engine/movement-hooks.mjs
sha: dafd032ad5320e0c
runs: client
---
# module/engine/movement-hooks.mjs

Judges each move of a token before it happens, and does what follows once it has.

## Does

Before: is it one's Turn, is the way legal, does something compel or stop the Unit, is a Move left. After: fields and ground entered or left, riders and Master
carried, the Move paid, Units pushed off, Intel, Discover checks, Items picked up. Forced moves and changes of level cost nothing. A move that ends a field's
edge is cut there.

## Holds

- `Movement` : `attach()`. `levelOfToken(document)`, `displacePlan(plan, {by})`, `knockBackFrom({unitId, fromId, panels})`, `runContactEvents(unitIds, fieldIds)`.

## Connects

- hear @hook preMoveToken, @hook moveToken : before, and after
- emit @hook fgtUnitMoved : a Unit has moved
- import module/domain/{moment,token-place}.mjs, module/rules/{bounded-fields,budget,movement,platforms,registry}.mjs : the rules of a move
- import module/engine/{applier,board,budget,intents,io,passenger-seat,terrain,war}.mjs : the writes, who is carried, the ground
- late-import module/rules/{items,movement,registry}.mjs : the Item lying there, who is pushed where
- late-import module/engine/{applier,attack,concealment,field-report,fields,intel,items,platforms,public-identity,vision}.mjs : what follows
