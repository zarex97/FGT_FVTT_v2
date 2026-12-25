# File Clauses: module/engine/disguise.mjs

- F1 @ `disguisingMode` : It must be a Mode that is on and has a `disguise` phase.
  - run ``disguisingMode({ items: [{ id: "a", system: { isMode: true, active: false, phases: [{ kind: "disguise" }] } }, { id: "b", system: { isMode: true, active: true, phases: [{ kind: "disguise" }] } }] }).id`` = `"b"`
- F2 @ `noteHitOnDisguised` : Hits of one declaration share a sum.
  - has `${state.groupId ?? state.attackerId ?? ""}:${doc.id}`
