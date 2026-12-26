# File Clauses: module/apps/intel-window.mjs

- F1 @ `#fullText` : The bearer's names are taken out for a side that does not know them.
  - before `if (knowsIdentity) return raw` `scrubbedText(raw`
- F2 @ `openDossierOnDoubleClick` : One's own Unit opens its sheet, not this.
  - before `if (actor.isOwner && !gmWants) return false` `IntelWindow.open(actor.id)`
- F3 @ `IntelWindow._onClose` : It stops listening when it closes.
  - has `Hooks.off(hook, id)`
