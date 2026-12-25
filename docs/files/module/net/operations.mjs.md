---
file: module/net/operations.mjs
sha: b82e4de58b3c01ec
runs: browser; `authorize` and `execute` run on the GM's client
---
# module/net/operations.mjs

The table of what a client may ask of the GM: 27 operations, each with who may ask and what is done.

## Does

`FGTSocket` finds the operation by name, asks `authorize(payload, userId)`, and only then runs `execute`. The engine is
imported when it is needed. Nearly all ask the same thing: that the user owns the Unit the payload names. What a use may do to
others is left to the engine, which checks its own gates again on the GM's client.

| Operations | Who may ask |
|---|---|
| `applyIntents` | the owner of every Unit named; a GM's `trusted` batch passes |
| `resolveAttack`, `ridingAttack`, `useSkill`, `gather`, `placeMark`, `intelAct` | the acting Unit's owner; `useSkill` and `placeMark` only for an ability it holds |
| `advanceProcess`, `declareCounter` | the owner of the Unit that answers; a Counter only on its rung; not a teammate while its own player is away |
| `spendCommandSpell`, `passCommandSpells`, `closeDeclarationWindow`, `attemptContract` | the Master's owner |
| `deactivateField`, `queueModeEnd`, `cancelModeEnd`, `askOpeningChoice` | the Unit's owner; the rest is checked in `execute` |
| `deactivatePlatform`, `scheduleResurface` | the owner of the platform's owner |
| `setBudget` | an owner in the Faction whose Turn it is, for that Faction only |
| `endTurn`, `delayTurn`, `intelBuy` | a player of that Faction |
| `createTargetRegion`, `deleteTargetRegion` | anybody, for a passing target area only |
| `prompt` | a GM: it asks a named user a question |
| `discoverRoll` | anybody; nothing asks for it |

## Holds

- `OPERATIONS` : the table. Nothing outside it can be asked for.
- `authorizeIntents(intents, userId, world)` : whether a user may have these written. A log or prompt needs no owner.
- `refusedForAway`, `readProcess` : the away player's rule; a Process off a card, or null.

## Connects

- import module/engine/intents.mjs : checks a batch's form
- import module/engine/board.mjs : `unitActor`, a Unit's document also when its token is unlinked
- import module/engine/intel-store.mjs, module/engine/player-wait.mjs, module/engine/end-turn.mjs : whose Faction, who is away, who may end the Turn
- late-import module/engine/applier.mjs, module/engine/io.mjs : writes intents
- late-import module/engine/attack.mjs, module/engine/riding.mjs, module/engine/skill-use.mjs, module/engine/gather.mjs, module/engine/marks.mjs, module/engine/command-spells.mjs, module/engine/contract.mjs : actions
- late-import module/engine/board.mjs, module/engine/fields.mjs, module/engine/queued-ends.mjs, module/engine/platforms.mjs, module/engine/dimension.mjs, module/engine/opening-choice.mjs, module/engine/intel.mjs : the others
- late-import module/net/socket.mjs : `prompt` asks through it
- serve @operation * : each is asked by `FGTSocket.request`
