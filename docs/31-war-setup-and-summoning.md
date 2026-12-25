# 31 — War Setup and Summoning

## What it is

A **faction** is an id plus a display name, not a free-text label, because two units whose faction strings differ by a typo are enemies silently and irrecoverably (`module/rules/factions.mjs:9-12`). Alliances are symmetric and reflexive, enforced rather than trusted: a roster where red allies blue but blue does not ally red is someone's half-finished edit, and the safe reading refuses every enemy contract until both factions declare it (`module/rules/factions.mjs:14-18`).

A **container** is the unit of setup — not just a Servant, but the slot it will occupy. `ServantData.classContainer` has always recorded which container a Servant holds; nothing recorded that a war HAS containers or which faction owns them. The seven core classes always have a container each; beyond that, every further slot is an `EXTRA` — a catch-all for any Servant holding no core class (`module/rules/war-setup.mjs:10-15`).

Summoning splits into **prepare → re-roll → commit**, never one shot. Every line is shown before anything is written, with per-line GM re-roll (`module/engine/summon.mjs:8-16`). Contracts form during setup when a Master is paired with a Servant, and again mid-game when one unit claims another's allegiance.

**Conjuring** is different: when a Skill summons a summon (Medea's Warriors, the Sphinxes), that is the `summon` phase, and the conjured actor may expire on a schedule. Setup happens once; summoning happens repeatedly and lives under a different set of rules.

## Where it lives

| File | Role |
|---|---|
| `module/rules/factions.mjs` | Faction roster, normalization, alliance graph derivation |
| `module/rules/war-setup.mjs` | Container roster, candidate filtering, validation |
| `module/engine/war-setup.mjs` | Building the board: scene, home bases, summoning Masters and Servants |
| `module/engine/summon.mjs` | Preparing, rolling, and committing a summon; setup line resolution |
| `module/engine/contract.mjs` | Attempting a contract; applying conquest transfers |
| `module/rules/contract.mjs` | Legal contract checks, plan generation, outcome resolution |
| `module/rules/setup-rolls.mjs`, `module/rules/setup-rolls-normal.mjs` | What to roll and how to fold the results for Servants and Masters |
| `module/rules/summon-variant.mjs` | Resolving a summon-time coin flip (Semiramis's variant branch) |
| `module/engine/summoning.mjs` | Running the `summon` phase — conjuring mid-game summons |
| `module/rules/summons.mjs` | Detecting expired conjured summons by absolute tick |
| `module/apps/setup-wizard.mjs`, `module/apps/summon-dialog.mjs` | Setup UI |

## How it works

### Factions and alliances

`normalizeFactions` reads the stored roster, dropping malformed entries and filling defaults (`module/rules/factions.mjs:43-92`). Every faction carries an `id`, `name`, `color`, `userIds` (a list, because a Great Holy Grail War is "7 players cooperating as one Faction"), and `allies` (`module/rules/factions.mjs:22-28`). Alliances are symmetrized: if red allies blue, the normalizer adds red to blue's list (`module/rules/factions.mjs:84-89`).

`alliancesOf` produces the board snapshot's alliance map: faction id → every id it counts as an ally, including itself (`module/rules/factions.mjs:106-111`). Without the faction in its own list, a unit would be an enemy of its own side.

### War shape and containers

The war's **shape** decides what containers exist. The default is `perFaction` containers per faction, typically seven (the core classes in rulebook order), beyond which every further slot is `EXTRA` (`module/rules/war-setup.mjs:91-100`). Containers may be drawn randomly or filled with a fixed choice.

`candidatesFor` returns every catalogue entry that may fill a container: core classes match by membership (Semiramis is a candidate for both Caster and Assassin), and `EXTRA` matches the complement—any Servant holding no core class (`module/rules/war-setup.mjs:103-128`). An empty candidate list produces a validation error with a reason, not a silent skip (`module/rules/war-setup.mjs:130-154`).

**An area placed at summon** (Wallachia, #330 ruling 4) is an opening choice like Uncrowned Arms Mastership's: owed
at the War's build or a summon into a War under way, asked of the Servant's player as a panel pick, and the Turn
cannot end until it stands (`opening-choice.mjs`, Ch. 28).

**A Servant printed in two Classes draws by its seat** (#333 ruling 1). Vlad III's sheets open on a coin flip,
*"If Heads, Vlad III (Lancer) is summoned. If Tails, Vlad III (Berserker) is summoned"*. Seats are drawn by Class, so
the seat decides the form and no coin is flipped: a Lancer seat draws `vlad-lancer`, a Berserker seat `vlad-berserker`,
two Servants a War may both hold. The HGW and Grand Order notes follow from it: in Grand Order the GM picks the seat.

**A Beast is never drawn for a Grand Order War** (#328 ruling 1): *"The Servants in this folder cannot be summoned
in the Grand Order Full Campaign"*, the note in the `Beast/` sheets. `candidatesFor` and `drawPlan` take
`grandOrder`, skipping every entry of a `GRAND_ORDER_BARRED_CLASSES` Class, and `validateRoster` refuses one picked by
hand (`barredInGrandOrder`). **An Extra slot seats a Servant under its own Class**: `seatedContainer` keeps the slot
for a core slot and the Servant's authored `classContainer` for an Extra one, so a Beast reads "Beast" with the Beast
icon rather than "Extra", for which no image exists.

**The Chaldea Faction** (#362 readings 21, 29). The War Rule `chaldeaFaction` names one of the War's factions
(`choicesFrom: factions`, a select of the roster), read only while `grandOrder` holds. Three sheets print *"If X is
summoned in a Grand Order Holy Grail War on the Chaldea Faction, the multiplier of [the NP] begins at 4x instead of
3x"* (Gray, Lanceturia, Arthur): the damage block's `multiplier.grandOrderBase` replaces its `base` there
(`rules/count.mjs#multiplierOf`'s `chaldea`, asked of the attacker's own faction at the declaration). The cost and
the Cooldown stay as printed.

**A companion is never drawn alone** (#209 readings 1, 8, ruled 2026-10-14). `catalogueEntryOf` builds every catalogue row from the index entry `servantCatalogue` fetched (`system.servantClasses`, `system.classContainer`, `system.linkedGroup.summonTogether`), and marks a Servant summoned together with its partners whose slot is not one of its own classes as a *companion*: Castor, an Avenger who sits in his twin's Saber slot. `candidatesFor` skips a companion for every container, core and `EXTRA` alike, so the Dioscuri fill a Saber slot through Pollux and nothing else — never an Avenger slot, and not `EXTRA`, where an Avenger used to land — and drawing Pollux brings Castor in the same commit. The companion is a role of the relationship, not of a class: nothing else in the corpus changes slot. Both sheets author `classContainer: saber`, so both read "Saber" (or "Saber of" and the faction's name) to an enemy until `identityRevealed`, with the Saber class image as their token. **`classContainer` is seeded-then-owned** (`content/authored-fields.mjs`): content sync does not rewrite it on a Servant already in the world, so a pair summoned before #218 keeps "avenger" until it is re-summoned or edited (`servantClasses` is pack-owned and does update); a fresh pair comes from war setup, which writes the slot to both.

### Building the board

`commitWar` builds the whole war in a sequence where nothing is written until its line is logged (`module/engine/war-setup.mjs:280`). The Combat is created second, not last—the log lives on it and records the steps that precede it (`module/engine/war-setup.mjs:265-276`). The war's shape is written BEFORE the summon loop, because every path downstream reads `warRuleset()` from the Combat (`module/engine/war-setup.mjs:313-326`).

Home bases are painted as Foundry Regions with grid shapes, one per faction, tagged with `homeBase` behaviour and the faction id (`module/engine/war-setup.mjs:101-157`). Existing home-base Regions are deleted first so setting up twice on one scene leaves no stale bases (`module/engine/war-setup.mjs:126-130`).

For each container, `createMasterFor` rolls the Master's setup lines (Health, Agility, Luck, Rank, Command Spells, Base Attack MAG) off the plan returned by `plansFor(ruleset).master` (`module/engine/war-setup.mjs:213-263`). A Normal Master's ZON is looked up by container class; an Advanced Master takes the template's 2 (`module/engine/war-setup.mjs:191-193`).

`prepareSummon` readies a Servant, rolls setup lines (Health, Agility, Luck), and returns the plan WITHOUT writing (`module/engine/summon.mjs:88-108`). **The plan is the Servant's own ruleset's**, read off its pack (`rulesetOfPack`), not the match's: the wizard rolls before its war's Combat exists, so `warRuleset()` read the world setting or the previous war, and a Normal war set up in an Advanced world rolled its Servants on the Advanced plan, Health flat and Agility 1d2 (found live 2026-10-18; `test/unit/summon-plan-ruleset.test.mjs`). A Normal Lancer rolls Max Luck as `−2 + 1d20`; a rolled 1 is floored at 0 (ruled 2026-10-18: the plan line's `min`, applied by `resolveSetupPlan`). `commitSummon` creates the actor, applies setup line values (a Servant that cannot be damaged gets no Health at all, #180) and grants, and sets the Master and faction (`module/engine/summon.mjs:170-274`). Partners (linked groups marked `summonTogether`) are summoned in the same commit, cross-linking their `memberIds` (`module/engine/summon.mjs:250-271`).

`commitWar` then **seats the Servants summoned with the drawn one** (`seatPartners`, §46.4-D3): `commitSummon` brings the second twin with no Master and no faction, and the wizard used to write the faction, the Contract and the token of the drawn Servant alone, so the second twin of every war-setup pair stood on no side, under no Master and off the board. The partner takes the slot's faction and `classContainer`, and a Contract to the slot's Master through `setContract`; a Servant summoned alone has no `memberIds` and seats nobody.

Tokens are deployed into home bases, Servant then Master, picked from the base's free panels (`module/engine/war-setup.mjs:393-454`). A Servant's partners are placed before its Master, each on the free panel nearest it, so the Dioscuri start directly next to each other (the joint Noble Phantasm's condition) and well inside the leash of 2 (`deployTokens`). Then every opening choice falls due (`engine/opening-choice.mjs#markOpeningChoicesDue`), and a summon marks its own: Karna's Uncrowned Arms Mastership is set before play, on its owner's screen, free (Ch. 17, #206 reading 3).

**The new board is on screen before anything is built.** Activating a scene answers when the write is done; the canvas is
drawn after, and `currentWar()` and `currentBoard()` read the scene on the canvas. `commitWar` waits for it
(`engine/war-setup.mjs#boardDrawn`, 60 s, then it says so), so a slow client neither summons under no War's rules nor
looks for first sightings on the scene before.

### Building a War with no wizard

`fgt.api.warSetup.buildFromDraft({rules, factions, picks, slots})` (`module/engine/war-draft.mjs`) is for a caller that chose a
War somewhere else, on the GM's client. It opens on the world's defaults, refuses a rule or value the War Rules table does
not hold (`warRuleProblem`), makes the seven default slots per Faction, draws every one, and applies `picks`, by Faction id
and then by Servant content id, to the Servants who offer two Noble Phantasms. Then `commitWar`, `startCombat`, and
Foundry's pause is lifted, because a paused player's token does not move. It answers and never throws:

| Answer | Meaning |
|---|---|
| `{ok: true, combatId}` | the War has begun |
| `{ok: false, stage: "validate", message}` | refused, nothing was written |
| `{ok: false, stage: "write", message}` | it failed part-way, and a Scene, a Combat and some Actors may stand |

The wizard and this function share the opening draft (`openingDraft`), the draw (`drawContainer`) and the refusals with
their text (`draftRefusals`). Under "each Servant once per war" a draw can run out: a slot left empty because other
slots hold every Servant of its Class is refused as `noneLeft`, before anything is written.

`slots` fills an Advanced War in: by Faction id, that side's slots in order, each `{classContainer, contentId, essenceId,
paramPlus}`. One with a `contentId` is fixed, one without is drawn, and a Faction left out has the seven default ones. A
`+` sent for a Master who is not High Rank is dropped. A fixed Servant must be one its slot could draw (`wrongSlot`), for
the wizard too. A legion opens with one body in the Home Base and nobody moves a setup roll: only the wizard asks those.

**Test Servants** (content id `test-…`) fill no slot of a War, drawn or picked (ruled 2026-12-25): `catalogueEntryOf` marks
them and `candidatesFor` leaves them out. The summon dialog still offers them, which is where they are pressed.

**`lobby-manifest.json`** is what a page with no `game` reads to offer those choices: every War Rule with its label,
options, range, default and lock, both rosters with their Classes, the slots each Servant fits and its
Noble Phantasm choices, and the Master Essences with their limits. `npm run build` writes it
at the root (`tools/build-lobby-manifest.mjs`); git does not hold it, and the release workflow builds and ships it.

### Summon variants

A summon-time coin flip may change a Servant's shape. `resolveSummonVariant` takes the `system.summonVariant` spec and the `1d2` result (1 = heads = `heads` branch, 2 = tails = `tails` branch) and returns the branch id and its `overrides`—a system-shaped patch applied at commit (`module/rules/summon-variant.mjs:42-47`). Semiramis's Range, normal-attack component and Sustainability depend on which branch she rolled (`module/rules/summon-variant.mjs:8-14`). The branch does not attach or detach Items; conditions on Items are gated by `self:variant:<id>` instead (`module/rules/summon-variant.mjs:31-36`).

### Conjured summons

`summonPhase` runs the `summon` phase. If `spec.contentIds` is set, all are summoned in order (Raikou's clones); otherwise, `countRoll` decides how many, and `typeRoll` per summoned unit decides what, with optional "your choice" entries (`module/engine/summoning.mjs:35-80`). Placement picks free panels from a named area around the conjurer. A summon larger than one panel is placed by its top-left panel, and `freePanels` requires its WHOLE footprint to be free, on the board, and on the platform it is bound to (`boundToPlatform`); *"directly next to her"* is measured from the footprint's nearest panel, so a 3x3 Bašmu never covers Semiramis ([Ch. 46 §46.4-BM](46-roster-re-audit.md)).

`expiredSummonIds` detects which conjured summons have outstayed their welcome: those with `kind: "summon"` and `expiresAt <= tick` (`module/rules/summons.mjs:40-46`). The expiry is an absolute tick, not a countdown, so it survives the unit's creation and never fails to fire (`module/rules/summons.mjs:20-22`).

### Contracts at setup

`setContract` pairs a Master with a Servant during setup, and the engine layer ensures `Servant.masterId` and `Master.servantIds` stay reciprocal (`module/engine/war-setup.mjs:373-377`).

Mid-game, `attemptContract` rolls what the plan asks for. Allied contracts to already-contracted Servants are automatic; enemy contracts depend on Independent Action rank. One failure decides the attempt, but all rolls are kept for the log (`module/engine/contract.mjs:53-74`). `conquestIntents` applies the automatic contract when a Master dies, freeing its Servants **and** contracting them to the killer in one batch so no intermediate Free state is observable (`module/engine/contract.mjs:88-105`, `module/rules/contract.mjs:179-196`).

**A legion at war setup (#226).** A Servant with `linkedGroup.legion` gets a "*Hassans* in the Home Base"
field (1 to `openingMax`) on its card, and a ±3 on its Agility and Luck lines when one of its abilities grants a
`RollAdjustment` outside combat. `commitWar` makes the summoned Servant body 1 (`engine/legion.mjs#startLegion`) and
the rest of the opening count clones of it, seated and placed beside it like a summoned partner. From Round 2 each
Round's start offers its Master's player free panels to deploy more (Ch. 32).

**An Item on a summon die (#230).** A Servant's `summonItems` adds a line per Item to the summon plan, shown and
re-rollable like the rest; `commitSummon` grants the Item on a listed face (`setup-rolls.mjs#summonItemsGranted`).
Arturia arrives with [Avalon] on an 8 of a d8.

**Abilities on a summon coin and dice (#347).** A Servant's `summonGrants` adds a line per spec to the summon plan
(`rules/summon-grants.mjs#grantLine`): a coin picks how many dice (`coin: {heads, tails}`), each face names an ability
key, and `choose` is the face that lets the player pick. `engine/summon.mjs#rollGrant` flips and rolls; with
`rerollDoubles` a die showing a face another already shows rolls again until it differs, the choosing face excepted
(rulings 1, 14). The line shows *"Heads: 3, 5 (rolled again: 3) → …"* and is re-rollable whole. `commitSummon` writes
what it gave to `system.summonGranted` (`{coin, dice, rerolled, keys, picks}`); each owed pick is an opening choice
(`engine/opening-choice.mjs#pickGrant`, `grant:<id>` in `openingChoices.due`), one per choosing face, among the faces
not yet held. An ability naming a face (`summonGrant`) is his only once a die or a pick gave it
(`summon-grants.mjs#grantHeld`, read by `rules/form.mjs#keptByForm` and `heldNow`, the door every reader of his
abilities passes). Rama's Vishnu Bhuja: five Noble Phantasms, each with its Normal Attack. **The War's start asks
every opening choice still owed** (`combatStart`): a custom War deploys no token, and a token placed by hand before
the start was never asked (found live, #347).

**A summon killed has disappeared** (#247 reading 11). Both doors a summon leaves by, its stay running out and its defeat with a living summoner, go through `io.mjs#rememberDeparture`: the summoner's `fieldSummonStats` (Health full if killed, suppressed rules kept) and the `countFrom: destroyed` cooldown. A killed Jabberwock started no cooldown before. **A summon's guard is authored on its statblock**: the Jabberwock carries the Trump Soldier's `TargetabilityModifier` word for word (D2).

## Invariants & edge cases

**A summon's panels can be its owner's pick, and it can leave with its summoner** (#193 readings 13, 15). `placement.chooser: owner` asks the owner, through `askOwner` and the `pickPanels` prompt, for one panel per summon among the free ones; a cancel places the rest. `leavesWithSummoner: true` dismisses the summon when `io.defeat` writes its summoner's defeat, and a card says who went (`defeat-card.mjs#postLeftWithSummonerCard`, *"2 × Horror, Elder Horror leave the field with Saber."*, public names, a summon already fallen left out). The dismissal wrote only a log entry until #260 pressed it live. `dismissSummon` deletes tokens by scene query and then the WORLD actor: `resolve` prefers an unlinked token's synthetic actor, and deleting that left the world actor behind. The card names the dice and who came, and the type choice lists names.

**A cap, a placement within Range, a grant per so many, and a tally of the fallen** (Avicebron, #394). A summon
phase's `maxOnField` caps how many of its kinds stand on the field at once: a roll past it summons up to it and the
card names how many the cap took (*"There can only be a maximum of 30 Golems on the field"*). `placement.withinRange`
offers the summoner's Range at the use, a buff included. `grantsResource: {resource, per}` pays the summoner one per
`per` actually created, rounded down (Construction, *"1 for every 3 Golems created"*). A summon's `felledTally:
{counter, every, pays}` counts it on its summoner when an enemy fells it, pays every `every`th and carries the rest
(`engine/io.mjs#tallyFelledSummon`); a summon dismissed with its summoner is not felled and counts none. A summon may
count on the budget at a weight of its own (`unitWeight`, Ch. 19).

**A copy inherits the authored stat, and leaves with the mode that made it** (#195). A scalar `inherit` reads `summoner._source.system[stat]`: Raikou's copies took MOV 9, her Riding +5 included, where the sheet gives them her 4. `leavesWithMode: <slug>` dismisses a summon when its summoner's mode with that slug switches off, whatever ended it (`scheduler-hooks.mjs#onModeEnded`). `lastOfSummonGroup` counts only summons not defeated: a defeated body stays a Turn, until `clearBody`, and counted it kept the last copy standing from being the last.

1. **Factions must be symmetric.** If red allies blue, blue must ally red. `normalizeFactions` enforces this (`module/rules/factions.mjs:84-89`).

2. **A faction's id never changes.** The name is free to change; the id is what every actor stores and must remain stable (`module/rules/factions.mjs:124-149`).

3. **Nothing is written until commit.** `prepareSummon` and `reviseSummon` leave the world untouched; `commitSummon` is the write point (`module/engine/summon.mjs:104`, `module/engine/summon.mjs:170`).

4. **Setup rolls lock at match start.** The plan's confirm step carries `locksAtMatchStart` (`module/rules/setup-rolls.mjs:374`). A `summonedAt` stamp was written on every summon and read by nothing, so it guarded nothing; it is gone (#104).

5. **A summon variant's `overrides` are applied at commit, not rolled.** The coin flip decides the branch; the branch's fields are written as-is (`module/rules/summon-variant.mjs:42-47`).

6. **Conquest contracts are atomic.** Freeing and contracting are one descriptor list so no intermediate Free state exists (`module/rules/contract.mjs:188-191`).

7. **The war's Region is the War's, like every War Rule.** The wizard writes it onto the War at commit; the summon dialog asks for it and `setWarRegion` writes it onto the current War, never onto the world (`module/engine/summon.mjs#setWarRegion`). A War holding `region: null` was set up in no Region and is never read through to the world's default. **The dialog's Region list is `Object.keys(REGION_ADJACENCY)`** (`module/apps/summon-dialog.mjs`), so a Region a Servant is from but the graph does not hold cannot be chosen there: Quetzalcoatl's `centralAmerica` and `southAmerica` and Anastasia's `russia` were missing, and a war giving either her +1 rank could be made only by typing the exact id into the wizard's free-text field (#121). `test/unit/environment-rest.test.mjs` holds every `region` id in `packs/_source/servants` to being a key of the graph.

## War Rules and several Wars at once

A world holds several **Wars**, each bound to its board scene and played at the same time (`CONTEXT.md`). Every choice that shapes a War is a **War Rule** (`module/domain/war-rules.mjs`, 26 rules and the Faction roster): the war type, ruleset, ◈, board size, difficulty, Region, Grail threshold, draw policy, Master mode, the three Round gates, the three timeouts, Conquest, Grand Order, Master Protection, Riding Attack lines, the ranged minimum, Discover attempts, closed information, Counter chains, and the Classic or Revised text of three shared Skills.

1. **Each War holds its own.** `MatchData` declares one field per rule, built from the table. `warRule(key)` (`module/engine/war.mjs`) is the one reader: the War of the scene this client is looking at, else a War from before the move (bound to no scene), else the world's default when there is no War at all. `test/unit/war-rules-readers.test.mjs` fails any other reader of these world settings, and any reader of `game.combat` or `game.combats.active`.
2. **The world settings are defaults for a new War.** Hidden from the settings window; edited in the "Defaults for new Wars" menu (`WarRulesApp.Defaults`). Changing one changes no War in play, so they carry no mid-match lock.
3. **The wizard writes every rule and its own roster.** The War tab shows eight rules in its grid and the rest under "Rules of this War" (the `fgt-war-rule-fields` partial); the Factions tab edits the new War's roster, seeded from the world's default roster; the Confirm tab names every War Rule. `commitWar` binds the War to its scene and writes every rule, `turnsPerRound` included (once dropped), the roster, and each Unit's `warId`.
4. **A second War is built on another scene while the first runs.** The wizard locks only when the chosen scene already holds a started War. With another War in play the new scene is viewed, not activated, so the other table's players stay where they are.
5. **The War rules window edits one War.** Opened from the turn panel's scale button (GM only), it edits the War of the scene on screen; a `locked` rule is disabled with its reason once that War has started, and `setWarRules` refuses it out loud if pressed.
6. **Each War is run by its own GM client** (ruled 2026-10-18). The engine reads the board off `canvas`, so a press resolves on the GM looking at its War's scene (`gmForWar`, `docs/38-authority.md`).
7. **Schema 3 migrates a world from before.** Every War gets the world's values for the rules it never stored, keeps the five it did (a Region of none reads through to the world's, as the board did), and is bound to the scene most of its Units stand on (`module/migration/migrations.mjs`).
8. **Classic or Revised** (#260 reading 3, ruled 2026-10-20). The game's author is testing new wordings of Mad Enhancement, Divinity and Presence Concealment (`CONTEXT.md`, *Classic and Revised*). One War Rule each — `madEnhancementRevision`, `divinityRevision`, `presenceConcealmentRevision` — with three choices: **Revised** (the default for a new War), **Classic**, and **As printed**, which lets each sheet's own text stand. Every bearer follows the War's pick, whatever its sheet prints (3b). They lock once the War has started (3e): Revised Mad Enhancement starts a clock at a Master's death that a later switch could not take back. A War that never stored them — every War from before 2026-10-20 — reads **As printed** and plays on as it began: the spec's `legacy` value is the DataModel's initial (`module/data/misc.mjs`) and `warRule` falls to it too, while `commitWar` writes the world's default for a new War. The board carries the three as `board.rules.revisions` by Skill slug; `domain/revisions.mjs#revisionOf` is the one reader of "which text does this bearer play", and `engine/war.mjs#itemRevision` its door for the engine. What each Revised text changes, and its reader:

   | Skill | Revised | Reader |
   |---|---|---|
   | Mad Enhancement | clause 5: the mode locks when the Master falls and Sustainability loses 1 more at every Turn's end, no 2◈ at the death | `rules/relationships.mjs#onMasterDefeated` writes `sustainabilityDecay`; `engine/scheduler.mjs#checkRemovals` reads it |
   | Mad Enhancement | clause 7: Skill Seal ends it at once, unless the bearer's own sheet makes it unsealable (`unsealable`, Gilles) or its Master has fallen | `engine/seal-ends.mjs` |
   | Divinity | the flat bonus is Fixed Divine Damage, outside the Injury count (`FlatDamage.fixedUnder: revised`) | `rules/damage/pipeline.mjs` stage 7 |
   | Presence Concealment | clause 8: Skill Seal ends it at once | `engine/seal-ends.mjs` |

   A bearer says what its sheet prints with `printedRevision` on its reference (the templates default to `classic`); the sheet prints `descriptionRevised` when the War plays Revised (3f, `engine/war.mjs#descriptionFor`). `divinity-fixed` was folded into `divinity`, and Hundred-Faced Hassan's `endsOnSkillSeal` is now his `printedRevision: revised`. Tests: `test/unit/revisions-260.test.mjs`.

## Traps and anti-patterns

**A wizard field that nothing writes.** The War tab's "Turns per Round" was edited, shown on the Confirm tab and dropped: `commitWar` wrote six of the draft's fields and `turnsPerRound` was not one, so a war set up at 8 played at the world's ◈ (found 2026-10-18). `commitWar` now walks `WAR_RULE_KEYS`, so a rule added to the table is written without a second list to forget it in.

**Masters' ZON was baked into Base Attack at setup.** A Normal Master's ZON is looked up by container class, and it was once added to the Master's Base Attack during `createMasterFor`, leaving an Advanced Master's 2 to flow through derivation. Every Servant's class-based ZON radius is then derived from Base Attack, so a Servant paired with a Normal Master started with raised ZON and every attack within it at +5d10. When a war switched rulesets mid-setup, Normal Masters already created carried an inflated Base Attack that did not survive a Servant re-summon (ruled out by the commit guard at `module/engine/summon.mjs:180-189`), and Servants re-rolled against the war's new ruleset ended up with mismatched ZON. **Write ZON on the Master, not Base Attack** (`module/engine/war-setup.mjs:257-259`) — it is a Master's own property and should not flow through to a Servant's derivation.

**The Servant's Region grant was baked into setup rolls.** `grantedSteps` on the sheet reported "Master granted +1" even when the Region granted it instead. The Region's effect on RANKS is recomputed live by `baseAttackFor`, so baking it in meant every rank moved twice — once at commit and once live. A Servant on a board without a recorded Region received the rolled value at commit and zero live, then the sheet's explainer blamed a Master who never granted it. **Partition the grants: write only the Master's steps to `grantedSteps`, and recompute the Region's effect live** (`module/engine/summon.mjs:605-612`).

## Open questions

- **Confirmed: the alliance graph is computed and never shown.** `alliancesOf` has exactly two
  consumers, both internal -- the board projection (`module/engine/board.mjs:312`) and the
  concealment rules (`module/rules/concealment.mjs:87`). **No file under `module/apps/` reads it**, so
  no sheet, HUD, tooltip or tracker surfaces it. Alliances therefore decide targeting relations that a
  player can observe only by their effects. Whether that is a UX gap or a deliberate fog is a design
  question, but it is not an accident of wiring: nothing was ever built to display it.

- **Answered (2026-10-18): the Region is the War's.** A world holds several Wars at once, so a Region held in a world setting became every War's. It lives on the War with the other War Rules; the world setting only seeds the next War.

- **Answered: it is not atomic, and it cannot be with this ordering.** `memberIds` is cross-linked
  after every partner exists, because that is *"the only moment every actor's id exists"* --
  content names partners by **content** id and this is where they resolve to **actor** ids
  (`module/engine/summon.mjs:242-265`). A failure between the creations and the cross-link would
  therefore leave real actors holding empty `memberIds`, which reads as a group whose members do not
  know each other. The recursion guard is sound (`withPartners: false` on the inner call, or twins
  would summon each other for ever), but there is no transaction around the two phases and Foundry
  offers none. Recovering would mean re-running the cross-link, not re-summoning.

- ~~When does `summonedAt` matter?~~ Answered by #104: it did not. Nothing read it, and it is deleted.

### What the wizard shows

The Factions tab names each faction's players (`playerNames`, from `userIds`), and the Confirm tab names the war type, ruleset, difficulty and Master setup mode by their labels, as the War tab does: both printed raw ids and keys before (found live 2026-10-18).

Each tab scrolls on its own when its content outgrows the window (`.fgt-setup__tab` is the flex child with `overflow-y: auto`, `styles/src/_apps.scss`). The part's `scrollable: [""]` alone only names the container for ApplicationV2's scroll restore; it gives the tab no height, so the Containers and Servants tabs ran past the window's bottom and could not be scrolled (found live 2026-10-18).

### The Master Essence draft (#241)

With `masterMode: essences` and the Advanced ruleset, each container's row offers its Master an Essence (Rank first)
and, for a Rank A or B one, the High Rank Master's `+` to one Parameter. `validateRoster` refuses a container with none
and a Faction over its limits: 1 A, 2 B, 2 C, 2 D, a lower Rank filling a higher slot (`rules/master-essence.mjs#fitsLimits`);
a custom war sets its own on the War tab. `createMasterFor` writes the Essence's Rank before the setup plan, so Base
Attack (MAG) follows, and embeds the Essence; `commitWar` copies it onto the Servant and starts the Servant full. Every
Master carries the Normal sheet's Magic Crest, a Damage Spell categorized as NP (readings 13, 14).

**A Servant summoned onto the board by an effect** (#347, #348). Rama's Curse of Separation brings Sita *"on a panel
directly next to himself (will be contracted to Rama's Master)"*: its success logs a `summonServantBeside` entry, and
`engine/summoning.mjs#summonServantBeside` runs the ordinary summon (`summonServant`: the setup rolls, full Health,
the Master's faction, no Command Spells) on a free panel next to him, his owner's pick, else the nearest free panel,
his owner's pick. His owner holds her; she acts from her side's next Turn (`arrivedTick`, Ch. 19). The card names
her, him, the Master, her Agility and her Luck.

**Summons on and around a panel, and summons that outlive their summoner** (#323). `placeSummonsAround` puts the first on
a named panel and the rest by it (a Horror's split, Substitution). The scheduler's `SummonAround` action counts its
summons with the Count module (`{of: board, requires, excludeSelf, standing}`) and places them round the Unit's panel;
`outlives` stamps `leavesWithSummoner: false`, so Gilles's Elder Horrors stay when he falls. A summon phase's
`countFactor` doubles its die (the Gigantic Horror). Every dismissal is logged under Ch. 37's `scheduler` kind: the old
`summonDismissed` kind threw, unhandled, at each one. `leavesWithSummoner` is seeded, then the world's
(`authored-fields.mjs#SEEDED_THEN_OWNED`): pack-owned, every load's content sync put `true` back over the stamp. A log
batch's lines are posted before what they bring runs (`applier.mjs`, the `log` case): the die that missed, then the
Elder Horrors; a Horror's defeat, then its split. A summon appears on its summoner's Level when it is bound to a
platform or its summoner stands in a pocket dimension (`summoning.mjs#summonLevelFor`): Gilles's Elder Horrors stay
inside the Storm Border he fell in.
