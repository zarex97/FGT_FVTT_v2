# File Clauses: module/apps/hud/action-bar.mjs

- F1 @ `ActionBar.onUseSlot` : A grey slot says why and stops.
  - before `classList.contains("fgt-slot--disabled")` `if (this.counter)` `performAction(id`
- F2 @ `BAR_REFRESH_HOOKS` : A move of any Unit draws it again, not only its own.
  - has `"updateToken"`
  - test `test/unit/action-bar-refresh-261.test.mjs` `BAR_REFRESH_HOOKS`
- F3 @ `ActionBar.togglePin` : A pin belongs to the user.
  - has `game.user.setFlag("fgt", "pins", all)`
