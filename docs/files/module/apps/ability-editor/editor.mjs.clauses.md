# File Clauses: module/apps/ability-editor/editor.mjs

- F1 @ `#onSave` : A fault stops it.
  - before `if (report.problems.length > 0)` `await this.#item.update(`
- F2 @ `AbilityEditor.#effectIds` : It looks into `rules` alone.
  - has `(phase.rules ?? [])`
  - lacks `phase.effects`
- F3 @ `AbilityEditor.render` : A player is given the other sheet.
  - before `=== "editor") return super.render(` `return this.#readSheet?.render(`
