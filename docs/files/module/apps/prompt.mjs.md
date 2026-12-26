---
file: module/apps/prompt.mjs
sha: 485d39ec019460bd
runs: client
---
# module/apps/prompt.mjs

Shows a question that some client asked of this user, and gives back the answer.

## Does

One renderer for each kind: a Luck Check, yes or no, a choice, panels, a change of a roll, a split. A closed window is null. A question its asker gave up is closed here too. A kind it does not know is warned of.

## Holds

- `renderPrompt(spec, {askId, own})`, `withdrawPrompt(askId)`, `withdrawAll()`.

## Connects

- import module/engine/board.mjs : the Luck there is
- late-import module/apps/choice-dialog.mjs, module/apps/canvas/targeting-layer.mjs : a list, a panel
