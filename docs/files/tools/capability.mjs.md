---
file: tools/capability.mjs
sha: fc73d6c714b11e0a
runs: tool, Node
---
# tools/capability.mjs

Answers whether the engine already runs something: by a word, a field of the model, or a list of Clauses.

## Does

It prints which authored keys match, who uses them and which tests name them. Its answer is a lead to be checked in the code.

## Holds

Nothing is exported. Options `--shape`, `--sheet`, `--as`, `--json`, `--all`.

## Connects

- import tools/lib/capabilities.mjs : the index and the questions
- blind `readFileSync(sheet, "utf8")` : the list of Clauses the caller names
