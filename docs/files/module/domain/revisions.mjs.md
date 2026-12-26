---
file: module/domain/revisions.mjs
sha: f0f95d6d684fde44
runs: everywhere; pure (layer domain)
---
# module/domain/revisions.mjs

Classic and Revised: the two texts of three shared Skills, and which one a War plays.

## Does

A War Rule for each Skill says Classic, Revised or As printed. As printed takes the bearer's own `printedRevision`, which is
Classic when it says nothing. A rule value nobody knows counts as Revised, the published default.

## Holds

- `REVISION_CHOICES`, `REVISIONS` : the rule's three values; the two texts.
- `REVISION_RULES` : `madEnhancement`, `divinity`, `presenceConcealment`, each to its War Rule's key.
- `isRevisable(slug)`, `effectiveRevision(printed, ruleValue)`, `revisionOf(ability, rules)` : null for any other ability.

## Connects

None.
