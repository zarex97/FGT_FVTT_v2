# File Clauses: module/rules/np-scale.mjs

- F1 @ `meetsTagThreshold` : The highest tag counts, and a qualifier never does.
  - run `[meetsTagThreshold(["antiUnit", "antiFortress"], "antiFortress"), meetsTagThreshold(["unknown"], "antiUnit"), meetsTagThreshold(["antiWorld"], "barrier")]` = `[true, false, false]`
- F2 @ `NP_TAG_SCALE` : It equals the list in the domain.
  - run `NP_TAG_SCALE` = `(await load("module/domain/enums.mjs")).NP_TAG_SCALE`
