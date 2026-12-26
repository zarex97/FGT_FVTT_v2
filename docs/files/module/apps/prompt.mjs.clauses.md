# File Clauses: module/apps/prompt.mjs

- F1 @ `RENDERERS` : These kinds can be drawn.
  - has `luckCheck: async` `confirm: async` `choose: async` `pickPanels: async` `adjustRoll: async` `split: async`
- F2 @ `withdrawAll` : This user's own questions stay open.
  - has `filter((id) => !OWN.has(id))`
