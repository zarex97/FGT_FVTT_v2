---
file: tools/extract-clauses.mjs
sha: 96c874cfae8f5f1a
runs: tool, Node
---
# tools/extract-clauses.mjs

Prints a first draft of a Servant's Clauses from its Character Sheet.

## Does

It is a draft and never the list, which is written by hand. Lines it could not place go to the error output. A name that fits two sheets is refused.

## Holds

Nothing is exported. Options `--json`, `--count`, `--all`.

## Connects

- import tools/lib/clauses.mjs : the reader of sheets
- path tools/lib/clause-names.json : names people gave
- blind `readFileSync(path, "utf8")` : the Character Sheet
