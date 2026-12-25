# File Clauses: module/rules/game-log.mjs

- F1 @ `entry` : An unknown kind is refused.
  - run `entry({ kind: "atack" })` throws `Unknown log kind`
- F2 @ `overrideEntry` : A reason is required.
  - run `overrideEntry([{ seq: 1 }], 1, { original: 1, changed: 2, reason: " " })` throws `must carry a reason`
- F3 @ `splitForFlush` : Whole batches leave, and only over the cap.
  - run ``[200, 201].map((n) => splitForFlush(Array.from({ length: n }, (_, i) => i)).flush.length)`` = `[0, 100]`
- F4 @ `appendEntry` : The next number follows the highest.
  - run `appendEntry([{ seq: 7 }, { seq: 3 }], { kind: "attack" }).at(-1).seq` = `8`
