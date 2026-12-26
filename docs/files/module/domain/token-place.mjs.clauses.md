# File Clauses: module/domain/token-place.mjs

- F1 @ `storedPlace` : The saved place wins over the drawn one.
  - run `storedPlace({ x: 150, y: 0, _source: { x: 300, y: 0 } })` = `{ x: 300, y: 0 }`
- F2 @ `storedPlace` : Only fields that are there come back.
  - run `storedPlace({ x: 1 })` = `{ x: 1 }`
