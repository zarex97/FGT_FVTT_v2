# 20 — Targeting: the eleven-step algorithm

## What it is

Targeting decides **which units are affected by an ability** and **why**. The `resolveTargets` function is pure — it takes an ability's declaration, the caster's state, and the board snapshot, and returns which units the area contains, which are filtered out, and why. Because it has no side effects, the canvas layer calls the real resolver repeatedly on every pointer move, so the preview showing the selected area is exactly what the attack will hit, and validation failures appear inline while the player is still aiming.

The algorithm is eleven steps plus two upfront checks. Each step narrows the survivor list, produces errors (refusals that make the placement illegal) or warnings (refusals that are suppressed by Command Spells), and drops units with human-readable reasons for the review dialog.

## Where it lives

| File | Role |
|---|---|
| `module/rules/targeting/resolve.mjs` | The eleven-step resolver; entry points `resolveTargets` and `validate` |
| `module/rules/targeting/shapes.mjs` | Axis 2 shape expansion (chapter 05 handles the primitives) |
| `module/rules/targeting/vocabulary.mjs` | Anchor and shape ids for the UI, paired with schematics and labels |
| `module/rules/targeting/facing.mjs` | Facing prerequisites: front-quadrant checks, path-clear |
| `module/engine/attack-preflight.mjs` | The gates a declaration passes before anything is spent or written, shared by `resolveAttack` and `performRidingAttack` (Ch. 19) |
| `module/rules/legality.mjs` | Rendering refusals for the UI (hard/overridable/confirm) |
| `module/apps/canvas/target-region.mjs` | Transient Region showing the area on the scene |
| `module/apps/canvas/target-review.mjs` | Confirmation dialog listing chosen, excluded, and damage preview; its button reads *Attack* for an attack and *Use* otherwise (§46.4-CM). For a `chosen` selection with two or more candidates it is where the pick is made: unticked checkboxes, *Use* disabled until between one and `count` are ticked, opened whatever the `targetingReview` setting says (#129) |

## How it works

### Pre-checks

**Step 0 — Caster placement.** The caster must have a panel on the board. An unplaced caster has no position from which to measure distance, so every range check would fail with no clear symptom (`module/rules/targeting/resolve.mjs:88-94`).

**Step 0b — Conditional anchor flattening.** Some abilities read "…*or if* a condition is met, a different area"; Nemo's Voyager of the Storm is one of two covering both. The anchor and shape swap together as a unit, resolved before expansion begins, because a predicate cannot describe two separate geometries (`module/rules/targeting/resolve.mjs:98-115`). Branches test in order and the first match wins.

### The eleven main steps

**1. Anchor** — Resolve where the area is placed from. Eleven anchor kinds: `self`, `targetUnit`, `withinRange` (free panel), `selfEdgeAdjacent` (direction choice), `fieldEdge`, `zone`, `movementPath`, `platform`, `global`, `sourceOfAttack`, and `primaryTarget` — the Unit the resolution this one follows was aimed at, by its whole footprint, which an aftermath hands in as `placement.primaryTargetId` (Xiuhcoatl's splash since the user moved it onto the target, ruled 2026-10-02, #65). `movementPath` (with the `path` shape and `placement.path`) is how a Riding Attack's line goes through the survivor filters below (`rules/movement.mjs#ridingAttackPath`, Ch. 5): it used to bypass them as `pathTargets`, so a field's isolation, the cross-level rules and the targetability aura never applied to it (#114). Each computes a panel (or panel set) where the shape expands. An anchor's reach is its `range` (absolute), or the caster's own Range plus `rangeBonus` when it states no `range`, so an ability whose sheet gives it no Range of its own authors none and follows her buffs and penalties (Xiuhcoatl, #65). **`rangeWhen`** adds to either while its predicate holds of the caster (`resolve.mjs#conditionalRange`): Vlad III (Berserker)'s Bloodsucking is *"Range=1 ... If Mad Enhancement is Active, the Range of this Skill is increased by 1"*, `range: 1` and `rangeWhen: [{add: 1, predicate: [self:skillActive:madEnhancement]}]`, so it reaches 2 and Mad Enhancement's own Range +1 does not add again (#333 ruling 4). The build refuses an entry without a numeric `add` and a `predicate`. Range is measured from all panels a multi-panel unit occupies, not from a corner anchor alone (`module/rules/targeting/resolve.mjs:117-119`), and `targetUnit` measures it TO all panels of the target too: a 3x3 Bašmu or the 9x9 garden is in Range if any part of it is (§46.4-BT). **`alsoFrom: partner`** on a `targetUnit` anchor measures the Range from the caster's linked partner as well (`resolve.mjs#partnerPanelsOf`): the Dioscuri's joint Noble Phantasm is *"Range = 2"* from EITHER twin (#209 reading 6, ruled 2026-10-14), so Pollux may declare it at a foe only Castor is within 2 of, and the refusal for a foe out of both reaches reads as ever, "out of Range (2)". It mirrors `selection.alsoIncludes: partner`; the build refuses any other value and any other anchor (`tools/lib/content.mjs`), and a caster with no partner, or a defeated one, finds no second origin. The origin is the caster's own footprint **unless** the anchor names `originUnitId`: a bare Normal Attack by a rider whose mount replaces it (`attacksAsPlatform`) carries the mount there (`engine/attack.mjs#targetSpecFor`, from `rules/platforms.mjs#attackSourceOf`), so a target 2 panels from the far side of a 2x2 mount is in Range though it is 3 from her own panel; what she casts herself carries no origin and measures from her panel (#171). A platform with Health to lose is attackable like any Unit; one without stays excluded as "a platform" (§46.4-BS).

**`selfEdgeAdjacent` from a caster on several panels** sits flush against her whole side, not against her top-left corner (#198 reading 3). Along that side the block covers as much of her edge as it can and, among those placements, sits nearest the middle (`shapes.mjs#edgeOffsets`): a 3x3 beside Kingprotea at 1x1 or 3x3 has one placement a side, at 2x2 or 4x4 two. The second is offered as `placement.shift`, so the picker shows eight ghosts where it showed four.

**2. Shape** — Expand the area around the anchor. Thirteen shape kinds delegate to domain primitives (`chebyshevRadius`, `attackRange`, `rect`, `line`, `zone`) or targeting-specific constructors (`orientedRect` for direction-based placement). **A conditional anchor asks the caster** (#187). Step 0b chose a branch against `placement.options`, which no caller ever passed, so every conditional anchor took its fallback: Beyond the Uncharted from the Golden Hind's deck buffed everyone within 2 of Drake, the ship and a grounded Master included, and missed Karna aboard. It now defaults to `rollOptionsFor({ attacker: caster })`. **A `platform` anchor finds the ship by content id too** (`platform-golden-hind`, the caster's own first): it matched the actor id only, so the branch found no ship and an empty zone. **A shape projected from a ship starts at its bow**: the middle of the front edge (`bowOf`), not the panel its owner stands on; from Drake at the stern the broadside had begun inside her own ship.

**2b. The Range wall** (ruled 2026-10-16, #234 readings 13, 16–18). An area placed `withinRange` keeps only the panels within that Range: *"Hits a 5x5 panel area within Arjuna's Range"* means every panel it affects is within Range, not only its anchor, and a panel beyond is not affected, as if a wall contained the area. The rule holds for every ability with this wording unless its sheet says otherwise. Each panel is measured as the anchor is (`resolve.mjs#withinAnchorRange`, the one measure both share: Chebyshev when the anchor says `metric: chebyshev`, the attack-range rule with its clipped corners otherwise, from any panel of the origin). It trims the one `panels` list `resolveTargets` returns, so the hits, the effects, the preview and the terrain a `zone: reuse` paints all stop at the same wall; a large Unit with any panel inside is still caught. Before it, only the anchor was measured: Brahmastra Kundala's 7x7 reached three panels past Range 5.

**The aiming session uses the board's unit** (#187). `pickPlacementFor` handed the targeting layer a bare snapshot, which carries no `platformId`, so a conditional anchor tested against it took its fallback while aiming even after the resolver was fixed. It hands the board's unit, and so does the preview's `previewContext`. **The preview counts a content Base Attack**: Golden Wild Hunt's base names `platform-golden-hind`, which stage 1 reads from `contentBaseAttack`; the resolution supplied it and the preview did not, so the broadside previewed at 117 and dealt 1341.

**The dark stays dark while aiming** (2026-12-24). The Unit picker paints a refused Unit red and says why on a click, but only a Unit whose token this viewer sees (`apps/canvas/seen-here.mjs#optionsShown`): it painted every enemy on the board, so aiming a Range 1 Attack told where all of them stood. A legal target is always offered, seen or not, because the rules let the use name it.

**A click on a Unit picks that Unit or nothing** (#187). The unit picker confirmed its focused option wherever the click landed, so Medea's Aero, clicked on Drake four panels away, hit Karna, the only legal target. A click on a legal Unit picks it, a click on an illegal one warns with that Unit's own exclusion (*"Francis Drake cannot be targeted: Francis Drake is out of Range (3)."*, *"Heracles cannot be targeted: directly below this platform, which cannot attack straight down"*) and keeps aiming, a click on no Unit keeps aiming, and Enter confirms the focused one. **An `orientedRect` may be `turnable`** (ruled 2026-10-05, #187 reading 6): Golden Wild Hunt's *"7x3 or 3x7 in the direction the Golden Hind is facing"* is 7 deep and 3 wide, or turned a quarter, 3 deep and 7 wide. `candidatePlacements` offers both, `{}` and `{ transverse: true }`; the anchor carries `transverse` and `shapes.mjs` swaps the sides. The canvas offers the two through the direction picker: hover, the arrow keys or R toggle, click or Enter confirm. `chebyshevRadius` around an anchor with a multi-panel footprint is the union of the discs around every panel of it: *"within 2 panels of the target"* from a 2x2 mount reaches 2 past each edge, the footprint-to-footprint rule Range already follows (§46.4-BT; #65). See chapter 05 for the geometry primitives (`module/rules/targeting/resolve.mjs:131-135`).

**3. Occupancy** — Include units whose footprint **intersects any panel** in the area. Multi-panel units (platforms, summons) count as "in range" if any of their panels touch the zone (`module/rules/targeting/resolve.mjs:136-143`).

**4. Relation filter** — Keep only units matching the declared relations: `ally`, `enemy`, `self`, or `neutral`, plus `civilian`, which admits a neutral Civilian and nothing else neutral: Mystic Eyes is *"used on an enemy Unit"* and its first tier is *"Humans (including Masters)"*, so it targets `[enemy, civilian]` (#188 reading 15). A Civilian has no Agility, so its Agility Check is against 0 and always fails (reading 17). The self-inclusion rule states: *"When a Skill affects 'all allied Units', the user is included."* An explicit `includeSelf: false` overrides this for damaging AoE Noble Phantasms (`module/rules/targeting/resolve.mjs:149-163`). Then four sub-filters apply: **4b compulsion** (narrowed to compelled targets for attacks only), **4b-ii forced target** (caster suppression overriding choice), **4c bounded field isolation** (two independent combats on either side); an [Anti-World] NP's tags reach it on the placement from the declaration path and on the spec from the aiming session, which validated every placement without them, so live the NP Doomsday Come admits found no legal target across it (#183), **4d cross-level protection** (platforms state who shoots in, out, and whether ground is reachable) (`module/rules/targeting/resolve.mjs:165-247`).

**`fieldEdge` measures from the nearest panel, a straight one before a diagonal on a tie** (#189). The Dendera Bulb reaches *"4 panels away from the border (if diagonal, 3)"*; a Unit four panels straight out from an edge is also four from the corner panel, and the first of the two in the list decided, so a straight shot was refused as a diagonal one.

**A worded refusal ends once** (#189). A resolver's own reason is a sentence, *"Anchor panel is 6 panels away; Range is 5."*, and `FGT.Legality.unknown` (*"Refused: {reason}."*) ends it again: every far anchor read *"Range is 5.."*. `rules/legality.mjs#presentRefusal` strips the trailing stop from the parameter and keeps the reason itself whole.

**5. Kind filter** — Exclude platforms and structures unless explicitly named. Structures that declare `destroyableBy` pass to step 8b-ii whoever the caster is, which refuses any other kind with *"destructible only by master"* (it said only *"a structure"*, #188); they were included if the caster matches (`module/rules/targeting/resolve.mjs:249-270`). A Bloodmark whose Fort stands is refused at step 8b-ii, *"a corner of an active field"*: once active, only Medusa's defeat ends the Fort (#188 reading 14).

**6. Attribute filter** — Run the ability's target predicate (e.g., "male", "has Divinity"). Then **6b parameter comparison**: aggregate counts like *"3+ Parameters one Rank lower than the caster"* that no predicate can express (`module/rules/targeting/resolve.mjs:272-295`).

**7. Visibility** — Concealment blocks *targeting* (direct selection) **for an Attack or an enemy Unit's Skill, and no more** (Presence Concealment clause 1), but an AoE still catches concealed units with a coin flip (`module/rules/targeting/resolve.mjs:297-307`). The step runs only for a chosen or counted selection, and it keeps a concealed Unit when the ability is not an Attack and the Unit is an ally of the caster: an allied Servant under Presence Concealment can be healed, guarded or buffed by a single-target Skill (Medea's Teachings of Circe, Kiritsugu's Scapegoat, Jack's Surgical Procedure, Scáthach's AR and Primordial Rune; Good God's Wisdom and Shadow of Longing once a chosen selection can be completed). Whether the use is an Attack is `limits.forAttack`, set by `targetSpecFor` from `classifyAbility`; a spec that does not say is an Attack, so a caller that never learned the flag is unchanged. A concealed enemy is still refused by any Skill, and a concealed ally by any Attack (#133, after §46.4-AK, which fixed the token-visibility half).

**An Empty Aim** (#381). An area Attack may be aimed where its user sees no Unit, and it may still catch a Unit they cannot see. A concealed non-friend is `unseen` on `resolveTargets`, asked of the caster and never the client, so a GM pressing for a side reads what that side reads. Legality reads only what is seen: nothing or a body passes (`emptyAim`, a warning), a visible Unit that cannot be hit refuses in its own words, even over a hidden one, and a placement refusal stays. A single-target Attack still refuses. `unitsShown` and the review dialog leave an `unseen` Unit out, and `chosenIds` never drops one, since it was never offered. With nobody in it, `declareProcesses` closes the use: paid in full, one line, a Combat Phase ended with no Unit hit, and `attackPerformed` fired, so an Enuma Elish ends the area its user stands in. An unseen Unit's card is closed to the attacker's side (`chat/surface.mjs#unseenCard`) until damage lands, so an Evade or Heads leaves no trace; no weak-point question or Command Spell offer reaches that side. An area Skill stays refused (#382).

**8. Protection** — Master-protection rules, targetability auras (Bašmu), destructibility limits, facing requirements, and path clarity. A Master whose guard is within 2 panels of it **and within the attacker's reach** cannot be targeted directly (case 1 of #181; for a pick among candidates, "within Range" is the guard being a candidate itself), but an AoE area can catch it incidentally (`module/rules/targeting/resolve.mjs:309-408`).

**9. Chooser** — Narrow by selection mode: `all`, `nearest` (sorted by distance, footprint to footprint: a Unit on several panels is as near as its nearest panel, the measure Range uses; anchor to anchor once put a 3x3 behind a 1x1 that was further away), `random` (seeded for replay), or `chosen` (player picks from candidates). `chosen` answers `needsChoice` with the `candidates` and no `units` until the placement carries `chosenIds`; the resolver's contract stays that. **The session supplies the choice (#129).** `validate()` -- the one projection every UI path calls -- settles a choice among one: when `needsChoice` survives with a single candidate it resolves again under that candidate's id, so limits stay in force, and the layer, HUD outline and preview all see the Unit. That is 21 of the 23 abilities that author `chosen`, which name their Unit with the anchor (`targetUnit`, `withinRange`, `fieldEdge` over a `unit` shape). Two or more candidates always ask: `reviewTargets` takes the candidates and `max: count`, whatever the `targetingReview` setting says, because a choice cannot be skipped. A choice that still survives to the engine is a refusal, not a run: `pendingChoiceErrors` gives `"Choose a target."` to `resolveAttack` (it throws) and `resolveSkillTargets` (`errors`), so a macro cannot pay a cost and resolve against nobody; the no-canvas `legacyPlacement` sends the targeted Unit as `chosenIds`. Then **9b attacker's narrowing**: the player can always hit fewer targets than the rules allow (`module/rules/targeting/resolve.mjs:410-464`).

**10. Limits** — Enforce `maxTargets`, `minTargets`, `requireUnitId` (Counters must catch their attacker), `requiresZon`, `requiresCasterIn/Out`, and `casterOutsideArea` (EMIYA cannot be in his own Caladbolg blast) (`module/rules/targeting/resolve.mjs:466-508`).

**11. Result** — Add the linked partner if specified, after limits. The partner is guaranteed included despite limits, because the clause names them by identity, not as bystanders caught by the area (`module/rules/targeting/resolve.mjs:510-533`).

**`selection.sameLegion` (#226).** Keeps only the other bodies of the caster's legion, not allies at large:
Librarian's and Expert's Passive 2 name *"other Hundred-Faced Hassans"*. A phase's own targeting is resolved with
`limits.forAttack: false` (§46.4-NO). Every target a resolver offers now carries `caughtByArea`, which Battle Retreat
reads to tell an AoE from a targeted Attack.

**An even block beside one panel (#230).** Excalibur's *"3x6 or 6x3 ... next to Arturia"*: a turnable
`orientedRect` offers both turns in every direction, and the 6-wide one, which cannot centre on a single panel, both of
its placements (`resolve.mjs#edgeShifts`, `shift` on `orientedRect`). Six ghost previews a side, cycled with Tab.

**A selection's `attributes` asks the whole target side (#230).** The filter tested a candidate against three facets
of its own (type, attribute, effect); it now adds every `target:` option `rollOptionsFor` emits, so a predicate written
in the grammar (`target:inHomeBase`, Avalon's pass) means what it says there.

**`selection.excludeAttacker`** (#249) drops the Unit the placement names as the source of the Attack being
answered (`placement.sourceUnitId`): Kawarimi's *"any other Unit ... except the AU"*. **PC.7 is judged per chosen
target**: an ability that picks one Unit among relations that are not only enemies passes the use gate while its
user is concealed, and `skill-use.mjs#resolveSkillTargets` drops the enemies it caught and refuses one it was aimed
at (#249 reading 14). No ability authored before Kawarimi changed behaviour.

## Invariants & edge cases

1. **Every filter drops via `drop(u, reason)`, so the review dialog lists why each excluded unit was excluded.** The reason is captured at the decision point, not reconstructed later (`module/rules/targeting/resolve.mjs:75-86`).

2. **Compulsion narrows only Attack resolutions.** Penthesilea's Howl of the War God buffs all allies in range; compulsion to attack a different enemy should not refuse the buff (`module/rules/targeting/resolve.mjs:180-181`).

3. **Bounded field isolation reads the attack's NP tags,** so Doomsday Come's exception (*"Anti-World or higher can cross the boundary"*) can fire. Without them, isolation would ask every question as if the attack were Normal (`module/rules/targeting/resolve.mjs:214-217`).

4. **Cross-level protection was documented and unit-tested but never called** until this chapter. The Hanging Gardens' Aerial Garden of Vanity hit units directly below it, measured live (`module/rules/targeting/resolve.mjs:228-233`). It also hit units standing on the garden itself, the *"above"* of its sheet; step 4e and `targeting.forbidAboard` refuse those (§46.4-BR).

5. **Master protection splits on `isChosen`.** A directly targeted Master is refused; an AoE that happens to catch a Master is allowed, because rule 4 (Ch. 32) describes exactly that scenario when it says the area "gets CAUGHT IN" the master (`module/rules/targeting/resolve.mjs:313-323`).

5a. **A defeated Unit is never a target.** A defeat leaves the token on the board, so the area catches it; step 4 drops it with the reason `defeated` and the review dialog lists it under NOT TARGETED. A forced target or compulsion that names a defeated Unit forces nothing (#168). Nor does a forced target that is no longer on the board, or a Kagome Spirit's prey that has left the field the Spirit is bound to (#180). Live, Asterios died, his body was cleared at the Turn's end, and his Famine refused Medea standing beside it, so it could attack nobody again. The pursuit's move half (`rules/movement.mjs#pursuitVerdict`) already lifted on both; step 4b-ii now agrees with it. Test: `test/unit/forced-target-gone.test.mjs`. **A pursuing Spirit's AREA attack is not narrowed** (ruled 2026-10-04): Kagome: Famine's 3×3 must contain its own enemy (`"the area must contain the Spirit's own enemy"` otherwise), and then hits every enemy in it. Decoy still narrows an area to its Unit: it says who may be targeted, a pursuit says what the Spirit must hit. **Fated Rivals is the third shape** (ruled 2026-10-14, #206 reading 2): an area Attack must catch Arjuna, and then hits everyone in it (`areaMustInclude`); one that misses him refuses each Unit as *"in an area without the rival this attacker is bound to"*. A single-target Attack may name Arjuna only, and a Skill that is not an Attack anybody (`compulsionNarrowing`, by `spec.limits.forAttack`). **The refusal names the reason to fix**: the summary *"No legal targets: X is …"* lists defeated Units last, since a fallen Unit in an area is no diagnosis (#206). Test: `test/unit/spirit-area-attack.test.mjs`.

6. **Damage preview runs the real pipeline with min/max dice rolls**, not an approximation. Because the resolver is pure, the preview reproduces exact damage ranges before the player commits (`module/rules/preview.mjs:2-9`). The context it runs is `previewContext` in `module/engine/attack.mjs`, built from the resolver's own attack: the ability's Rank, scale tags, Noble Phantasm category and element come from `attackIdentityOf`, which the resolution (`damageContext`) and the counterfactual call too, and a declared `damage.component` becomes the base through `declaredBase`, as in `baseSpecFor`. A preview that builds its own attack shows a different rule from the one that runs: it compared Magic Resistance against the caster's MAG instead of the Noble Phantasm's Rank, and previewed a MAG Noble Phantasm from the caster's Normal Attack (#124). `test/unit/preview-matches-resolution.test.mjs` holds the two together.

## Traps and anti-patterns

**Documenting and unit-testing a filter that nothing consumes.** Cross-level protection — whether a platform's shooter, platform interior, or ground target can be hit from another level — was documented on the schema, unit-tested with a full test suite, and then never called. Hanging Gardens' *Aerial Garden of Vanity* hit units directly underneath it, measured live in a game. The code path existed and was correct; it was simply dead (`module/rules/targeting/resolve.mjs:228-240`). **Documentation and tests are not substitutes for use.** A constraint that matters must be enforced where it is needed — here, where survivors are filtered (`module/rules/targeting/resolve.mjs:245`).

## Open questions

- **Confirmed by reading, and the ordering is deliberate.** The partner clause runs after the limit
  step (`module/rules/targeting/resolve.mjs:526-533`), skips anyone already chosen, and marks what it
  adds with `viaPartnerClause: true`. The reasoning is stated in situ: *"`maxTargets` bounds what the
  shape may catch; the partner is not something the shape caught, and letting a count limit cut her
  would make the clause depend on how many bystanders happened to be standing nearby."* A partner is
  guaranteed by identity and cannot be displaced by a crowd.

- **Still open.** A conditional anchor whose `shape` overrides the declaration's resolves once, and
  nothing re-runs it -- so the question is whether any caller resolves the same spec twice and
  expects the same answer. No such caller was found by reading, which is weak evidence of absence
  rather than proof. A regression test pinning one resolution against a re-resolution would settle
  it.

- **Ch. 32 rule 4 describes a Master "getting caught in" an AoE while a Servant guards them, triggering Cover.** The filtering gated on `isChosen` allows this scenario to reach the area, but whether Cover itself fires correctly has not been confirmed in a running world.

### The caster as a candidate (#204)

`candidatePlacements` offers the caster for a `targetUnit` anchor by the resolver's own reading,
`resolveIncludeSelf`: `relations` naming `ally` or `self` include her. Only an explicit `includeSelf` did, so Ár
could never be cast on Scáthach herself.

**A separating field is named by its Region** (#208 §46.4-MP). `engine/board.mjs` projects each field's `name`, and the
resolver's refusal reads *"separated by {name}"*; it printed the field's content id.

**Who an area spares** (#232). `selection.excludeOwnMaster` drops the caster's Master by contract (`masterId`),
never every Master; `selection.spares: [{contentId, alliesWithin}]` drops a named Unit and the allies standing
within N of it. Enki is the first: *"Proto Gil, his Master, Units with the 'Levitating' Attribute, Noah and all
Noah's allied Units within a 2 panel area of Noah are not affected"*. No Noah exists yet (reading 21); the
rule is in place for the day one does.

### Range from a deck, through its isolation, onto the ground (#351)

- **`anchor.fromPlatform`** measures Range from the whole footprint of the caster's own standing platform of that
  content, or from the caster when none stands: Karl Cannons' *"Range is calculated from the edge of Carolus"*, and
  Auctoritas's Usage 1 from the CPA's edge while it stands. The resolver, the Range wall and the placement overlay
  all ask `originPanels`.
- **`ignoresOutbound`** waives the caster's own platform's `outboundTargeting` for this ability: Karl Cannons fires
  off the Carolus, whose occupants cannot Attack out. **`groundOnly`** keeps only Units on the ground: the area
  *"directly under the Carolus"* never hits those aboard (reading 22).
- **`crossLevel.aoeCatchesAll`** (Ch. 27): an area Noble Phantasm that touches the deck reaches every Servant aboard,
  whatever its own area covers (step 3b, reading 17).
