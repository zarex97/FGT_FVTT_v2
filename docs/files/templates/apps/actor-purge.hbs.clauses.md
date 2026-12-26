# File Clauses: templates/apps/actor-purge.hbs

- F1 @ `data-action="purge"` : Dead while the plan is refused.
  - has `{{#unless canPurge}}disabled{{/unless}}`
- F2 @ `<span class="fgt-purge__faction">` : The id is printed.
  - has `{{row.factionId}}`
