# File Clauses: module/apps/setup-wizard.mjs

- F1 @ `#onCommit` : It refuses, asks, makes the War, and only then forgets the draft.
  - before `if (refusals.length > 0)` `if (!ok) return` `await commitWar(this.draft)` `"setupDraft", {})`
- F2 @ `SetupWizard.#persist` : The rolls are not kept.
  - has `const { prepared: _prepared, ...storable } = this.draft`
- F3 @ `#onRollAll` : What was rolled is left.
  - before `if (this.draft.prepared[container.id]) continue` `await this.#drawInto(container)`
