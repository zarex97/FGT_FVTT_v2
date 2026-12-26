---
file: tools/lib/capabilities.mjs
sha: 3d47a3df558b7a4c
runs: tool, Node
---
# tools/lib/capabilities.mjs

The index behind `capability.mjs`: every key content may author, who authors it, and which field of the model it stands for.

## Does

It joins the descriptors, the packs' sources, the tests' names of keys, `docs/model/` and the ledger of verdicts. For a list of Clauses it finds the sheet's own words, their like on other sheets, and a Servant that has it built.

## Holds

- `buildIndex({root})`, `capabilityOf(term, index)`, `annotateClauses(markdown, options)`, `resolveKeyRef(ref, index)`, `resolveShape(shape, index)`, `ledgerCoverage(index)`.
- `readModel(dir)`, `readClauseList(markdown)`, `conversionSheet(text)`, `conversionPath(text)`, `fold(s)`, `FAMILIES`.

## Connects

- import module/rules/authoring/index.mjs, module/rules/authoring/predicates.mjs, module/rules/targeting/vocabulary.mjs : the descriptors
- import module/rules/{facets,effect-flow,registry}.mjs, module/content/authored-fields.mjs, module/engine/scheduler.mjs : options, entries, effects, actions
- import tools/lib/{load,content,kin}.mjs : reading, walking, likeness
- path docs/model/ledger.json : the verdicts
- blind `readFileSync(path, "utf8")` : a file of `docs/model/`
- blind `readFileSync(join(testDir, f), "utf8")` : every unit test
- blind `readFileSync(f.path, "utf8")` : a Servant's source, for the comment naming its sheet
- blind `readFileSync(ledgerPath, "utf8")` : the ledger
