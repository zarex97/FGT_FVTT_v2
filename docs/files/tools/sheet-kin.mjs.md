---
file: tools/sheet-kin.mjs
sha: ec70468ffe14d2e7
runs: tool, Node
---
# tools/sheet-kin.mjs

Finds which Clauses on all Character Sheets say the same thing.

## Does

`survey` lists a Class's groups, `kin` those of one sheet, `stats` counts. A group that has a verdict in the ledger is one line.

## Holds

Nothing is exported. Options `--threshold`, `--out`.

## Connects

- import tools/lib/kin.mjs : the comparing
- path docs/model/ledger.json : the verdicts given
- blind `readFileSync(LEDGER, "utf8")` : the same file
- blind `writeFileSync(outFile` : the file the caller names
