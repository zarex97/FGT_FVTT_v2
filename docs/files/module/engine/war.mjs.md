---
file: module/engine/war.mjs
sha: 4d459923463ce65b
runs: client
---
# module/engine/war.mjs

Which War this is, which GM runs it, and its rules. The one place that is asked.

## Does

The War is the one bound to the scene this client looks at. A rule is read from the War; only with no War, or for a rule it never stored, from
the world's default or the published value. Rules that may not change once a War is under way are refused with a warning.

## Holds

- `allWars()`, `currentWar()`, `warOfScene(scene)`, `warById(id)`, `warOfUnit(actor)`, `sceneIdOfWar(war)`, `gmForWar(war)`, `isWarGM(war)`.
- `warRule(key, war)`, `worldDefault(key)`, `worldDefaults()`, `setWarRules(war, patch)` : `{applied, refused}`, `setWorldDefaults(patch)`.
- `revisionRules(war)`, `itemRevision(item, actor)`, `descriptionFor(item, actor)`. `OPENING`, `isTurnOpening(war)`.

## Connects

- import module/domain/war-rules.mjs, module/domain/revisions.mjs : the rules there are, Classic or Revised
