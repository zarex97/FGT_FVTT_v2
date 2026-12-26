# File Clauses: tools/check-writes.mjs

- F1 @ `WRITE` : These five calls are writes for it.
  - has `update|createEmbeddedDocuments|deleteEmbeddedDocuments|setFlag|unsetFlag`
  - lacks `updateEmbeddedDocuments`
