# File Clauses: tools/lib/capabilities.mjs

- F1 @ `conversionSheet` : A Servant's file names its sheet in a comment.
  - run `conversionSheet("# Conversion source: char_orig_sheets/by-class/Saber/Gawain.md\n")` = `"Gawain"`
- F2 @ `fold` : Names are compared without accents, spaces or capitals.
  - run `fold("Scáthach (Lancer)")` = `"scathachlancer"`
