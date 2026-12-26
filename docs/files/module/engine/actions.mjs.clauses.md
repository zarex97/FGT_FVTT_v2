# File Clauses: module/engine/actions.mjs

- F1 @ `performAction` : An id it does not know is refused.
  - has `if (!handler) return { ok: false, reason: "unknownAction" }`
- F2 @ `ACTION_HANDLERS` : A Move has no button: one drags the token.
  - has `reason: "dragToMove"`
