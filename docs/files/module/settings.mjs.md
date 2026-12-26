---
file: module/settings.mjs
sha: 13de33cc9eb3b5b4
runs: browser, at `init`
---
# module/settings.mjs

Registers every game setting and the four settings menus.

## Does

- Each War Rule but the roster becomes a hidden world setting. It is only the default of the next War, edited in "Defaults
  for new Wars"; no War in play reads it. A setting cannot hold null, so "no Region" is stored as an empty text.
- World settings: `devMode`, `uiStyle` (read once a load), `factions`, `setupDraft`, `gmAnswerPolicy` (`ask` or `clock`),
  `schemaVersion` (0 means never recorded), `diceFormulas`, `activeSkillBudget`.
- Client settings: `intelDoubleClickGM`, `showDamagePreview`, `autoDeclineLuckBelow`, `targetingReview`, `showOverlays`, `logHooks`.

## Holds

- `registerSettings()` : all of it.

## Connects

- import module/domain/war-rules.mjs : one setting for each rule
- import module/apps/war-rules.mjs, module/apps/setup-wizard.mjs, module/apps/faction-config.mjs : the windows its menus open
- import module/apps/ui-style.mjs : the two looks
