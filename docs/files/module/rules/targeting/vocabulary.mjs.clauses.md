# File Clauses: module/rules/targeting/vocabulary.mjs

- F1 @ `ANCHOR_IDS` : These are the anchors.
  - run `[...ANCHOR_IDS].sort()` = `["conditional", "fieldEdge", "global", "movementPath", "platform", "primaryTarget", "self", "selfEdgeAdjacent", "sourceOfAttack", "targetUnit", "withinRange", "zone"]`
- F2 @ `SHAPE_IDS` : These are the shapes.
  - run `[...SHAPE_IDS].sort()` = `["attackRange", "banded", "chebyshevRadius", "line", "orientedRect", "path", "point", "rect", "ring", "square", "unit", "zone"]`
- F3 @ `TARGET_SHAPES` : An `orientedRect` asks for `short` and `long`, not `w` and `h`.
  - run `TARGET_SHAPES.find((s) => s.id === "orientedRect").needs` = `["short", "long"]`
- F4 @ `RELATION_IDS` : `any` is no relation.
  - run `RELATION_IDS.includes("any")` = `false`
