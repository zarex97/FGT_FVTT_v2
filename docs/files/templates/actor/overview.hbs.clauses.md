# File Clauses: templates/actor/overview.hbs

- F1 @ `*` : The parts for some kinds only.
  - has `{{#if overview.summon}}` `{{#if overview.platform}}` `{{#if isMaster}}`
- F2 @ `*` : A Master's Servant has two states for the ZON, not three.
  - before `{{#if s.inZon}}` `FGT.Master.InZon` `FGT.Master.OutsideZon`
