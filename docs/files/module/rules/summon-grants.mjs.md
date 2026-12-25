---
file: module/rules/summon-grants.mjs
sha: ed3e7a43d7a59bba
runs: pure (layer rules)
---
# module/rules/summon-grants.mjs

Abilities a Servant gets by a coin and dice at the summon: Rama's Vishnu Bhuja. And whether an ability is held by it.

## Does

The coin says how many dice. A face already shown rolls again, but for the face that lets the player choose. Each such face is a pick
owed, asked later. `grantHeld` is the door every reader of a Unit's abilities passes; a stolen Skill does not pass it either.

## Holds

- The roll: `grantLine(spec)`, `diceOf(spec, coin)`, `rollsAgain(spec, before, face)`, `grantOutcome(spec, rolled)`,
  `summonGrantsResolved(lines)`, `describeOutcome(spec, outcome)`.
- After it: `grantedKeys(actor)`, `grantHeld(actor, item)`, `picksOwed(actor)`.

## Connects

None.
