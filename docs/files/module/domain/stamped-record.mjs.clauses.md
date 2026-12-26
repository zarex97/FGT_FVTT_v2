# File Clauses: module/domain/stamped-record.mjs

- F1 @ `TURN_RECORD` : A record of an earlier Turn reads as blank.
  - run `[TURN_RECORD.at({ tick: 4, acted: true }, 5).acted, TURN_RECORD.at({ tick: 5, acted: true }, 5).acted]` = `[false, true]`
- F2 @ `stampedRecord` : A write does not revive what a stale record held.
  - run `(({ acted, moved, tick }) => [acted, moved, tick])(TURN_RECORD.write({ tick: 4, acted: true }, 5, { moved: true }))` = `[false, true, 5]`
- F3 @ `TURN_RECORD` : With no clock nothing is stale.
  - run `TURN_RECORD.at({ tick: 4, acted: true }, null).acted` = `true`
- F4 @ `carry` : Two readings never share a list.
  - has `[...(Array.isArray(stored) ? stored : [])]`
