---
file: module/apps/ui-style.mjs
sha: 7e9332c1e6477baa
runs: client
---
# module/apps/ui-style.mjs

The look of the interface: Nocturne, or the older Classic.

## Does

It is read once as the page loads. Classic takes another stylesheet in place of `fgt.css` and its own copy of two templates. If the stylesheet cannot be swapped, Nocturne stays everywhere and the console says so.

## Holds

- `UI_STYLES`, `UI_STYLE_SETTING`, `CLASSIC_CSS`, `CLASSIC_TEMPLATES`, `uiStyle()`, `isClassicUI()`, `uiTemplate(path, style)`, `uiParts(parts, style)`, `swapStylesheet(doc, href)`, `applyUiStyle(doc)`.

## Connects

- path templates/chat/attack.hbs, templates/hud/action-bar.hbs : Nocturne's
- path templates/classic/chat/attack.hbs, templates/classic/hud/action-bar.hbs : Classic's
