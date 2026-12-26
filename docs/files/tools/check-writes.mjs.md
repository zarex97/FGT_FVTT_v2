---
file: tools/check-writes.mjs
sha: c3d561a2a0835735
runs: tool, Node; in `npm run lint`
---
# tools/check-writes.mjs

Fails when a file writes a document and is not on its list, with the reason.

## Does

It counts `.update(`, `createEmbeddedDocuments(`, `deleteEmbeddedDocuments(`, `setFlag(` and `unsetFlag(`. A file on the list that writes no more must leave it. It does not see `updateEmbeddedDocuments(`, `updateDocuments(` or `ChatMessage.create(`, so twenty-six files that write by those alone are not on the list.

## Holds

`ALLOWED` : a file, its kind of write, the reason. `debt` is a kind.

## Connects

- blind `readFile(absolute, "utf8")` : every script of `module/`
