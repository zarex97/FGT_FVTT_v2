# File Clauses: module/apps/hud/pending-panel.mjs

- F1 @ `PendingPanel.sync` : With nothing left it closes.
  - before `if (rows.length === 0)` `await this.render({ force: true })`
- F2 @ `const shown = rows` : Eight lines.
  - has `rows.slice(0, PendingPanel.MAX_ROWS)`
