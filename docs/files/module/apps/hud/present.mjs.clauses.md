# File Clauses: module/apps/hud/present.mjs

- F1 @ `portraitBlock` : A Servant not yet known shows its Class to others and itself to its owner.
  - run `[false, true].map((isOwner) => portraitBlock({ kind: "servant" }, { img: "a.png", defaultImage: "c.png", publicName: "Saber", trueName: "Artoria", isOwner }).name)` = `["Saber", "Artoria"]`
- F2 @ `slotFor` : A clock closes a slot, unless the gate takes a price for it.
  - run `[{}, { overCooldown: { amount: 1 } }].map((v) => slotFor({ cooldownRemaining: 2 }, { verdict: { ok: true, ...v } }).disabled)` = `[true, false]`
