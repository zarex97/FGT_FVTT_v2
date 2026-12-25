---
file: module/rules/targeting/vocabulary.mjs
sha: 81a2a0960b463b42
runs: pure (layer rules); used by the tools
---
# module/rules/targeting/vocabulary.mjs

The words targeting knows: anchors, shapes, choosers and relations, each with a label and a small drawing for the picker.

## Does

It is data. An id here is the resolver's own word, and the label is the friendly one. `needs` names the numbers a shape asks for.

## Holds

- `TARGET_ANCHORS`, `ANCHOR_IDS` : twelve. `TARGET_SHAPES`, `SHAPE_IDS` : twelve.
- `CHOOSER_IDS` : `all`, `nearest`, `random`, `chosen`. `RELATION_IDS` : `self`, `ally`, `enemy`, `neutral`, `civilian`.

## Connects

None.
