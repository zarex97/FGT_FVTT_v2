---
file: styles/src/_fonts.scss
sha: c0b3eb910b6d9933
runs: build
---
# styles/src/_fonts.scss

The three type families the system ships: Cinzel, Barlow Semi Condensed, Barlow Condensed.

## Does

Nothing is loaded from the web. Each name begins with `FGT`, so that a module with the same family does not replace it.

## Holds

One `@font-face` for each weight and set of letters.

## Connects

- path fonts/*.woff2 : the files, from where the made stylesheet stands
