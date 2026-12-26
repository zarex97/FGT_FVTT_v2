---
file: module/rules/purge.mjs
sha: 16e94448c495f78d
runs: pure (layer rules)
---
# module/rules/purge.mjs

What deleting actors takes with it: their tokens, and the ids that would point at nothing.

## Does

Foundry deletes an Actor and leaves its tokens and every id that names it. `purgePlan` works out what goes. Mode `actors` takes the
actors and their tokens in every scene, whatever scene was filtered for. Mode `tokens` takes tokens in one named scene and no actor.

## Holds

- `NO_SCENE` : the filter for actors that stand nowhere. `filterCandidates(candidates, filter)`.
- `purgePlan(candidates, {mode, selectedIds, sceneId})` : `{mode, actorIds, scenes, counts, refusal}`.
- `danglingReferences(actors, deletedIds, {containers})` : one entry per surviving document, with the changes to write.
- `orphanTokens(scenes, actorIds)` : tokens whose actor is gone, or that never had one.

## Connects

None.
