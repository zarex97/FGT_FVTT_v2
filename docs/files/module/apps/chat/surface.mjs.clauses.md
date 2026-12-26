# File Clauses: module/apps/chat/surface.mjs

- F1 @ `viewerRole` : Each reader has one role.
  - run `[{ isGM: true }, { ownsActor: true, ownsTarget: true }, { ownsActor: true }, { ownsTarget: true }, {}].map(viewerRole)` = `["gm", "both", "attacker", "defender", "observer"]`
- F2 @ `unseenCard` : It opens once damage was dealt, and stays closed when the coin said Heads.
  - run `[null, { flags: {} }, { flags: { concealmentVeil: { heads: true } } }].map((result) => unseenCard({ state: { unseenByAttacker: true }, result }))` = `[true, false, true]`
