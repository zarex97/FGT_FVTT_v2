# File Clauses: module/apps/canvas/session-keys.mjs

- F1 @ `sessionKey` : A key pressed in a text field is not the session's.
  - run `[sessionKey({ target: { tagName: "INPUT" }, key: "Enter" }), sessionKey({ target: { tagName: "DIV" }, key: "x" })]` = `[null, "x"]`
