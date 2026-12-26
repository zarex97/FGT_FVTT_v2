# File Clauses: module/rules/facets.mjs

- F1 @ `parseOption` : A Parameter or grade that does not exist is no option.
  - run `[parseOption("self:rank:str:gte:B"), parseOption("self:rank:strength:gte:B")]` = `[{ subject: "self", facet: "rank", segments: { parameter: "str", grade: "B" } }, null]`
- F2 @ `parseOption` : A range has two forms.
  - run `["attack:range:3", "attack:range:gte:3"].map((o) => parseOption(o).segments)` = `[{ panels: "3" }, { compare: "gte", panels: "3" }]`
- F3 @ `parseOption` : An open name is not checked.
  - run `parseOption("target:attribute:noSuchThing").segments.attribute` = `"noSuchThing"`
- F4 @ `FACETS` : No name stands twice.
  - run `new Set(FACETS.map((f) => f.id)).size === FACETS.length` = `true`
