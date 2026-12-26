# File Clauses: module/apps/actor-sheet/sheet.mjs

- F1 @ `FGTActorSheet.toggleMode` : The gate is asked before anything is written.
  - before `canToggleMode(item` `if (!verdict.ok)` `"queueModeEnd"` `modeSwitchPatch(active`
- F2 @ `FGTActorSheet.declareAttack` : A cancelled aim asks for nothing.
  - before `if (!aimed) return` `"resolveAttack"`
- F3 @ `#onRemoveEffect` : An effect that cannot be removed stays.
  - before `if (!game.user.isGM) return` `if (def?.unremovable)` `await effect.delete()`
- F4 @ `pickPlacementFor` : An ability that deals no damage shows none.
  - before `if (dealsNoDamage(ability)) return null` `preview.damageRange(`
