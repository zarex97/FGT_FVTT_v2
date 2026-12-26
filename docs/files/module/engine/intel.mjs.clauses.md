# File Clauses: module/engine/intel.mjs

- F1 @ `openMarks` : A figure is shown or covered by who reads it.
  - run `[true, false].map((may) => openMarks(cloakMark("u", "end", "500"), () => may))` = `["500", "■■■"]`
- F2 @ `buy` : Two buys at once spend once each and never go below 0.
  - test `test/unit/intel-399-400.test.mjs` `two buys at once spend once each and never below 0 (BU.race)`
- F3 @ `noteAct` : With the War Rule off nothing is earned.
  - has `if (!war || !intelOn(war)) return paid`
