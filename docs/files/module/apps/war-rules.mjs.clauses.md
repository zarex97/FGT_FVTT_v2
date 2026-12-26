# File Clauses: module/apps/war-rules.mjs

- F1 @ `#onSubmit` : A box without its tick is read as no, unless it is closed.
  - has `if (input && !input.disabled) patch[spec.key] = false`
