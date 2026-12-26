# File Clauses: module/engine/public-identity.mjs

- F1 @ `publicImageOf` : Only a Servant hides its picture.
  - run ``["servant", "master"].map((type) => publicImageOf({ type, img: "true.webp", system: { defaultImage: "class.webp" } }))`` = `["class.webp", "true.webp"]`
- F2 @ `shownName` : A board Unit that is hidden is its Class.
  - run `shownName({ kind: "servant", name: "Karna", trueName: "Karna", classContainer: "lancer" })` = `"Lancer"`
- F3 @ `shownNameById` : It does not ask `unitActor`.
  - has `globalThis.game?.actors?.get?.(id)`
