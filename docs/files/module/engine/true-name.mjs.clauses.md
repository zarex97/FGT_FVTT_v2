# File Clauses: module/engine/true-name.mjs

- F1 @ `hidesInformation` : Presence Concealment hides it, held as a Skill or as an effect.
  - run `[{ effects: ["presenceConcealment"] }, { abilities: [{ slug: "presenceConcealment" }] }, { effects: ["burn"] }].map(hidesInformation)` = `[true, true, false]`
- F2 @ `tellWitness` : A miss does not name the Noble Phantasm in its words, though the text's data carries it.
  - has `learned ? "FGT.TrueName.Learned" : "FGT.TrueName.Missed"` `np: escape(ability.name)`
