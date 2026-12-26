# File Clauses: module/rules/authoring/timing.mjs

- F1 @ `TIMING_IDS` : It has every window of the engine and no other.
  - run `TIMING_IDS` = `[...(await load("module/rules/windows.mjs")).ABILITY_WINDOW_IDS]`
- F2 @ `AGAINST_FIELDS` : These seven narrow a window.
  - run `AGAINST_FIELDS.map((f) => f.key).sort()` = `["aimedAt", "againstKind", "againstRank", "radius", "radiusTo", "requiresAoE", "requiresDefenderEffect"].sort()`
