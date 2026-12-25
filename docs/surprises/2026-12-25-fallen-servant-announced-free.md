---
id: 2026-12-25-fallen-servant-announced-free
found: live press
kind: producer-without-consumer
status: fixed
reviewed: false
---
**Expected:** a Master's death says what became of the Servants it still had.
**Actual:** Red's Master of Rider was killed twenty-two Rounds after Rider fell, and the card read *"Rider is Free. It has no Sustainability clock and stays until it spends itself."* Nothing of Rider stood on the board.
**Cause:** `module/engine/io.mjs:2232 @ d5f7f710` — the loop walks every Servant bound to the Master, the fallen too, as it must to end their contracts, and wrote a line for each.
**Fix:** `module/engine/io.mjs:2197 @ uncommitted` — whether the Servant had already fallen is read before the writes, and a fallen one gets no line.
