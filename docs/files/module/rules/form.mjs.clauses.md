# File Clauses: module/rules/form.mjs

- F1 @ `keptByForm` : A form drops every ability it does not name, and no Item.
  - run `(() => { const def = { id: "f", type: "ability", system: { form: { id: "x", keeps: ["k"] } } }; const actor = { system: { formTaken: "x" }, items: [def] }; return [def, { id: "a", type: "ability", system: { contentId: "k" } }, { id: "b", type: "ability", system: { contentId: "z" } }, { id: "c", type: "equipment", system: {} }].map((i) => keptByForm(actor, i)); })()` = `[true, true, false, true]`
- F2 @ `heldNow` : An ability of a form is not his until he takes it.
  - run `heldNow({ system: {}, items: [] }, { system: { formOnly: "x" } })` = `false`
- F3 @ `formSheet` : A Class taken by an effect comes first.
  - run `formSheet({ system: { servantClasses: ["lancer"] }, effects: [{ system: { defId: "classTaken", params: { classes: ["saber"] } } }] }).servantClasses` = `["saber"]`
