---
file: module/engine/combat-process.mjs
sha: c17674be26e6aa03
runs: pure
---
# module/engine/combat-process.mjs

The Combat Process as a table: what state an attack is in, what may happen next, and who must answer.

## Does

One Process for each defender. `advance` gives the next state and throws on a step that is not in the table. The state is plain and is stored as text on
the chat card between answers. Reactions the attack forbids are not offered. A Command Spell may change a Process only in five of its states.

## Holds

- `STATES`, `TRANSITIONS`, `PROMPTS`, `INTERRUPT_WINDOWS`. `begin(spec)`, `beginFanOut(spec)`, `beginCounter(s, spec)`, `advance(s, event, detail)`, `legalEvents(state)`.
- `pendingPrompt(s)`, `rungOptions(s)`, `inertAnswer(s)`, `forcedAnswer(s)`, `didHit(s)`, `isComplete(s)`, `canCounter(s, facts)`, `shouldUpdateFacing(s)`, `laddersCollapse(defender)`, `damageDealtIn(s)`, `processOpenIn(messages)`.
- `serialize(s)`, `deserialize(json)`, `windowFor(s)`, `interruptible(s)`, `rungKey(s)`, `damageFactorOf(s)`, `applyInterrupt(s, interrupt)`.

## Connects

- import module/rules/{counter,roll-log}.mjs, module/rules/effects/families.mjs : may it be countered, the rolls, is it an Invulnerability
