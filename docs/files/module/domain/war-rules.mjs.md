---
file: module/domain/war-rules.mjs
sha: f3d590d7bb10d364
runs: everywhere; pure (layer domain)
---
# module/domain/war-rules.mjs

The War Rules: every choice that shapes one War, in one table that the schema, settings, wizard, window and Lobby all read.

## Does

Each rule lives on its War, since a world holds several. The world keeps the same key as a setting, which only seeds the next
War. A `locked` rule cannot change once the War has started, because what is stored already depends on it.

## Holds

- `WAR_RULES` : 31 rules, each `{key, type, initial, choices?, range?, nullable?, locked?, legacy?, window?, choicesFrom?, name, hint}`.
  `legacy` is what a War that never stored the rule reads. `window: false` keeps it out of the rules window.
- `WAR_RULE_KEYS`, `isWarRule(key)`, `warRuleSpec(key)`, `publishedValue(key)` : a fresh copy of the default.
- `coerceWarRule(key, value)` : a form's text in the rule's type; one it cannot read becomes the published value.
- `warRuleProblem(key, value)` : `"unknown"`, `"value"` or null, for a value from outside the wizard, such as the Lobby.
- `missingWarRules(system, defaults)` : the rules a War does not hold, by absent key: a stored null is an answer.
- `warRuleEditable(key, war)` : false for a locked rule of a War that started.

## Connects

None.
