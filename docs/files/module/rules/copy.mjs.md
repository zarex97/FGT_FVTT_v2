---
file: module/rules/copy.mjs
sha: 2b3adf94207ef86c
runs: pure (layer rules)
---
# module/rules/copy.mjs

Wisdom of Dún Scáith: which Skills may be copied, from whom, and what a copy is.

## Does

Refused: a Noble Phantasm, a Spell, a Class Skill, an EX Rank, one with no Active effect, and one its content forbids. Only other
Servants are offered, of either side. A copy names its source and carries no phases, so a mended source reaches it; its Rank and
Cooldown are the copier's.

## Holds

- `canCopy(ability)` : `{ok, reason}`. `copyCandidates(board, copier, {prefer})` : a preferred Rank is marked, not required.
- `copyAbility(source, copier, options)`, `effectivePhases(ability, resolveSource)` : the one reader of an ability's phases.
- `COPY_REFUSALS` : the reasons, without `spell`, which `canCopy` also gives.

## Connects

- import module/domain/rank.mjs, module/domain/enums.mjs : Ranks; the reasons content may state
- import module/rules/granted.mjs : the form of a granted ability
- import module/rules/costs.mjs : what is a Spell
