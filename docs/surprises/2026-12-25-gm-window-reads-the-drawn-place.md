---
id: 2026-12-25-gm-window-reads-the-drawn-place
found: live press
kind: assumed-shape
status: fixed
reviewed: false
---
**Expected:** Red's Lancer stands beside Blue's on both players' boards, the preview says "Legal", and the Attack is declared.
**Actual:** "Illegal attack: Lancer is out of Range (2)." The GM window, covered by another tab, still had the Lancer where its walk began.
**Cause:** `module/engine/board.mjs:336 @ 33d201a1` — the board read `doc.x`, which Foundry moves with the picture frame by frame (`Token##animateFrame`). A covered page draws no frame. The same read is wrong for a second on any page, while the token still walks.
**Fix:** `module/domain/token-place.mjs @ uncommitted` — every engine reader takes the saved place, `_source`.
