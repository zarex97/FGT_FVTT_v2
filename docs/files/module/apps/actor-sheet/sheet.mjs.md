---
file: module/apps/actor-sheet/sheet.mjs
sha: 3582d186ff166f8a
runs: client
---
# module/apps/actor-sheet/sheet.mjs

The sheet of every Unit, and the one client path to use an ability: declare an attack, use a Skill, switch a Mode.

## Does

1. The sheet has a head, a row of tabs and four tabs. It opens as large as it must, and its templates are made ready before anybody opens one.
2. An attack or a Skill is aimed on this client and run by the GM's.
3. A Mode's switch asks one gate. Turned off in another's Turn, its end waits for that Turn's end; pressed again, it is taken back.
4. Switching a Mode without a price is written by the client that pressed.
5. Only a GM may take an effect off, and never one that cannot be removed.
The action bar and the token use these same doors.

## Holds

- `FGTActorSheet` : `toggleMode(actor, item)`, `useSkill(actor, ability)`, `declareAttack(actor, ability)`, `openAbilityDialog(actor, item)`, `sayModeSwitch(…)`, `warmTemplates()`.
- `pickPlacementFor(actor, ability, {requireUnitId, excludeUnitIds})` : aims, with a preview of the damage.
- `refusalWords(reason, detail)`.

## Connects

- path templates/actor/{header,nav,overview,abilities,effects,details}.hbs : its parts
- ask @operation resolveAttack, @operation useSkill : what the GM's client runs
- ask @operation queueModeEnd, @operation cancelModeEnd, @operation askOpeningChoice : a Mode's end that waits, a choice still owed
- import module/apps/actor-sheet/{context,present,fit}.mjs, module/apps/{enrich,image-edit,ornament,ui-style}.mjs : what it shows
- import module/engine/{attack,board,combat-process,turn-order,war}.mjs : the board, the preview, whose Turn
- import module/rules/{ability-use,concealment,modes,stance,tiers}.mjs : what an ability is, the gates
- late-import module/apps/{contract-dialog,copy-dialog,tier-dialog}.mjs, module/apps/ability-editor/index.mjs, module/apps/hud/action-bar.mjs, module/apps/canvas/targeting-layer.mjs : the windows, a ride, the aim
- late-import module/engine/{applier,attack,intents,opening-choice,public-ability,public-identity,queued-ends,summon}.mjs : only when needed
- late-import module/rules/{options,preview,registry}.mjs, module/net/socket.mjs : the same
