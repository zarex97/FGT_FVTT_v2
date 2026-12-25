---
file: module/fgt.mjs
sha: 20981e8a1f68eedc
runs: browser, every client; the System's entry
---
# module/fgt.mjs

The System's entry: registers everything at `init`, loads content at `setup`, starts the engine at `ready`, and sets `fgt.api`.

## Does

**`init`** (nothing is loaded yet): sets `globalThis.fgt` and `CONFIG.FGT`; adds the data models to Foundry's, spread and
never replaced, since Foundry's own types live there too; the document classes, the token and tile placeables; sheets;
settings; the look; the canvas layers, which the canvas reads when it is built; the combat tracker; the socket with its
router to the GM of the asker's War; chat listeners.

**`setup`** (packs can be read): loads the shared partials, the effect registry, the Command Spell registry and the Base
Attacks that content names. In `devMode` it validates the registry. Then it prepares every Unit again, because Foundry
prepared them all before the registry held anything.

**`ready`**, in this order:

1. `Scheduler.attachBoundaries`, before anything is awaited, so that a Turn changed meanwhile is not lost.
2. The migration, first of all that reads data.
3. `attachEngineListeners`, the engine's one list. Then what only draws: overlays, facing, Level changes, the action bar,
   the Intel tool, the pending panel, the clocks on waiting prompts.
4. Once at load, not awaited: lock token rotation, sweep left-over target Regions, passive fields, setup rolls, mark
   sight, forced modes, token vision, a Counter that was waiting, Processes a reload left between rungs.
5. `fgt.api`, last. The Edition's board script waits for it.

## Holds

- `reprepareUnits` : prepares every Actor and every unlinked token's Actor again; one that fails is logged and passed.
- `buildPublicAPI` : `fgt.api`: `Rank`, ticks, geometry, `computeDamage`, `resolveTargets`, `evaluatePredicate`, snapshots,
  `explainDamage`, `intents`, `combatProcess`, `scheduler`, `budget`, `pickTarget`, `summon`, `items`, `copy`,
  `warSetup.buildFromDraft`, `gameLog`, `control`, `contract`, `platforms`, `forcedModes`, `dialogs`, the registries, `socket`.

## Connects

- import module/config.mjs, module/settings.mjs, module/data/index.mjs, module/documents/index.mjs : what `init` registers
- import module/domain/rank.mjs, module/domain/tick.mjs, module/domain/geometry.mjs : for `fgt.api`
- import module/rules/damage/pipeline.mjs, module/rules/targeting/resolve.mjs, module/rules/predicate.mjs, module/rules/snapshot.mjs, module/rules/elements.mjs, module/rules/explain.mjs, module/rules/legality.mjs, module/rules/control.mjs, module/rules/card-visibility.mjs : for `fgt.api`
- import module/rules/registry.mjs, module/rules/cs-registry.mjs : filled at `setup`
- import module/engine/intents.mjs, module/engine/combat-process.mjs, module/engine/scheduler.mjs, module/engine/budget.mjs, module/engine/items.mjs, module/engine/copy.mjs, module/engine/game-log.mjs, module/engine/contract.mjs, module/engine/scene-levels.mjs, module/engine/platforms.mjs, module/engine/war-draft.mjs : for `fgt.api`
- import module/engine/war.mjs : tells the socket whose GM answers
- import module/engine/listeners.mjs, module/engine/scheduler-hooks.mjs, module/engine/await-timeout.mjs, module/engine/level-exit.mjs : bound at `ready`
- import module/engine/summon.mjs, module/engine/fields.mjs, module/engine/marks.mjs, module/engine/modes.mjs, module/engine/token-rotation.mjs, module/engine/token-vision.mjs : the sweeps at load
- import module/net/socket.mjs : set up at `init`
- import module/apps/** : windows, canvas layers, sheets, the bar and the tracker
- late-import module/migration/runner.mjs, module/engine/intel-store.mjs, module/apps/intel-window.mjs, module/engine/attack.mjs : when they are needed
- path templates/actor/ability-card.hbs, templates/actor/effect-row.hbs, templates/hud/turn.hbs, templates/apps/ability-editor-field.hbs, templates/apps/predicate-builder.hbs, templates/apps/war-rule-fields.hbs : the named partials
- hear @hook init, @hook setup, @hook ready : Foundry's three steps
- hear @hook canvasReady : folds old Notebooks and drives stalled Processes again
- hear @hook updateActor : redraws a token's facing and side
- hear @hook createLevel by `["createLevel", "deleteLevel"]` : draws the canvas again when it stalled; `deleteLevel` too
- read @data packs/effects by `game.packs.get("fgt.effects")` : the effect definitions
- read @data packs/command-spells by `game.packs.get("fgt.command-spells")` : the Command Spells
- set-global @global browser:fgt : `fgt.FGT` and, at the end of `ready`, `fgt.api`
