# File Clauses: templates/apps/setup-wizard-containers.hbs

- F1 @ `*` : A pick is offered only when the slot is fixed.
  - before `{{#if (eq row.fill "fixed")}}` `name="container.{{row.id}}.contentId"` `FGT.Setup.Candidates`
