---
file: styles/src/_shell.scss
sha: fa09a4d24e87d101
runs: build
---
# styles/src/_shell.scss

The sheet in Nocturne: window, head, portrait, tabs, panes, bars.

## Does

The four tabs share one cell of a grid, and each scrolls by itself. Under 760 pixels the portrait goes on top. The old sheet's rules are still here for the Item's sheet; eleven of its classes are drawn by nothing.

## Holds

`.fgt-tab`, `.fgt-header`, `.fgt-portrait`, `.fgt-nav`, `.fgt-panel`, `.fgt-button`, `.fgt-badge`, `.fgt-bar`, `.fgt-sheet`, `.fgt-facts`, `.fgt-chip`.

## Connects

- import styles/src/_ornament.scss : the shapes
