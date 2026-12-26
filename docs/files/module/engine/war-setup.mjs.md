---
file: module/engine/war-setup.mjs
sha: b7c70798eae2d275
runs: client (the GM's)
---
# module/engine/war-setup.mjs

Builds a whole War from a draft: scene, Combat, bases, Masters, Servants, tokens.

## Does

It refuses a roster that is not ready and a scene where a War has started. The Combat is made early, since the log lives on it, and has every War Rule
before anything is built. Each slot gets a Master, a Servant, their Contract and Essence. Last come the tokens and the picks that are owed. Nothing
is undone if it fails half-way.

## Holds

- `GRID_REQUIREMENTS`, `gridMismatches(scene)`, `ensureScene({size, name, sceneId, activate})`, `boardDrawn(scene, {seconds})`, `paintHomeBases(scene, rects, roster)`, `plannedBases(draft, factions)`.
- `createMasterFor(container, draft, roster)`, `commitWar(draft)` : `{scene, masters, servants, partners, combat}`. `deployTokens(...)`, `seatPartners(servant, container, master)`.

## Connects

- import module/domain/geometry.mjs, module/domain/war-rules.mjs : a base's shape, the rules
- import module/rules/{factions,home-base,setup-rolls,war-setup}.mjs : sides, where the bases go, the rolls, may it be built
- import module/engine/{board,game-log,io,master-essence,summon,war}.mjs : the Contract, the log, Essences, Servants
- late-import module/engine/{copy,legion,opening-choice,vision}.mjs : what is owed once all stand there
