# 22 — The damage pipeline: sixteen stages

## What it is

The system computes damage through a precondition gate and **sixteen strictly ordered stages**, each transforming the damage value through a specific rule category. The order is the mechanism — applying a multiplier at stage 4 instead of stage 3 silently produces the wrong number. Every number in the attack card is auditable: each stage records its contributions in a breakdown array, capturing the source of every modifier and why it was included or excluded (`module/rules/damage/pipeline.mjs:2-22`).

The pipeline is deterministic: every random value (Attack+/Attack−, crits) is rolled by the caller and passed into `ctx.rolls`, allowing the same computation to run in a pure rules layer without Foundry, in the targeting UI for speculative damage, and in chat with an identical result (`module/rules/damage/pipeline.mjs:5-9`).

## Where it lives

| File | Role |
|---|---|
| `module/rules/damage/pipeline.mjs` | The precondition gate and the sixteen stages, ordered and deterministic |
| `module/rules/damage/instances.mjs` | Expanding repeat/instances declarations into N damage specs |
| `module/rules/damage/dice-count.mjs` | Damage as a dice-count threshold (Nemo's Quickfire) |
| `module/rules/damage/riders.mjs` | Whether a resolved Damage Step fires its on-hit effects |
| `module/rules/explain.mjs` | Rendering the breakdown into displayable rows |
| `module/engine/shield.mjs` | A second Health pool between attack and target |

## How it works

### The precondition, then sixteen stages

Each stage runs in order, capturing what it changed into the `breakdown` array. Stages 0–16 are:

0. **Precondition** (`module/rules/damage/pipeline.mjs:153`): Early exits in fixed precedence — Substitution, Anti-Purge, invulnerable-by-nature, element-to-heal conversion, Freeze broken by Fire, Dragonblight, Reflect. Any match halts the pipeline.

   **The two element rules are one function, shared with damage that never runs the pipeline.** *"Any Fire damage removes Freeze with no damage or effects"* and *"Burn, Poison and Curse damage is converted to healing by Flame Heal, Poison Heal and Curse Heal"* are `elementalEarlyExit(defender, element)` (`module/rules/damage/pipeline.mjs`), which stage 0 asks and so does the applier for a **bare** damage intent — one with an `element` and no `breakdown`: a field's `Damage` action (Piedra Del Sol's *"50 Fire damage"*) and the terrain's Burning toll. `engine/applier.mjs#resolveElements` runs before the batch is planned and replaces such an intent with a heal, or with `removeEffect(freeze)` and no damage. Before #154 a bare damage intent carried no element and nothing read one, so a Frozen enemy in the stone took the 50 and stayed Frozen. Two readers of "what does a damage of element X do" would drift (Ch. 46 §46.3), so there is one. Periodic effect ticks keep their own authored `healConversion`. **An attack that breaks Freeze removes it** (#258): the pipeline raises `flags.removeFreeze` (Fire here, 150 or more at stage 16, Crystalfreeze too there) and `engine/attack.mjs#frozenBrokenBy` writes the removal with the damage; nothing read the flag before, so a Unit stayed Frozen after the hit that broke it. A Fire hit on Freeze lands none of the attack's own effects, *"no damage or effects"*; its `damageTaken` still fires, so Soaked is used up by the same Fire (§46.4-SF).

1. **Base** (line 194): Select base attacks and their multipliers. `diceTotal` (Quickfire's counted dice), `fixedValue` (Barrel Bombing's flat 150; with `dividedAmong: targets`, Strike Air's *"300 damage divided by the number of affected Units"*: the Units the declaration was aimed at, `attack.targetCount`, rounded down, and the row reads "300 ÷ 3 Units", #336 ruling 4), or sources from the ability's own damage block, through one reader (`damageBaseOf`, `module/rules/damage/instances.mjs`): `base` when the block states one (`base: { sources: [...] }`, the long spelling), otherwise the block's own `sources: [...]` (the short one, which an aftermath has always used), otherwise one source built from `component`, and failing all three the Normal Attack's. The resolution, the card, the actor-sheet preview and the NP ranking all read it, so they cannot disagree. Every damage key is read off the block the resolution is under, through `damageBlockFor` in `engine/attack.mjs`: the aftermath's own block for a splash, otherwise the primary's resolved for whichever `branches` entry fires — so an aftermath's element fraction, Magic Resistance flag, multiplier, flat bonus and Total Damage modifiers are its own and never the primary's (#136). A block that declares both `base` and `sources`, or a key that is not in `DAMAGE_BLOCK_KEYS`, is refused by `validate:content`: the top-level `sources` of Xiuhcoatl's primary was dropped for `component: str`, so she dealt 500 where her sheet says 1000, and `damage` is one untyped `ObjectField` that no Silent Drop guard could see into (#135).

2. **Crit** (line 295): Apply Attack+/Attack−. The die that decided it is noted on the stage with what moved the chance, *"1d100 = 61 vs 50% → no Crit"*, *"(Glam Sight: Fairy Eyes −5%)"* (`ctx.crit.roll`, `modifiers`; #359: the Crit was decided on no card). The `5d10` roll is applied to Base Attack **before** the multiplier, per the author's reference calculation placing it inside the bracket `[(200+35)×4×2+100]×…` — applying it after gives the wrong total.

1a. **A range-banded Normal Attack re-sources its base** (`rules/normal-attack.mjs#normalAttackAt`, #189). A band that names only a component, as the Sphinx Wehem-Mesut's `{from: 2, component: mag}`, takes its base from that component; it fell back to the flat STR sources, so the swing was labelled MAG and dealt as STR and Magic Resistance never saw it. Stage 11 names an attacker with no MAG Rank as such, where it read *"attack null"*. **No MAG Rank is never "up to" a Rank** (ruled 2026-10-06, #189 reading 19): Magic Resistance cuts such an attacker's MAG by its percentage and never negates it.

1b. **Stage 1 says which base it added up** (`stage1Base`, #209 reading 3, ruled 2026-10-14). Every later stage's predicate also sees `attack:usesBase:<component>` for each source with a factor above 0, derived from the sources just summed and added to a COPY of the option set (never the caller's). `attack:component` is what the attack *counts as*; `usesBase` is what it *adds up*, and the two differ for Mana Burst, which sums BA(STR) + BA(MAG) and declares `component: str` so that "not affected by Magic Resistance" is stated once. Mad Enhancement's *"halved for Attacks which use Base Attack (MAG)"* reads `usesBase`: Castor's Mana Burst gets +25% where his Normal Attack and Noble Phantasm get +55%. The ticket said 27.5; the template halves with `magnitudeRoundTo: 5` (floor to a multiple of 5, Kingprotea's 85 is 40 on her sheet), and one rounding for every bearer is the rule, so 55 halved is **25**. No other attack of a Mad Enhancement bearer changes: the only attacks whose base and component disagree are the four Mana Bursts, Hallowed Sea God's Sword and Xiuhcoatl, and of those only Castor's Mana Burst is held by a bearer that can use it under Mad Enhancement (Raikou's refuses it). The preview, the card and the counterfactual all run this pipeline, so they agree.

1c. **A joint attack combines two bags by concatenation** (`damage.modifierSources`, `activeMods`, #209 readings 5 and 10). The Dioscuri's Noble Phantasm adds the partner's whole modifier bag to the attacker's, at every stage that reads one, and **nothing is deduplicated**: two Divine Cores are +160, and a Guardians of Navigation that buffed both twins gives its Atk Up and NP DmUp twice (the author's own answer, Ch. 41 Q12; the breakdown labels the partner's lines "(Pollux)"). A Normal Attack by one twin carries only his own. Which Units join is one reader, `modifierSourceUnits`, and the Crit **Chance** asks it too (Ch. 13): the chance is rolled before this pipeline runs and read the attacker's `checkModifiers` alone until #221.
3. **Ability Multiplier** (line 349): The ability's declared multiplier and its conditional multipliers (text conditions, not buffs). The declared one may be sized by a Count: Excalibur Proto's `{base: 3, per: 0.5, count: {of: criteria}}`, read through `rules/count.mjs#multiplierOf` by the resolution (the declaration's criteria, off `state.attack.criteriaMet`), the preview (the criteria over every DU the aiming HUD and the review are drawing, the set the resolution counts) and the NP ranking (all of them: the ceiling is the weapon), #283. Conditional multipliers stated in the description land inside the bracket here; buff percentages land at stage 4. A Normal Attack carries its own (`normalAttack.conditionalMultipliers`, through `normalAttackAt` and `attackFacts`), because it has no damage block: Mesektet makes Ozymandias's Normal Attacks *"+100% against Dark"*, a ×2 of its own, not an Atk Up summed with his others. Mesektet's NP doubles inside the bracket too, before its +100, as the reference calculation does (ruled 2026-10-06, #189 readings 3 and 18). A conditional multiplier's `factor` may be sized by a Count read against the Process's DU (`conditionalFactor`): Nirmānnarati's *"increased by 100% plus 20% for every Mental Debuff (max. 10 times) on the DU"* is `{base: 2, per: 0.2, max: 4, zeroPaysNothing: true, count: {of: effects, side: target, volatility: mental}}`, ×(2 + 0.2n), absent with none (#372 reading 18); the NP ranking reads it at its `max`.

4. **Combined Percent** (line 384): The one additive bucket—Atk Up, Def Up, Dmg Cut, etc.—summed before application. *"If AU has 30% Atk Up and DU has 100% Def Up: (100+30−100)% = 30% damage."* The attack's own figure joins it too (`damage.dealtModifiers`, `attack.dealtModifiers`, row `attackDealt`): Rama's Sudarshana Normal Attack is *"Damage dealt is reduced by 30%"*, summed with his Atk Up, not a Total cut, which the same sheet reserves for Brahmastra's *"Total Damage dealt is reduced by 20%"* (#347 ruling 2e). It is no effect on the attacker, so a bypass of his buffs leaves it.

4.5. **Elements** (line 472): Element-based resistance and amplification. Run as a substage of stage 4, scaling damage by the element percent. Its card row reads **Element** (`rules/explain.mjs#BETWEEN_LABELS`); it read "Stage 4.5" on every attack carrying an element (#189).

5. **Component Amplification** (line 561): Component-scoped modifiers (STR-only, MAG-only). Applied separately to the physical and magical shares.

6. **Band** (line 588): Banded AoE multipliers (Nemo's *Triton's Conch*: 1.5× adjacent, 0.5× at range 2).

7. **Flat Attack Bonuses** (line 602): Flat +damage modifiers and flat +taken (Castor's Avenger increases all damage he takes). Elemental bonuses (Raikou's Lightning +40) are scaled through their element separately.

8. **Environment** (line 689): Board-state modifiers (terrain, field effects).

9. **ZON Penalty** (line 720): Zone-of-negation damage reduction.

10. **Luck: Increased Damage** (line 742): Luck checks that increase outgoing damage.

11. **Resistance** (line 763): Magic Resistance and physical Def scales the surviving damage multiplicatively. Applied as `1 + rank / 100` after both positive and negative modifiers sum. **Magic Resistance in rank mode compares against the attack's own Rank** (`ctx.attack.rank`): a Noble Phantasm is compared by its own Rank, Karna's Brahmastra (A+) against Quetzalcoatl's Magic Resistance A is halved (`−50% MAG (MR A < attack A+)`) whatever Karna's MAG is. Only an *unranked* attack (a Normal Attack) falls back to the attacker's MAG parameter, unless the Normal Attack states its own Rank: `normalAttack.attackRank`, which the Golden Hind authors as A+, its Noble Phantasm's Rank, because its sheet gives the ship no MAG Rank and at Drake's MAG E any Magic Resistance of E or better negated the swing outright (ruled 2026-10-05, #187 reading 8). It travels through the projection, `normalAttackAt` and `attackFacts` as `attackRank`. **Only the MAG share meets it** (ruled 2026-10-14, #206 reading 10): a combined base keeps each source's component, stage 3 splits the flat bonus in the same ratio, and this stage reads the MAG share alone, so Brahmastra Kundala's 175-of-325 meets Quetzalcoatl's Magic Resistance A as 1306 × 175/325 × 0.5, and a Rank that negates leaves the STR share standing. Every caller must therefore put the ability's Rank on the attack, and they do it through `attackIdentityOf` in `module/engine/attack.mjs` (the resolution, the counterfactual and the targeting preview); the preview once built none of it and read the caster's MAG, so a player aimed Brahmastra at her, read "negated", and the card dealt half (#124). **A damage block may halve what it meets** (`magicResistanceFactor`, ruled 2026-10-16, #234 reading 10): Agni Gandiva's *"effect of Magic Resistance is halved"* is `0.5`, so a Resistance that would negate takes half the MAG share and one that cuts a percent cuts half of it (Karna's C: −15%, not −30%). Damage only: Magic Resistance's cut to a debuff's inflict chance is untouched. It travels from the block through `buildAttackSpec` and is 1 everywhere else.

12. **Flat Reductions** (line 805): Dmg Cut and other flat defences.

13. **Luck: Reduced Damage** (line 860): Luck checks that reduce incoming damage.

14. **Block** (line 880): A reaction that reduces damage by 25% (or higher with Block Up / Strengthen Block). Base 25% is a flat percentage applied here, undiminished against Noble Phantasms.

15. **Total-Damage Modifiers** (line 919): Modifiers whose text explicitly says *"Total Damage"* — applied multiplicatively to the finished number, each independently. Its producers are Cover (Ch. 32), an ability's own Total Damage clauses (Drake's broadside), and a platform's area tier: a Unit caught aboard a platform by an enemy area takes the platform's `aoePassengerFactor` here — Quetz's *"50% Total Damage"* — with a breakdown row naming the platform (`rules/platforms.mjs#platformTierModifiers`, Ch. 27 *Cross-level targeting*, #138). **An element's "All Total ... Damage" cut is here too** (ruled 2026-10-14, #206 reading 6): `DamageModifier` with `modifierKey: elementTotalDefUp` and an `element` multiplies in at this stage on that element's share of the hit, so an Atk Up above cannot cancel it and a half-Fire attack loses half the cut. Mana Burst (Flames)'s Ward of Fire, Anastasia's swimsuit (water) and Soaked (fire) carry it (`ELEMENT_TOTAL_KEYS` in `rules/damage/pipeline.mjs`). **A Total cut read off the attack's Rank is here too** (#341): Siegfried's Armor of Fafnir, `AttackRankTier`, Andreias Amarantos's sibling. A non-NP Attack is read by its attacker's own Parameter for the damage type, STR damage by STR and MAG by MAG, never the Skill's Rank (ruling 2); a Noble Phantasm by its own Rank. At or under the threshold the hit is **nullified**: its Total is zeroed, `negatedBy` names the Armor and `negatedWhole` keeps stage 16 from adding Fixed damage after it, so Divinity's 40 is lost too (ruling 4). Above it, or with no Rank to read, the Total is cut by its percent (ruling 3), and Fixed damage is added after, uncut. A nullified hit keeps its riders (ruling 11: `ridersFire` refuses only Anti-Purge and Substitution).

**Every reduction on the defender can be bypassed from either side** (#341 ruling 6). `bypassesDefence` asks the attack's `ignoresDefensiveBuffs` (a successful Heel Attack) and the defender's `Defenceless` contributions (Armor of Fafnir from behind, `attack:cone:back`). Either takes stage 4's reducing bucket, Magic Resistance, the flat reductions, the stage-15 tiers and **Invuln** at stage 16, which it once left standing for the Heel. Block, a reaction, and the stage-0 negations stay.

16. **Absorption and Clamp** (line 959): Shields absorb damage before it reaches Health. Freeze and Crystalfreeze negate attacks under 150 damage. Invuln negates all non-NP damage and cuts an NP by 50%, both here (the NP half was claimed for stage 15 and never built: an NP met no Invuln until #243). Penetration's `invulnFactor` is how much of the negation survives, and it halves the NP cut too: 50% becomes 25% (#243 reading 11). Petrify defeats outright if damage exceeds 200 in one attack.

**Damage that is no Attack, through the defender's half only** (#330 ruling 27). `engine/attack.mjs#standaloneDamage`
runs `computeDamage` with `bypassModifiers: {attacker: true, defender: false}` and a flat `base.fixedValue`, no
crit, no reaction: Kazıklı Bey's *"not affected by any damage-modifying effects on Vlad"*. The DU's Dmg Cut, Battle
Continuation, Ward and Magic Resistance count; `ignoresDefUp` drops its Def Up, `pierce` its Invuln; an Anti-Purge
halts it at stage 0, and a Dmg Cut charge or a counted Invuln it touched is spent. `invulnNegates` lets a sheet that
says an Invuln *"will not take damage"* stop an NP whole, where stage 16 would halve it. Its callers are the
`strike` phase (Ch. 17) and a field's `Damage` (Ch. 28). Unlimited Blade Works' toll, worded the same, still skips
both sides (a bare intent).

### Audit trail capture

Every stage calls `begin(index)` on entry, records contributions via `contribute(source, value, note, side)`, and calls `end(index)` on exit. The `side` field (`"attacker"`, `"defender"`, or `null`) enables card visibility: viewers see only their own modifiers unless explicitly shared (`module/rules/damage/pipeline.mjs:1354-1375`, `module/rules/explain.mjs:48-79`). A stage with no contributions still appears in the breakdown, marked with `"—"`, so a reader can ask "was stage 9 even considered?" and get a truthful answer. An adjustment made after the pipeline — God Hand's *"survives at 1"* against an attack it has recorded, Underpower, a Command Spell's factor — is a `{stage, label, from, to}` row, and `explainDamage` renders it under its own label (#184); it had printed "Stage undefined".

Fixed damage bypasses stages 2–15 entirely and goes straight to stage 16 (`module/rules/damage/pipeline.mjs:91-95`). One-sided bypass (e.g., Nemo's Quickfire) zeroes its side's modifiers at collection points (stage 4, 4b, 7 for attacker; stage 4, 11, 12, 14 for defender) rather than skipping the stage, so the breakdown explains which modifiers were excluded.

**A dice count is one hit per success (#191 reading 10).** `computeDamageHits` runs the pipeline once per die that met the threshold, each with the 25 a success is worth: a Shield one hit empties is empty for the next and Health falls as they land, while the crit roll, the reaction and the Injury Roll are one for the attack (`exceededInjuryThreshold` reads the sum). Every other attack is one `computeDamage`. Stage 2 rolls no ±5d10 on a dice count or a flat `base.fixedValue`: Attack± is a Base Attack plus or minus the roll, and neither has one, so a crit has nothing to scale there either (#191 reading 14). Stage 9's ZON penalty is one roll per attack, passed to each hit as `base.zonLeft` and carried until spent. The 6d6 and every threshold modifier reach the card's Rolls through `rollRecords`.

**Stage 11 in dice mode takes a rolled die, rolled by the resolution.** A dice-mode Magic Resistance (the Normal Saber's *"reduced by 5d20; if NP, double the number of dice rolled"*) is rolled by `applyDamage` beside the negation dice (`rollMagicResistance`), only when the defender has one and the attack draws on MAG, doubled against a Noble Phantasm when `npDiceDoubled`; until 2026-11-15 nothing rolled it and the stage took 0, as stage 9 once did (`test/unit/magic-resistance-dice.test.mjs`).

**A ring's chance has one reader (#191).** `declaredChance` (`engine/attack.mjs`) states an effect's chance for both effect paths: a chance per panel, then a chance per ring off the `bandOf` map stage 6 reads, then the flat `chance`. The per-target ring map is `attack.bandOf`, not `bands`: the damage block's own `bands` list is spread over each Process's attack and replaced the map.

**Each damage instance resolves under its own block** (#195). A multi-instance ability fans out a Process per instance, and each carries its whole instance as `attack.instanceBlock`; `damageBlockFor` returns it. Dohatsu Tenshou's four sub-attacks read the ability's top-level block, which holds only `instances`, so none had its multiplier, element or MAG base. **A branch is chosen per target** (#206): the declaration resolved `damage.branches` once, with no defender in the options, and froze it on every Process, so Brahmastra's *"2x if any Parameter beats Karna's"* read 4x on Heracles while the preview showed 2x. Each target's instances are resolved with that target (`engine/attack.mjs`, `instancesFor`).

**An element the attacker's state grants is in the facts** (#195). `attackFacts` fills an element-less attack from the attacker's `AttackProperty element`/`elementFraction` (`withGrantedElement`), so the preview, the roll options and the resolution agree; an attack with its own element keeps it. An `elementDefUp`/`elementAtkUp` carries its `element` from `DamageModifier`, and stage 4b scales it by the attack's share: *"All Lightning damage taken is reduced by 50%"* takes 25% off a half-Lightning attack. A `Ward` on `attack:element:x` reduces the whole total and is not the shape for a damage-type resistance.

**One Attack Description** (CONTEXT.md). `describeAttack({ state, attacker, defender, board, ability })` returns the facts, the option set, the damage block, the identity and the `attack` object the pipeline reads. The resolution (`applyDamage`), the targeting preview (`previewContext`) and the counterfactual (`counterfactualDescription`) all call it; the preview and the counterfactual first declare the attack through `buildAttackSpec`, as a press does. `test/unit/attack-description.test.mjs` sweeps seven Servants' damage abilities and Normal Attacks for agreement, and fails if an element's share is written anywhere else.

**The preview spreads the instance too (#230).** A Process's attack is its declaration with one damage instance spread
over it, and the keys for how modifiers treat it (`bypassModifiers`, `modifierSources`, `totalModifiers`) live on the
instance. `attack.mjs#instancesAgainst` is the one reader of a defender's instances, for `declareProcesses` and
`previewContext` both: Strike Air previewed 375 and dealt 300 before it.

**An NP's Base Attack keeps what an item says it does not touch** (#247 reading 12). `BaseAttackModifier` with `exceptNP` records its change in `npBaseAttackOffset`, and stage 1 adds it back for an NP or an Attack Categorized as NP: the Vorpal Blade's +50 BA(STR) reaches every other Attack. **A defeated defender rolls no Injury**, whatever its Health reads: the Glass Game's second effect writes Nursery's Health back and she stays defeated, and her card read *"635 Injury Roll required"* (`rules/injury.mjs#injuryCheck` asks `defeated`).

**A base read off the defender** (#249 reading 22). A damage source `{unit: target, stat: currentHealth}` adds up the
DU's current Health in stage 1 (`stage1Base`): Yuugao's *"damage equivalent to the DU's current Health"*, then the
whole pipeline. An unknown `unit` used to fall through to the attacker; the build now refuses any but `self`,
`target`, `mount` and `partner` (`tools/lib/content.mjs#damageBlocksAreKnown`).

## Invariants & edge cases

1. **The `5d10` roll belongs to stage 2, not stage 1.** It is not a base-attack factor; it scales the base before the ability multiplier. Placing it after the multiplier reverses the author's reference calculation (`module/rules/damage/pipeline.mjs:284-287`).

2. **Crit-damage percentages scale the roll only.** Attack− is never scaled by `critDmUp`, because a non-crit has no crit damage to modify (`module/rules/damage/pipeline.mjs:289-291`). **And they are *"Not NP unless stated"*** (Appendix A: Crit DmUp; plain *"Not NP"* for Crit ResUp and Crit ResDwn): `sumCritMods` reads `critMagnitudeOf`, which against a Noble Phantasm is the clause's `npValue` and 0 where it states none, where `magnitudeOf` would fall back to the full `value` as it does for every other family. "Against a Noble Phantasm" is `isNPAttack` (`kind: "np"` or `categorizedAsNP`), exported once and shared with crit chance. After Lucha Libre Xiuhcoatl had been critting automatically and with +50% crit damage (#131).

3. **Component-scoped modifiers contribute asymmetrically.** The shared part contributes to stage 4; the differential (STR vs MAG) contributes to stage 5 (`module/rules/damage/pipeline.mjs:409-414`).

4. **Fixed damage is independent of fixed values.** `base.fixedValue` says where the number comes from; `attack.isFixedDamage` says who may modify it. They are two questions, not one (`module/rules/damage/pipeline.mjs:240-241`).

5. **Block is flat 25%, undiminished against NP.** Block Up adds to the percentage; Strengthen Block adds another 25%. The cap is 100% (`module/rules/damage/pipeline.mjs:31`, line 893, line 903).

6. **Injury Threshold is 100.** Damage exceeding this requires an Injury Roll, checked at stage 16 before shields and Freeze apply (`module/rules/damage/pipeline.mjs:34`, line 966).

7. **Damage from outside an attack can defeat.** A Poison tick, a fall, a drain: any damage intent without a breakdown runs `io.defeatIfLethal` after it lands, which offers revivals through the attack path's own `resolveDefeatOf` (`attack.mjs#defeatFromDamage`), with nobody as the killer. Only the attack path ever resolved a defeat, so such damage left Units standing at 0 Health (§46.4-CE).

## Traps and anti-patterns

**Confusing fixed damage with fixed values.** `base.fixedValue` and `attack.isFixedDamage` are independent. Nemo's Barrel Bombing states *"150 Fire damage"* and *"not affected by damaging modifying effects **on Nemo**"* — a flat value with a one-sided bypass. Gating fixed values on `isFixedDamage` meant a stated number could only be used by attacks that bypassed both sides, so Barrel Bombing dealt ZERO because stage 1 fell through to a `sources` list it did not have. Found in a live world. **Decouple the two: `base.fixedValue` specifies the number; `attack.isFixedDamage` specifies the scope** (`module/rules/damage/pipeline.mjs:229-246`).

**Component-scoped crit damage without carrying the component through.** Nemo's Poseidon's Protection is *"Crit Damage of Attacks which use Base Attack (MAG)"*, and an earlier implementation took every `critDmUp` the bearer held regardless of component. **Pass the component context to every modifier lookup** — `sumCritMods` now reads component-scoped modifiers at the call site (`module/rules/damage/pipeline.mjs:312-318`).

## Open questions

- **Resolved: sixteen stages, plus a precondition.** `STAGE_NAMES` holds 17 entries, but index 0 is
  named `"precondition"` and runs before the attack is measured — it is the outright-negation gate
  (Substitution and similar), not a step in the arithmetic. Indices 1-16, `base` through
  `absorptionAndClamp`, are the sixteen stages the file header names
  (`module/rules/damage/pipeline.mjs:37-42`).

- **Confirmed live: the sign cannot reverse, and an over-100% resistance cannot heal.** The pipeline
  was run against a 200-damage baseline with a Lightning attack:

  | defender | full element | half element (`elementFraction: 0.5`) |
  |---|---|---|
  | none | 200 | -- |
  | `elementDefUp` 50 (resist) | **100** (x0.50) | **150** (x0.75) |
  | `elementDefDwn` 50 (weakness) | **300** (x1.50) | **250** (x1.25) |
  | `elementDefUp` 150 (extreme) | **0** (clamped) | **50** (x0.25) |

  Halving multiplies the percentage by a positive fraction, so the sign is preserved by arithmetic --
  a halved weakness stays a weakness and a halved resistance stays a resistance; both move *toward*
  1.0 and never past it. The `Math.max(0, 1 + scaled / 100)` clamp
  (`module/rules/damage/pipeline.mjs:483`) is what stops a resistance above 100% from inverting into
  healing: it floors the factor at zero rather than going negative.

- **Confirmed structurally: the pool is ability-keyed, which is what makes overflow mean anything.**
  The write is `shieldDelta(owner.id, item.id, -lost)` -- `owner` is the ability's owner and `item`
  is the ability document, so the pool hangs off **one** Rho Aias rather than off each protected
  unit's effect instance. The intent carries that shape too: `{t, unitId, abilityId, delta}`. Four
  protected units therefore draw down one 1400 in resolution order, exactly as the file's header
  claims -- *"an area Noble Phantasm hitting four protected Units draws all four down one 1400 in
  resolution order, rather than meeting four fresh barriers"* (`module/engine/shield.mjs:23-27`).
  What remains unexercised is the ordering under a genuine four-target NP, which needs that board.

- **A barrier may hold the NP's riders too** (Rho Aias, ruled 2026-10-16, #208). `absorb` reports `broken` when the hit
  empties the pool (never when floored), and `landBarrier` puts `barrierBroken` on the result. The Damage Step asks
  `ridersHeldBy` before anything is computed; while a holding barrier stands, `applyAbilityEffects` runs with
  `riders: "hold"` and the defender's riders are kept back, so they shape nothing. Broken, they land after the damage
  (`riders: "heldOnly"`); held, they are filed as `blocked`. `test/unit/emiya-208-open.test.mjs` plays Gáe Bolg
  Alternative, Snegleta (broken and held) and Gate of Skye.

**A fixed flat bonus** (#232 reading 16). A `FlatDamage` with `fixed` is gated at stage 7 like any flat bonus
(a bypass or an unrolled chance still drops it) and added at stage 16, after Def Crk and after the Injury
snapshot: no modifier on either side changes it, Invuln and a successful Evade still stop it, and
`flags.fixedExtra` lets a multi-hit sum and a `singleInjuryRoll` total leave it out of the Injury Roll.

### Break, a Total die and a Crit figure (#353)

**Break (+X%dm)** is written at last: stage 14 has read `attack.breakSucceeded` since it was written, and nothing set
it. A damage block's `break: {bonus}` makes it true when the DU Blocked, and adds a stage-3 multiplier of `1 + bonus%`
on `target:reaction:block` beside the ability's own (`instances.mjs#breakMultipliers`): Mitten's ×1.25 × 1.5. Its chance
is 100% unstated; a stated one refuses. **`totalDie`** multiplies the Total by a die: at stage 1 for a Fixed figure,
which skips stages 2–15, at stage 15 otherwise. **`base.critFixedValue`** is the Fixed figure on a Crit: Yata Strike's
*"15 STR damage instead of 10"*. The fixed note names the grown Crit Chance and the Total die it rolled, so the card
shows both.

**A grant asked of a Normal Attack's component reads the band** (#353, found live). A Normal Attack's component is set
at the distance struck; the declaration's stamp is a placeholder. `attackFacts` asks a conditional grant
(Witchcraft's `attack:component:mag`) of the band at this distance, always.

### A held multiplier, a Total debuff, a negated keyed increase, and a threshold per Unit (#359)

**`damageMultiplier`** is "N% extra damage" held as a buff rather than stated by the Attack: Shisarot's Charge, *"her
next Attack deals 100% extra damage; if NP, 50%"*. Stage 3 multiplies it in beside the ability's own conditional
multipliers, ×(1 + N%), never pooled at stage 4 (#359 ruling 31, #193 reading 12). **`totalDefDwn`** is a defender's
debuff on its whole Total, every element: Def Dwn (Total), *"Total damage taken is increased by 25%"*, multiplied at
stage 15 (`TOTAL_TAKEN_KEYS`), its contribution noted by the effect's id alone so the card names it *"Def Dwn (Total)"*
(it printed `defDwnTotal (Total ×1.25)`, found live). **`negateKeyedDealt`**, carried by a defender (Guardian Faerie's aura), drops the
attacker's damage-dealt increases whose predicate names `target:skill:`, `target:class:` or `target:classGroup:`, for
that defender only; one keyed on an Attribute, Alignment, Region or element holds (ruling 12). A dropped modifier
that would have applied is noted once, *"Pretender (>Caster) negated by Guardian Faerie"* (`negatedHere`): missing
read as never held (#359, live). It is read in
`activeMods`, the one bag reader, so every stage drops them alike.

**The Injury Roll threshold is a Unit's** (#310). `INJURY_THRESHOLD` stays the rule's 100; `injuryThresholdOf(unit)`
scales it by the Unit's `InjuryThreshold` factors (Ch. 10), and the three readers ask it: a single hit's stage-16 flag,
a multi-hit sum and a `singleInjuryRoll` total. The Shisarot Form's is 200: *"Agility Roll"* is the Injury Roll (#359
ruling 28).

**The card says what the Injury Roll did** (2026-12-25). It read *"Injury Roll required"* after the engine had already thrown it.
`applyInjury` stores the Agility `lost`, `explain.mjs#injuryOf` hands both figures over, and the card prints *"Injury Roll 3: Agility
reduced by 3"*; *"required"* stays for a roll still owed.
