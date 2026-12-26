---
file: test/helpers/process.mjs
sha: e84e3e828f03afe2
runs: under vitest
---
# test/helpers/process.mjs

Plays a Combat Process in a test as people do: it presses the button the card offers.

## Does

It reads each open question and takes the answer from the test's script. A question the script has no answer for fails the test.

## Holds

- `playAttack(world, {attacker, ability, target, react})`, `playProcess(world, messageId, react)`, `castSkill(world, {caster, ability, placement})`.

## Connects

- import module/engine/combat-process.mjs : the open question
- late-import module/engine/attack.mjs, module/engine/skill-use.mjs : what a press runs
