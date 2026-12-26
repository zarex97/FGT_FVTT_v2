# File Clauses: tools/lib/templates.mjs

- F1 @ `checkTemplate` : An unknown helper is told; a list inside a loop must name the root.
  - run `["{{upper name}}", "{{#each a}}{{selectOptions b}}{{/each}}", "{{#each a}}{{selectOptions @root.b}}{{/each}}"].map((t) => checkTemplate("t", t).length)` = `[1, 1, 0]`
