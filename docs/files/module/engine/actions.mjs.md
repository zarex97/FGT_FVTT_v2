---
file: module/engine/actions.mjs
sha: 51f8ee7b3e864746
runs: client
---
# module/engine/actions.mjs

Runs the action whose button was pressed on the bar.

## Does

One table from an action's id to the code that does it. It asks what the press still needs: which Item, for whom, where. A refusal comes back as a
reason and is not swallowed.

## Holds

- `ACTION_HANDLERS`, `performAction(id, {actor, token, context, destination, plan})` : `{ok, reason}`.

## Connects

- ask @operation scheduleResurface, @operation spendCommandSpell : on the GM's client
- import module/engine/{marks,gather,riding,escape,platforms,nameless-forest,items}.mjs : what does it
- import module/engine/public-identity.mjs, module/engine/board.mjs : names, the Unit
- late-import module/engine/command-spells.mjs, module/engine/platforms.mjs, module/engine/board.mjs : what may be spent
- late-import module/rules/command-spells.mjs, module/rules/relations.mjs, module/domain/geometry.mjs : which Skill, who may be given an Item
- late-import module/apps/index.mjs, module/apps/choice-dialog.mjs, module/apps/canvas/targeting-layer.mjs, module/net/socket.mjs : windows, the panel picked, the question
