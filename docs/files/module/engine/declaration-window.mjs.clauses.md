# File Clauses: module/engine/declaration-window.mjs

- F1 @ `carryDeclarationBoosts` : With no window, or nothing bought, the Process stays as it is.
  - run ``((s) => [carryDeclarationBoosts(s, null) === s, carryDeclarationBoosts(s, {}) === s, carryDeclarationBoosts(s, { damagePercents: [200] }).damagePercents])({ damagePercents: [10] })`` = `[true, true, [10, 200]]`
- F2 @ `openDeclarationWindow` : A time of 0 opens none.
  - has `if (seconds <= 0) return null`
