# File Clauses: module/apps/canvas/targeting-hud.mjs

- F1 @ `#row` : The name is public, and made safe.
  - has `escape(actor ? shownName(actor) : target.unitId)`
- F2 @ `TargetingHUD.close` : The pointer is no longer followed.
  - has `window.removeEventListener("pointermove"`
