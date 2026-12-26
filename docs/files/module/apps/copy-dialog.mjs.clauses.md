# File Clauses: module/apps/copy-dialog.mjs

- F1 @ `#onSend` : Fewer offers than picks are not sent.
  - before `if (this.#offered.size < this.#slots)` `await askCopies(`
