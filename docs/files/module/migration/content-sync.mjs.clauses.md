# File Clauses: module/migration/content-sync.mjs

- F1 @ `reconcileSystem` : An authored field comes from the pack, and what is only seeded stays the world's.
  - run `reconcileSystem("actor", { mov: 3, luck: { value: 1 } }, { mov: 5, luck: { value: 9 } })` = `{ mov: 5, luck: { value: 1 } }`
- F2 @ `reconcileSystem` : A cooldown's clock is kept and its length follows the pack.
  - run `reconcileSystem("item", { cooldown: { max: "1◈", remaining: 2 } }, { cooldown: { max: "3◈", remaining: 0 } }).cooldown` = `{ max: "3◈", remaining: 2 }`
- F3 @ `reconcileItems` : An Item some pack still has is never removed.
  - test `test/unit/content-sync.test.mjs` `NEVER removes an item that is still real content`
- F4 @ `reconcileItems` : An Item granted in play is kept.
  - run `reconcileItems([{ _id: "a", system: { contentId: "x", copiedFrom: "y" } }], []).kept` = `["a"]`
- F5 @ `applyVariantOverrides` : The variant's changes are read from the pack, so an edited variant reaches a summoned Servant.
  - has `packSystem?.summonVariant`
