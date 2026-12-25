---
file: module/engine/seal-ends.mjs
sha: ef91c75fdf2b0e27
runs: client (a GM's)
---
# module/engine/seal-ends.mjs

Ends the Skills that a Skill Seal ends at once, under the Revised text.

## Does

It hears the effect land. A Skill may hold because its sheet says so, its Modes are locked, or it never goes off; the card says which. Effects
that only a Seal removes go too.

## Holds

- `sealVerdicts(actor)` : `{ends, holds}`. `onSkillSealed(actor)`, `sealedEffects(actor)`, `attachSealEnds()`.

## Connects

- hear @hook createActiveEffect : a `skillSeal` landed
- import module/engine/war.mjs : Classic or Revised
- import module/engine/concealment.mjs, module/rules/concealment.mjs : ends Presence Concealment
- import module/engine/intents.mjs, module/engine/applier.mjs, module/rules/registry.mjs : switches Modes and effects off
- import module/engine/board.mjs, module/engine/public-identity.mjs, module/engine/public-ability.mjs : names on the card
