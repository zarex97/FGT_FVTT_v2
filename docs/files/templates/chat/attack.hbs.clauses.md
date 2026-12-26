# File Clauses: templates/chat/attack.hbs

- F1 @ `*` : The damage is within what the involved may see.
  - before `{{#if visibility.involved}}` `{{result.summary.total}}`
- F2 @ `*` : The buttons are drawn for the one who is asked.
  - before `{{#if prompt.isMine}}` `data-fgt-event=` `Waiting for the other player`
