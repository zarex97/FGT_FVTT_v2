# File Clauses: module/engine/platforms.mjs

- F1 @ `destroyPlatform` : The checks come first, then the harm and the landing, then the level goes.
  - before `await destructionCheck(p)` `"platform:destroyed"`
  - before `"platform:destroyed"` `await teardown(doc)`
- F2 @ `askWhereToGo` : It opens its window on the client that runs the push, not at the Unit's player.
  - has `ChoiceDialog.pick(`
  - lacks `askOwner(` `chooseFor(`
- F3 @ `PLATFORM_SORT` : A platform is drawn beneath all that stands on it.
  - run `PLATFORM_SORT` = `-1000`
