# File Clauses: module/engine/scheduler.mjs

- F1 @ `endTurn` : Periodic damage comes before the ends.
  - before `tickPeriodics(units, "turnEnd", ctx)` `expireEffects(units, ctx, "expired"`
- F2 @ `cooldownRate` : Locked it stands, and with regeneration it goes twice as fast.
  - run `[["npLock"], [], ["npCooldownRegen"]].map((effects) => cooldownRate({ effects }, { isNP: true }, { tick: 0 }))` = `[0, 1, 2]`
- F3 @ `checkRemovals` : A Contracted Servant loses no Sustainability; a Free one at 1 is gone.
  - run `["contracted", "free"].map((contract) => checkRemovals([{ id: "u", kind: "servant", contract, sustainability: 1 }], { tick: 0 }).map((i) => i.t))` = `[[], ["resource", "defeat", "log"]]`
- F4 @ `terrainIntents` : Ground with a chance waits for a die by this key, and no caller rolls one.
  - has ``const key = `terrain:${d.terrain}:${d.then}` `` `"terrainRollMissing"`
  - run `pendingRolls({ eventHandlers: [], terrain: ["eldritch"] }, "turnStart")` = `[]`
- F5 @ `dispatch` : An action nobody wrote is logged, not silent.
  - run `dispatch({ kind: "NoSuch" }, { id: "u" }, { source: "s" }, {}).map((i) => i.entry.kind)` = `["unhandledAction"]`
