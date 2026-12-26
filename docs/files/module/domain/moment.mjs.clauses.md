# File Clauses: module/domain/moment.mjs

- F1 @ `moment` : A missing part is null, never undefined.
  - run `[moment(3), NO_MOMENT]` = `[{ round: 3, tick: null }, { round: null, tick: null }]`
- F2 @ `moment` : It cannot be changed.
  - run `Object.isFrozen(moment(1, 2))` = `true`
