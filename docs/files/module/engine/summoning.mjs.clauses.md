# File Clauses: module/engine/summoning.mjs

- F1 @ `freePanels` : It takes a panel to stand around, and then still needs the summoner on the board.
  - before `placement.anchorPanel ?? self?.panel` `const level = self.level`
- F2 @ `summonLevelFor` : A summon stands on the ground unless it is bound to a platform or in a pocket dimension.
  - run `[{}, { boundToPlatformId: "p" }].map((stamps) => summonLevelFor(null, { level: "L" }, stamps, { units: [] }))` = `[null, "L"]`
