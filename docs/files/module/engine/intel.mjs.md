---
file: module/engine/intel.mjs
sha: c34284984915dbb7
runs: client; the War's GM writes
---
# module/engine/intel.mjs

The Information System: earns Intel for acts seen, sells knowledge for it, and hides figures from those who did not buy them.

## Does

A Faction that sees an act is paid once a Turn for it, double when involved. A Noble Phantasm seen reveals its user. A stored line keeps its figures
in marks (`⟦c|…⟧`), and each client opens those its viewer may read. A Unit that changes sides stays known to its old one. Some sheets teach, erase or
show false information. With the War Rule off nothing is earned or hidden.

## Holds

- `noteAct({unitId, kind, involvedIds, panels})`, `noteActSafely(act)`, `sayIntelGains(tick, war)`, `buy({factionId, unitId, entry, section, userId})`, `notebookState(factionId, war)`, `attachIntel()`.
- `knownNameOf(actor, factionId, board)`, `viewerKnowsIdentity(actor, user)`, `viewerOpens(unitId, entry, user)`, `viewerKnowsAbility(unitId, contentId, user)`, `hiddenFrom(actor)`, `falseViewOf(actor, factionId)`, `hasFallen(actor)`.
- `CLOAK`, `cloakMark(unitId, entry, text)`, `openCloaks(root, user)`, `openMarks(text, opens)`, `cloakRoll(r, user)`.
- `keepKnowledgeOf(factionId, actor)`, `teachAbility(factionId, owner, item)`, `revealSkill(caster, target)`, `revealDossier(target, radius, board)`, `eraseOnLeaving({moverId, from, to})`, `shroudedDiscernment(userActor, target)`, `askCamouflage(war)`.

## Connects

- ask @operation intelAct, @operation intelBuy : on the War's GM
- hear @hook combatStart, @hook preUpdateActor, @hook updateActor : a War starts, a Unit changes sides
- hear @hook updateJournalEntry, @hook createJournalEntry : a Notebook changed
- import module/rules/{intel,costs,identity}.mjs : prices, who saw it
- import module/engine/{board,intel-store,public-ability,public-identity,war}.mjs : the Notebook, names, the War's GM
- late-import module/domain/enums.mjs, module/rules/{checks,costs,intel}.mjs : Classes, a Luck Check, prices
- late-import module/engine/{applier,ask,intents,public-ability,public-identity}.mjs, module/net/socket.mjs : asks, writes, names
