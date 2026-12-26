# Findings

Faults met while the Atlas was written, not fixed. The docs describe the code as it is. One line each: place, what is
wrong, what it does. The user chooses what to fix. A line leaves when its fix lands.

## Comments that stand in the wrong place

- `module/domain/tables.mjs` : the comment of `lookup` stands above `HOME_BASE_ESCAPE_MODIFIER`, under that constant's own.
- `module/domain/enums.mjs` : the comment "Contract states" stands above `REACTIONS`; `CONTRACT_STATES` has none.
- `module/net/operations.mjs` : the comments of `OPERATIONS`, `resolveAttack`, `closeDeclarationWindow`, `delayTurn` and
  `discoverRoll` each stand one entry above their own, over another's comment.
- `module/config.mjs` : "The published fixed-operator fraction table" stands over nothing; the table is gone.
- `module/data/misc.mjs`, `module/settings.mjs`, `module/engine/war.mjs` : name `rules/war-rules.mjs`, which is in `domain/`.
- `module/rules/identity.mjs` : the comment of `publicNameOf` stands above `shownNameOf`, under none of its own.
- `module/rules/revival.mjs` : the comment of `isAvailable` stands above `heldRevivals`.
- `module/rules/reactions.mjs` : the comment of `abilitiesAtWindow` stands above `windowSubject`.
- `module/rules/intel.mjs` : the comment of `drawFrom` stands above `isSectionComplete`.
- `module/rules/authoring/phases.mjs` : says "Twenty, not nineteen". There are forty.
- `module/rules/concealment.mjs` : the comment of `canUseWhileConcealed` stands above `veiledSpec`.
- `module/rules/setup-rolls.mjs` : the comment of `baseAttackLine` stands above `rankLine`. The file's head says that nothing
  adds a separate ±10 any more; `baseAttackAdjustment` does, for a step list that is shown.
- `module/rules/effect-flow.mjs` : the comment of `ENTRY_KEYS` stands above `EFFECT_PARAMS`.
- `module/rules/checks.mjs`, `chance` : says "strictly under the percentage". The code takes a roll equal to it as a success,
  which is what makes 40% succeed on forty faces of a hundred.
- One comment too early, over a function added between it and its own: `module/rules/environment.mjs` (`endOfRoundHomeBase`),
  `module/rules/budget.mjs` (`ACTION_KINDS`, `preventedBy`), `module/rules/items.mjs` (`REQUIREMENT_KINDS`),
  `module/rules/ability-use.mjs` (`windowUseKind`, `effectSpecsOf`), `module/rules/options.mjs` (`rollOptionsFor`),
  `module/rules/costs.mjs` (`canUseAbility`, `cannotPay`).
- `module/rules/snapshot.mjs` and `module/rules/elements.mjs` : about ten comments each stand one function too early.
- `module/engine/turn-report.mjs` : *"Post it, from the one active GM"* stands over `remainingOnActor`, not over `postTurnEndReport`.
- `module/engine/board.mjs` over `gateContext`; `module/engine/applier.mjs` over `fireWriteEvent`; `module/engine/intents.mjs` over
  `tallyMode`, `scheduleDelta`, `expend` and `setStage`; many in `module/engine/io.mjs` and `module/engine/fields.mjs`.
- `module/apps/canvas/token.mjs`, `heldEffects` : its comment stands above `shownLook`.
- `module/apps/actor-sheet/sheet.mjs`, `#onToggleMode` : its comment stands above `#onSetStance`.
- `module/apps/ability-editor/editor.mjs`, `#applyPhasePatch`, `#onChange`, `numberOrRaw` : each comment stands above another function.
- `module/apps/log-viewer.mjs`, the export : the comment says a file in the world's folder; it is a download.
- `module/apps/ability-editor/editor.mjs`, `#onExportSource` : the comment says `packs/_source/`; `yaml-export.mjs` writes to `packs/_staged`.
- `templates/item/ability.hbs` : its first line sends one to `templates/actor/unit.hbs`, which does not exist.

## Who asks, on the socket

- `module/net/socket.mjs`, `module/net/operations.mjs` : issue #432.

## Settings and switches that do nothing

- `module/settings.mjs` : `showDamagePreview` and `autoDeclineLuckBelow` are shown to every player and read by nothing.
  `test/unit/settings-are-read.test.mjs` misses them: it looks only for `s("…")`, and these are registered in full.
- `module/config.mjs` : `ruleElements` is described as the place where a module adds one, and nothing reads it. `effects`
  and `dice` say "Populated at `setup`" and never are. `gates` and `budgets` are read by nothing.
- `module/engine/budget.mjs`, `maxima` : reads the setting `budgetMaxima`, which nothing registers, so it is always empty.
- `module/net/operations.mjs`, `discoverRoll` : requested by nothing. Its test lists it as known dead.
- `module/apps/setup-wizard.mjs`, `#onChange` : choosing a War type should set the Turns per Round of that War (8 for the Holy Grail War). It does so only when the number sent is not a number, and the field always sends one, so 3 stays. It also compares the War type with the ruleset. Read in the code, not pressed.

## Built, and called by nothing in `module/`

Found by name over every file of `module/`, comments left out. Most have tests, so they pass and do nothing in play.

- `module/rules/environment.mjs`, `civiliansNeeded` : Lunatic's own rule, two Civilians always on the board.
  `module/rules/difficulty.mjs` says that it works.
- `module/rules/summon-variant.mjs` : the whole file. `module/engine/summon.mjs` picks the form by lines of its own.
- `module/rules/terrain.mjs` `terrainOnEntry`; `module/rules/effect-flow.mjs` `confusedAction`, `canSeeEffect`, `canUndo`;
  `module/rules/environment.mjs` `grailState`, `territoryCreationAmplified`; `module/rules/relationships.mjs`
  `sustainabilityCostOf`; `module/rules/counter.mjs` `counterOffer`; `module/rules/reactions.mjs` `reactionOptions`;
  `module/rules/movement.mjs` `planMovement`, `occupantAt`; `module/rules/platforms.mjs` `attackRangeOf`;
  `module/rules/war-setup.mjs` `drawPlan`; `module/rules/miss.mjs` `chanceFromDistance`; `module/rules/windows.mjs`
  `isAbilityWindow`; `module/rules/control.mjs` `isCharmed`, `unitsControlledBy`; `module/rules/compulsion.mjs`
  `compelledTargetsOf`; `module/rules/legality.mjs` `isBlocked`; `module/rules/explain.mjs` `explainRankComparison`,
  `explainNotApplied`; `module/rules/effects/families.mjs` `unitHasFamily`; `module/rules/master-rank.mjs` `isRankless`.
- `module/engine/` : `applier.mjs` `riderOptions`; `attack.mjs` `counterfactualAttack`; `combat-process.mjs` `beginCounter`;
  `intel.mjs` `notebookState`, `openMarks`.
- With no test either: `module/rules/bounded-fields.mjs` `interiorContributions`; `module/rules/ability-use.mjs`
  `blockedThisRound`; `module/rules/untouchable.mjs` `feignsDefeat`; `module/engine/contract.mjs` `conquestIntents`;
  `module/engine/intel-store.mjs` `dossierOf`; `module/engine/invalidation-hooks.mjs` `canvasAuraIndex`;
  `module/engine/summoning.mjs` `scaledCooldown`; and in `module/domain/enums.mjs` `LUCK_CHECKS`, `COMBAT_STEPS`,
  `SCHEDULER_PHASES`, `NP_TAG_ORDINAL`, `CONTRACT_STATES`, `PARAMETER_SET`, `UNIT_KIND_SET`, `COMPONENT_SET`.
- `module/rules/damage/pipeline.mjs`, `stage8Environment` : reads `phaseBonusPercent`, `homeBaseAttackPercent` and the
  Territory Creation rolls, and nothing sets them. Those rules reach the damage as modifiers instead.
- `module/rules/elements.mjs` : six elements put down results that nothing reads: `OfferAbilityUse`, `ReplaceAbility`,
  `Disguise`, `EffectVisibility`, `WeakPoint`, `TargetingModifier`. No sheet uses them, and the editor offers all six.
- `module/engine/summoning.mjs` `scaledCooldown`; `module/engine/intents.mjs` `summarize` and `prompt`; `module/engine/intel.mjs` `openMarks`
  (tests read it).
- `styles/src/_shell.scss`, `_cards.scss`, `_apps.scss` and their Classic twins : rules for 33 classes that no template or script draws, from the old sheet (`.fgt-sheet__parameters`, `.fgt-resource`, `.fgt-list__state`) and the old token HUD (`.fgt-hud__dot`, `.fgt-hud__facing`).
- `lang/en.json` : 56 keys that no code, template or pack names, such as 23 under `FGT.Editor.Field.`, `FGT.HUD.Attack`, `FGT.Use.mode` and `FGT.WeakPoint.Failed`.

## Written out twice

- `NP_TAG_SCALE` stands in `module/domain/enums.mjs` and in `module/rules/np-scale.mjs`. A File Clause now holds them equal.
- `module/engine/attack.mjs` and `module/engine/attack-preflight.mjs` : `usageRefusal`, and only one of them names the partner and the effect.
  `attack.mjs` and `skill-use.mjs` : `costIntents`, and only one of them lets a cost take Health below 0.

## Rules that are not checked, or not whole

- `module/rules/authoring/predicates.mjs` : `chanceWhen` is in both lists, and `NOT_PREDICATES` wins. A `UseFailure`
  (Merlin) puts real predicates there, so a wrong option in one passes the content check unseen.
- `module/rules/copy.mjs` : `COPY_REFUSALS` says it holds every reason, and lacks `spell`.
- `module/rules/np-strength.mjs` : `expectedDamage` reads neither `instances` nor a rolled `repeat`. Raikou's Dohatsu Tenshou,
  Tamamo's Dainisshō and Karl's Sanctus rank by their shared fields alone, and Dragon Wing Warriors as one hit, though the
  comment beside it says that all its hits count. It matters where a Unit has two damaging Noble Phantasms and one is canceled.
- `module/rules/weak-point.mjs` : `isAvailable` tests `self:stance:…` alone. Any other word in `availableWhen` counts as met.
- `module/rules/predicate.mjs` : `anyOf` does not read the `not:` prefix, while `referencedOptions` strips it there, so the
  content check would pass `anyOf: ["not:x"]` and the test would never hold.
- `module/rules/normal-attack.mjs` : a banded Normal Attack drops `elementFraction`, so half an element would become a whole one.
- Distances from anchor panel to anchor panel, where the house rule is footprint to footprint: `cover.mjs`, `counter.mjs`
  `counterRedirect`, `miss.mjs` `nullifiedBy`, `weak-point.mjs`, `zon.mjs`.
- `module/rules/authoring/requirements.mjs` : the comments say 24 and 13 kinds. There are 33 and 14.
- `module/rules/contract.mjs` : its own `isEnemy` reads `allyFactionIds`, which nothing writes, and not the board's
  alliances. So an allied Faction's Unit near the Master refuses a Contract, and its Servant is rolled for as an enemy's.
  Charm is not read either, though every other relation goes by `sideOf`.
- `module/rules/contract.mjs` : `CONTRACT_REFUSALS` says it holds every reason, and lacks `refusesContract`.
- `module/rules/targeting/shapes.mjs` : a `ring` is read from `inner` and `outer`, and the picker asks for `r`
  (`targeting/vocabulary.mjs`), so a ring made in the editor covers nothing. No sheet uses one yet.
- `module/rules/targeting/shapes.mjs` : a line wider than 1 takes `unlessLargeBoard` for true, and drops `diagonalLength`.
- `module/rules/command-spells.mjs`, `hasRevivalAvailable` : Survive Kill's *"would have come back anyway"* reads `Revive`
  actions in `unitDefeated` handlers. Revivals became `Revival` elements in `unit.revivals`, twelve in the content, and those
  are not read. So the three-spell command is offered for a Servant whose Guts or Battle Continuation would answer.
- `module/rules/authoring/elements.mjs` : the editor offers `easier` and `harder` as the direction of a `CheckModifier`, and
  `best` and `worst` for a `TableOverride`. The engine wants `outgoing`, `incoming` or `imposed` and takes any other word as
  none, so an element made in the editor with one of these does nothing.
- `module/rules/authoring/elements.mjs` : offers `TargetingModifier`, which the engine marks as deprecated and nothing reads.
- `module/rules/budget.mjs`, `pursuitBreach` : names every pursuit "Hatred of Achilles" and says "her MOV". Vlad's Legend of
  Dracula pursues too, so his player is refused the end of the Turn in Penthesilea's words. The line also measures anchor to anchor.
- `module/rules/budget.mjs`, `unmetCompulsions` : a compulsion that is neither Hatred nor Berserk is called "Decoy", whatever it is.
- `module/rules/snapshot.mjs`, `recollectForTerrain` : when a Unit stands in any terrain, its rules are collected again and
  `suppressions` replaced, which drops the forced target `snapshotUnit` added for a pursuing summon. A Kagome Spirit in a
  Forest may then Attack anyone. Shown by a File Clause. Only `modifiers`, `damageNegation`, `eventHandlers` and
  `suppressions` are taken from the second run, so a `CheckModifier`, an Aura or a `MovDelta` gated on `self:terrain:` would do nothing.
- `module/engine/scheduler.mjs`, `terrainIntents` : ground with a chance waits for a die under `terrain:<type>:<then>`, and no caller
  rolls one (`scheduler-hooks.mjs#gatherRolls` asks only a Unit's handlers). So Eldritch's Stun and Poison ground's extra stage never
  happen: the log gets `terrainRollMissing`. The extra stage, had it been rolled, would only be a log line too. Read in the code, and
  the missing die seen by running `pendingRolls`, not pressed in a Room.
- `module/engine/effect-applier.mjs` : `highestOnly` answers a stronger effect with the action `replace`, which `REPLACING_ACTIONS` does
  not hold, so the weaker one stays beside it. MOV Up is authored so. Run in Node: only `applyEffect` comes out, no `removeEffect`.
- `module/engine/summoning.mjs`, `freePanels` : takes `anchorPanel` for a summoner who is not on the board, then reads `self.level` and
  throws. Gilles's Horrors may outlive him, so one that splits after his body left would stop there. Run in Node, not in a Room.
- `module/engine/io.mjs`, `freeContractedServants` : a Servant with no time left when its Master dies is marked defeated by hand, past
  `defeat`. No Grail count, no skull, no partner's fall, no summons leaving.
- `module/engine/io.mjs`, `log` : the raw trail in the Combat's flag is written whole for every entry and never cut, so each write of a
  long War grows. The War's own record beside it keeps 200.
- `module/engine/fields.mjs`, `endField` : takes a closed field's effects off `game.actors` only. A summon's token is unlinked, so its own
  stay on it (`annotateFields` stops reading them).
- `module/engine/schedule.mjs`, `fireStrike` : a strike that throws is written to the console alone. The table saw it announced.
- `module/engine/combat-process.mjs`, `INTERRUPT_WINDOWS` : the state `injury`, which comes after the damage, opens the window called
  `beforeDamage`.
- `module/engine/attack.mjs`, `resolveAttack` : a Good Servant whose area catches a Civilian is refused after the budget, the costs and the
  clock are paid. The refusal is an error in English.
- `module/engine/attack.mjs`, `runPreemption` : Jack's first strike builds its attack by hand. It has no element, no buffs' grants and no
  `defenderFields`, so the one she strikes is offered no reaction ability, and `forcedReaction` and the refused reactions are not asked. The
  mark `isPreemption` it hands to `begin` is dropped there, and nothing reads it.
- `module/apps/ability-editor/editor.mjs`, `#effectIds` : the check reads the effects in a phase's `rules`, not those in its `effects` list. An entry just added, with no effect chosen, is saved with no word.
- `module/apps/setup-wizard.mjs`, `#basePreview` : any error while the Home Bases are planned is swallowed there; `#baseError` shows it as the engine wrote it, in English.
- `templates/actor/effect-row.hbs` : an effect in its last Turn (0 left) is drawn as `∞` on the sheet, since `{{#if remaining}}` takes 0 as nothing. The action bar says it ends this Turn.
- `templates/actor/overview.hbs`, a Master's Servants : one that is not on the board (`inZon` is null) is shown as outside the ZON. A distance of 0 is not shown.
- `tools/lib/content.mjs`, `compileCooldown` : a cooldown written as an object is copied by a list of six keys. Any other key is dropped before the model check runs, and nothing says so. Tried: `notARealKey` in a cooldown gave no problem and was gone. This is a Silent Drop waiting for the next new key.
- `tools/check-writes.mjs`, `WRITE` : it does not see `updateEmbeddedDocuments(`, `updateDocuments(` or `ChatMessage.create(`. Twenty-six files of `module/engine` write by those alone and are not on its list, though it prints that all writes are accounted for. Most are chat cards; `platforms` and `token-rotation` move and turn tokens.
- `tools/check-layers.mjs` : it sees `import … from` only, so an `import()` from the engine to the apps passes. `module/content` and `module/migration` are no layer to it and are not checked. `LAYERS` names two that do not exist, `canvas` and `regions`.
- `tools/check-doc-refs.mjs` : a chapter in a folder of `docs/` (`docs/adr/…`, `docs/files/…`) is not checked.

## Names that are shown too early

- `module/rules/targeting/resolve.mjs` : *"This Counter must include …"* says the attacker's board name, so a player who
  Counters a hidden Servant and misses it reads its True Name. Every other line there asks `shownNameOf`.
- `module/engine/public-identity.mjs`, `shownNameById` : asks `game.actors`, not `unitActor`. For a summon, whose token holds an
  actor of its own, it reads the world's copy: a name or a reveal changed on the token is not seen.
- `module/engine/optional-costs.mjs`, `spend`, and `module/engine/follow-up.mjs` : a card the whole table reads prints the
  ability's real name (`spec.source`), where every other line asks `shownAbility`. A concealed Servant is known by it.
- `module/engine/weak-point.mjs`, `offerWeakPoint` and `resolveWeakPoint` : the Heel's window and its roll's line name both Units by
  their own names. The object's window next to it asks `shownName`, and says why.
- `module/engine/platforms.mjs`, `announceDestruction` and the rescuer in `knockOff` : print `unit.name`, the actor's own, where the rest of the
  file asks `shownName`.
- `module/engine/attack.mjs`, `fireDamageStepStart` : a strip's line prints `defenderDoc.name`.
- `module/engine/teaching.mjs` : the public lines print the copied Skill's name, not its tag.
- `module/engine/attack.mjs`, `resolveNPCancellation` : the public card prints `cancellerDoc.name`, and the rest of it is English in the code.

## Two GMs at once

- `module/engine/seal-ends.mjs` and `module/engine/vision.mjs` ask `game.user.isGM`, so with an assistant GM connected both
  clients run them. A Skill Seal then posts two cards and starts a clock twice, and a first sighting fires twice.
  `isWarGM` in `module/engine/war.mjs` is the question the other files ask.
- `module/engine/vision.mjs` : the pairs it has claimed stay for as long as the page is open, so a new War with the same
  actors, begun without a reload, would not fire their first sighting again.
- `module/engine/modes.mjs`, `reconcileForcedModes` : asks `game.user.isGM` too, so a Mode that is forced on is said twice.
  And a change that comes while it runs is not looked at again, as the check-then-act lesson asks.
- `module/engine/concealment.mjs`, `teaching.mjs`, `opening-choice.mjs` and `feigned-defeat.mjs` : their listeners ask `game.user.isGM`,
  not `isWarGM`, so with two GMs here each does the work.
- `module/engine/movement-hooks.mjs`, `dropLeftFieldEffects` and `restoreReenteredFieldEffects` : `moveToken` fires on every client, and
  these two write with no gate at all. Their twin for terrain beside them asks `isWarGM`.

## Words written in the code, not in `lang/`

- `module/engine/optional-costs.mjs` : *"… spends 1 × …"* and *"… available"*. `module/engine/modes.mjs`, `announce` :
  *"… activated on … — a compulsion"*. `module/rules/budget.mjs`, `module/rules/movement.mjs` and
  `module/rules/targeting/resolve.mjs` : every refusal they give.
- `module/engine/concealment.mjs`, `runDiscoverChecks` : the card *"Discovered. … found …"*. `module/engine/attack-preflight.mjs` : most
  refusals. `module/engine/budget.mjs`, `rows` : the hint on half pips.
- `module/apps/chat/cards.mjs`, the Command Spell's press : `FGT | Command Spell refused:` and the raw reason, shown to the player.
- `module/apps/canvas/targeting-layer.mjs`, `reportNothingLegal` : `(+2 more)`.
- `module/apps/canvas/targeting-hud.mjs`, `module/apps/canvas/target-review.mjs` : `band 2`.
- `module/apps/actor-sheet/context.mjs`, `rankAmount` : `+1 grade`, `+1 rank`.
- `module/apps/ability-editor/editor.mjs`, `#phaseContext` : `(unrecognised)`, for the GM.
- `templates/chat/attack.hbs`, `templates/classic/chat/attack.hbs` : `magical`, `physical`, `Negated by`, `Shield absorbed`, `Damage breakdown`, `Waiting for the other player…`, `Rolls`, `Ladder`, `re-rolled:`, `CS`.
- `templates/hud/turn.hbs` : the badges `M` and `A`. `templates/apps/log-viewer.hbs`, `templates/apps/actor-purge.hbs` : an entry's kind and an actor's type are the code's own words.

## Figures that skip the cloak

- `module/engine/turn-report.mjs`, `endingLines`, and `module/engine/transform.mjs`, `leaveForm` : print Health as numbers. The other
  Health rows of the same report go through `cloakMark`.

## Asked of the wrong person

- `module/engine/platforms.mjs`, `askWhereToGo` : the choice a passed Agility Check earns opens on the client that runs the push, the
  GM's when a player is pushed. `chooseFor` would ask the Unit's player.

## An id where a name belongs

- `module/engine/effect-applier.mjs`, `findImmunity` : an effect that shuts out one kind of debuff is given as the reason by its id,
  `nvDebuffImmune`. `module/engine/skill-use.mjs` : `itemGrant`, `summonPlatform` and `enterDimension` name their row by content id.
- `module/apps/hud/action-bar.mjs`, a field's End slot refused : prints the field's id and the raw reason, though `nameOfField` is there and the platform's own refusal uses words.
- `templates/apps/actor-purge.hbs` : a row shows its side by id. `module/apps/actor-purge.mjs` has the names, for the filter.

## Sources that disagree

- `char_orig_sheets/` : the 48 Servants that stand both as `Copia de <name>.md` and in `by-class/` differ in 43 cases, by up to 53 places. The class copy is the later one and has rules the first lacks: Medea `5d12` for `5d20`, Nursery Rhyme `20%` for `40%`, Kiritsugu a third Passive, Penthesilea a note. In the packs 35 Servants name the first copy as their source and 17 the later. Which one rules is for the user to say, and those 35 may need another look.
- `README.md` : it links to `docs/plan-archive/`, which is gone. `tools/check-doc-refs.mjs` and `.graphifyignore` speak of it too.
