# File Clauses: module/engine/revival-report.mjs

- F1 @ `revivalCard` : Each outcome has its own words.
  - run ``["revive", "reviveFailed", "revivalHeld", "revivalChanceMissed"].map((kind) => /FGT\.Revival\.\w+/.exec(revivalCard({ kind, unitId: "u", why: "cooldown" }, String, String, (k) => k).split("<p>")[1])[0])`` = `["FGT.Revival.Card", "FGT.Revival.Failed", "FGT.Revival.HeldCooldown", "FGT.Revival.ChanceMissed"]`
