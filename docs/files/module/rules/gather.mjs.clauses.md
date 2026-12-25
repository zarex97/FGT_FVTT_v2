# File Clauses: module/rules/gather.mjs

- F1 @ `gatherOffers` : Each role has its own figure, and an unnamed one none.
  - run `["o", "m"].map((id) => gatherOffers({ id }, { units: [{ id: "o", masterId: "m", gather: { resource: "c", by: { self: 5 } }, resources: { c: { value: 1, max: 9 } } }] }).map((x) => x.amount))` = `[[5], []]`
- F2 @ `gatherOffers` : A defeated owner's pool is not offered.
  - has `if (!spec?.resource || owner.defeated) continue;`
