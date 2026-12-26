---
file: module/rules/skill-theft.mjs
sha: e5771566dbbbb0ce
runs: pure (layer rules)
---
# module/rules/skill-theft.mjs

Insect Eater: the chance to take a Skill, which Skills can be taken, and which of two alike stands down.

## Does

The chance is a base and a closed list of terms, added first and kept between 0 and 100 last. A Noble Phantasm, a Spell, what is
no Skill and what was taken already cannot be taken. When a thief holds two passives of one name the higher Rank rules, and her
own wins a tie.

## Holds

- `theftTerms(spec, ctx)`, `theftChance(spec, terms)`, `isTakeableSkill(item, {classSkills})`, `outrankedByTwin(item, items)`.
- `RANK_COUNT`, `ranksIn(rank)` : E is 1, A 5, EX 6; plus and minus do not count.

## Connects

- import module/domain/rank.mjs : reads the Rank
- import module/rules/costs.mjs : what is a Spell
