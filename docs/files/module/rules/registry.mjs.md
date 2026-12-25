---
file: module/rules/registry.mjs
sha: f516c8704d411ed6
runs: client (holds state; the caller fills it)
---
# module/rules/registry.mjs

`EffectRegistry`: every effect definition by its content id, in one form with defaults.

## Does

`load` empties the map and fills it from the documents it is handed. A document with no id or no `polarity` is passed over, since
the same pack holds other things. Each field is copied by name, so a field left out here reaches no reader.

## Holds

- `EffectRegistry` : `load(documents)`, `get(id)`, `has(id)`, `nameOf(source)`, `all()`, `size`, `validate()`, `_reset()`.
- `validate()` : unknown ids in `blocks` and `blockedBy` are errors; a one-sided `blockedBy` is a warning.

## Connects

None.
