---
file: module/rules/damage/pipeline.mjs
sha: 588082acd0364fe8
runs: client (reads the effect registry)
---
# module/rules/damage/pipeline.mjs

The damage of one hit, in sixteen stages that never change their order.

## Does

The caller rolls and passes every die, so the preview and the real hit run the same. Stage 0 may end it (Substitution, Anti-Purge, no
Health, Freeze by fire, reflect). The Attack roll lands on Base Attack before the ability's multiplier. All percent buffs of both sides are one sum;
what says "Total Damage" multiplies late. Fixed damage passes from stage 1 to 16. MAG and STR are kept apart. Every
stage writes down who added what and whose it was; the card is made from that. Stage 8 reads `ctx.environment`, which nothing fills:
Day, Night and Home Base come as modifiers.

## Holds

- `computeDamage(ctx)` : `{total, magical, physical, fixed, breakdown, flags}`. `computeDamageHits(ctx)` : one hit for each die that succeeded.
- `STAGE_NAMES`, `BLOCK_BASE_PERCENT` : 25. `INJURY_THRESHOLD` : 100, over which. `injuryThresholdOf(defender)`.
- `isNPAttack(attack)` : a Noble Phantasm, or categorized as one. `elementalEarlyExit(defender, element)`, `usesBaseOptions(spec)`, `modifierSourceUnits(attack, units, self)`.
- `MODIFIER_KEYS` : every key it reads. `ATTACKER_BUCKET_KEYS`, `DEFENDER_BUCKET_KEYS`, `NEGATIVE_KEYS`, `DEFENDER_POSITIVE_KEYS`, `FLAT_ATTACK_KEYS`, `FLAT_REDUCTION_KEYS`, `FLAT_TAKEN_KEYS`, `ELEMENT_ATTACK_KEYS`, `ELEMENT_DEFENCE_KEYS`, `ELEMENT_TOTAL_KEYS`, `ELEMENT_NEGATIVE_KEYS`, `TOTAL_TAKEN_KEYS`, `TOTAL_DEALT_KEYS`, `DAMAGE_MULTIPLIER_KEYS`.

## Connects

- import module/domain/rank.mjs, module/domain/tables.mjs, module/domain/health.mjs, module/domain/revisions.mjs : Ranks, tables, Health, a Skill's text in play
- import module/rules/predicate.mjs, module/rules/count.mjs, module/rules/items.mjs, module/rules/effects/families.mjs : conditions, Counts, categories, Invuln
- import module/rules/difficulty.mjs, module/rules/registry.mjs : Beginner has no Attack roll, and names
