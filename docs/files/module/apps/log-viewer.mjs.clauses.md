# File Clauses: module/apps/log-viewer.mjs

- F1 @ `#onOverride` : No reason, no override.
  - before `if (!String(form.reason ?? "").trim())` `await override(seq`
- F2 @ `#onExport` : It is saved by the browser.
  - has `foundry.utils.saveDataToFile(`
