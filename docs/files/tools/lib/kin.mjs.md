---
file: tools/lib/kin.mjs
sha: bce8d4bc9563212c
runs: tool, Node
---
# tools/lib/kin.mjs

Measures which Clauses on all Character Sheets say the same.

## Does

Numbers, Ranks and the owner's name are masked first. Two Clauses are alike when they share enough pairs of words. A group is held against its first member only, so likeness does not creep.

## Holds

- `normalize(text, owner)`, `wordPairs(norm)`, `jaccard(a, b)`, `groupKin(clauses, threshold)`, `sheetsOf(group)`, `loadCorpus(dir, builtNames)`, `builtServantNames(dir)`, `BY_CLASS_DIR`.

## Connects

- import tools/lib/clauses.mjs : reads a sheet
- blind `readFileSync(join(dir, f), "utf8")` : a Servant's source, for its name
- blind `readFileSync(join(dir, cls, file), "utf8")` : a Character Sheet
