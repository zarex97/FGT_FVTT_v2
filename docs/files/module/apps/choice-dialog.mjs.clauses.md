# File Clauses: module/apps/choice-dialog.mjs

- F1 @ `#onConfirm` : The answer is given before the window closes, so closing does not undo it.
  - before `this.#resolve?.(picked)` `await this.close()`
- F2 @ `plainLinks` : A link is read as its label.
  - has `$1`
