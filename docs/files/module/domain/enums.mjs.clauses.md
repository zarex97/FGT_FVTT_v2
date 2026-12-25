# File Clauses: module/domain/enums.mjs

- F1 @ `*` : The grades rise from E to EX.
  - run `GRADES` = `["E", "D", "C", "B", "A", "EX"]`
- F2 @ `STANDARD_CLASSES` : The Standard Classes are the first seven of the Class list.
  - run `STANDARD_CLASSES` = `["saber", "archer", "lancer", "rider", "caster", "assassin", "berserker"]`
- F3 @ `REACTIONS` : Declining is an answer, so `none` is in the list.
  - has `"none"`
- F4 @ `NP_TAG_ORDINAL` : Only the five tags of the scale can be compared; every other tag has no position.
  - run `[NP_TAG_ORDINAL.antiUnit, NP_TAG_ORDINAL.antiWorld, NP_TAG_ORDINAL.barrier]` = `[0, 4, undefined]`
- F5 @ `INFINITE` : A span that never ends is Infinity.
  - run `INFINITE` = `Infinity`
