# File Clauses: module/engine/gm-slot.mjs

- F1 @ `playGmSlot` : The Turn ends only after the last Process.
  - test `test/unit/gm-slot.test.mjs` `Attacks the nearest once, and ends only when that Process is over`
- F2 @ `playGmSlot` : Under `ask` it does nothing.
  - test `test/unit/gm-slot.test.mjs` ``waits for the GM under `ask` ``
