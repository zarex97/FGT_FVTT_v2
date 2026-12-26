---
file: module/engine/transform.mjs
sha: bbd8d7f569e8b628
runs: client (the GM's)
---
# module/engine/transform.mjs

Changes a Unit into another form, and back if the form has an end.

## Does

It stays the same Unit, with its effects. A form with an end rolls how long, rolls new Stats, and remembers the old pools. On the way back they
return, a toll is taken down to its floor, and the ability's clock is set. Command Spell effects end with the change. Both are said on a card,
which prints Health as numbers.

## Holds

- `canTransform(actor, item, board)`, `transformUnit(unitId, abilityContentId, {cause})`, `lastingTurns(lasts, roll, turnsPerRound)`.
- `returnForms(units, tick)` : those back. `leaveForm(unitId, {tick})`.

## Connects

- import module/domain/tick.mjs, module/rules/form.mjs, module/rules/setup-rolls.mjs : Turns, the form it has, what to roll
- import module/engine/{applier,board,intents,public-ability,public-identity,war}.mjs : the writes and names
