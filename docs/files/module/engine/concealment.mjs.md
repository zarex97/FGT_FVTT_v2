---
file: module/engine/concealment.mjs
sha: a0b445c07b3a1054
runs: client (a GM's)
---
# module/engine/concealment.mjs

Ends Presence Concealment, and does what follows from that.

## Does

However it ends, the Skill's clock starts then, and poison that was given in secret becomes known and its damage lands, a card for each victim. It
also rolls for each enemy that may Discover a concealed Unit: once for each watcher in a Turn. That card's words are English in the code.

## Holds

- `deactivateConcealment(unitId, reason)`, `onConcealmentRemoved(unitId, reason, options)`, `attachConcealment()`, `concealmentSkill(actor)`.
- `discloseSecretPoison(inflicterId)` : `{unitId, total}` each. `runDiscoverChecks(unitId)` : `{attempts, discoveredBy}`.

## Connects

- hear @hook deleteActiveEffect : the concealment is gone
- emit @hook fgt.modeToggled, @hook fgt.concealmentEnded, @hook fgt.discovered : for the rest of the engine
- import module/rules/{concealment,identity,untouchable}.mjs, module/domain/{rank,tables,tick}.mjs : which effects, who may look, the clock
- import module/engine/{applier,board,intents,public-identity,war}.mjs : the writes and names
