---
file: module/rules/facets.mjs
sha: 1a97086e1e4332d8
runs: pure (layer rules); used by the tools
---
# module/rules/facets.mjs

Every shape an option string may take. The options, the check of a sheet and the words of a refusal are all made from this table.

## Does

A facet has the sides it may be asked of, one or two forms of segments, and a sentence. A segment is closed (a list), a registry (loaded
content), open (any name), a fixed word, or a number. From each comes a pattern; an option that no pattern fits cannot be named in a sheet.

## Holds

- `FACETS`. `patternFor(f)` : one pattern per side and form. `GENERATED_EMITTABLE` : all of them.
- `parseOption(option)` : `{subject, facet, segments}`, or null. `REF_SCOPES` : which `@` roots a predicate may use, and in what shape.

## Connects

- import module/domain/enums.mjs : the closed lists
