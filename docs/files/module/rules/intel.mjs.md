---
file: module/rules/intel.mjs
sha: d435606d5a90673a
runs: pure (layer rules)
---
# module/rules/intel.mjs

The Information System's rules: who witnesses an act, what it pays, what is sold and what it shows.

## Does

A Faction earns the most that any one of its Units earns on an act: by seeing it, or double by being part of it. Nobody witnesses the
act of a concealed Unit. A Move and an Attack pay once a Turn, so a second pays only the difference. An ability is shown in the
editor's words, never by name or text.

## Holds

- `INTEL_VALUES`, `ONCE_PER_TURN`, `DOSSIER_KINDS`, `factionOf(unit)` : the owner's, Charm or not.
- `witnessesOf({actor, board, kind, involvedIds, panels})` : a Map of Faction to Intel. `emptyLedger(tick)`, `payAct(ledger, act)`.
- `STAT_KEYS`, `ENTRY_PRICES`, `SECTIONS`, `sectionPrice(key)`, `sectionOf(item, isSpell)`, `entriesOf(actor)`.
- `entryValue(key, actor, {ranksOnly})`, `falseEntryValue(key, parameters, deps)`, `abilitySummary(item, deps)`.
- `isSectionComplete(mark, pool, known)`, `knownAbilities(dossier)`, `drawFrom(pool, known, pick)`.

## Connects

- import module/rules/identity.mjs : `sees`
- import module/rules/concealment.mjs : is the actor hidden
