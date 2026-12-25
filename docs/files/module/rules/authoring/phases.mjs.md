---
file: module/rules/authoring/phases.mjs
sha: aff45bc24eddfb3b
runs: pure (layer rules); used by the tools
---
# module/rules/authoring/phases.mjs

Every kind of phase an ability may run, in a GM's words, with its fields.

## Does

It is data for the editor. All phases share ten fields: whom it lands on, its predicates, a chance, and when it runs. The fields of an
effect in a phase are made from the list the engine reads, so the form offers all of them. `order` puts the common kinds first.

## Holds

- `ENTRY_FIELDS` : one per key of an Effect Entry. `PHASE_DESCRIPTORS`, `PHASE_IDS` : forty. `phasesByUsage()`.

## Connects

- import module/rules/authoring/contract.mjs : `describeTable`
- import module/rules/effect-flow.mjs : the keys of an Effect Entry
