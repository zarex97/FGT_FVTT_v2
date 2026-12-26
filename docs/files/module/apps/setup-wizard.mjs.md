---
file: module/apps/setup-wizard.mjs
sha: 0363bf1b6bf95d67
runs: client (a GM's)
---
# module/apps/setup-wizard.mjs

The window that builds a War: its rules, its sides, who fills each class, the rolls, the board, and one last look.

## Does

1. Six tabs work on one draft. The draft is kept in a setting, so closing loses nothing but the rolls.
2. Roll all skips what was rolled. One line, or one Servant, can be rolled again.
3. Another class or ruleset throws away what was drawn for it.
4. Commit refuses while something is missing, asks once, and then makes the War.
5. A scene that holds a started War locks the window.

## Holds

- `SetupWizard` : `open()`, `draft`.

## Connects

- path templates/apps/setup-wizard-{nav,war,factions,containers,servants,board,confirm}.hbs : the row of tabs and the six pages
- import module/engine/{war-draft,war-setup,summon,master-essence,war}.mjs : drawing, making, the rolls, the Essences, the Wars there are
- import module/rules/{war-setup,factions,master-essence}.mjs, module/domain/war-rules.mjs : who fits, sides, what an Essence gives, the rules
- import module/apps/summon-present.mjs, module/apps/war-rules.mjs : a roll as words, the rows of rules
