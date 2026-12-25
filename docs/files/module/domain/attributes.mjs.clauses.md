# File Clauses: module/domain/attributes.mjs

- F1 @ `closeAttributes` : The closure runs to a fixed point.
  - run `closeAttributes(["demiServant"])` = `["demiServant", "human", "humanoid", "livingHuman"]`
- F2 @ `closeAttributes` : A Servant is a Spirit unless it is a Demi- or Pseudo-Servant.
  - run `[closeAttributes(["servant"]).includes("spirit"), closeAttributes(["servant", "pseudoServant"]).includes("spirit")]` = `[true, false]`
- F3 @ `closeAttributes` : A withheld tag is not added by an implication.
  - run `closeAttributes(["servant"], null, { withheld: ["hominidae"] })` = `["servant", "spirit"]`
- F4 @ `isMagus` : Masters, Casters and Units that attack with BA(MAG) are Magi.
  - run `[{ kind: "master" }, { servantClasses: ["caster"] }, { normalAttack: { component: "mag" } }, { kind: "servant" }].map(isMagus)` = `[true, true, true, false]`
