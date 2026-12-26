---
file: module/engine/io.mjs
sha: 85ebb101de4dd111
runs: client
---
# module/engine/io.mjs

The writes themselves: one method for each kind of intent, on the Units' documents.

## Does

Health, pools, effects, clocks, Items, Contracts, records, forms, defeat. It is found by the token's actor first. A defeat is a mark and a card, not a deletion:
it counts for the Grail, frees or hands over a Master's Servants, takes the summons that go with it, and its partner. The log is kept twice, a raw trail that is
never cut and the War's own record.

## Holds

- `worldIO()` : the methods the applier calls. `displaceToken(token, position)` : moves a token as a push, not a walk.

## Connects

- ask @operation applyIntents, @operation prompt : on the GM's client
- emit @hook fgtGrailMaterialized : enough Servants have fallen
- import module/domain/{health,tick}.mjs, module/net/socket.mjs : limits, Turns, the question
- import module/rules/{contract,cs-namespacing,environment,master-rank,np-gate,platforms,relationships,snapshot}.mjs : who conquers, which Command Spells, the gate, records
- import module/engine/{board,game-log,war}.mjs : the Unit, the log, the War
- late-import module/domain/resources.mjs, module/rules/{modes,platforms,registry,relations}.mjs : names, a Mode's patch, who goes too
- late-import module/engine/{applier,attack,board,bug-space,defeat-card,feigned-defeat,fields,glass-game,hgob,item-report,legion}.mjs : what a defeat brings
- late-import module/engine/{nameless-forest,platforms,public-identity,revival-report,schedule,scheduler,skill-use,stolen-skills,teaching,turn-report}.mjs : and the cards for it
