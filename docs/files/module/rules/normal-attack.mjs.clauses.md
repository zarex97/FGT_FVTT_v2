# File Clauses: module/rules/normal-attack.mjs

- F1 @ `normalAttackAt` : A band that names only a component draws on that component.
  - run ``normalAttackAt({ normalAttack: { mode: "rangeBanded", component: "str", bands: [{ from: 2, component: "mag" }] } }, 3).sources`` = `[{ unit: "self", component: "mag", factor: 1 }]`
- F2 @ `normalAttackAt` : With no distance the flat spec is read.
  - run ``normalAttackAt({ normalAttack: { mode: "rangeBanded", component: "str", bands: [{ from: 0, component: "mag" }] } }).component`` = `"str"`
- F3 @ `normalAttackAt` : A mount's spec is read whole, and drawn from the mount.
  - run ``normalAttackAt({ normalAttack: { component: "str" } }, 1, { platform: { normalAttack: { component: "mag" } } }).sources[0]`` = `{ unit: "mount", component: "mag", factor: 1 }`
- F4 @ `normalAttackAt` : A banded spec carries no `elementFraction`.
  - run ``((n) => [normalAttackAt(n).elementFraction, "elementFraction" in normalAttackAt(n, 1)])({ normalAttack: { mode: "rangeBanded", elementFraction: 0.5, bands: [{ from: 0 }] } })`` = `[0.5, false]`
