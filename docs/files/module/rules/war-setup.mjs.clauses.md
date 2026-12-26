# File Clauses: module/rules/war-setup.mjs

- F1 @ `candidatesFor` : A Servant of two Classes may fill either; companions and tests none.
  - run ``["caster", "assassin", EXTRA].map((classContainer) => candidatesFor({ classContainer }, [{ contentId: "s", servantClasses: ["caster", "assassin"] }, { contentId: "c", servantClasses: ["avenger"], companion: true }, { contentId: "t", servantClasses: [], test: true }, { contentId: "r", servantClasses: ["ruler"] }]))`` = `[["s"], ["s"], ["r"]]`
- F2 @ `defaultContainers` : Past seven, every slot is an Extra one.
  - run `defaultContainers([{ id: "f" }], 9).slice(7).map((c) => c.classContainer)` = `["extra", "extra"]`
- F3 @ `validateRoster` : Every fault comes at once.
  - run ``validateRoster([{ id: "x", factionId: "gone", classContainer: "saber", fill: "fixed" }], [{ id: "f" }], []).map((r) => r.code)`` = `["unknownFaction", "noFixedChoice", "emptyFaction"]`
- F4 @ `seatedContainer` : An Extra slot takes the Servant's own Class.
  - run `[seatedContainer("extra", "beast"), seatedContainer("saber", "beast")]` = `["beast", "saber"]`
