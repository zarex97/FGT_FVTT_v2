# File Clauses: module/apps/chat/cards.mjs

- F1 @ `cardContext` : What is for one reader is left out of the card that is kept.
  - has `forViewer = false` `commandSpells: forViewer ? offerableCommands(state) : []` `forViewer ? game.user : null`
- F2 @ `damagePreviewFor` : Only the side that decides sees what may be dealt.
  - before `if (!game.user.isGM && !deciders.some(` `processDamagePreview(state, board)`
- F3 @ `bindCardEvents` : The landing is picked before the Command Spell is asked for.
  - before `await pickDestination(` `"spendCommandSpell"`
- F4 @ `refuseCoveredEvade` : One who shields a Master cannot Evade.
  - test `test/unit/cover-shove-press.test.mjs` `refuseCoveredEvade`
