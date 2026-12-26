---
file: templates/apps/setup-wizard-war.hbs
sha: 3f837f7fce4b20af
runs: client
---
# templates/apps/setup-wizard-war.hbs

The setup's first tab: the War's kind, board, Region and rules.

## Does

Eight fields stand in a grid; every other War Rule follows from the shared table. The Essence limits may be changed only in a custom War.

## Holds

Fields `draft.*`.

## Connects

- partial templates/apps/war-rule-fields.hbs : the other rules
