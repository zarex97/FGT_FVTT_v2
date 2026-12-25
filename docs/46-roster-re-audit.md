# 46 — The Roster Re-Audit

**Started 2026-09-16.** Chapter 45 says *"13 of 29 reference Servants are fully authored"* and
then says the claim is unreliable: *"'authored' is a claim only a live board can settle. Asterios
and Karna were both on this list while six of Asterios's clauses had no reader and nine of Karna's
thirteen abilities did not exist."*

This chapter is the re-audit that takes that seriously. One Servant at a time, every paragraph of
the original sheet held against a reader and then pressed in a running world.

It exists because the **first** Servant audited — Heracles, on the "fully authored" list since the
list was written — moved four things, and **only one of the four was his**. The other three were
general defects that his sheet happened to be standing on. A per-Servant audit that records its
findings only in that Servant's case chapter loses exactly the findings that matter most.

So: §46.4 is the register of what is wrong for **everybody**, and §46.5 is the checklist to run
against each Servant. Both are living; each audit appends to them.

---

## 46.1 What an audit is

Two passes, and the second is not optional.

**Pass 1 — the paper trace.** Every paragraph of `char_orig_sheets/Copia de <name>.md` is a claim.
Trace each one: *Character Sheet Clause → rule element in the YAML → the engine reader that consumes
it*. (Elsewhere this chapter says "sheet" where it means the Character Sheet — prose written before
`CONTEXT.md` separated it from the Foundry actor sheet. Those uses are unchanged here; the method
section is the one that has to be unambiguous.)
A clause whose element has no reader is **Collected**, which Ch. 45 defines and which this
project's dominant defect shape. A clause whose reader is asked the *wrong question* looks
identical on paper and is not caught here — which is why there is a second pass.

**Pass 2 — the live board.** Import the Servant **fresh from the compiled pack**, put it in a real
match, and take every Clause to evidence. Read the actor sheet, the chat card and the audit log, not
the return value.

### The five evidence levels

Every Clause carries exactly one. They are ordered: anything below `Observed` is not done.

| Level | What it means |
|---|---|
| **`Pressed (interface)`** | A real click on the real control, the result read from the actor sheet, the chat card or the game log. The strongest evidence: it exercises the interface as well as the rule. |
| **`Pressed (engine)`** | Driven on a live board through the **same function the button calls**. One layer below the mouse. |
| **`Observed`** | A passive Clause in force, its effect read in a case that would read differently without it. Equal in strength to a press, different in kind, because a passive has no control. |
| **`Traced`** | Followed from Character Sheet to rule element to the engine reader that consumes it, and no further. |
| **`Untouched`** | Not examined. |

**Which press a Clause needs.** A Clause a player initiates — a Skill, a Noble Phantasm, an attack, a
move — needs `Pressed (interface)`. A Clause the scheduler or an event fires is satisfied by
`Pressed (engine)`.
[ADR 0004](adr/0004-a-player-initiated-clause-needs-an-interface-press.md) holds the reasoning and
the condition that would merge the two levels.

**`Observed` requires a differential.** A passive stating that damage taken is reduced by 40% is not
proved by reading 60 damage; it is proved by reading 100 without it in force and 60 with it. A
passive has no moment, so a single reading is a number, not a rule. Record both values.

Passives are the ordinary case, not the exception: 228 passive markers against 134 active across the
Character Sheets.

**An Ability with both a passive and an active part carries two evidence records.** They are separate
claims and fail independently: Asterios' Natural Monster has a passive that is the source of his STR
and END and an active that applies two buffs, and either can be inert while the other works.

> Green unit tests are not evidence. Every fixture in `sheet-present.test.mjs` used the document
> shape of `health`, so the code and the tests agreed with each other and not with the system, and
> the defect in §46.4-A survived every one of 4,724 passing tests.

An audit is finished when every clause has been *seen working on a board*, and the findings are
filed: Servant-specific ones in that Servant's case chapter, general ones in §46.4 here.

**By that standard no Servant is finished, and the roster now says so.** Two sections of this chapter
used to record per-Servant progress and they contradicted each other — one marked three Servants
*complete* that the other said were not — so both were deleted rather than reconciled, and every
Servant was reset to `Untouched`. Progress lives on the issue tracker now, computed from each
Servant's clause list rather than maintained by hand. See
[ADR 0005](adr/0005-the-roster-status-is-the-tracker-not-a-table.md).

An audit that reports only its findings reads as a clean bill of health for everything it did not
reach. That is why the Clause list is the unit: a Clause nobody asked about is recorded as unasked.

The section numbering below skips **46.7** and **46.13** — the two deleted records. The gaps are left
rather than closed, for the reason ADR 0005 gives.

### The procedure

Written from the Asterios re-audit of 2026-09-17 — the first Servant taken end to end under this
scheme — rather than from an idea of what an audit ought to look like. An earlier version of this
section described a method that predated the evidence levels and that nobody had followed, which is
the same right-and-inert shape the programme exists to find, expressed in prose instead of code.

Run it in this order. The order is not decoration: steps 1–3 are cheap and catch the errors that
would otherwise invalidate every measurement taken after them.

1. **Build the Clause list by hand, from the Character Sheet.** Read it line by line and write one
   Clause per rule that can fail on its own — a different mechanism, number, trigger or subject is
   a different Clause — under the Unit or Ability that owns it. A summon, a mount or a platform with
   a statblock of its own is its own group, with **one** statblock Clause. Name every line that is
   deliberately not a Clause, and put every sentence the sheet leaves open under *Readings to
   settle*, with the reading the authored content took. The Servant's audit issue is opened then,
   with that list, and added to its Class's roster tracker under #264 (one tracker per Class since
   2026-10-21; wave 1 was #112). A Clause that goes missing here and is
   not noticed is the same defect as a Clause an auditor skipped, which is the shape this whole
   programme exists to find.

   `node tools/extract-clauses.mjs "<Servant>"` still prints a first draft, and its stderr is worth
   reading, but **its output is never the list**. On both sheets held against it by hand it dropped
   rules in silence, filed prose as rules, split a summon's statblock into one Clause per line,
   filed a Unit's rules under whichever Ability was open, filed a paragraph shared by three Spells
   under the last of them, and bundled sentences whose halves fail independently (#73) —
   Quetzalcoatl's generated 56 Clauses became 113 by hand. The twenty-four generated issues still
   waiting were deleted, unworked, on 2026-09-30.
2. **Check the statblock against the Character Sheet, field by field.** Parameters, Base Health,
   MOV, Range and targets, Base Attack, Sustainability, alignment, region, attributes. Two of those
   are *expected* to disagree with the printed sheet and the engine is right both times — Max Health
   derives from the END table and Base Attack from the STR/MAG table (§46.6). Everything else that
   disagrees is a finding. The statblock is one Clause on the list, `SB`.
3. **Paper trace before the board.** For each Clause: Character Sheet → rule element in
   `packs/_source/servants/<slug>.yml` → the engine reader that consumes it. A Clause whose element
   has no reader is **Collected**, and you have found it for the price of a `grep`. This pass is
   necessary and not sufficient — three defects have survived a complete paper trace that declared
   them correct — so nothing here raises a Clause above `Traced`.
4. **Build the board** (below), import the Servant fresh from the compiled pack, and apply the
   setup rolls by hand before pressing anything.
5. **Press the actives, Ability by Ability, in the order the list has them.** A real click on the
   real control; read the result from the actor sheet, the chat card and the game log. Record the
   observed numbers in the Clause line, not the word "works".
6. **Stage and observe the passives** (below). Each one needs both halves of its differential.
7. **Reach the engine-fired Clauses.** These are the expensive ones, because they have no control:
   an expiry, a Round boundary, a Master's defeat, the owner's own defeat. Build the situation and
   let the scheduler run. `Pressed (engine)` is the bar here — ADR 0004 — and it is the bar because
   there is no button that could be broken.
8. **File as you go.** A Servant-specific finding goes to that Servant's case chapter; a finding
   that reaches anybody else goes to §46.4 and gets a letter. The test of which is the same test as
   for splitting a ticket: would a second Servant need this fix?
9. **Fix, or file a blocking ticket.** A defect whose fix is local to this Servant is fixed inside
   this audit, with a regression test at whatever seam is natural. One a second Servant would need
   becomes its own ticket and the Servant's issue blocks on it. A Clause that cannot be reached
   because the board condition cannot be constructed becomes a blocking ticket naming that
   condition — never a footnote.
10. **Close only when every Clause is `Pressed` or `Observed`.** The tracker counts the ticked
    boxes; it does not know what a thin audit looks like. Nothing else computes this for you.

The two passes are steps 3 and 5–7. Everything else exists so that those two measure the right
thing.

### The world an audit is run on

**Build the board with `commitWar`** — the function the war-setup wizard's Confirm button calls. It
is one call, and it is the only way to get home bases, the Region, faction turns, the first-Round
attack ban and `servantSetupPlan`. A hand-built `Combat.create` with a bumped round skips all of
them, and skipping the last one gives every Servant a Max Health from the wrong derivation (§46.4-K).

**Import the Servant fresh from the compiled pack, by the summon path. Never hand-build one, and
never reuse a previous session's actor.** A hand-built Unit can carry a shape the pack would never
produce, and a stale one carries numbers matching no table — a Heracles at 1600 Health with END A,
where the table says 1500.

**Rebuild the packs only when that Servant's content has changed.** A change under `packs/_source/**`
needs `node tools/fgt-world.mjs rebuild`; a change under `module/**` needs no rebuild at all.
**A rebuild needs the Foundry application fully closed, not merely the world shut down** — the
desktop process holds the LevelDB packs open for its whole lifetime, and a rebuild that fails on
`EBUSY` leaves the *old* packs in place, so the next measurement reports stale content as though it
were new.

**One GM connection.** Two make every scheduled effect tick twice — drains, periodics, cooldowns,
expiries — so a stated 20 measures as 40. The boundary is claimed per connection now (§46.4-D), but
count `/game` pages rather than users to see the situation: `game.users.filter(u => u.active)` shows
one either way.

**Prefer a neutral Region unless the Clause is about a Region.** A Servant whose region matches the
war's gets +1 rank on every parameter and +10 Base Attack per STR/MAG step, so any figure measured
against the sheet's printed number is wrong by that shift. Asterios reads `STR A++ → EX--` and
`BA(STR) 170 → 180` in a Greece war. Where a Clause *is* about the Region — his Labyrinth grows from
9×9 to 11×11 there — that is a second war, and the record says which board each measurement came from.

**Resolve and apply the setup rolls before pressing anything.** Agility and Luck are not authored:
`rules/setup-rolls.mjs#servantSetupPlan` rolls them at war setup, and a pack-fresh import dropped
into a running match arrives at **0/0** with `setupLocked: true`. Every Clause touching either then
measures zero and reads as a defect. Say in the record that you applied them by hand — a Servant
whose Agility you chose is not evidence about a Servant whose Agility was rolled.

### Staging a differential

`Observed` is the level a passive reaches, and it needs two readings, not one. A passive stating that
damage taken is reduced by 40% is not proved by reading 60 damage; it is proved by reading 100
without the Clause in force and 60 with it. Record **both** values in the Clause line.

The board has to be otherwise identical between the two readings. In practice that means holding the
attacker, the defender, the Region, the Round and every other standing effect fixed and moving
exactly one thing:

- **A Clause carried by a mode** is the easy case: toggle the mode. Asterios's `ME.2` was taken as
  **167** with Mad Enhancement off against **100** with it on, same attacker, same board, same Turn —
  and the pipeline printed the reason beside it, `Def Up | Mad Enhancement | −40% | ✕ -40% → ×0.60`,
  against stage 4 `✕ +0% → ×1.00` with the mode off.
- **A Clause with no switch** is staged by removing what it depends on rather than by removing the
  Clause: stand outside the area instead of inside it, attack with a MAG component instead of a STR
  one, use a Normal Attack where the other half says NP. `ME.3`'s two halves were read off one
  contribution list that gained `atkUp 60 [not:attack:component:mag]` and `atkUp 30
  [attack:component:mag]` together.
- **A Clause gated on a die you cannot force** is pressed with the chance staged, and the record
  says so in those words. `AL.3`'s 10% Bleed rider never came up in the attacks actually made; what
  was proved is that the rider fires on every landed Normal Attack and that, with the chance staged
  to certainty, it inflicts Bleed with an expiry exactly 1◈ out. That is an honest press of
  everything except the die.
- **A Clause that states a refusal** needs the positive control on the same board. `CL.6`'s *"cannot
  be used if Health is less than 200"* was staged at 150 and the evidence is an **absence** — no
  prompt at all, the field closed, nobody charged. An absence is only evidence next to the presence:
  the same prompt had appeared twice at full Health on the same board minutes earlier.

**Read the value, then spend it.** A differential taken on the board *projection* proves the number
moved, not that anything binds on it. Asterios's MOV read 10 inside his Labyrinth from the first
audit onward and was still refused by the movement gate, which had never been shown the field's
interior rules at all (§46.4-AP). Wherever a passive moves a stat, spend the stat: walk the panels,
throw the attack, take the hit.

### What an audit costs

Measured on Asterios, the cheapest Servant that exercises every part of the scheme:

| | |
|---|---|
| Clauses | **30** across 5 Abilities, the statblock counting as one of them |
| Rule elements behind them | 12 |
| Boards | **2** — a neutral 15×15 built with `commitWar`, plus a second war on Greece for the one Region-dependent Clause |
| Defects found | **7**, of which **6 were general** (§46.4-AO…AV) and one was his alone |
| Clauses that could not be pressed outright | 2 — one stating no mechanic (`NM.p`), one gated on a 10% die (`AL.3`) |
| Most expensive Clause by wall-clock | the escape ladder, `CL.5` — one attempt per Turn, five Turns for five attempts, because the gate wants movement left and only a Turn restores it |
| Single most expensive mistake | one hour lost to a dialog `ui.windows` cannot see, settled afterwards by one screenshot |

Two figures are worth carrying forward. The **six-of-seven general ratio** is the programme's return:
an audit is a way of auditing the engine, and most of what a Servant finds is not the Servant's.
And **the expensive Clauses are the ones with no control of their own** — `ME.5` needed a Master
killed with the mode active, `CL.8` needed Asterios himself defeated with a field standing. Budget by
counting those, not by counting Clauses.

Scaling is by Clause count and by how many of those Clauses have no control. The roster runs from
Asterios's 30 to roughly a hundred Clauses against fifty-seven rule elements at the largest, so the
biggest Servant is something over three times this. A Servant that proves too large for one sitting
is split on a real boundary once that boundary is known, not pre-split on a guess.

---

## 46.2 Measurement hazards

Every one of these was hit by an audit, and three of them produced a **wrong finding that was
reported before being retracted**. Check them before trusting a number. The first block came from
Heracles; the rows marked *(Asterios)* were added by the re-audit of 2026-09-17 and are the ones
about reading a measurement rather than about taking one.

| Hazard | What it looks like | Guard |
|---|---|---|
| **Two GM connections** | Every scheduled effect ticks **twice** — drains, periodics, cooldowns, expiries. A stated 20 measures as 40 | **Fixed (§46.4-D)**, and the hazard is retired: a boundary is now claimed per connection. Counting `/game` *pages* rather than users is still the way to see the situation, because `game.users.filter(u => u.active)` shows **one** either way |
| **Round boundaries** | A drain reads as a heal. Home Base regeneration fires at round end and can exceed the toll | Record `combat.round` before and after every measured Turn; discard trials where it changed |
| **A hand-built board** | `Combat.create` plus a hand-bumped round skips home bases, the Region, faction turns and the first-Round attack ban — and `servantSetupPlan`, so every Servant's Max Health comes from the other derivation (§46.4-K) | Build it with `commitWar`, the function the wizard's Confirm button calls. It is one call and it is the only way to measure what a table will see |
| **`token.update({x, y})` is silently refused** | Movement legality rejects an engine-external write and returns without throwing, so the token stays put and every later measurement is taken at the old position — which reads as a mysterious *"out of Range"* | `displaceToken(tokenDocument, {x, y})` from `engine/io.mjs` — the engine's own mover. Note the **document**, not the placeable: `token.move` does not exist on the placeable |
| **An AoE fans into one Process per target** | `resolveAttack` returns ONE message id; the rest sit at `react` until advanced. Advancing only the returned one leaves the other targets untouched, which looks exactly like an ability that skipped them — Howl of the War God appeared to miss its ally for three attempts | Read `flags.fgt.process.groupId` and advance every message sharing it |
| **A dialog that `ui.windows` cannot see** | An ApplicationV2 prompt (`askOwner`) is not in `ui.windows`, so a Process legitimately waiting for a click looks exactly like a hung `advanceAttack`. Cost an hour on Asterios, whose Monstrous Strength is offered at every Damage Step | Take a screenshot before concluding anything is stuck. A picture settles in one call what probing settles in ten |
| **Stale test actors** | A Servant with numbers matching no table — a Heracles at 1600 Health with END A, which the table puts at 1500 | Import fresh from the pack for every audit. Never reuse a previous session's actor |
| **Hand-built combats** | `Combat.create` + a hand-bumped `round`/`globalTurn` is not what the war-setup flow produces | Acceptable for isolating a clause; say so when reporting, and re-measure through the real flow before calling something a rules defect |
| **Pack staleness** | Content edits do not reach a running world | `node tools/fgt-world.mjs rebuild`, then re-import the actor |
| **Reading a Combat Process before it finishes** | An attack looks as though it applied nothing | Check `message.flags.fgt.process.state` and its `history`. A Process can be waiting on the **attacker's own** damage-step prompt while the pending panel advertises only the *defender's* reaction, and that dialog can take seconds to render. `advanceProcess` awaits it, so calling the socket directly looks like a hang. This produced a retracted "clause 2 applies nothing" against Asterios |
| **The first `nextTurn` after `startCombat`** | The turn-end sequence does not fire | Discard the first trial; measure from the second |
| **Moving a token to change a positional condition** | Two runs compare identical boards | A long hop is refused by movement legality and the token stays put, silently. Delete the token or move it within its MOV (§46.10) |
| **A resist roll that wins** *(Asterios)* | A Clause applies to one target in the area and not the other, which looks exactly like a targeting bug | It is a die. `CL.2` missed the second enemy once — a 15% resist beating two 85% rolls — and took the same Clause at the next application. Apply again before filing; one trial is not a measurement, and the resist is itself a rule |
| **Reading a stat instead of spending it** *(Asterios)* | The projection shows the number the Clause promises, so the Clause is filed as `Observed` | The gate that consumes the stat may never have been shown the rule. MOV read **10** inside the Labyrinth from the first audit onward while movement still refused the walk (§46.4-AP). Wherever a passive moves a stat, spend it: walk the panels, throw the attack, take the hit |
| **Half an "and vice versa"** *(Asterios)* | The Clause is pressed in the direction the interface makes easy, and reads as proved | `ME.lock` says a mode switched on cannot be switched off for 2◈ *and vice versa*; only the ON direction had ever started the lockout, and the OFF half was a defect (§46.4-AT). Press both directions of any symmetric Clause, separately |
| **An effect that charges nobody** *(Asterios)* | The Clause fires, the log says so, and the number on the sheet does not move | Read the **victim**, not the event. `ME.5` reduced a Sustainability belonging to no one for as long as it had existed (§46.4-AS), and the firing was never in doubt |
| **Evidence that is an absence** *(Asterios)* | A refusal Clause is "proved" by nothing happening — which is also what a dead Clause looks like | Take the positive control on the same board, minutes apart. `CL.6`'s refusal below 200 Health is evidence only because the same prompt had appeared twice above it |
| **A Unit on a platform cannot be clicked** *(Semiramis)* | The token is visible, the layer is active, `control()` does nothing and `canvas.tokens.hover` stays `null`. Indistinguishable from a dead canvas | **The viewed Scene Level is not the token's.** `apps/canvas/token.mjs` refuses interaction unless `document.level === canvas.level.id`, so a Servant aboard the Hanging Gardens is inert while the ground level is shown. Switch levels in the scene controls first. `canvas.scene.cycleLevel()` did not move it; the control does — it is the scene navigation's level menu, `[data-action="viewLevel"][data-level-id="…"]`, and clicking that row moves `canvas.level` in one step |
| **Controlling a summon hides the rest of the board** *(Semiramis)* | Every other token reads `visible: false` and none of them is hit-testable, so a click on the Servant standing beside it selects nothing and leaves the summon selected — indistinguishable from a canvas that has stopped responding | It is Fog of War doing what Fog of War does: the view is computed from the **controlled** token, and a summon with no sight sees nothing. `canvas.tokens.releaseAll()` restores every token to `visible: true` in one call. Release before selecting, and check `placeable.visible` before concluding a click was lost |
| **A big token swallows the panel underneath it** *(Semiramis)* | A click aimed at a Unit selects the neighbour that is standing on top of it | The Bašmu's token is **3×3**, so it covers nine panels and intercepts every one. Read `token.width`/`height` before blaming the coordinate; moving the big token away is quicker than fighting the hit test |
| **One attempt per Turn** *(Asterios)* | A ladder looks stuck: the second attempt is refused immediately after the first | The gate wants movement left and only a Turn restores it — the Clause, not a workaround. `CL.5` cost five Turns for five attempts. Budget the Turns; do not conclude the gate is broken |

**The general rule this produces:** when a measurement disagrees with a sheet, isolate the *pure*
layer first. Call the rules function directly with a hand-built board. If the pure layer is right
and the live board is wrong, the defect is in orchestration or in the harness — and the harness is
the more likely of the two.

---

**Effects are ActiveEffects, not Items.** `CONFIG.ActiveEffect.dataModels.fgtEffect` is where an
effect instance lives. `actor.items.filter(i => i.type === "fgtEffect")` returns `[]` for a Unit
carrying a dozen, and — worse — `createEmbeddedDocuments("Item", [{type: "fgtEffect"}])` **resolves
without error and creates nothing**, because `fgtEffect` is not a registered Item subtype. Four
clauses were briefly believed broken on that basis in one afternoon and all four were working. Read
`actor.effects`.

**`runFieldEvents` returns intents; it does not apply them.** Calling it from the console and then
reading the board shows nothing happening, which is indistinguishable from the event being dead.
The scheduler wraps it in `run(...)`; a probe must too, or must read the returned array.

**Turn state is stale-by-reading, and `acted` is the field that bites.** Writing
`system.turnState.acted = true` does nothing observable unless `turnState.tick` is also the current
`globalTurn` — every reader treats a mismatched tick as an expired Turn. A probe that sets `acted`
and then calls `nextTurn()` has already invalidated it, because the boundary advances the tick.

**`canPassThrough(panel, unit, board)` takes the panel first.** Reversing the first two arguments
returns `true` for everything, which reads as "no movement restriction exists" rather than as a
call-shape error. Panels are `{i, j, k}` — row, column, elevation — and `chebyshev` reads `i`/`j`
only.

**A `SetField` prints as `{}`.** `JSON.stringify` of `attributes`, `servantIds` or any other
`SetField` shows an empty object whatever it holds. Spread it: `[...unit.attributes]`. This one has
now caused a false report twice in this audit.

**`classifyAbility` decides which use path an ability takes.** Driving an ability down the other one
by hand measures a path the sheet's own button never uses. Arrogant King's Poison charges its
3-item cost through `useSkill` (`isAttack: false`) and would not have through `resolveAttack` — a
fact about the probe, not about the ability.

**An override is innocent until the base class is asked.** When a Foundry override looks like it is
over-reaching, get the parent's verdict beside it:
`Object.getOwnPropertyDescriptor(Token.prototype, "isVisible").get.call(token)`. Presence
Concealment's invisibility appeared to hide a Servant from her own owner; the base getter said
`false` too, and the cause was a token still stamped with a **deleted platform's `level`**, which
made her off-level for everyone. Deleting a platform out from under its passengers leaves that
field behind.

**And check which member the version actually has.** Foundry 14 has no `Token#_isVisible`:
`isVisible` is a getter and the ray-casting lives in `CanvasVisibility#testVisibility`. Overriding
a method the current version does not call installs something inert — a fix that tests green and
does nothing on a board.

**A Servant imported fresh from the pack has no Agility and no Luck, and cannot be given any while a
match is running.** This one bites §46.1's own instruction. Neither stat is authored: both are
**rolled at war setup** — `rules/setup-rolls.mjs#servantSetupPlan` gives a Servant Agility from a base
plus `1d2` and Luck from a base plus `1d4` — and the sheet reports `setupLocked: true` once a match
has started, which is a real rule and not a bug. So "import the Servant fresh from the compiled pack"
and drop it into a live match, and you have a Servant at **Agility 0, Luck 0** who cannot Evade and
cannot pass a Luck Check.

Every clause touching either then measures zero and reads as a defect. Found on Asterios: the
pack-fresh import arrived at `0/0` while twenty-four of the twenty-eight Servants already in the world
carried non-zero values, which is what made it visible at all. Resolve the plan and apply it by hand
before pressing anything, and say in the record that you did — a Servant whose Agility you chose is
not evidence about a Servant whose Agility was rolled.

**Ranks and Base Attack move with the war's Region, and the sheet says so quietly.** A Servant whose
`region` matches the war's gets **+1 rank on every parameter** and +10 Base Attack per STR/MAG step —
Asterios reads `STR A++ → EX--` and `BA(STR) 170 → 180` in a Greece war. The actor sheet itemises it,
but a probe reading `system.parameters` sees the authored rank and a probe reading a snapshot sees the
shifted one. Any damage figure measured against a sheet's printed number is wrong by that shift unless
the war Region is neutral.

## 46.3 Recurring defect shapes

Not a list of bugs; a list of *kinds*. Each has been seen at least once, and each is worth
actively looking for rather than waiting to trip over.

| Shape | The question to ask |
|---|---|
| **Collected but unread** | Is there a reader for this field, and is it reached? `grep` the field name and discount the authoring module |
| **Two shapes of the same value** | Does this read `x.health.value` against a **snapshot**, where `health` is a bare number? `domain/health.mjs` exists for this and lists its own casualties |
| **The gate and the display disagree** | Does the rules layer answer this question in one place and the presenter in another? Two readers of one rule always drift, and the player believes the sheet |
| **A shared template that over-grants** | Does every bearer of this class skill actually carry every clause the template authors? Six Mad Enhancement sheets print three different shapes (§46.4-C) |
| **Absolute where the sheet is silent** | Does the sheet state a reach/duration/count for this ability, or is it inheriting the unit's? An authored `range: 1` freezes a number a buff was meant to move. **The most common defect this audit has found** — six instances across five Servants, and the tell is a sheet that says *"Range+N for the Combat Process"* or says nothing at all while the file states a number. Several were invisible because the frozen value happened to equal the unit's Range at the time of writing |
| **Per-resolution vs. per-unit** | Does this counter tick once per *event* where the rule counts *things*? God Hand spent three charges and recorded one use |
| **Name drift across a boundary** | Does the reader spell the field the way the schema does? `alignment.moral` vs `morality`; a kebab-case slug against a camelCase predicate |
| **Two fields, one winner** | Does this element state two settings where the first silently discards the second? `range:` beats `rangeBonus:` in `anchorRange`, with no warning |
| **An event with no firer** | Is anything calling `fireEvent` for the event this handler names? |

---

## 46.4 The cross-cutting register

Findings that are **not one Servant's**. Each entry says who it reaches and whether it is closed.

### A. `abilityCost` read a Master's Health in the wrong shape — **fixed 2026-09-16**

**Reached: every Servant in the game.** `present.mjs#abilityCost` read `master?.health?.value ?? 0`,
and the Master `context.mjs` hands it is the **board's projection**, where `snapshotUnit` flattens
`health` to a bare number. So `.value` was `undefined`, the `?? 0` made every Master destitute, and
every Noble Phantasm reported *"Master cost 40 Health (HT Master has 0) ✗ cannot be paid"* with
that Master standing at 250/250.

Worse than a display bug on its own: `cannotPay` in `rules/costs.mjs` was already correct, so the
**gate allowed the press while the sheet denied it**. The player believes the sheet.

This is the fourth site in `domain/health.mjs`'s own header list and the one that got away — that
module was written *because of* this bug class, and repaired `cannotPay` while missing the
presenter beside it. Ch. 34.

### B. `cannotDeactivate` was bypassed by every forced path — **fixed 2026-09-16**

**Reached: every mode carrying the flag** — Heracles's Mad Enhancement, Mannanán's Holder Mode, and
anything authored with it later. `rules/modes.mjs` has refused a **player's** click on the flag
since it was written; the forced paths (a scheduler `SetMode`, an ability's `setMode` phase, a
Noble Phantasm's) all write through `io.setMode`, which read `system.active` and nothing else.

Nothing re-armed the mode afterwards either: `reconcileForcedModes` only re-arms a mode held on by
a **compulsion** or a **`ForceMode`** rule, and *"cannot be deactivated"* is neither.

The asymmetry to preserve when touching this: `cannotDeactivate` says NEVER and `toggleLock` says
HOW LONG YOU WAIT, so a forcible deactivation still beats the lockout and does not beat the flag.
A Command Spell is unaffected — it spends itself through `suspendSkill`, a different write, which
is what makes the sheets that sell a suspension for one Command Spell work at all. Ch. 17.

### C. The Mad Enhancement template over-granted clause 1 — **fixed 2026-09-16, closed in full**

**Reached: Asterios, Castor, Kingprotea** (and, less exactly, Penthesilea and Raikou).

`class-mad-enhancement.yml` authors **both** halves of clause 1 for every bearer. The six sheets
carrying Mad Enhancement print **three** shapes:

| Sheet | Clause 1 |
|---|---|
| **Heracles** | a floor, **no** forced deactivation — *"its Master's Health cannot drop below 20 in this way"* |
| **Asterios, Castor, Kingprotea** | a forced deactivation, **no** floor — *"when its Master's Health is 20 or less, ME is forcibly deactivated"* |
| **Penthesilea, Raikou** | **both**, with the floor conditional — *"while the Skill does not meet the condition to be deactivated, its Master's Health cannot drop below 30 in this way"* |

§46.4-B makes Heracles correct in outcome, because his own `cannotDeactivate` refuses the forced
half. Asterios, Castor and Kingprotea still receive a floor their sheets do not grant — worth 10
Health on the Turn their Master crosses the threshold. Penthesilea's and Raikou's floor is
unconditional where their sheets make it conditional.

**Fixed as a parameterized template, not as three templates.** `substitute` replaced whole-string
`@name` placeholders only, so a clause could not be omitted per instantiation. It can now:
`onlyIf: "@param"` marks a clause only some bearers carry, and `prune` in `tools/lib/content.mjs`
drops it at **build** time — so the compiled document says what that Servant HAS rather than what
the template could have given it. Splitting the file into three would have meant six numbers
obliged to stay in step, which is the failure `substitute` exists to prevent; a `predicate` would
have been wrong for a different reason — this is not a question about the board, it is a question
about whose sheet it is, and it has an answer at build time.

`floorTable: "@drainFloor"` carries the other half (`null` for a bearer with no floor;
`elements.mjs` reads `if (a.floorTable)` and leaves the deduction unclamped). Both parameters are
**required** rather than defaulted: a default would silently hand a new bearer whichever shape
happened to be commonest, and that is the whole finding.

**Measured live** — Asterios: Master at 30 goes to **10**, and Mad Enhancement forcibly off.
Heracles on the same board: Master at 30 goes to **20**, and the mode holds.

**The residue is closed too**, with Penthesilea's audit (§46.10). Her floor and Raikou's are
*conditional* — *"while the Skill does not meet the condition to be deactivated"* — and needed a
predicate the vocabulary did not have. `self:modeHeld:<slug>` is it: **switched on AND unable to be
switched off**, which is neither of the two questions `self:skill:` and `self:skillActive:` already
answer. It is `heldOn` in `rules/modes.mjs`, built from the two existing refusals (`compelledOn`,
`forcedOn`) so a third reading of "held" cannot drift from the one `canToggleMode` gives. It
deliberately excludes `toggleLock` — which says *not yet* and is carried by all six bearers,
including the three whose sheets grant no floor — and `cannotDeactivate`, which says *never* and
belongs to Heracles, whose floor is unconditional anyway.

Two things that emerged only from building it:

- **It closes a real cycle.** `heldOn` asks `forcedOn`, which tests a `ForceMode`'s condition
  against a fresh option set, which arrives back at `heldOn`. Measured: `RangeError: Maximum call
  stack size exceeded` for any unit with a `ForceMode` rule on a mode that is on — which is Raikou,
  every Turn her Master stands beside her. `rollOptionsFor` takes a `withoutModeHeld` flag, and the
  recursive call passes it; a `ForceMode`'s condition is about the board and never about whether
  the mode it governs is already held.

- **The gate belongs at dispatch, not at collection.** The floor's *value* needs the owning
  ability's rank, which is gone by the time an action runs; its *condition* needs the compulsion,
  which `annotateCompulsions` does not write until every unit on the board exists — strictly after
  contributions are collected. Evaluating the predicate at collection asks a question whose answer
  is always no. Measured on a live board with the first spelling: Achilles two panels away, Mad
  Enhancement forced on, `self:modeHeld:madEnhancement` correctly emitted, and her Master still
  went 40 → 10. The value is resolved at collection and the gate applied in `scheduler.mjs`, where
  `ctx.bearer` now travels with every dispatch — an action's subject may be somebody else while
  its conditions are about the Unit that owns the clause.

**Measured live, all six bearers** — a Master at 30 for the first four, at 40 for the last two:

| | held on | free |
|---|---|---|
| Heracles | floors at 20 | floors at 20 |
| Asterios, Castor, Kingprotea | no floor | no floor |
| Penthesilea, Raikou | floors at 30 | **no floor** |

### D. `isScheduler()` elected a GM *user*, not a connection — **fixed 2026-09-16**

**Reached: every scheduled effect, in any session with two tabs open on one Gamemaster.**

`game.users.activeGM?.isSelf` is true for **every connection that user holds**, so two windows on
one GM each run the whole turn-end sequence: drains, periodics, cooldown advances, expiries all
tick twice. The election is correct against two *different* GM users and does nothing against two
tabs of one.

It matters more here than it would elsewhere because `tools/fgt-world.mjs join` opens a tab and
opening a second is one click — which is exactly how it was found, and it produced a clean ×2 on
Mad Enhancement's Master drain that was reported as a rules defect before the second writer was
traced to a socket update arriving from the other tab.

**It is a measurement hazard before it is a gameplay bug** (§46.2), which is why it was worth
closing before the remaining audits rather than after.

**Closed with a claim rather than a lock.** Foundry hands a system no server-side compare-and-set,
and both connections wake from the *same* broadcast — so a plain *"has this boundary been run?"*
check is read by both before either writes, and both proceed. Instead each writes a random token to
`MatchData.scheduleClaim`, the server serialises the two updates, and after a short settle exactly
one connection still sees its own token. Last write wins, and winning *is* the election. The
per-user election stays as the cheap first half; the claim is taken before the board is built, so a
losing connection does no work.

The settle is the price of not having an atomic, and it is charged once per **boundary** — a
player-driven event, not a hot path.

**Measured live with two tabs open on one Gamemaster**, different socket ids and
`game.users.filter(u => u.active).length === 1`: Mad Enhancement's drain reads **20** on four
consecutive Turns. The same rig measured **40** before.

### E. `forbidCivilians: "ifGoodAligned"` can never fire — **open, inert**

`rules/targeting/resolve.mjs` reads `caster.alignment?.moral`; the schema field is `morality`
(`data/actor/servant.mjs`), which is what `environment.mjs` and the sheet context both read. The
gate is therefore permanently false.

Inert today — **no content uses the limit.** It becomes live the moment a good-aligned Servant with
an area Noble Phantasm is authored, which is a thing several sheets want.

### F. An element that states two settings where one wins — **fixed 2026-09-16**

`anchorRange` returns an absolute `spec.range` immediately and only falls through to
`caster.range + rangeBonus` when `range` is absent. Two ability files state **both**:

- `anastasia-summer-ice-block-launcher.yml` — `range: 3, rangeBonus: 3`
- `anastasia-summer-snegleta.yml` — `range: 3, rangeBonus: 1`

The bonus was discarded in both, silently — and her sheet settles the intent in its own words:
*"Range+3 for the Combat Process"* and *"Range+1 for the Combat Process"*, which is `rangeBonus`
and exactly the idiom `anchorRange`'s docstring names. Both anchors now drop the absolute `range:`.
Her Range is 3, so Ice Block Launcher reached 3 panels rather than 6, and its Instakill ceiling sat
at 15% against the 30% the comment beside it asserted.

**The validator now refuses an anchor carrying both**, which is the half that stops it recurring:
`range:` is for a reach the sheet prints, `rangeBonus:` for one stated relative to the unit's own
Range.

### H. A bounded field's escape ladder was offered by nobody — **fixed 2026-09-16**

**Reached: every field with `enemyExit: rollRequired`** — Asterios's Chaos Labyrinthos today, and
the shape Ch. 28 defines for all of them.

`rules/bounded-fields.mjs#escapeAttempt` implements the whole ladder — base chance, `+N` per
failure, border contact, remaining MOV, relocation on failure, and the veteran clause that lets an
escapee lead adjacent allies out — and **its only callers are its own twelve unit tests**.
`rules/movement.mjs:364` asks `membershipVerdict(field, unit, "exit", board)` and treats a `false`
as a refusal, which is the conflation that module's own docstring warns against in these words:

> `rollRequired` is **not** a refusal — it is a refusal *of the free move*, and the caller is
> expected to offer `escapeAttempt`. **Conflating the two would turn the Labyrinth from a puzzle
> into a wall.**

It was a wall. **Measured before the fix**: an enemy standing on the inner border with 3 MOV left,
where `escapeAttempt` returned `{ok: true, chance: 20}`, was refused by the interface with *"FGT |
Step 1 passes through a panel this Unit may not enter."* Interior movement was allowed; leaving was
impossible by any means short of the field expiring or its owner dying. Clauses 5 and 9 of Chaos
Labyrinthos — roughly half its printed text — could never happen.

**Three seams closed it**, and the shape of the gap is worth keeping:

1. **`canAttemptEscape`**, split out of `escapeAttempt`. The only entry point needed a *die*, and
   nothing in the interface had a reason to roll one — so the ladder could not be offered without
   first being resolved. The action bar asks the gate; the engine rolls.
2. **An `escape` action** (`rules/actions.mjs`), offered to a unit inside a boundary that answers
   `rollRequired`. It bills no ActionKind: the Move it is part of is already paid for, and the
   remaining movement is what buys the roll. It is offered even when the gate refuses, so the
   button can *say* `notAtBorder` — an absent button teaches a player nothing.
3. **`field.state.mayExit`**, the transient pass a success buys, honoured by `membershipVerdict`.
   Without it the roll would be won and then refused by the very gate it beat. It is spent by
   being outside, not by a clock, and is **distinct from the veteran mark**: clause 9 grants a
   re-entering escapee *"Base Success Chance … increased to 100%"* — a better roll, not free
   passage.

**Measured live, end to end**: 20% rolled 12 → failed, relocated to a random interior panel,
*"Next attempt: 25%"*; 25% rolled 14 → failed; 30% rolled 12 → failed; **35% rolled 7 → escaped**;
`escapeHistory` read `{failures: 3, escaped: true}`, the token then moved out of the boundary with
no refusal, the pass cleared itself on the next entry sweep, and a re-entry gate answered
`{ok: true, chance: 100, automatic: true, reason: "veteran"}`.

### I. A field's isolation covered targeting but not effect application — **fixed 2026-09-16**

Clause 10 of Chaos Labyrinthos is *"Units outside the Labyrinth cannot **Attack or apply any
effects** to Units within the Labyrinth and vice versa."* `isolationBlocks` implements the first
half and is called from one place — `rules/targeting/resolve.mjs:220`, the legality filter. The
second half has a field authored for it, `outsideCanApplyEffectsInside`, **which nothing reads**.

`rules/auras.mjs` filtered on distance and relation and never consulted isolation, so an aura
crossed the boundary freely in both directions. Medea's Territory Creation is `scope: "field"` —
explicitly unbounded — so it reached inside a Labyrinth from anywhere on the board, through a wall
the same field refuses every attack.

`isolationBlocksEffect` is the reader the authored field never had, and `anyBoundaryBlocksEffect`
is what `collectAuras` asks. **Both** directions and both keys: the sheet says *"and vice versa"*,
and the Labyrinth only ever authored the inward one — `insideCanApplyEffectsOutside` is now stated
beside it, the way `outsideCanTargetInside` and `insideCanTargetOutside` already sit in a pair.

Targeting and effect application stay **separate keys**, because a field may legitimately seal one
and not the other; a boundary that states neither is unchanged.

**Measured live**: with Medea standing outside an open Labyrinth and an enemy inside,
`anyBoundaryBlocksEffect` reads `true` across the boundary and `false` for a unit on her own side,
and no aura reaches the trapped unit. The unit test is red-green: flipping the gate off lets the
`scope: "field"` aura straight through.

`visibilityAcrossBoundary` is still unread, and stays so deliberately: every authored field states
the permissive value, so it is a completed axis rather than a defect. It becomes one the day a
sheet restricts sight across a boundary.

### G. `recordUse` dropped the charge count — **fixed 2026-09-16**

**Reached: any ability-borne `RevivalSource` with `charges` and `cascading`.** Only God Hand today,
but the shape is general — the ledger is the same `timesUsed` counter every whole-match limit
spends. `resolveRevival` returned the right `chargesUsed` throughout and `spendRevival` threw it
away; the **effect**-borne branch beside it had always passed the count to `consumeUse`. Ch. 45a.

---

### J. An incoming `ApplicationChance`'s SIGN was read as prose, not as arithmetic — **fixed 2026-09-16**

**Reached: five clauses, on four sheets and one effect, in BOTH directions.**

`rules/checks.mjs#applicationChance` computes `base + inflictBonus - resist`, and an **incoming**
contribution is the `resist` term. So a positive incoming value RESISTS and a negative one is a
VULNERABILITY of the same size. `effects/soaked.yml` states that outright — *"a NEGATIVE incoming
ApplicationChance is a VULNERABILITY"* — and `effects/nameless-forest-resistance.yml` restates it.

Five authored clauses still landed on the wrong side of it, because the sheets are written in
prose and the prose reads as a signed delta:

| Clause | Sheet says | Authored | Did |
|---|---|---|---|
| Bravery (class) | *"Chance of being inflicted with Mental Debuffs is reduced by 50%"* | `-50` | **+50% more likely** |
| Heracles's Bravery | the same words | `-50` | the same |
| Jack's Mental Pollution 2 | *"...reduced by 60%"* | `-60` | **+60% more likely** |
| Queen's Poison 2 | *"...being inflicted by volatile debuffs is reduced by 15%"* | `-15` | **+15% more likely** |
| Doomsday Come, MAG branch | its own comment: *"chance of being inflicted by debuffs +50%"* | `+50` | **resisted by 50** |

Four skills that exist to protect their bearer made it *more* vulnerable, and the one plague that
exists to make victims vulnerable protected them. Measured on a live board: **Charm resolved at
150% against Heracles**, where his sheet says 50 — twice as likely as carrying no skill at all.

**Kingprotea's Self-Suggestion is the counterexample that settles it.** Its sheet prints the
identical clause — *"chance of being inflicted by non-volatile debuffs is further reduced by 60%"* —
and it is authored `+60`. The same sentence exists in the corpus authored both ways.

**Why every guard missed it.** `effects/debuff-res-up.yml` and `debuff-res-dwn.yml` carry the
convention correctly, so the applier was never wrong and no engine test could fail. The two tests
that *did* cover Bravery asserted `value: -50` **from the source** — they restated the defect and
agreed with it, so content and test were wrong together and both passed for as long as the files
existed. Nothing anywhere asked the applier what percentage came out.

`test/unit/application-chance-sign.test.mjs` asks exactly that, and adds a corpus scan: any clause
whose prose says *"being inflicted ... reduced by"* and whose incoming value is negative fails the
build. It found Queen's Poison, which no reading of the six Servants would have reached.

### K. Two Max Health derivations, disagreeing — **fixed 2026-09-16**

**Reached: Asterios, Castor, Pollux and Penthesilea** — and only through the war-setup wizard,
which is why six audits missed it.

§46.6 settled that **the END table beats a sheet's stated `baseHealth`**, the same way Base
Attack's table does, and `domain/health.mjs#maxHealthFor` implements it. `rules/setup-rolls.mjs`
kept the opposite rule, stated in its own comment:

```js
// Stated on the sheet where it disagrees with the table.
base: sheet?.baseHealth ?? Number(lookup("baseHealthByEnd", end) ?? 0),
```

Both rules were live at once, and **which Max Health a Servant was played at depended on how it
reached the board**: imported from the pack and prepared by `ServantData#prepareBaseData` it got
the table; summoned through `commitWar` — the path the wizard's Confirm button takes, and the only
one a real table uses — it got the sheet.

Exactly four sheets can tell the difference, and they are the four §46.6 was written about:

| Servant | END | sheet says | table says | summoned as |
|---|---|---|---|---|
| Asterios, Castor, Pollux | A++ | 1500 | **1700** | 1500 |
| Penthesilea | B+ | 1250 | **1350** | 1250 |

Asterios's own YAML says the quiet part outright — *"the sheet's figure, kept for the record and
**NOT what he is played at**"* — and the summon path played him at exactly that figure.

**Measured by building a war through `commitWar` instead of by hand.** Asterios arrived at
**1600** (1500 + 100 for his Greece END grant) where he should be **1800**. Achilles, on the same
board, was correct at 1600 by coincidence — his sheet's 1500 and the table's A both agree, which is
true of the other twenty-one Servants and is why nothing ever looked wrong.

The fix is `maxHealthFor` itself rather than a second spelling of it: two derivations that agree
today are two derivations that can drift, which is the whole of what this entry is about.

**This is the first defect found *because* the board was built properly.** §46.2 has listed
hand-built boards as a hazard since Heracles, and the Max Health override had been recorded as
pressed for Asterios (1700) and Penthesilea (1350) — both hand-imported, both therefore reading
the one derivation that was already right.

### L. `oncePerRound` could not reach the one ability that declares it — **fixed 2026-09-16**

**Reached: Karna's Uncrowned Arms Mastership**, which is the only content in the corpus carrying
the field.

`rules/costs.mjs` has read `oncePerRound` since it was written, and its comment names the ability
it was written for:

> *"Karna's Uncrowned Arms Mastership is 'can only be used once per Round' with no cooldown, so
> without this gate it is a free toggle every Turn and the choice between its two effects stops
> being a choice."*

The gate is on the **ability-use** path. Uncrowned Arms Mastership is a **mode** with no `phases`,
and the sheet's toggle only calls `useSkill` when a mode has phases to run — so this skill never
reached `costs.mjs`, and nothing recorded the press either. The one ability the gate exists for was
the one ability that could not reach it.

Its sheet gives it **no cooldown**, so `oncePerRound` is the *only* thing rationing it. Measured
live: toggled twice in succession, `{ok: true}` both times, `roundState.abilitiesUsed` still empty
— Karna could stand in +20% Crit Chance on his own Turn and +40% Crit Damage on the enemy's, every
Round, for free.

**Two halves, because either alone is inert.** `canToggleMode` now refuses a second switch, and the
toggle **records** the press — a mode with no phases wrote nothing down, so there was nothing for a
gate to read. The record is narrowed to modes that declare a limit, so an ordinary free toggle (Mad
Enhancement, Presence Concealment, Riding) does not start appearing in a list `oncePerTurn` and
`abilityOffCooldown` also consult.

Both **directions** are gated: the active clause is *"switch the effect of this Skill from 1 to 2,
**or 2 to 1**"*, so each press is a use and rationing only the switch ON would leave every other
press free. The Round is compared when the caller supplies one, so a stamp from an earlier Round
does not bite in this one.

**Measured live after the fix**: first switch of Round 7 accepted → Effect 2, crit chance 50 and
crit damage +40; second switch in the same Round **refused with `oncePerRound`** and the state
unchanged; first switch of Round 8 accepted → Effect 1, crit chance 70 and no crit damage.

### M. The attack path flattened an effect rule and dropped everything beside it — **fixed 2026-09-16**

**Reached: eleven phases across eight files** — Karna's *Flash of the Sun God* and *End of Charity*,
Medusa's *Bellerophon*, *Blood Temple* and *Monstrous Snake Metamorphosis*, Semiramis's *Double
Summon*, and the *Riding* variants carried by Drake, Medusa and Pollux.

Two authoring shapes are live at once and both ship. A **bare spec** states everything about
itself; a **wrapper** puts the effect in `effect:` and leaves the duration — and any `chance`,
`predicate`, `times` or `magnitude` — *beside* it, because those describe the application rather
than the effect:

```yaml
- { effect: { id: atkUp, magnitude: 40, npMagnitude: 30 }, duration: "1◈" }
```

`engine/attack.mjs` flattened that with `r.effect ?? r`, which returns the inner object and
**discards every sibling**. `applyDeclaredEffects` then read `spec.duration` as `undefined`, and an
unstated duration is INFINITE — so the buff never expired.

**The Skill path was correct the whole time.** `skill-use.mjs#applyPhaseEffects` reads
`rule.duration ?? spec.duration ?? def.defaultDuration`, so the same ability behaved differently
depending on whether it was used from the sheet or resolved as an attack. That is what made it
findable: Karna's Flash of the Sun God granted **permanent** Atk Up and NP DmUp through
`resolveAttack` and correct 1◈ ones through `useSkill`, on the same board, one minute apart.

The three `Riding` variants lost **`magnitude` as well**, which is worse than a wrong duration:
`{ effect: { id: ridingActive }, duration: "this turn", magnitude: 5 }` applied `ridingActive` at
the definition's default of 0, permanently, instead of 5 for one Turn. A buff that grants nothing
and never leaves.

`rules/ability-use.mjs#effectSpecsOf` is now the one flattener, used by both attack-path sites, and
it merges the siblings down onto the spec with the inner effect winning any name it also states.

**Measured live, before and after**: `expiry: null` on both of Flash's buffs, then `expiry: 11` at
tick 8 — 1◈ at three Turns per Round.

### N. A `CheckModifier` whose magnitude is rolled had no die, no carrier and no reader — **fixed 2026-09-16**

**Reached: Penthesilea's Goddess of War clause 3**, which is the only content in the corpus that
authors one.

`DamageModifier` has carried a `roll:` spec since Goddess of War was written — the caller rolls,
the total arrives keyed by source, and `damage/pipeline.mjs` multiplies it. Her clause 2 works that
way and measured **−10** on a live board. Clause 3 is the same shape:

```yaml
- key: CheckModifier
  check: evade
  roll: { key: goddessOfWarEvade, formula: "1d4", multiplier: -1 }
```

It was inert in **four** places, each of which alone is enough:

1. `rules/elements.mjs`'s `CheckModifier` handler read `resolveValue` and **dropped `el.roll`**, so
   the contribution reached the snapshot with no roll spec and `value: 0`.
2. `rules/checks.mjs#checkPlan` filtered on `value !== 0` and discarded it for being zero.
3. `engine/attack.mjs#rollModifierDice` walked `unit.modifiers` and never `unit.checkModifiers` —
   its own comment names Goddess of War.
4. `pendingCheckRolls` emitted only **chance** rolls (`1d100` for a probable contribution), never
   magnitude rolls, and `rollEvade` built the **defender's own plan with no `rolls` at all**.

So the clause was authored, validated, collected, and asked by nobody — the failure shape §46.4
collects, at its purest: four independent gaps in one path, and the only content that exercises it
is the content that found them.

**Measured live, before and after**: an Evade roll of 18 against a target of 16 with
`modifiers: []` and `total === roll`; then the same roll carrying
`Goddess of War: War God's Military Sash: −1`, with 5 → 4 and 18 → 17. The magnitude's scaling with
the die is covered by `test/unit/check-modifier-roll.test.mjs` rather than by sampling a d4 on a
board.

### O. Every protector in the game was called Bašmu — **fixed 2026-09-16**

**Reached: nine of the ten content files** that author a `TargetabilityModifier` — the three Dragon
Tooth Warriors, Raikou's four retainers, the Sphinx Queen and Tenmokaikai. Only Bašmu itself was
described correctly.

`rules/targeting/resolve.mjs` refused a protected target with a hardcoded sentence:

```js
|| drop(u, "protected by a nearby Bašmu"),
…
warnings.push("A Unit protected by Bašmu was excluded.");
```

The aura entry has carried the real name on `source` since it was written, and the filter ignored
it. Measured live: a Medea ringed by her own **Dragon Tooth Warriors** refused an attack with
*"Medea is protected by a nearby Bašmu"* — a creature belonging to a different Servant, who was not
in the war.

Not a rules error — the protection itself is correct, and the Master-protection rule beside it
correctly gave a different sentence (*"protected by an adjacent Servant"*). It is a defect in the
only thing a player actually sees, on a refusal whose entire job is to say **why**.

Both sentences now name the protector, with a generic fallback for an aura that states no source.
**Verified live**: *"Medea is protected by a nearby Dragon Tooth Warrior (Blade)."*

### P. An ability taken at its own timing window was billed and never cast — **fixed 2026-09-16**

**Reached: four abilities**, three of which did nothing whatsoever — EMIYA's and Kiritsugu's
*Thaumaturgy: Reinforcement* and Achilles's *Runner Comet*; Anastasia's *Watermelon* lost its phase
while its four rules still landed.

`engine/attack.mjs#offerAttackerWindow` offers an attacker its own abilities at the Combat Phase
Start and at the Damage Step. Its comment names **two** answers for what taking one means, and the
corpus has **three**:

| | Means | Example |
|---|---|---|
| `mode` | The switch **is** the use | Karna's Uncrowned Arms Mastership |
| `contribute` | Its rules join the attack in progress | Asterios's Monstrous Strength |
| **`cast`** | **Its effect is its phases, so they must run** | **Reinforcement** |

The third had no implementation. The window charged the Cooldown, recorded the use, announced it in
chat — and ran nothing. An ability offered at the only window its sheet gives it, taken by a player
who watched it appear in the log, doing nothing at all.

**Measured live, before and after.** Taking Reinforcement at its own window left EMIYA with no
`nAtkUp` and a cooldown of 3; the identical Spell through `useSkill` applied `nAtkUp: 30`. After the
fix the window applies it too — **and Magecraft's `rangeUp: 1` rider with it** — with the cooldown
charged exactly once, and the pipeline then shows `atkUp: 30, note: "nAtkUp"` at stage 4.

`rules/ability-use.mjs#windowUseKind` is the three answers, and a `cast` is routed through
`useSkill` whole rather than double-billed. An ability with both phases and rules is cast, because
the window carries its rules separately regardless.

### Q. A shifted Magic Resistance Rank moved only half its clause — **fixed 2026-09-16**

**Reached: EMIYA**, the only Servant whose Magic Resistance Rank is shifted by anything.

Magic Resistance states one Rank and reads it **twice**: *"MAG damage from a MAG Rank of up to
@rank is **negated**, otherwise MAG damage taken is **reduced by the table value**"*. His *Kanshou
& Bakuya* raises that Rank by a whole grade while it is up, and his sheet spells the result out —
*"D to C: MAG damage from a MAG Rank of up to **C** is negated, otherwise MAG damage taken is
reduced by **30%**"*.

The reduction moved and the negation did not. The executor computes

```js
const negates = el.negatesUpToRank ? Rank.parseOrNull(el.negatesUpToRank) : rank;
```

where `rank` is the **shifted** rank. The skill authored `negatesUpToRank: "@rank"`, and `"@rank"`
substitutes to a **literal** at build time — the built item carried `negatesUpToRank: "D"` — so the
threshold was frozen at the authored grade while the table lookup correctly used C.

**Measured live**: with `dualWieldGuard` up, the contribution read `{ rank: "D", percent: 30 }`.

The fix is content, not code: the executor's default is already the shifted rank, which is exactly
what *"up to @rank"* means, so the redundant line is gone. The field stays in the vocabulary for a
skill that negates up to some rank **other** than its own; nothing in the corpus does yet.
**Verified live**: `{rank: "D", percent: 20}` → `{rank: "C", percent: 30}`.

### R. `negatedWhile` cannot reach an effect — **open**

**Reached: EMIYA's `dualWieldGuard`**, and potentially any effect whose sheet negates it on a
condition that is not itself an effect.

His Overedge sheet says *"The effect of '@effect[dualWieldGuard]{Kanshou & Bakuya}' is negated while
'Overedge' is on Cooldown"*, and `emiya-kanshou-and-bakuya.yml` authors
`negatedWhile: { abilityOnCooldown: [emiya-overedge] }`. That silences **the ability's** rules — so
the trigger stops applying the guard — but the Rank shift lives on the **effect instance**, which
keeps working once applied.

**Measured live**: with Overedge on cooldown 9 and `dualWieldGuard` held, Magic Resistance still
read **C / 30%**; the sentence says it should read D / 20%.

Left **open** rather than fixed. `negatedWhile` exists only on the ability schema
(`data/item/ability.mjs`, read by `rules/snapshot.mjs`), no effect in the corpus uses it, and the
two candidate fixes — teaching effects the field, or moving the `RankShift` onto the ability — are
design decisions rather than a repair. The effect's own comment explains why the shift lives where
it does, and Overedge's explains why the negation is filed where it is; both were deliberate. The
window is also narrow in play: the guard lasts ⅓◈ and Overedge's Cooldown begins when Overedge is
used. Worth a decision, not a patch at the end of an audit.

### S. A reaction could never be aimed at the unit raising it — **fixed 2026-09-16**

**Reached: EMIYA's Rho Aias**, and any reaction anchored on a target that its owner may itself be.

When a defender takes a reaction, `engine/attack.mjs` resolves it through `useSkill` with a
placement built from the attack in flight — and it omitted `unitId` whenever the reaction's owner
**was** the unit in peril:

```js
...(owner.id === aimedAt ? {} : { unitId: aimedAt }),
```

Rho Aias is anchored `{ kind: targetUnit, range: 3 }` — *"EMIYA projects Rho Aias to protect the
allied Unit(s)"* — and the ordinary case is EMIYA projecting it in front of himself. With no
`unitId` the anchor had nothing to resolve, so the use was refused with *"Choose a target."*, the
attack carried straight on, and the only second Health pool in the reference set never engaged.

**Measured live**: Heracles's Nine Lives for 1406 against a full-Health EMIYA. Rho Aias was offered,
chosen, and recorded in the Process history as taken — and its `shieldHealth` was still **1400**,
its `timesUsed` still **0**, and EMIYA was dead at **0**, against a clause that reads *"EMIYA's
Health cannot drop below 1"*.

A `self` anchor ignores `unitId`, so naming the unit in peril is safe for every reaction and
necessary for the ones that aim. `rules/ability-use.mjs#reactionPlacement` is the one builder now.

**Verified live, after**: shield **1400 → 0**, `timesUsed: 1`, cooldown **24** (8◈), and EMIYA
losing exactly **745** — **700** from *"for every 200 Health Rho Aias loses, EMIYA loses 100"* plus
the **45** that got through once the 1400 pool was spent.

### T. `additionalCosts` were paid only on the attack path — **fixed 2026-09-16**

**Reached: four abilities across three Servants** — EMIYA's Rho Aias and Unlimited Blade Works,
Drake's *Golden Hind: Wild Hunt*, and Ozymandias's *Ramesseum Tentyris*.

An ability may declare standing per-use costs beyond its Noble Phantasm cost. The expansion lived
inside `engine/attack.mjs`, so only abilities resolved through the attack flow ever paid them —
and those four resolve through `useSkill`.

Rho Aias states it plainly: *"EMIYA's Master loses Health equivalent to if an EX Rank NP is used."*
**Measured live**: the cost log read `cost: Master of Archer of Faction 1 (0)` where
`npCostAt({ rank: "EX" })` returns **100** for that Master.

`rules/costs.mjs#additionalCostsFor` is the one expansion now, and both paths use it.

**Verified live.** Satisfying the recovery clause took the long way round — `lastUsedTick` is what
*"since the last usage"* compares against, and `healthWatermarks` records a **crossing** rather than
a level, so EMIYA had to be taken below half and healed back **through the engine** for the
watermark to move (`{0.5: 10}` → `{0.5: 12}` against a `lastUsedTick` of 10). With the clause
satisfied: `useSkill` returned `ok`, the Master went **209 → 109**, `timesUsed` 0 → 1 and the
cooldown read **24** (8◈). **Exactly 100**, the EX-rank figure for a rank-C Master, where before the
fix it was 0.

### U. ~~A shield absorbs whether or not its ability was used~~ — **retracted, not a defect**

Reported open, and wrong. `engine/shield.mjs#barrierOn` does **not** find a barrier by scanning for
any item with a pool: it iterates the defender's **effect instances** for one whose definition
carries `absorbs`. The barrier exists only while the `rhoAias` effect is held, and that effect is
applied with `duration: "⅓◈"`.

What I measured was a second Noble Phantasm arriving **in the same Turn** as the one Rho Aias had
been raised against — which the barrier is supposed to cover, since ⅓◈ is the rest of that Turn.
The refusal beside it was a second *raising* of a barrier already standing, correctly declined by
the recovery clause. Two right behaviours, read as one wrong one.

**Settled by letting the clock run**: the effect carried `expiry: 11`, two Turns took the match to
tick 12, the effect was gone — and a fresh Noble Phantasm then left the pool **untouched at 275**.
Filed in §46.6.

### V. A timing window could not read a stance — **fixed 2026-09-16**

**Reached: every ability gated on a stance**, which in the reference set is four of Achilles's
(*"can only be used when Unmounted"*) and the mirror on Troias Tragōidia.

`abilitiesAtWindow` filters an offer by the ability's own `requirements`, and `stance` is one of
the kinds a window checks. `engine/attack.mjs#offerAttackerWindow` hand-built the subject it asked:

```js
{ items, effects, turnState, roundState }
```

`rules/stance.mjs#stanceOf` reads `unit.stanceSpec` and returns **null** without it, so the
comparison was `null === "dismounted"` — false for a dismounted Achilles, false for a mounted one,
false always. **Runner Comet was never offered at the only window its sheet gives it.**

The two defects stack neatly: §46.4-P had just made an ability of that shape actually *run* when
taken, and this is what kept it from being offered to take.

**Measured live**: a dismounted Achilles with Runner Comet off cooldown and every other gate
passing — no window opened at all. `abilitiesAtWindow` given his **snapshot** offered it; given the
hand-built shape, nothing.

`rules/reactions.mjs#windowSubject` is the subject now — the snapshot, which can answer every
question a requirement asks, plus the Items the filter reads `system` off.

**Verified live**: the *Start of the Combat Phase* window now offers **Runner Comet**, and taking
it restores Agility **15 → 18**, applies `nAtkUp` 30 and `critDmUp` 30 for that Turn, and charges
its 3◈−⅓◈ cooldown as **8**.

### W. Every effect that speeds a Noble Phantasm's cooldown was inert — **fixed 2026-09-16**

**Reached: six ability files across five Servants** — Drake's *Beyond the Uncharted* and *Blazing
Golden Rule*, Medusa's *Blood Temple*, Penthesilea's *Golden Rule (Beauty)*, Semiramis's *Double
Summon*, and Medea's *Teachings of Circe*.

`scheduler.mjs#cooldownRate` decides how fast a cooldown falls. It knew the three effects that
**slow** a Noble Phantasm — `npLock`, `npDegen`, `npLag` — and neither of the two that **speed it
up**:

| | Says | Carried as | Read by |
|---|---|---|---|
| `npRegen` | *"NP Cooldown is reduced by an extra X per Turn"* | `StatDelta` on `stat: "npRegen"` | nothing |
| `npCooldownRegen` | *"reduced by 1 Turn at the end of every Turn"* | `periodic: { kind: npCooldown }` | nothing |

The first lands in `unit.statDeltas`, which is **not** projected onto the unit as a field — so there
was no `unit.npRegen` to read, and nobody read the bucket either. The second declares a periodic
whose `kind` appears **nowhere in the engine**; `PERIODICS` is damage-over-time only.

**Measured live on Semiramis across four Turn boundaries**: her Noble Phantasm's cooldown fell by
exactly **1** each Turn, whether `npRegen` was held or not. That is the ordinary tick — the buff
added nothing.

This one was hiding behind an easy mistake. A cooldown falls by 1 per Turn anyway, so *"it went
down"* looks like the effect working; only holding the buff and dropping it across two otherwise
identical Turns separates them. NP Regen's reduction had been recorded as untested for Medea and
Penthesilea, and that is exactly why.

Noble Phantasms only — both sheets say *"Noble Phantasm Cooldown"* — and the three effects that slow
one still win outright, `npLock` and `npDegen` included.

**Verified live, before and after**: no regen → **1**; `npRegen` at magnitude 1 → **2**.

### X. A `cooldown` phase ran twice on the attack path — **fixed 2026-09-16**

**Reached: every ability with a `cooldown` phase resolved through `resolveAttack`.**

`resolveAttack` runs an ability's caster-side phases **once, at declaration** — *"everything the
ability does to its USER, which the Combat Process has no rung for"* — and the post-damage loop in
`engine/attack.mjs` then handles what `CASTER_PHASES` deliberately excludes. `cooldown` was in
**both**.

The loop's handling is the richer one, and the reason it must be the owner: `splitCooldownRider`
separates changes aimed at the **defender** (once per Process) from the caster's **own** (once per
Combat Phase, gated on `isFirstOfGroup`). Declaration cannot make that distinction, because no
defender exists yet — so it ran every change, and the loop then ran the caster's again.

The comment standing beside that loop already records the identical bug being fixed for `summon`:
*"Adding a second `case "summon"` here double-conjured Bašmu: one from that call, one from this
loop's own afterDamage pass, found live the moment two appeared from a single cast."*

**Measured live on Semiramis's *Familiar Doves***, whose clause is *"reduce Semiramis' NP Cooldown
by X Turns, where X = number of enemy Units with the 'Dove' effect (max 1◈)"*. Two enemies carried
the Dove, so X = 2 — and her Noble Phantasm's cooldown fell by **2 at declaration and 2 more on the
first advance**, a total of **4**, with no Turn boundary and no fan. The same ability through
`useSkill`, which runs each phase once, reduced it by exactly **2**.

That 4 is what made it findable: it **exceeds the ability's own stated cap** of 1◈, which is 3. A
doubled figure inside the cap would have looked like a generous roll.

`CASTER_PHASES` no longer lists `cooldown`; the Skill path is unaffected, because `runPhases` runs
every kind. **Verified live**: 0 at declaration, **2** in total.

### Y. The resolved summon variant never reached the board — **fixed 2026-09-16**

**Reached: the whole of Semiramis's sheet.** She is the only Servant in the corpus authored with a
`summonVariant` block, and six of her abilities fork on which branch she was summoned as.

Three places agree on where the answer lives:

| | Says |
|---|---|
| the schema | `system.variant` — *"the RESOLVED result of `summonVariant`, once and for ever from summon"*, *"read as a roll option (`self:variant:<id>`)"* |
| the writer | `engine/summon.mjs` sets `patch.variant = variantId` at commit |
| `rules/options.mjs` | `if (unit.variant) options.add(…)` |

`rules/snapshot.mjs` read **`sys.summonVariant?.variant`** — the *authored* block, `{ heads, tails }`,
which has no `variant` key. So the projection was `null` for everyone and **`self:variant:` was
never true for anybody**.

The comment above that line already named the blast radius, having found the bug once before and
moved the read to the wrong side of it: *"the Hanging Gardens' own requirement, both Sikera Ušum
branches, Summoning: Bašmu, Territory Creation's EX-versus-C rank, and Double Summon's clause 3.
With every branch false her signature Noble Phantasm refused itself."*

**Measured live.** A Semiramis summoned onto the `dsc` branch — `system.variant` reading `"dsc"`,
her **Range correctly overridden to 3** by that same branch's `overrides`, so the coin flip plainly
resolved — whose projection carried `variant: null`, emitted **no** `self:variant:` option, and
refused *Summoning: Bašmu* with `reason: "predicate"`.

**A correction this forces.** Earlier in her audit I recorded Double Summon's clause 3 — *"if
Semiramis does **not** have the DSC Skill, she gains the DSC buff"* — as correctly declining to
fire. It did decline, but not for the reason I gave: its gate is `self:variant:noDsc`, and **every**
`self:variant:` test was false. The right answer by accident.

**Verified live**: `variant: "dsc"` on the projection, `self:variant:dsc` emitted, and Summoning:
Bašmu accepted.

### Z. A channelled Noble Phantasm charges its Master and never channels — **fixed 2026-09-16**

**Reached: Semiramis's Hanging Gardens of Babylon**, the only channelled ability in the corpus.

Her sheet is explicit on both halves: *"Semiramis has to be within her Home Base, and cannot Act for
3◈ Turns … the Hanging Gardens of Babylon is activated at the end of the last Turn in that period.
Semiramis' Master only loses Health as per NP usage rules **only when HGoB successfully activates,
not at the start** of the NP activation process."*

`engine/channel.mjs#startChannel` was called from **one** place — `skill-use.mjs`'s phase runner —
and `channel` is not in `CASTER_PHASES`, so `resolveAttack` never ran the phase. `useSkill` also
suppresses the ability's cost when a channel starts (`!applied.channelStarted`); `resolveAttack`
had no equivalent and billed at declaration.

**Measured live, both paths, same ability and same state:**

| | Master | Channel |
|---|---|---|
| `useSkill` | **198 → 198**, charged nothing | started: `ticksRequired: 9` (3◈), `onComplete: activateHangingGardens` |
| `resolveAttack` | **198 → 98**, charged 100 | none |

It is `kind: noblePhantasm`, and the sheet's own button routes every ability through
`resolveAttack` — so a player clicking her signature Noble Phantasm paid 100 of their Master's
Health and got nothing at all. The fourth member of the family §46.4-M, §46.4-P and §46.4-T belong
to: *the two use paths do not do the same thing*.

**Three halves, not two.** The plan recorded here when it was filed — put `channel` in
`CASTER_PHASES`, then teach the cost flow the `channelStarted` suppression — was wrong on the first
and incomplete on the second.

1. **`channel` must NOT join `CASTER_PHASES`.** That pass runs *after* the damage and after
   `payAbilityPrice`, and a channel's entire effect on the cost flow is to defer it — so run there
   it would start a channel that had already been billed for. It needs its own pass **above** the
   price: `runCasterChannel` in `skill-use.mjs`, called from `payAbilityPrice` when
   `hasChannelPhase` says there is one. The suppression then gates both the cost and the cooldown,
   on `channelStarted` rather than on `hasChannelPhase`, because a unit already channelling starts
   nothing and a declaration that earns no deferral pays like any other.

2. **And the declaration interrupted the channel it had just started.** This is the half nothing in
   the paper trace suggested, and it would have made the first fix look like it had failed. The
   Gardens' targeting is `{ anchor: self, shape: unit, selection: { relations: [self],
   includeSelf: true } }` — Semiramis is always in her own `targetIds`. `resolveAttack` fires
   `interruptChannels(targetIds)` at line 375 for *"if Semiramis is **Attacked** during this
   period"*, and `payAbilityPrice` runs at line **268**. So the channel started, and a hundred lines
   later the same declaration wiped it. Measured: cost correctly suppressed, `system.channel` null.
   Being the subject of your own Noble Phantasm is not being Attacked, so
   `interruptedByDeclaration` drops the declarer and keeps everybody else — an area that catches
   three enemies mid-channel still interrupts all three.

**Verified live, end to end, through `resolveAttack`:**

| | |
|---|---|
| At declaration | channel started, `ticksRequired: 9`, `onComplete: activateHangingGardens`; Master **250 → 250**; no cooldown |
| Her Turns 1–8 | `elapsedTicks` climbs 1 per Turn — her faction's own Turn-ends, not the global tick |
| At Turn 9 | channel completes; Master **250 → 150**, exactly the 100 the rank-EX cost says, paid only on success |
| `onComplete` | the `Hanging Gardens of Babylon` platform actor created at her panel, elevation 20, with Semiramis aboard |

**One thing deliberately left as it is.** `canUseAbility` still refuses the declaration when the
Master cannot afford the cost — *"the Servant cannot use its Noble Phantasm if its Master's Health
is equal to or less than the amount that would be lost"* — even though the payment is deferred.
Dropping that gate too would let a Master be killed three Turns later by a channel they could never
have paid for, which is worse than the refusal and is not what the sheet asks for: its clause is
about *when Health is lost*, not about when affordability is checked. Noticed because the rolled
Master in the test war had a maximum of 80 against a rank-EX cost of 100 and could never have fired
her signature Noble Phantasm at all — which is a weak Master, not a defect.

### AA. A summon variant's `overrides` do not survive a world load — **fixed 2026-09-16**

**Reached: Semiramis**, the only Servant with a `summonVariant` block.

`engine/summon.mjs#sheetPatch` merges the chosen branch's `overrides` into the actor at commit
(`Object.assign(patch, branch?.overrides ?? {})`), and for the `dsc` branch those are a **Range of
3**, a **range-banded normal attack** (STR at 1–2, MAG at 3+), and **4◈ Sustainability**.

**The cause is not data preparation**, which is what this entry claimed when it was filed. Two
measurements settled that, and they are worth keeping because the first one is the trap:

- Writing `range.panels: 3` and `sustainability: 4◈` onto the live actor and calling
  `prepareData()` — the values **stayed**, prepared and persisted. Nothing reverts them
  continuously.
- Building a **fresh** Semiramis through `commitWar` — `variant: "dsc"`, Range **3**,
  Sustainability **4◈**, `normalAttack: rangeBanded`, all three correct *and* present in
  `toObject()`. Reloading the page — Range **2**, **2◈**, `fixed`, persisted.

It is the **content sync**. `migration/runner.mjs` reconciles every world actor against its pack
template on every world load, and the template is Semiramis's un-varianted sheet. `reconcileSystem`
already keeps `summonVariant.variant` through that — `SUMMON_VARIANT_OWNED_BY_WORLD` — but the
branch's overrides land on **top-level** keys (`range`, `sustainability`, `normalAttack`), and every
one of those is the pack's. So the flip survived and its entire consequence did not.

| | Branch says | Document held after one reload |
|---|---|---|
| Range | 3 | **2** |
| Normal attack | `rangeBanded`, two bands | **`fixed`**, no bands |
| Sustainability | `4◈` | **`2◈`** |

A Servant claiming a variant while carrying none of it is worse than either honest state, and it was
invisible because the two sheets differ by three fields nobody re-reads after summon. Distinct from
§46.4-Y, which was the *id* not reaching the snapshot; this is the *overrides* not surviving a load.

**The fix** is `applyVariantOverrides` in `migration/content-sync.mjs`: after the pack's keys are
taken, a world actor with a resolved `variant` has that branch's overrides re-applied over them. The
branch spec is read from the **pack**, never from the world's baked copy, so editing what a variant
*does* is still a content update and reaches a summon already standing on a board; only the keys the
branch actually names are touched.

**Verified live.** The already-corrupted Semiramis **healed herself on the next load** — Range 3,
4◈, `rangeBanded`, all persisted — and stayed that way across two further reloads.

### AB. The scheduler's boundary claim could freeze the match permanently — **fixed 2026-09-16**

**A regression introduced by §46.4-D's own fix**, found while waiting for Semiramis's channel to
tick and worth more than the clause that exposed it.

§46.4-D gave each scheduler boundary a claim, because `game.users.activeGM?.isSelf` elects a *user*
and is true for every connection that user holds — two tabs on one Gamemaster both ran the whole
turn-end sequence. That is real, and it was measured as Mad Enhancement draining 40 where the sheet
says 20. The claim was keyed on `system.globalTurn`.

**`globalTurn` is advanced by the very sequence the claim guards**, at `scheduler-hooks.mjs` line
162, a hundred lines below the claim at line 53. So anything throwing in between — and the endTurn
sequence is the most failure-prone path in the system — left the claim written and the counter
where it was. Every later boundary then read the same tick, found `claim.turn >= tick`, and refused.
**Nothing in the match ever ticked again**: no drains, no periodics, no expiries, no cooldown
advances, no channel ticks, no Turn budget reset.

**Measured live**, after fourteen Turn changes on the Semiramis board:

```
globalTurn:    0
scheduleClaim: { turn: 0, token: "PP9RrW7AXI5R3qoc", round: 8 }
channel:       { ticksRequired: 9, elapsedTicks: 0 }
```

— with `combat.round` at **9**, because the round scale has its own key and was still advancing. A
match that looks like it is running and is not.

**The fix** is to stop keying the claim on our own derived counter. `rules/schedule-claim.mjs`
names a boundary by its own identity — `boundaryKey` gives `"r3t1"` for a Turn and `"r3"` for a
Round — from Foundry's `round` and `turn`, which it advances *before* firing `updateCombat` and
which do not depend on our sequence succeeding. The election is unchanged: both connections still
write a token, the server still serialises them, and whichever token survives proceeds.

**No migration is needed**, and this is why the key is a string: `alreadyClaimed` compares with
`===`, a number is never equal to a key, so a world frozen by the old shape thaws on its next
boundary. **Verified live on the frozen world above** — one Turn change and `globalTurn` went
**0 → 1** with the claim rewritten to `{ turn: "r10t0", round: "r9" }`, then the channel ran its
nine Turns to completion.

The general lesson, and the third entry in §46.3's collection: *a guard must not be keyed on state
that only the guarded work produces.* It is a deadlock with a single writer.

### AC. Every field's `actedTurnEnd` event was dead — **fixed 2026-09-16**

**Reached: Semiramis's Sikera Ušum, clause b.** *"When a Unit other than Semiramis or her Master
Acts then ends its Turn within the NP area, it is inflicted with Poison."*

It is authored exactly right — an `interiorEvents` entry on `actedTurnEnd` with `requiresActed:
true`, `relations: [ally, enemy]` and `excludeOwnerMaster: true` — and `runFieldEvent` filters on
`u.acted`. The dispatcher is the problem.

`onTurnChange` builds a board at the top (line 55), runs `scheduler.endTurn` against it (line 83),
and dispatches the field events afterwards (line 101) — and `runFieldEvents` called
`currentBoard()` **again for itself**. By that point the sequence has cleared the turn state, so
the board it built reported `acted: false` for every Unit on the map and the filter matched nobody.

Mad Enhancement's drain fires on the same event and was never affected, which is exactly why this
survived: it is dispatched from *inside* `scheduler.endTurn`, off the `actedUnits` list the hook
captured at line 58 — before the reset. So `actedTurnEnd` looked alive on every board it was ever
watched on.

**Measured**, with a console probe at the dispatch, a live field and a Servant standing in it whose
`acted` and `turnState.tick` had been set a moment earlier:

```
[FGTDBG] actedTurnEnd semiramis-sikera-usum produced 0
         units …:acted=false:f=0, dKYxPs:acted=false:f=1, …
```

`dKYxPs` is Heracles — inside the field (`f=1`), acted, and reported to the filter as idle. After
the fix, the same probe on the same board:

```
[FGTDBG] actedTurnEnd semiramis-sikera-usum produced 1 passedBoard true
         units …, dKYxPs:a=true:f=1, …
```

**Two clauses in the corpus were affected and both were inert**: Sikera Ušum clause b, and the
acted half of Jack's Mist (*"at the end of its Turn **or at the end of a Turn they Act** while
still within the Mist"*) — whose plain `turnEnd` half was the subject of its own earlier fix and
which is dispatched from the same place.

**The fix** is to stop re-deriving the board. `runFieldEvents` takes an optional `board`, and the
boundary hook passes the one it already holds — the same board `endTurn` itself ran against, and
the same one `ctx.actedUnits` came from, so the field's view of who acted and the scheduler's are
now one view instead of two. `currentBoard()` remains the default for the contact path, which is
mid-move and wants the freshest read it can get.

A near relative of §46.4-AB: not a guard keyed on the work it guards, but a *reader* re-deriving
state the work had already consumed. Turn state is documented as stale-by-reading; the cost of
reading it twice is that the second read is of a different Turn.

**What is still unverified** on this Noble Phantasm, and recorded rather than implied: rules a, c, d
and e. All three interior rules (`ImmunityDowngrade`, `VulnerabilityAmplifier`,
`PeriodicOverride`) are present and correctly shaped on the live field and clause b emits its
`applyEffect` intent — but none of the three was ever *observed changing a number*, which is the
only standard §46.1 accepts. They remain unverified, and — like every Clause in the roster — are
`Untouched` until her audit is run.

**A measurement error worth keeping**, because it cost most of an afternoon and would cost it again:
effect instances are **ActiveEffects** (`CONFIG.ActiveEffect.dataModels.fgtEffect`), not embedded
Items. Reading `actor.items.filter(i => i.type === "fgtEffect")` returns `[]` for a Unit carrying a
dozen of them, and `createEmbeddedDocuments("Item", [{type: "fgtEffect"}])` **succeeds silently and
creates nothing**, because `fgtEffect` is not a registered Item subtype. Four separate clauses were
briefly believed broken on that basis — Sikera Ušum's rule b, Arrogant King's Poison's two effects,
and the Hanging Gardens' owner buff — and all four were working the whole time. Read
`actor.effects`. §46.2 has it now.

### AD. `stage: flat` had no reader, so Territory Creation multiplied instead of adding — **fixed 2026-09-16**

**Reached: Semiramis's Territory Creation**, and it belongs to every bearer of the Skill.

> *"When this Unit is in its Home Base, all damage dealt by it is increased by 6d20, including NP."*

Dice **added**, which is stage 7 — where Divinity's +50 goes. Every Territory Creation in the corpus
says exactly that: `DamageModifier` with `stage: flat` and a `rollTable`/`roll` of
`6d20 / 5d20 / 5d10 / 5d8 / 5d6 / 5d4` by rank.

`DamageModifier`'s executor never read `stage`. It always pushed `atkUp`, which the pipeline reads
at **stage 4 as a percentage** — so the dice were rolled, and then applied as a percent.

**Measured live**, Semiramis in her own Home Base at rank C (`5d8`), four Normal Attacks:

```
Atk Up Territory Creation   +25%   +15%   +17%   +16%
```

A varying 5d8 in the percentage bucket. At EX it is `6d20`, so a Servant in her own Territory dealt
up to **+120% damage** where her sheet grants a flat +120 — an error that scales with Base Attack
instead of being constant, and worth roughly double at a 200 Base Attack.

It had never been caught because the clause needs a Home Base, and §46.11 records Medea's two
Territory Creation passives as untested for precisely that reason.

**The fix** gives `stage` a reader: `stage: flat` routes to `flatDamage` (or `flatReduction` when
the clause is about damage *taken*), which are the generic members of the pipeline's own
`FLAT_ATTACK_KEYS`/`FLAT_REDUCTION_KEYS`. An explicit `modifierKey` still wins.

**And one piece of content had to be corrected with it.** `vorpal-blade.yml` carried `stage: flat`
on two rules whose own comments say *"they belong in the same combined-percent bucket, where 3x is
+200%"* — it had the behaviour it wanted only because the field was inert. Both `stage: flat` lines
are gone; the rules are unchanged otherwise, and +50%/+200% stay percentages. A test fixture in
`bounded-fields.test.mjs` had the same shape and was aligned to the Labyrinth's real content, which
authors no `stage` at all.

**Verified live.** Stage 4 no longer mentions Territory Creation; stage 7 now reads
`flatDamage Territory Creation +20 / +30 / +21`, a 5d8 added beside Divinity's +30. Her defensive
half was confirmed on the same board: stage 12 shows `damageNegation Territory Creation −30`, a
3d10+10 for an ally standing in their own Home Base.

### AE. A Shield of 200 that absorbed nothing — **fixed 2026-09-16**

**Reached: Semiramis's Scales of the Sacred Fish**, and the sixth member of §46.4-M/P/T/Z/AB's
family: *the two use paths do not do the same thing*.

> *"Used at the start of a Combat Phase when Semiramis or an allied Unit within a 2 panel area of
> herself is Attacked; the Unit gains the Shield (200) buff for 2◈ Turns."*

Everything about it was right except who called it. `scalesShield` declares
`absorbs: { poolFrom: sourceAbility }`, the ability declares `shield: { health: 200 }`, `barrierOn`
finds the item — and `refreshShield` carries a tested default, *"a fresh 200 on every cast"*, whose
own comment says it was **added for this Servant**.

`refreshShield` had exactly one caller: `engine/attack.mjs`'s `payAbilityPrice`. Scales of the
Sacred Fish is `countsAsAttack: false` on a `whenAllyAttacked` window — deliberately, because an
earlier fix routed it off the attack path so it would stop spending her Attack and opening a Combat
Process against the ally it shields. So it goes through `useSkill`, and the pool was never filled.

**Measured live**: Semiramis cast it on herself, took an ordinary Normal Attack, and went
**750 → 733** while holding the buff, with `system.shieldHealth: **0**` against a declared 200.

**The fix** is one line in `useSkill`, placed where the attack path puts it — before `recordUse`,
because `refreshShield` reads `timesUsed` to tell a first projection from a later one.

**Verified live**: the cast fills the pool `0 → 200`, and the next Normal Attack leaves her Health
at **733 → 726** while the pool goes **200 → 0**. Seven points of overflow past a 207-damage hit,
and 200 absorbed.

### AF. `damageStepEnd` asked the attacker a question only the board could answer — **fixed 2026-09-16**

**Reached: Sikera Ušum rule a.** *"Semiramis' Normal Attacks which use Base Attack (STR) inflict
Poison."*

It is an `OnEvent` on `damageStepEnd` predicated on
`["self:inField:semiramis-sikera-usum", "attack:kind:normal", "attack:component:str"]`, and the
ability's own comment records that `self:inField:` had to be added to `DEFERRED_PREFIXES` because it
is *"a board annotation, unknowable at `contributionsOf`'s actor-only pass."*

Deferring the predicate was right and not enough. `fireDamageStepEnd` built **both** subjects with
`unitSnapshot(actor)` — which is exactly the actor-only pass the comment warns about. A snapshot has
no `fields`, so the deferred predicate was evaluated against an option set that could never contain
`self:inField:`, and the clause failed on every attack she ever made.

**Measured live**, Semiramis standing in her own Throne Room:

| subject | `fields` | emits |
|---|---|---|
| the board's unit | `["semiramis-sikera-usum"]` | `self:inField:semiramis-sikera-usum` |
| `unitSnapshot(actor)` | **absent** | nothing |

**The fix** builds both subjects with `unitFrom(board, doc) ?? unitSnapshot(doc)`, from a board
computed once and reused for the event context — the defender too, because the event fires on the
attacker but half of what a rider asks is about who was hit.

**Verified live**: the same Range-1 `BA(STR)` Normal Attack from inside the Throne Room now leaves
`poison` at stage 1 on the defender. Before: nothing, ever.

The third of a family — §46.4-V (a hand-assembled subject answering `null` for `stance`), §46.4-AC
(a rebuilt board that had forgotten the Turn), and this. *A snapshot is not a board, and a board
question asked of one is answered "no" rather than refused.*

### AG. An immunity that could not be downgraded — **fixed 2026-09-16**

**Reached: Sikera Ušum rule d.** *"When a Unit with Poison Immune effects is in this NP area, the
Poison Immune effect is reduced to a Poison Resist effect, the chance of being inflicted with Poison
is reduced by 75%."*

Every piece existed. `ImmunityDowngrade` produces a suppression, `annotateFields` writes it onto the
units standing in the area, and `effect-applier.mjs`'s `immunityDowngradeFor` reads
`target.suppressions` at the immunity gate and lets the application through when one matches — with
a comment naming this very clause as its reference case.

The intent path built its subject with `unitSnapshot(target)`. Suppressions are a **board**
annotation, a snapshot has none, so the downgrade was never found and the immunity blocked
absolutely. `resistOf` reads `unit.suppressions` for the clause's other half — *"Units with Poison
Resist effects that are not Poison Immune in this area have the magnitude of those Poison Resist
effects halved"* — so both halves were dead for one reason.

**Measured live with real content on both ends.** Hassan of Serenity (*"Serenity is Immune to Poison
and Deadly Poison"*, authored as `Immunity: [poison, deadlyPoison]`) was summoned into the Throne
Room and hit repeatedly by Semiramis's `BA(STR)` Normal Attack, which inflicts Poison inside the area
by rule a:

| | Poison landed |
|---|---|
| before the fix | **0 of 14** |
| after the fix | **3 of 14** (21%) |

The sheet predicts 25%. A run of 0/14 at p=0.25 is a 1.8% outcome, and her board row carried the
suppression in full the whole time while `immunities` still read `["poison", "deadlyPoison"]`.
The suppression is present only while she stands inside: `suppressions: 1` in the Throne Room,
`0` out of it.

**The fix** is the same shape as §46.4-AF, one layer down: `unitFrom(board, target) ?? unitSnapshot(target)`,
with the board built **once per batch** rather than once per intent — `applyIntents` walks every
effect in a batch and `currentBoard()` assembles the whole map.

**Rule e has no content to press.** *"Units in the NP area who are weak to Poison receive double
Poison Damage"* needs a Unit weak to Poison, and nothing in the corpus declares a weakness of any
kind — `weakTo`/`weakness` appear nowhere in `packs/_source`. `VulnerabilityAmplifier` is correctly
shaped on the live field and is recorded as unexercised rather than working.

### AH. An `ApplicationChance` scoped to nothing — **fixed 2026-09-16**

**Reached while authoring content for Sikera Ušum rule e**, by making the same mistake in a new
file and then finding it already in an old one.

`ApplicationChance`'s executor reads `el.effect` — `effectId: el.effect ?? null` — and
`rules/authoring/elements.mjs` offers the same key. An element authored with `effectId:` therefore
resolves to a **null** scope, and `chanceContribution`'s test is
`if (c.effectId && c.effectId !== def.id) continue` — a null scope matches **every** effect rather
than none.

`soaked.yml` had it. Clause (a) is *"when this Unit receives Ice damage, it has a 25% chance of
being inflicted with Freeze"*, and unscoped it raised the chance of **every debuff** landing on a
Soaked Unit under an Ice attack by 25 points. Silent, and generous — the same direction §46.4-J's
sign errors failed in.

Anastasia's own test asserted `r.effectId === "freeze"` against a file that said `effectId`, so the
pair agreed with each other and with nothing else. Both are corrected, and the guard is a corpus
walk rather than one assertion: `application-chance-key.test.mjs` fails if any authored
`ApplicationChance` anywhere in `packs/_source` uses the wrong key again.

### AI. Two contribution buckets that were collected and handed to nobody — **fixed 2026-09-16**

`collectContributions` fills a bucket per element kind and the snapshot projects them onto the unit
— `immunities`, `applicationChances`, `checkModifiers` and the rest are all listed explicitly. Two
were not: **`vulnerabilityAmplifiers`** and **`periodicOverrides`**.

Both reached a unit by exactly one route: `rules/bounded-fields.mjs`'s `annotateFields`, which
appends them from a **field's** interior rules. So the elements worked perfectly inside Sikera
Ušum's Throne Room and did nothing at all anywhere else — an ability or an effect contributing
either one was collected, projected nowhere, and read by no one.

**Van Gogh's *Channel Marker Soul* is the live casualty**:
`{ key: VulnerabilityAmplifier, effectId: curse, factor: 0.5 }` on an ability — a halving of Curse
damage that has never once applied.

Found the moment `weakToPoison` was authored: the new effect's own amplifier was collected and
absent from the board unit, while the field's sat beside it in the same list.

### AJ. A widened periodic ticked twice at a boundary that satisfied both its triggers — **fixed 2026-09-16**

**Reached: Sikera Ušum rule c**, on the second pass over it.

> *"Units inflicted with Poison while within this NP area receive Poison damage **at the end of its
> Turn and at the end of any Turn it Acts**, in addition to at the end of the Round."*

Three occasions, and two of them coincide constantly — a Unit acting on its own Turn is the
ordinary case. `endTurn` makes two `tickPeriodics` calls at one boundary,
`("turnEnd", every unit)` and `("actedTurnEnd", the ones that acted)`, and a widened instance
answers both. The `turnEnd` branch was already gated on `u.factionId === ctx.activeFactionId`,
which is *"the end of ITS Turn"* and correct. The acted branch had no matching gate.

So the **common** case took the tick twice and the **rare** one — acting during an enemy's Turn,
i.e. reacting — took it once, which is the clause upside down. Measured at stage 1: **40** where
§A.12's curve and `periodicDamageFor` both say 20, with a single instance and a single override on
the unit.

The cure reads like the sheet: *"any Turn it Acts"* means any Turn that is **not its own**, because
its own is already the first half of the sentence.

**Verified live**, six boundaries with the same stage-1 Poison inside the Throne Room:

| boundary | damage |
|---|---|
| its own faction's Turn, having Acted | **20** (was 40) |
| another faction's Turn, having Acted | **20** |
| the boundary that also rolls the **Round** | **40** — the round tick *plus* the acted tick, which is exactly what *"in addition to at the end of the Round"* says |

The same double reads as a fault from outside, and did once. #108's *"second 160"*: Heracles at
stage 4 lost **320** at a Round boundary where a dry run of `endRound` alone gave 160. The Round's
last Turn was his own Faction's, so `endTurn` ticked him for *"the end of its Turn"* and `endRound`
for *"the end of the Round"*. A live dry run at stage 2 gives **40** for his own Turn's end, **40**
for the Round's, and nothing for another Faction's. Pinned in `test/unit/periodic-double-tick.test.mjs`.

### AK. Presence Concealment hid a Unit from the rules and from nobody else — **fixed 2026-09-16**

> *"This Unit cannot be targeted for an Attack or an enemy Unit's Skill."*

The rules half has worked since the Skill was authored — §46.14.1b records an adjacent, in-range
attacker refused by name, *"Semiramis is concealed — it cannot be targeted directly"*. What nothing
ever did was hide the **token**. A concealed Servant sat on the canvas in plain sight of every
player, who could read its panel, its facing and its Health bar, and simply route around a Skill
they could see perfectly well was there. Concealment the table can see through is a rules footnote
rather than a Skill.

Raised by the game's author, with the reading to use: **invisible to non-allies**, the way
invisibility works in D&D 5e and Pathfinder 2e.

`rules/concealment.mjs#hiddenFromViewer` is the whole decision and is pure — it takes the unit, the
viewer and the faction roster rather than reaching for `game`, because the canvas asks it once per
token per visibility pass. Who still sees a concealed Unit:

- the **GM**, always — a token hidden from the one person who has to move it is a lost token;
- anyone with **OBSERVER** on the actor, which is how a player finds their own Assassin;
- the Unit's **own faction and its declared allies** — your side knows where it put the thing, and
  what concealment buys is that the enemy does not.

`apps/canvas/token.mjs` consumes it, and the shape matters: it overrides the **`isVisible` getter**,
not `_isVisible()`. Foundry 14 has no such method — `isVisible` is a getter on `Token.prototype`
with the ray-casting behind it in `CanvasVisibility#testVisibility` — so overriding the method older
versions had installs something nothing ever calls. It was written that way first and the live world
answered `super._isVisible is not a function`, which is the good failure: a silent one would have
been a fix that tested green and did nothing on a board.

A perception refresh goes with it (`engine/token-vision.mjs`). Foundry only consults visibility
during a pass, and applying an ActiveEffect does not start one — so without it the Servant stayed on
screen until somebody happened to move, and reappeared just as late.

**Verified by logging in as each user in turn**, which is the only way this one can be verified —
the GM sees everything by definition, so a GM-session check would have proved nothing. Semiramis is
faction-1 and owned by Player1; Heracles is faction-2 and owned by Player2; no alliances. Both
Servants adjacent on open ground, Heracles with vision range 2, so she is squarely inside his sight.

| viewer | before concealment | after concealment |
|---|---|---|
| **Player2** (enemy) | visible | **hidden** — and Foundry's own base getter still says `true`, so the override is doing it and not the fog |
| **Player1** (owner, same faction) | visible | **visible** |
| **Gamemaster** | visible | **visible** |

Heracles stayed visible to Player2 throughout, which is the control that says the scene had not
simply gone dark. Looked at on the canvas as well as read off the getter: Player2's board draws
Heracles with the panel beside him — hers — empty and lit.

**One measurement hazard cost a false negative on the way**, and it is in §46.2 now: Player1 first
reported not seeing her own Servant, which looked like the fix over-reaching. It was the test board.
Deleting the Hanging Gardens out from under both Servants left Semiramis's token stamped with the
**deleted platform's `level`**, so she was off-level for everyone and Foundry's own getter — not the
override — was refusing her. Asking `Object.getOwnPropertyDescriptor(Token.prototype, "isVisible")`
for the base verdict beside the override's is what separated them, and is the probe to reach for
whenever an override is suspected.

### AL. The whole `roundEnd` scheduler was dead — **fixed 2026-09-16**

**Mine, from §46.4-D, and the most consequential defect in this audit.**

§46.4-D gave each scheduler boundary a claim so two tabs on one Gamemaster could not both run a
sequence, and §46.4-AB re-keyed it on the boundary's own identity. Both were right. What neither
noticed is that the claim stored **one shared `token`** for two scales — and **a round change is
always also a turn change**, so `onTurnChange` and `onRoundChange` both run `claimBoundary` at the
same instant.

`claimBoundary` writes its token, settles, and reads back to see whether its own survived. The
turn's write lands last. The round's read therefore finds a stranger's token, concludes it lost the
election, and returns false — **so the round sequence never ran at all.**

Measured with a probe at the top of the hook:

```
[FGTDBG-ROUND] ENTER round= 42 sched= true started= true dir= 1 update= {"round":43,"turn":0}
[FGTDBG-ROUND] claim won= false
```

Everything downstream of `scheduler.endRound` was silently inert. That is not a corner: **Poison,
Burn, Freeze and Scald all name `roundEnd` as their own native trigger** (`PERIODICS`), so every
periodic in the game except the three `turnEnd` ones stopped dealing damage. So did HGoB
Construction's per-Round gain, the Round-scaled field upkeep, and every `OnEvent roundEnd` clause in
the corpus.

**How it hid.** The turn scale kept working perfectly, and it is the one that fires three times as
often — drains, cooldowns, expiries, turn budget. A board looks alive. And the audit's own Poison
work had been measuring Sikera Ušum's *widened* Turn-end ticks (§46.4-AJ), which come from the
`turnEnd` call and were never affected; the native Round tick was never separately asked until
Construction source 3 refused to fire.

**The fix** is a token per scale — `turnToken` and `roundToken` — so the two elections cannot
collide. A world holding the old single-`token` shape has neither, so both scales proceed once and
write the new one; no migration.

**Verified live** at a round boundary, with a control on either side of it:

| boundary | Poison (stage 1) | HGoB Construction |
|---|---|---|
| a plain Turn | 0 | 0 |
| a plain Turn | 0 | 0 |
| the Turn that **rolls the Round** | **20** | **+7** |

20 is §A.12's stage-1 figure and 7 is source 3's `1d4+2` plus Greece's adjacency bonus. Both were
**0** at every boundary before the fix.

*The lesson is the one §46.4-AB already stated and this is the second half of: an election needs an
identity per thing being elected. Two scales sharing one token is two elections sharing one ballot
box.*

### AN. Discover was offered to everyone, without limit — **fixed 2026-09-16**

Two rulings from the game's author, both narrowing what the engine did. §46.14.3 had left the first
as an open question and the second had not been noticed at all.

**Only Servants watch.** Presence Concealment clause 6 says *"an enemy **Servant's** Range (or
Detect)"*; Ch. 05 quotes the source's general rule as *"an enemy **Unit's**"*, and
`discoverAttempts` had followed the general one — it filtered on enemy-ness and distance and nothing
else. So a **Master** standing beside a concealed Servant rolled as readily as the Servant hunting
her. Measured live: two watchers at 35% each against a sheet that offers 35%, which is **58%** for
one step. The Skill's own wording governs.

**And a faction gets three attempts per Turn against one concealed Unit.** Not three per Servant —
three for the whole faction, spent in the order its Servants acquired the target, with no Servant
attempting twice against the same target in one Turn. The budgets are **per faction**: a second
faction that has never looked still has all three, however many the first has spent.

Without the cap, concealment was defeated by arithmetic rather than by play. A concealed Servant
walking past six enemies rolled six times, and at Semiramis's 35% that is a **92%** chance of being
found for a single step — so the Skill was worth least exactly where a player would most want it,
in front of a massed enemy line.

**Where the record lives.** `system.discoverBudget` on the **concealed** Unit —
`{tick, spent: {factionId: [watcherId]}, acquiredAt: {watcherId: tick}}`. All three facts are about
a *pair*, this Unit and one watcher, so one document carries them and it is discarded with the
concealment it belongs to. `spent` clears when the tick moves on; **`acquiredAt` does not**, because
*"order of arrival"* is about who found this Unit first and that is a fact across Turns, not within
one. Every enemy Servant in range is recorded, not merely the ones the budget can still afford —
otherwise the fourth watcher of a Turn would be treated as having arrived later than it did and
would keep losing its place in the queue.

An attempt is charged **whether or not it succeeds**: the faction looked.

**And the cap is a table setting**, `discoverAttemptsPerFaction`, asked for by the author and wired
the way `masterProtection` is: registered in `settings.mjs`, carried to Layer 2 on `board.rules`,
never read by the rules layer directly. `??` and not `||` in the fallback, because **0 is a legal
value** and means *"no Discover rolls at all"* — a table that wants Presence Concealment absolute.
Absence falls back to the rule as written, since every board built before the setting existed
carries no value for it. Verified live at 3, 5, 1 and 0 against the same four watchers: **3, 4, 1,
0** offered — 4 at a cap of 5, because the cap is a ceiling and not a quota.

**Verified live**, Semiramis concealed with four enemy Servants ringing her and an enemy Master
adjacent:

| | |
|---|---|
| Attempts offered | **3**, not 5 — and the **Master is not among them** |
| First `runDiscoverChecks` | 3 offered, the first succeeded, so **1** charged |
| Second | **2** offered — the remainder of the faction's three — both charged |
| Third | **0** offered. The faction is out for the Turn |
| `acquiredAt` | all **four** Servants recorded, at the tick they arrived |
| Next Turn | **3** offered again; `spent` cleared, `acquiredAt` kept at its original ticks |
| The setting at 3 / 5 / 1 / 0 | **3 / 4 / 1 / 0** offered — 4 at a cap of 5, because only four enemy Servants were in range |

### AO. A war fought in no Region inherited the previous war's — **fixed 2026-09-17**

**Reached: every war whose draft names no Region**, in any world that has ever run one that did.

`currentWarRegion()` is `game.combat?.system?.region || setting("region")`, and a match that states
no Region stores `null` — which is falsy, so it falls straight through to the world setting.
`commitSummon` has written that setting on every summon since it was written, so once any Region war
has been run the value is sticky, and `commitWar` wrote only the match.

**Measured**: a draft with `region: ""` built a war whose own record said Region *none* and whose
board played **Greece** — Asterios at STR/END **EX--** instead of A++, Max Health **1800** instead
of 1700, Achilles 1600 instead of 1500. Nothing said so; the wizard's record said the Region was
none. Every damage figure measured against a printed sheet number would have been wrong by a rank.

`commitWar` now records the draft's Region through `setWarRegion` **before** anything is summoned,
so the match, the setting and the board agree. Fixing the precedence instead would have been worse:
`prepareSummon` reads the setting too (`region ?? setting`), so a board-only fix would have left the
summon grants wrong while making the Ranks right. One writer, at the one moment the Region is
decided. **Verified**: the same draft now builds A++/A++, 1700, `setting: ""`, `warRegion: null`;
and a draft naming Greece builds all three agreeing on `greece`.

### AP. No bounded field's interior rules reached the movement gate — **fixed 2026-09-17**

**Reached: every field with an `interior` MovDelta** — Ch. 28's whole interior axis.

`engine/movement-hooks.mjs#onPreMove` validated against `unitSnapshot(actor, document)`, which runs
the unit's own contributions and stops. The bounded-field pass belongs to `snapshotBoard`, because
whether a Unit stands inside a field is a fact about the board rather than about the Unit — so the
one gate that rations movement could not see a single field's interior rule.

**Measured live in Asterios's own Chaos Labyrinthos, in both directions:**

- *"Asterios' MOV is increased by 4 while within the Labyrinth"* — the board said **8**, his actor
  sheet said **8**, and a five-panel path was refused: *"This path is 5 panels; 4 remain of MOV 4."*
- *"The MOV of all enemy Units within the Labyrinth is reduced by 2 (minimum MOV=2)"* — EMIYA, whose
  board MOV inside was **2**, walked **3** panels and the mover allowed it.

The second is the one that matters: a trap that does not slow anybody is the whole of what the
clause is for. `movementAllowance`, the HUD's reader, was blind the same way and is fixed with it —
the gate and the display now answer out of one shape, which §46.3 lists as its own defect class.

### AQ. A bounded field trapped its own owner — **fixed 2026-09-17**

**Reached: every field whose `enemyExit` is stricter than `free`.**

`membershipVerdict` split the relation two ways — `relation === "ally" ? "ally" : "enemy"` — and
`relationTo` answers **`self`** for the field's owner. That third relation was added so
`relations: [self]` interior rules could find the one Unit they are written for, and this line was
never updated, so `self` fell to the `enemy` branch.

**Measured live** with `allyExit: free` and `enemyExit: rollRequired` authored: Asterios's **Master**,
standing beside him inside the Labyrinth, walked out free; **EMIYA** was held to the 20% roll; and
**Asterios himself** was refused — `{ok: false, reason: "rollRequired"}`, the step out rejected by
`blockedByFieldExit`, and the action bar offering him the escape ladder his own Noble Phantasm
offers his victims. The only way out of the trap he built was to roll against it.

Sikera Ušum's Throne Room is unaffected: `trappedAtActivation` answers by id above this branch,
which is the whole reason that case is stated separately.

### AR. The veteran clause's MOV exemption had no reader — **fixed 2026-09-17**

**Reached: Chaos Labyrinthos**, the only field authoring `veteranBonus.noMovPenalty`, and the shape
Ch. 28 defines for any that follow.

Clause 9's third part — *"…and its MOV is also no longer halved within the Labyrinth"*, granted to a
Unit that has escaped once and to *"all allied Units directly next to"* it — was authored, carried
through the schema, and read by nobody.

**Measured live**: Achilles, `escapeHistory {escaped: true}`, back inside the Labyrinth, read MOV
**5** against his own 7 — exactly what a first-time prisoner reads. **After**: Achilles **7**, and
EMIYA, standing adjacent to him inside, **4** — both at their base MOV, while a non-adjacent ally
stays slowed and the owner's own `relations: [self]` bonus is untouched.

`veteranStatus` is now the one reading of "veteran", used by the escape ladder and by the interior
rules, so a second spelling cannot drift from the first.

**This settles the ambiguity the clause list flagged.** Clause 3 says *"reduced by 2 (minimum
MOV=2)"* and clause 9 says *"no longer halved"*. No halving is stated anywhere in the Noble Phantasm
and clause 3 is the only MOV penalty it has, so the two sentences are about the same penalty:
clause 9 switches off whatever clause 3 imposed, however the sheet spells the number.

### AS. Mad Enhancement's clause 5 never charged anybody — **fixed 2026-09-17**

**Reached: all six Mad Enhancement bearers.** Two independent faults on one clause, either enough.

**The rule and its only caller passed each other.** `onMasterDefeated` asks *"was Mad Enhancement
active when the Master died?"* by walking `servant.abilities` for a `slug`/`active` pair — it was
moved there because `modes` was a field nothing wrote, and its own comment says so. `engine/io.mjs`
still built `modes` and never started building `abilities`. **Measured live**, the same Servant side
by side: called the way io calls it the function returned `setContract` and `lockModes` and nothing
else; called with `abilities` it returned those and the Sustainability charge.

**And the charge was in the wrong denomination.** `servant.sustainability` is the RESOLVED clock in
**Turns** — 6 for a 2◈ Servant at three Turns to the Round, and the function's own guards exist to
insist on that — while the descriptor carried a bare `delta: -2`. The sheet says *"reduced by 2◈
Turns"*, which is six.

**Measured live, before and after**: before, the Master died with Mad Enhancement active and
`sustainabilityRemaining` stayed `null` with the clock at **6**; after, the descriptor reads `-6`
and a 2◈ Servant reduced by 2◈ reaches exactly **0**.

### AT. A mode's lockout only ever started on the way ON — **fixed 2026-09-17**

**Reached: every mode carrying `toggleLock`** — the six Mad Enhancement bearers and Mannanán's
Holder Mode.

*"…it can only be deactivated 2◈ Turns after it was activated, **and vice versa**"* is two symmetric
waits off one clock that restarts on every flip. Both writers — the sheet's toggle and `io.setMode`
— stamped `toggledAt` on activation only, so the second half was not enforced at all.

`rules/modes.mjs#canToggleMode` has read the lockout correctly since it was written and its unit
tests prove it refuses either direction inside the window. They hand it a `toggledAt` directly,
which is the one thing the writer was getting wrong — the gate was right and the clock it reads was
never wound.

**Measured live**: active since tick 10, switched off at tick 40 (permitted, thirty Turns elapsed),
`toggledAt` still reading **10**, and `canToggleMode` answering `{ok: true}` to switching it straight
back on in the same Turn. Past its first 2◈ the mode was a free toggle for the rest of the match.
**After**: the switch-off restamps the clock and the very next click is refused in the interface —
*"Mad Enhancement was switched too recently — 6 more turn(s)."*

### AU. `@magnitude` was substituted for a value and not for a chance — **fixed 2026-09-17**

**Reached: two shipped effects** — `Bleed Atk` and `Terror` — and any authored the same way.

`rules/snapshot.mjs#resolveRuleValues` resolved `value` and `npValue` against the effect instance and
nothing else. A magnitude is not always a modifier's size: Appendix A's on-hit riders put it on a
**chance**. `Bleed Atk` is the one-line `effect: { id: bleed, chance: "@magnitude" }`, and `Terror`
carries the same reference on the Stun in its `then` list. Both kept the literal string all the way
to the scheduler, which gates on a number and refuses what it cannot read.

**Measured live** with the chance staged to 100: the `damageDealt` event fired, the handler was
present with its `attack:kind:normal` predicate satisfied, `pendingRolls` emitted **no die at all**,
and `fireEvent` returned a log entry and no intent. `engine/attack.mjs#fireDamageDealt` exists
precisely so that *"every on-hit rider in the catalogue"* works, and it was raising the event for
handlers that could not act.

**After**: the chance resolves, `pendingRolls` emits `chance:<unit>:ApplyEffect:bleed` as `1d100`,
the intent is produced, and the Bleed lands on the victim with an expiry exactly 1◈ out. The
substitution reaches `chance` on a rule, on the effect an action applies, and on each entry of a
`then` list — named carriers only, because a general deep walk would start rewriting predicates and
effect ids that merely happen to contain the same text.

### AV. A Region override moved the field and not the area that debuffs it — **fixed 2026-09-17**

**Reached: Chaos Labyrinthos**, the only content with a `regionSizeOverride`, and any ability whose
targeting and field are meant to name one area.

The Noble Phantasm states its area **twice** — `targeting.shape.size: 9`, for the Units its
activation debuffs reach, and `field.geometry.shape.size: 9`, for the Labyrinth those Units are
trapped in — and only the second carried the override. The sheet states it once, and says outright
that they are the same thing: *"Affects a 9x9 panel area around Asterios when used, **this NP area
will now be termed as the 'Labyrinth'**; if the Region is Greece, it affects an 11x11 panel area
instead."*

**Measured through the real control, in a Greece war**: the confirmation dialog read *"1 target(s) ·
**81 panel(s)**"* and the Labyrinth it opened measured **121**, rows and columns 3–13. **After**: the
same dialog on the same board reads *"1 target(s) · **121 panel(s)**"*.

`engine/fields.mjs#regionSizedTargeting` applies the field's own override to a targeting block that
names the field's own area, and refuses to touch one that does not — an ability whose targeting
differs from its field is stating two areas on purpose. Applied at the two Layer 3 call sites that
hold the board rather than inside the pure `targetSpecFor`, which has no war Region and whose
signature every ability in the game shares.

### AW. A refused Attack reached the console and nobody else — **fixed 2026-09-18**

**Reached: every Unit, on every second attack attempt in a Turn.** `rules/budget.mjs#canConsume`
refuses correctly — *"this unit has already attacked this turn"* — and `engine/attack.mjs:145` turns
that verdict into `throw new Error(...)`. The rejection is logged and swallowed.

Meanwhile the action bar leaves **Attack enabled**, beside slots it correctly greys with a reason,
and the targeting session it opens reports **`✓ Legal — click to confirm`**. Confirming does
nothing: no card, no notification, no change on the board. The only trace is a `console.error`.

The comment ten lines above the throw states the opposite intent — *"a player who has no attacks
left is **told** that rather than being told their target is out of range"* — so this is the case
where the code's own stated purpose is the specification it fails.

Found on Semiramis pressing `HGB.c6`, because Gather is the one action that spends a Unit's Attack
without looking like an attack, which makes pressing Attack afterwards the natural next move. **The
rule itself binds**; only its visibility is broken, which is why the Clause is still proven.

§46.3 shape: **the gate and the display disagree**, in the direction where the player believes the
display.

**Fixed** by calling `budget.affordable` where its own docstring always said it belonged — *"the
attack button is disabled with the refusal as its tooltip rather than failing after the click"* — and
by surfacing the verdict at the throw site before it throws. Both carry `canConsume`'s **own
sentence**, so the control and the gate cannot drift into two spellings of one rule.

It turned out to hide a second rule as well: *"this unit has attacked and cannot move again"* was
equally invisible, and the Move control is now greyed with it. Verified live after a Gather: **"Attack
— this unit has already attacked this turn"** and **"Move — this unit has attacked and cannot move
again"**, both dimmed, where before both were lit and did nothing.

---

### AX. Every predicate-gated ability displayed as permanently unusable — **fixed 2026-09-18**

**Reached: ten abilities across five Servants**, including **Karna's Vasavi Shakti** and **four of
Quetzalcoatl's** — and both of Semiramis' that carry one, which is how it was found.

A `kind: "predicate"` requirement **refuses** when `ctx.testPredicate` is absent. That is
deliberate, and `rules/items.mjs` says why in as many words: *"a gate nobody can answer is not an
open gate."* For the execution path it is plainly right — running an ability whose conditions
nobody checked is worse than refusing it.

It is exactly the wrong default for a **display**, and only two call sites in the system ever
supplied an evaluator: `engine/attack.mjs` and `engine/skill-use.mjs`. Both are execution. The two
display paths — `apps/hud/action-bar.mjs` and `apps/actor-sheet/context.mjs` — omitted it, so every
predicate-gated ability was greyed out and captioned **"Its conditions are not met right now"**,
permanently, whether or not they were met.

Measured on a live board, the same call twice with nothing else changed:

| | verdict |
|---|---|
| `canUseAbility({ability, unit, master, board, …gateContext()})` | `{ok: false, reason: "predicate"}` |
| the same, plus `testPredicate` | **`{ok: true, cost: {masterHealth: 100}}`** |

Semiramis was standing in her Home Base, at Construction 100/100, on the Round her gate opens, with
`self:inHomeBase` and `self:variant:dsc` both emitted onto her option set — and her Noble Phantasm
said its conditions were not met. Her Summoning: Bašmu said the same thing for the same reason, and
that refusal had already been read and believed twice earlier in this audit before the cause was
found.

Fixed by supplying the evaluator at both display sites, built the way `skill-use.mjs` builds it.
Guarded by `test/unit/can-use-ability-callsites.test.mjs`, which reads the source: the defect is in
what a caller **omitted**, not in what any function computed, so there is no behaviour to assert on.
Red against the old code.

§46.3 shape: **the gate and the display disagree** — the third instance this audit has found, and
the only one where the display is stricter than the gate. The other two hid a refusal from the
player; this one hid a working Noble Phantasm.

**Worth carrying to the next audit:** an argument that is optional in a signature and load-bearing in
one branch is invisible at every call site that forgets it. `grep` for the parameter name rather
than for the function.

---

### AY. An attack-shaped ability billed to a pool that does not exist — **fixed 2026-09-18**

**Reached: every attack-shaped ability that resolves through `useSkill`.** Two in the corpus, and one
of them is a Noble Phantasm: **Raikou's Goō Shōrai・Tenmōkaikai**, which `classifyAbility` calls a
*mode* rather than an attack, and **Pale Rider's Doomsday Come: Drag**. Both cost nothing to use.

An ability's **kind** (`normal`, `attackSkill`, `damageSpell`) and the **action** a budget understands
(`attack`, `spell`) are two different vocabularies. `ACTION_KINDS` has held the second since it was
written and `test/unit/actions.test.mjs` guards it in both directions. `budgetActionFor` is the
bridge — and it lived inside `engine/attack.mjs`, where the other caller could not see it.

So `engine/skill-use.mjs` passed the **kind** `"normal"` straight to the budget, twice: once to check
and once to spend. `poolFor` does not know `"normal"`, answered `null`, and `canConsume` turns a null
pool into `{ok: true, free: true}`:

| | |
|---|---|
| `poolFor(unit, "attack")` | `"servantAttack"` |
| `poolFor(unit, "normal")` | **`null`** |
| `canConsume(exhaustedPool, unit, "normal")` | **`{ok: true, free: true}`** |

A full pool and an empty one gave the same answer, because neither was consulted.

**It failed open**, which is why it survived: the symptom is a Servant who can act slightly more than
they should, and nobody counts. A null pool is also *legitimate* — a platform and a reaction really do
cost nothing — so the `null` carried no information about whether it was meant.

Fixed by moving `budgetActionFor` to `rules/budget.mjs`, beside the vocabulary it translates into, and
having both engine callers use it. `engine/budget.mjs#affordable` and `#spend` now warn when handed an
action outside `ACTION_KINDS`, naming the known set and pointing at the translator.

**The warning is in the engine, not in `poolFor`.** The rules layer is pure and silent — there is not
one `console` call under `module/rules/` — and a bad action name arrives from a caller, which is the
engine's side of the boundary. Guarded by `test/unit/budget-vocabulary.test.mjs`, which asserts both
callers translate before they bill and that only one copy of the translation exists.

**Worth carrying forward:** a function that answers `null` for *"not applicable"* and `null` for
*"I have never heard of this"* cannot tell a caller which it meant. The two needed separating by a
vocabulary, not by a comment.

---

### AZ. A Noble Phantasm raised on somebody else's Turn still cost its owner's Attack — **fixed 2026-09-18**

**Reached: every reaction-window Noble Phantasm.** EMIYA's Rho Aias and Achilles' Akhilleus Kosmos in
the reference set, and every one authored after them.

The game's author states the rule in one line:

> *"Every Noble Phantasm consumes the attack budget if it is used on its owner's own Turn, and none
> does otherwise."*

The first half held. `poolFor` bills `np` to `servantAttack`, and a Unit that has attacked cannot then
use a Noble Phantasm. The exception did not exist anywhere:
`rules/ability-use.mjs#countsAsAttack` answers from the ability alone —

```js
if (item?.type === "noblePhantasm" || sys.isNP) return true;
```

— and has no notion of whose Turn it is.

**Why it bites, and it is not the charge.** A faction's budget is cleared at the **start** of its own
Turn, not the end (`engine/budget.mjs#reset`, and its comment says why). So during an enemy's Turn the
flag still holds what that faction spent on its own last Turn. A Servant who attacked a Turn ago met
an exhausted pool when trying to raise a **shield**. The spend itself is harmless — the reset wipes it
before the owner acts again — so **the refusal was the defect**.

**The obvious fix is the wrong one.** Two reaction abilities in the corpus carry
`countsAsAttack: false` — Kiritsugu's Suppression Shot, whose sheet says it is free outright, and
Semiramis' Scales, which is not an attack at all. Copying that onto Rho Aias would exempt it on
EMIYA's **own** Turn too, which the author's clarification explicitly rules out: *"Rho Aias also
consumes attack budget — just that… when it is used on someone else's turn, it does not consume
budget."* The exemption is a property of **the moment**, not of the ability.

So it is derived, once, in `engine/budget.mjs#attackOutsideOwnTurn`: an action drawing from an attack
pool, by a unit whose acting faction is not the one taking the Turn, is neither checked nor charged.
Both `affordable` and `spend` ask the **same** predicate — two spellings there is how an ability gets
waved through by one and billed by the other. Only the attack pools: a reaction drawing from the move
pool is already free for the ordinary reason. `actingFactionOf` rather than `unit.factionId`, so a
**charmed** unit acting on the charmer's Turn is still on "its own" Turn for this purpose.

**Ordering mattered.** This was invisible until §46.4-AY was fixed: `useSkill` was passing an action
name no pool recognised, so the attack pool was never consulted and the refusal never happened.
Fixing AY first made the defect appear for the first time, which is why the two were done in that
order and in that sitting.

**A test that only checked the reaction case would have passed against the wrong fix**, so
`test/unit/reaction-attack-budget.test.mjs` asserts both directions and that neither content file has
gained the flag.

**And it caught a defective fixture.** The first version of that test built its pools as
`{used, max}`; the real shape is `{usedHalves, maxHalves}`, so `undefined + 2 > undefined` is false
and the "exhausted" pool was empty. Both directions passed for the wrong reason. The world model now
carries `actingFactionId` and seeds `flags`, so the scenario can be stated at all.

---

### BA. Gather could be repeated without limit, so HGoB Construction was unbounded — **fixed 2026-09-18**

**Reached: Semiramis, and any allied Unit on her board.** Reported by the game's author while reading
§46.4-AW's fix: *"Using gather dims attacks and move, but it doesn't dim itself — it doesn't make
sense, as it consumes attack and move budget."*

The observation was about a lit icon. The consequence was that **the Hanging Gardens of Babylon could
be opened on Round 1.** Its gate is Construction 100, which her sheet reaches through six sources over
many Rounds; Gather is worth +5 to Semiramis herself. Measured live before the fix: four
`gather()` calls in a single Turn, every one `{ok: true, amount: 5}`, Construction **10 → 30**. Any
allied Unit may Gather, so a faction could stack it.

Two causes, and neither was the one the icon suggested:

1. **The post-attack guard named one action.** `canConsume` read `if (action === "move" && …)`.
   `poolFor` bills `gather` to the **move** pool, so Gather was a Move for costing and not a Move for
   refusing. *"Counts as a Unit's Move"* was enforced against Move and not against Gather.
2. **`alreadyCounted` makes every later non-attack action free.** That is D18.3 and it is right for
   Skills — *"a second non-attack action by the same unit is free"* — and it removed the pool as a
   brake on Gather entirely.

The author settled the two readings and added a second rule with it:

> *"Let's go with the Strict reading. Also, remember that strict reading or not, **a unit can only use
> Gather once per turn**."*

So **two** rules, and the first has to hold on its own. Gather now writes a `gathered` flag on the
Turn Record, and `canConsume` refuses on it directly — not on `moved`, because resting rule 1 on rule
2 would leave it at the mercy of the free-second-action rule that caused this. The strict reading is
written in both directions: Moved refuses Gather, Gathered refuses Move.

`gathered` is a Turn Record field, so it is **stale-by-reading** like every other: a record stamped
with an earlier tick reads blank and nothing has to reset it. `test/unit/master-data.test.mjs` — ADR
0003's guard, that the schema and the record spec do not drift — caught the new field on the first
run and required the spec updated with it, which is the guard doing exactly its job.

**It composed with §46.4-AW for free.** That fix had taught the action bar to consult the budget, so
with no HUD change at all the bar now reads:

> Attack — *this unit has already attacked this turn* · Move — *this unit gathered and cannot move
> again* · Gather — *this unit has already gathered this turn*

all three greyed, each naming its own rule. The reported symptom disappeared as a consequence of
fixing the cause.

**What was measured and what was not.** Only Semiramis' own +5 was pressed. The allied Unit (+3) and
Master (+4) cases share the code path and are covered by the unit tests, but were never put on a
board.

### BB. Every Round was played in the order rolled for the Round before it — **fixed 2026-09-18**

**Reached: every match in the game.** Found on the Semiramis audit board while reading whose Turn it
was, and it is the largest-reaching finding this audit has produced.

Turn order is a `1d100` per faction **re-rolled every Round** — Ch. 41 Q32, answered that way for a
stated reason: *a faction cannot be locked into last place for the whole match*. `rollTurnOrder`
rolls it, breaks ties, and writes `system.turnOrder`. `_sortCombatants` reads that field and orders
the tracker by it. Both are correct, and both have unit tests.

**Nothing re-ran the sort.** Foundry derives `combat.turns` in `setupTurns`, which `_onUpdate` calls
for `round`, `turn` and `combatants` changes only. `rollTurnOrder` writes to `system`, so the order
it rolled reached the sort no earlier than the *next* round boundary — and that boundary sorts with
whatever was current before its own re-roll. Each Round was therefore played in the order rolled for
the Round before it, permanently one Round behind.

Measured live, Round 3, a fresh read of each:

| | |
|---|---|
| `system.turnOrder` | `["faction-1", "faction-2", GM]` |
| `combat.turns` | `["Faction 2", "Faction 1", "GM"]` |
| acting | **Faction 2** |

and `combat.setupTurns()` called by hand on that same combat re-sorted it to `["Faction 1",
"Faction 2", "GM"]` and moved the acting faction to Faction 1 — the arithmetic was never wrong.

`system.turnOrder` has **three** writers, and all three had the same hole: `rollTurnOrder`,
`delayFaction` — where it means a declared `Delay+X` did not move anybody until something unrelated
re-rendered — and `markTurnTaken`. `delayFaction` alone announced its change, with
`Hooks.callAll("fgtTurnOrderChanged")`, and **that hook has never had a listener anywhere in the
system**: the one signal that the order had moved was sent to nobody. Ch. 46's own list of shapes
has both halves of this: *an event with no firer*, and its mirror, an event with no consumer.

**Where the re-sort goes is the whole of the fix, and the first attempt got it wrong twice.**
Calling `setupTurns` beside each of the three writers was reviewed and rejected:

1. *It fixes one screen.* `setupTurns` mutates the instance it is called on, and `rollTurnOrder`
   runs on the **active GM alone**. A player's client takes the `system` change and — by this
   defect's own premise — still never re-derives. Player-side code reads the result:
   `engine/movement-hooks.mjs` gates dragging on `combat.actingFactionId`, so the faction the roll
   really put first would be told it is not its turn.
2. *`this.turn` is an index, not an identity.* Re-sorting **mid-Round** moves whoever sits at that
   index — handing the turn to another faction with no `combatTurnChange`, no budget reset and no
   turn-start effects, while the faction that really held it never gets a turn-end. `markTurnTaken`
   recomputes the order at every boundary and `delayFaction` at every declaration, so applying
   either mid-Round *is* that bug.

So the re-derivation lives in `_onUpdate` — which runs wherever the change lands, on every client —
and only when `this.turn` is 0, which is the top of a Round and the one moment the rolled order can
be applied without moving anybody. `delayFaction` and `markTurnTaken` write their recomputed order
for the bookkeeping that reads it and no longer touch the played order.

Guarded by `test/unit/turn-order-callsites.test.mjs`, which reads the **source**: a test of the sort
cannot catch this, because the sort answered correctly every time it was asked and the defect was
that nothing asked. Two of its five assertions guard against the rejected shape.

**Verified live**, across the Round 17 → 18 boundary: at `turn: 0` the order reads
`[faction-1, faction-2, GM]`, `combat.turns` agrees, and Faction 1 acts. At `turn: 1`,
`markTurnTaken` has recomputed `system.turnOrder` to `[faction-2, faction-1, GM]` and `combat.turns`
is correctly **unchanged** — Faction 2 acts, which is the second slot of the order that was rolled.

**One thing this deliberately does not fix**, filed as #82: `computeTurnOrder` re-applies
`system.delays` against a *shrinking* `pending` list, so a `Delay+1` applied at every boundary
compounds into `Delay+N` — the declaration has to be **spent** before it can be applied. Delay
therefore still does not move anybody within the Round it is declared in, which is unchanged
behaviour rather than a new hole.

---

### BC. The Home Base's three-Round cure took every effect, not every debuff — **fixed 2026-09-18**

**Reached: every Unit in the game that stands in its own Home Base for three Rounds**, which is the
ordinary case for a Master and for any Servant defending.

Ch. 29 E2: *"a Unit that has spent three full Rounds in its own Home Base is cured of every removable
debuff."* `rules/environment.mjs#endOfRoundHomeBase` states it correctly and always has:

```js
if (e.unremovable) continue;
if (e.polarity && e.polarity !== "debuff") continue;
```

**Neither field was ever projected onto an effect instance.** `rules/snapshot.mjs#effectInstances`
carried `id`, `defId`, `magnitude`, `stage`, `uses`, `expiry`, three source ids, `visibility`,
`attributionHidden` and `suppressed` — and neither `unremovable` nor `polarity`. Both guards read
`undefined`, so neither could ever fire, and the sweep removed **everything the resident carried**:
buffs, neutral statuses and unremovable effects alike.

The same two fields are read by `rules/removal.mjs` and `rules/effect-flow.mjs` — Cure and Dispel —
wherever those are handed a projected instance, so the reach is wider than E2 alone.

Found on the Semiramis audit board, and it took a day to see because of where it hid. Her Hanging
Gardens **counts as her Faction's second Home Base**, so standing aboard her own Noble Phantasm makes
her a permanent resident; three Rounds after activating it she lost `hgob-owner-buff` —
`unremovable: true`, `polarity: status`, `expiry: null` — and every one of `HGB.ranks`, `HGB.str`,
`HGB.end`, `HGB.agi`, `HGB.mag` and `HGB.luc` quietly came off with it. The audit's *first* garden
board had shown exactly that state and it had been written off as debris from a hand-driven session.

**Measured, re-applying the buff and advancing:** it survived the Turn boundary and was gone at the
Round boundary, every time. `scheduler.endRound(board, ctx)` asked directly returned
`{t: "removeEffect", effectId: "…", reason: "Home Base"}` for it — the rule naming itself.

The projection now carries both fields, the instance's own `unremovable` winning over the
definition's where they differ (the owner buff is landed unremovable by the intent, and its
definition says nothing). Guarded by `test/unit/home-base-cure.test.mjs`, which runs the projection
and the rule **together**: either half alone passes, because the rule is right and the projection
looks complete until you ask it the two questions the rule asks. Six of its seven assertions are red
against the old code.

**Verified live** across the Round 15 → 16 boundary after the fix: the buff stands, her STR stays
`D` and her Health stays 1250/1250.

---

### BD. A successful boarding left the boarder standing on the ground — **fixed 2026-09-18**

**Reached: every platform in the game** — the Hanging Gardens and the Golden Hind alike.

Membership of a platform **is** the Scene Level: `rules/platforms.mjs#passengersOf` returns the units
on the platform's level, and every aboard-only rule reads it. `engine/platforms.mjs#boardPlatform`
moved a successful boarder with `I.move`, which changes x and y and nothing else. So a Unit that
passed its boarding roll was moved to the platform's anchor **panel** and left on the ground
underneath it: `onPlatform` false, every cross-level rule inapplicable, and the game log recording
`ok: true`.

Measured live, twice, from the action bar's own **Board** control:

| roll | target | die | log | where he ended |
|---|---|---|---|---|
| 4 | 8 | 12 | `ok: false` | (3,3) `k: 0` |
| 11 | 8 | 12 | **`ok: true`** | (0,0) **`k: 0`** — the garden flying at `k: 20` |

The arithmetic beside it is right and is the reason this was worth pressing at all: `target: 8` is
12 − 2 for Heracles' AGI Rank A − 2 for his LUC Rank A, which is `HG.board`, `HG.board.agi` and
`HG.board.luc` in one reading.

`activatePlatform` has assigned its initial riders to the level since the platform's own token was
found flying at elevation 0 (§46.4 C3's neighbourhood); boarding is the same operation and was never
given the same step. A `comeAboard` helper now does it for the boarder and for a Master carried up
with its Servant, reading the level off the platform **actor** — `levelOf` wants `system.levelId`,
which the board projection does not carry.

**Verified live** after the fix: roll 12 against target 8 took Heracles from `k: 0` to **`k: 20`**.

---

### BE. Every Combat Process card offered the Command Spells of every Master in the world — **fixed 2026-09-18**

**Reached: every card, in every match.** Found on the Semiramis audit board while reading a reaction
card for something else.

`apps/chat/cards.mjs#offerableCommands` assembled the offer from the actor directory and filtered it
on **ownership alone**:

```js
for (const master of game.actors.filter((a) => a.type === "master" && a.isOwner)) {
```

A GM owns every actor in the world. So a two-faction board with **two** Masters on it offered
Command Spells from **twenty** — Drake's Master, Gogh's Master, an Archer's Master from a war that
was over, two test Masters from a Heracles setup. Spending one would have charged a Master standing
outside the fight, and Ch. 33's *"an unusable command's option must never appear"* was being read as
being about cost alone.

The template's own comment beside the block says *"only shown when this viewer owns a Master that can
actually spend one"*, which is where the ownership test came from and how it passed review: it is the
right sentence with one condition missing. Ownership is not membership.

The offer now intersects the directory with the Masters the board projection holds.

**Verified live** on the same board after the fix: the card offers **2** Masters, both in the match,
against **20** owned in the world.

### BF. One source carrying two ranks of a group kept both — **fixed 2026-09-30**

**Reached: Semiramis's Territory Creation, TC.stack / TC.1.** Read off a counter Heracles landed on
her aboard the Hanging Gardens: stage 12 carried **two** `Territory Creation` damage negations, **−48**
and **−24** — EX's 3d10+30 and C's 3d10+10 on the same hit.

Both wards are her own auras in the one `territoryCreation` group, EX scoped to the garden and C to
any Home Base, and the garden **is** a Home Base (HG.home), so a Unit aboard qualified for both.
`rules/auras.mjs#resolveStacking` resolved a group by **source**: it found the best-ranked source and
kept every element that source contributed. Two ranks from one source were both "the winner". *"Only
the Territory Creation with the highest Rank takes effect"*, and the sheet's own TC.1 puts EX on the
garden and C on the ground. The winner is now the source **at** its winning rank.

### BG. Every field-wide aura stopped two panels from its bearer — **fixed 2026-09-30**

**Reached: Semiramis's Territory Creation, TC.c.p2, and every other *"while this Unit is on the
field"* aura in the corpus.** With BF fixed, her Master, standing in the ground Home Base three panels
from her, still held **no** Rank C ward, where `collectAuras` asked directly returned it.

`snapshotBoard` resolves auras through the spatial index (`rules/aura-index.mjs`). A field-scoped aura
carries the Aura executor's default `radius: 2`, and the index filed it under that radius, so it was a
candidate only within two panels of its bearer. `collectAuras` skips the distance test for
`scope: "field"`, but it never saw the candidate. Every Territory Creation (Medea, Kingprotea,
Semiramis, the Normal Caster's) reduced damage only near its bearer. The unit tests call
`collectAuras` without an index, which is why they all passed. Field auras now sit on an `unbounded`
list the index returns for every panel.

### BH. Sikera Ušum halved every resistance to Poison, not only one that names it — **fixed 2026-09-30**

**Reached: SIK.d.** *"Units with Poison Resist effects that are not Poison Immune in this area have the
magnitude of those Poison Resist effects halved. Only applies to effects that specify Poison."*
`engine/effect-applier.mjs#chanceContribution` halved every incoming contribution that matched Poison
while the field's downgrade stood, and Poison matches a great deal: Queen's Poison's resistance to
volatile debuffs, Magic Resistance's to debuffs. A Unit holding Queen's Poison in the Throne Room
resisted a 50% Poison at 7.5 rather than 15. Only a contribution that names Poison is halved now.

### BI. A bounded field reached every level above and below it — **fixed 2026-09-30**

**Reached: SIK.d, and every field anywhere near a platform.** Measuring the downgrade with a
differential across two Units, the one meant to be *outside* the Throne Room -- the enemy Master,
standing on the ground at (4,4) under the Hanging Gardens -- was downgraded too. He was a member of the
field: `rules/bounded-fields.mjs#contains` compared `i` and `j` and never the level, so the Throne
Room, twenty levels up, held him, and would equally have let a ground Reality Marble hold a Unit aboard
a platform over it. `openField` now stamps the caster's level on the anchor, `contains` checks it, and
an unstamped field takes its owner's level.

### BJ. A Unit brought into sight by a forced move was never seen — **fixed 2026-09-30**

**Reached: FD.p / FD.a.** Staging Familiar: Doves' active half needed Doves on the enemies, and neither
carried one, though Heracles had fought Semiramis for rounds. Her `seenUnitIds` held **only her own
Master**. `engine/movement-hooks.mjs#onMove` ran the sighting check at its very end, below the early
return for a forced move and the one for a level-only change -- and Heracles had come aboard by
boarding, a level change, and every staging move was forced. *"Whenever Semiramis sees a Unit for the
first time"* does not ask how the Unit got there. Both returns now check sightings first.

### BK. A Bašmu Moved after its Attack — **fixed 2026-09-30**

**Reached: BS.econ.** Bašmu attacked Heracles, and the bar still offered it a Move; `affordable` said
yes. *"A Bašmu can only Move/Attack once per Turn"* is a cap on top of the per-unit limit, and Ch. 19
says exempt units *"still obey their per-unit limits"*. The once-per-Turn branch of
`rules/budget.mjs#canConsume` returned before the no-Move-after-Attack guard, so every
`actsOncePerTurn` summon and every platform skipped it. The branch now applies the same guard, with the
same Riding and `doubleMove` exceptions.

### BL. A Bašmu could Jump off the garden — **fixed 2026-09-30**

**Reached: BS.bound.** Bašmu, standing on the garden's edge, was offered Jump Off. *"Bašmu cannot leave
the HGoB."* `summoning.mjs` stamps `boundToPlatformId` so the teardown can dismiss it, and the teardown
reads it from the document, but `snapshotUnit` never projected it, so nothing in `rules/` could see the
bond. It is projected now, `canUnboard` refuses `boundToPlatform` -- ahead of the edge rung, since the bar
still shows a Jump blocked `notOnEdge` -- and a knockback that would push a bound summon past the edge
holds it instead.

### BM. A 3x3 Bašmu was summoned on top of Semiramis — **fixed 2026-09-30**

**Reached: BS.bound, re-summoning.** A Bašmu summoned through the spell's own phase appeared with its
token anchored at (3,3), diagonally beside Semiramis at (4,4) -- and, being 3x3, covering her panel.
`engine/summoning.mjs#freePanels` tested only the anchor panel for occupancy. The whole footprint must
be free, on the board, and on the platform a bound summon is tied to; *"directly next to her"* is
measured from the footprint's nearest panel. `summonPhase` now reads the largest footprint among the
summons it is about to place, and two summons from one call do not overlap each other.

### BN. A pack rebuild unbound Bašmu from its garden — **fixed 2026-09-30**

**Reached: BS.bound.** After BL's projection, the live Bašmu still read `boundToPlatformId: null`,
though the spell's own summon phase, run again, stamped it correctly. The key is in
`AUTHORED_ACTOR_KEYS` and was not in `SEEDED_THEN_OWNED`, so the content sync put the pack's null back
on every world load after a rebuild -- and this session rebuilt the packs after each issue. The sweep in
`content-sync.test.mjs` looks for `"system.X": value` writes, and `summoning.mjs` writes its stamps with
`Object.assign(data.system, plain)`, which the sweep cannot see. It is world-owned now, like
`summonerId` beside it.

### BO. Bašmu's protection never reached anyone past its corner — **fixed 2026-09-30**

**Reached: BS.guard.** Bašmu moved to stand with its footprint directly next to Semiramis, and she
carried no `untargetableBy`. *"Enemy Units cannot Attack Semiramis or her allied Units if a Bašmu is
next to them."* `rules/aura-index.mjs` bucketed and measured every aura from its source's ANCHOR panel,
the top-left corner of a 3x3, and queried with the recipient's anchor only. `collectAuras`' own
distance test is footprint to footprint, but it never saw the candidate. Only Bašmu itself, inside its
own radius, was protected. The index now measures from both footprints.

### BP. A radius aura reached through the garden's floor — **fixed 2026-09-30**

**Reached: BS.guard.** Auras measured i and j only. A Bašmu on the garden's deck guarded any ally
standing on the ground beneath its footprint, twenty feet down, and every radius aura aboard reached the
ground the same way. The project already reads a Unit below as not beside anybody: `freePanels` for a
summon's placement, `bounded-fields.mjs#contains` since BI. `collectAuras` now refuses a radius aura
across levels. A `scope: "field"` aura stays unbounded, so Territory Creation's C still reaches her
Master in the ground Home Base.

### BQ. The garden's once-per-Turn cap read a record it could not keep — **fixed 2026-09-30**

**Reached: HG.econ.** The garden Moved by drag, and its bar offered Move, Dragon Wing Warriors and
Aerial Garden of Vanity again. `budget.mjs`'s cap reads the platform's `turnState`, and
`PlatformData` declared none: it spreads `unitCommon()` only, and `turnState` lived in
`combatantCommon()`. Every `system.turnState` write to the garden was pruned by its model -- a Hop 3
drop (Ch. 07) that the loud prune would have named, had any test written to a platform in the test
world. The unit test of the cap handed it an in-memory record. The field is now `turnStateField()`,
shared by both. Measured after: one Move, then *"Move — this unit has already acted this Turn"*.

### BR. Aerial Garden of Vanity hit Units standing on the garden — **fixed 2026-09-30**

**Reached: HG.agv.** Aimed so its 7x7 covered part of the deck, the preview read *"2 target(s)"*: Foe
Alpha on the ground, and Heracles, aboard. *"Range=7. Cannot hit under or above the HGoB."* The file's
comment read both halves as the platform's `forbidDirectlyBelow`, which is only "under". Dragon Wing
Warriors, beside it, reaches *"the area under the HGoB and the area of the HGoB"*, so "above" is the
deck. `targeting.forbidAboard` is authored on Aerial Garden of Vanity, and `resolve.mjs` step 4e drops a
Unit standing on the caster's platform.

### BS. Nothing could attack the Hanging Gardens — **fixed 2026-09-30**

**Reached: HG.noreact.** Heracles, aboard, could not target the garden, and a ground archer at Range 3
could not either: *"a platform"*. *"Enemy Units on the ground can only Attack the HGoB with ranged
Attacks"* says they can, and *"its Health drops to 0"* is how it is destroyed. Step 5 of the resolver
drops platforms unless an ability names `kinds`, and no Normal Attack does, so `hullTargeting` (built in
8a80b9a) was reached by nothing. A platform with Health to lose is now a legal target; the Storm
Border, with none, is still excluded.

### BT. A Unit's Range was measured to a 3x3 target's corner — **fixed 2026-09-30**

**Reached: HG.noreact.** With BS fixed, Heracles beside the garden's middle was told it was *"out of Range
(2)"*: the `targetUnit` anchor measured to the target's anchor panel, the garden's (0,0). Bašmu, 3x3,
had the same blind side, and `counterAvailable` measured a Counter anchor to anchor. Both now measure
footprint to footprint (`geometry.mjs#inAttackRangeBetween`). The garden itself stays unattackable while
a Bašmu stands on it: *"Enemy Units cannot Attack Semiramis or her allied Units if a Bašmu is next to
them"*, and the garden *"counts as a separate Unit"*.

### BU. Bašmu could not knock anybody back on the garden — **fixed 2026-09-30**

**Reached: BS.move.** Bašmu moved onto Heracles and he did not move. `knockbackPanel` asked `occupantAt`
whether each landing was free, and `occupantAt` counts the platform, whose footprint covers every panel
of its own deck. Bašmu only ever moves on the garden, so every landing was taken and every push failed
quietly. Landings are now judged free of Units: a platform or a structure is stood on, as `canStopOn` and
`freePanels` already say. Measured after: a Bašmu moved onto Semiramis and she was pushed from (4,4) to
(5,4).

### BV. Every turn-end step ran for the faction about to act — **fixed 2026-09-30**

**Reached: the audit board itself.** A reload turned Faction 1's Turn into Faction 2's, mid-Turn.
`takenThisRound` read `[faction-1]` though Faction 2 had just acted, and `turnOrder` had been re-sorted
to match, so a client that sorted afresh found Faction 2 at the current turn index. The cause is
Foundry's: `combatTurnChange` receives `combat.previous`, and `Combat#_onUpdate` refills that object with
the current state on every update. `onTurnChange` awaited `claimBoundary`, which writes to the Combat,
and read `prior.combatantId` afterwards. Since `claimBoundary` arrived on 2026-09-16, every turn-end step
-- the ending faction's `turnEnd` handlers, `advanceChannels`, `markTurnTaken` -- ran for the incoming
faction. Evidence gathered since then on turn-end Clauses deserves a second look. The combatant is now
copied before the first await; the board's corrupted order was repaired by hand.

### BW. The Jump offered landings it could not pay for, off the board's edge — **fixed 2026-09-30**

**Reached: HG.jump.** Heracles on the garden's edge with 6 panels left was offered landings 6 panels
away. The jump costs the distance plus one, so a 6-panel landing costs 7: `jumpLandings` reached the
full allowance and `jumpOff` then wrote a `movedPanels` past his MOV. The reach is now one short, and
`jumpVerdict` refuses a Unit with a single panel left. The bounds check read `rows`/`cols`, which a real
board's `{iMin, iMax, jMin, jMax}` does not carry, so nothing clipped the far edges.

### BX. Every boarder appeared in the garden's corner — **fixed 2026-09-30**

**Reached: HG.board.dww.** Foe Alpha boarded from under the garden's eastern edge at (4,8) and appeared at
(0,0), its north-west corner. `boardPlatform` moved the boarder, and a Master it carried, to
`platform.panel`, the anchor; two boarders shared one panel. `boardingLanding` puts the boarder directly
above where it stood, or on the nearest free deck panel, and a carried Master beside its Servant on a
panel of its own.

### BY. Nobody saw a boarding roll — **fixed 2026-09-30**

**Reached: HG.board.master.** Heracles rolled 1 against 8 and the player read *"That cannot be used right
now"*. `boardPlatform` wrote the roll to the scheduler log only, and a failure came back with no reason,
which the action bar filled with its generic refusal. A success was visible only as a token moving. The
attempt is now announced in chat, die, roll, target and any relief, and a failure returns
`boardFailed`. The allied walk-on path of a `byRelation` platform took the anchor corner as well, and
now lands through `boardingLanding` too.

### BZ. A knockback pushed each Unit once per level layer, from where the mover had been — **fixed 2026-09-30**

**Reached: HG.knock.** A Bašmu dragged over Heracles, on the garden's edge, and his Master knocked
Heracles off three times: the log held three `knockedOff` entries and his Health went 866 → 576. The
board lists each panel of a Unit once per level layer it occupies -- k 20, 21 and 22 for a Bašmu -- and
`knockBackOccupants` visited every entry. It also read the mover's footprint off the token, which at
`moveToken` still reports where it came from, so the Master was pushed into the square the Bašmu then
stood on. `rules/movement.mjs#knockbackPlan` now plans every push before any is made: each Unit once, from
the footprint in the movement's destination, each landing judged against the pushes already planned.
Platforms, structures and panel-sharing Units are stood on, not pushed.

### CA. Nobody saw a fall's Agility Check — **fixed 2026-09-30**

**Reached: HG.knock.** Heracles fell off the garden with no card; the check was rolled in
`engine/platforms.mjs#knockOff` and only his Health showed it. The fall is announced now: the d20, the
target, and whether the Unit kept its footing, chose to drop, was caught by its Servant, or fell and took
the Platform's damage.

### CB. A Servant was offered to bring a Master who was already aboard — **fixed 2026-09-30**

**Reached: HG.knock.save.** Heracles boarded from the ground with his Master on the deck above him and
was asked *"Bring your Master aboard?"*. `mayBringMaster` measured i and j and nothing else. It now
requires the Master on the Servant's own level, which is also what the Jump's *"Master directly next to
it"* means.

### CC. A Master caught by its Servant stayed on the panel the Bašmu had taken — **fixed 2026-09-30**

**Reached: HG.knock.save.** The Bašmu moved onto Heracles's Master on the garden's edge; the Master failed
its Agility Check, Heracles caught it, and the Master stayed on its panel -- inside the Bašmu's new
square. `fallOff` reads *"its Master is not knocked off"* as not moved, and in general that holds; but a
knockback must still clear the mover's space. A Unit left aboard by a knock -- caught, or kept its
footing -- is now moved off the mover's footprint to the nearest free deck panel, which also covers the
passed check's own landing, chosen from a board on which the mover had not yet arrived.

### CD. A fall rolled a constant, and a landing Master's Overpower was never rolled — **fixed 2026-09-30**

**Reached: HG.knock.master.** Heracles's Master was knocked off the garden; the log recorded
`overpowerRequired` and nothing else. *"A Master knocked onto the Game Board performs an Overpower roll,
as though Attacked by a Servant"* -- `engine/platforms.mjs#toIntents` turned the descriptor into a log
line nobody read. The same function rolled a hard-coded `10*2d6` for every fall, whatever the Platform
authored in `knockOff.damage`. The fall now rolls the Platform's own formula (`fallFormula` reads the
sheets' `10x2d6`) and a landing Master flips the attack path's own Overpower coin, announced in chat; a
lost flip defeats it. A missed rescue is shown too. Not built: the Luck Check that saves a Master from
Overpower -- `state.luckChecks.overpower` has no writer on the attack path either, which is a wider defect
than this Servant's and is filed as #111.

### CE. Damage from outside an attack could not defeat anyone — **fixed 2026-09-30**

**Reached: HG.knock.** Heracles was knocked off the garden at 0/1500 Health, not defeated, and the fall
dealt him more. Only the attack path ever ran the defeat chain (`attack.mjs#resolveDefeatOf`); a Poison
tick, Mad Enhancement's drain, a fall off a Platform or the garden's destruction damage lowered Health
through the applier and stopped there. Semiramis's Poison, the weapon her whole kit is built around,
could take a Unit to 0 and leave it standing. The applier now asks `io.defeatIfLethal` after any damage
intent without a breakdown, which runs the same chain an attack does -- revivals included -- with nobody
as the killer. Heracles, still at 0, was not defeated retroactively; the board was left as found.

### CF. No Master could attack once the budget had been saved — **fixed 2026-09-30**

**Reached: HG.knock.master.** Heracles's Master's bar read *"Attack — Master attacks exhausted (0/0)"*.
`masterAttack`'s maximum is `Infinity`; the budget lives on a Combat flag, JSON stores `Infinity` as
`null`, and `usedHalves + cost > null` compares against 0. Every faction's budget is written at its Turn
start, so from then on no Master in any match could attack. Not a Semiramis Clause -- found on her board,
and fixed: `canConsume` reads a `null` maximum as unlimited.

### CG. A Servant on the ground could catch its Master falling off the deck — **fixed 2026-09-30**

**Reached: HG.knock.master.** `rescuerFor` found the Master's Servant by i and j alone, so Heracles,
standing on the ground below the garden's edge, would have caught his Master falling from the deck above
him. *"A Master who is directly next to its Servant"* means beside it on the same level; the search now
requires it, as `mayBringMaster` does (§46.4-CB).

### CH. Nothing destroyed the garden: not its Health, not her defeat — **fixed 2026-09-30**

**Reached: HG.destroy.** *"The HGoB is destroyed when Semiramis is defeated or its Health drops to 0."*
`destroyPlatform` had three callers: an effect on the owner (`deactivateOn`), an unpaid upkeep, and a
field's closing. A platform taken to 0 Health ran the ordinary defeat chain and stayed in the air; a
defeated Semiramis left her garden flying. Neither mattered while nothing could attack a platform
(§46.4-BS). The applier's `defeat` case now asks `io.destroyPlatformsOf`: a defeated platform is
destroyed, and so is one authoring `destroyedWithOwner` when its owner is -- declared on `PlatformData`,
projected, routed in the survival test, and authored on the Hanging Gardens.

### CI. The garden's destruction rolled nobody's check — **fixed 2026-09-30**

**Reached: HG.destroy.** *"All Units on it perform either an Agility Check or a Luck Check roll. If the
roll fails, the Unit takes 100 Fixed STR damage. A Master who was within a 2 panel area of its Servant
does not need to roll if its Servant succeeded."* `destructionSequence` takes the saves from its caller,
and `destroyPlatform` passed none: every passenger took the 100, unrolled and unannounced, and the
Master's exemption had nowhere to apply. Each passenger now rolls the better of the two checks -- the one
its player would choose -- `destructionSaves` spares a Master whose Servant passed within 2 panels, and
the outcome is posted as one card.

### CJ. The garden's passengers were not scattered — **fixed 2026-09-30**

**Reached: HG.destroy.** Semiramis and Foe Alpha landed at (5,3) and (0,0) on the ground, the panels they
had stood on aboard. *"All Units onboard the HGoB are randomly scattered below it."* The `scatter`
descriptor reached `toIntents`' default branch and was logged; `scatterToGround` only changed the level.
`scatterPanels` now draws a random free ground panel under the footprint for each passenger, no two
alike, and the engine moves them there before the level goes.

### CK. Every Noble Phantasm opened an attack card, damage or not — **fixed 2026-09-30, ruled by the user**

**Reached: HGB.act, re-activation.** Pressing the Hanging Gardens opened a Combat Process against
Semiramis herself: *"Choose a reaction — Do nothing / Block / Evade / Scales of the Sacred Fish /
Interrupt with a Command Spell"*, resolving to 0. `classifyAbility` called every Noble Phantasm an attack.
The user ruled: *"It doesn't make sense for these kind of thing to open an attack card, as it doesn't
have a damage phase, same with effect application-only abilities"*, and then *"NPs (even non-damaging
ones) consume the Attack budget, and they can be used as a counter. But yes, they technically aren't an
attack in the sense that you wouldn't walk through the ladder/rung."* So:

- `classifyAbility` calls an ability an attack only when it deals damage. Twenty-one Noble Phantasms in
  the corpus moved to the Skill path (fields, platforms, summons, effect-only NPs); none of the Attack
  Skills or Spells did, since every one deals damage.
- `countsAsAttack` keeps every used NP on the Attack budget, and `useSkill` bills it `np`, so NP Seal
  still refuses it -- the Skill path used to bill everything attack-shaped as `attack`.
- A non-damaging NP still answers a Counter (`answersACounter`), resolved by `resolveWithoutProcess` with
  no ladder; one that touches only its user need not catch the attacker.
- Two NPs authored `passive: true` with nothing to use were clickable attacks; they are passives now.
- A Unit that is the harmless subject of its own ability skips its reaction rung even on the attack path
  (`harmlessToSelf`), for a branch that resolves to `fixedValue: 0`.

### CL. The Hanging Gardens' 3◈ took nine Rounds — **fixed 2026-09-30**

**Reached: HGB.act.** The re-activation opened `{ticksRequired: 9}`, and `advanceChannels` added one
only at the end of the bearer's own Turns -- nine Rounds, where *"cannot Act for 3◈ Turns"* is three:
1◈ is a Round of Turns (Ch. 04), and an effect's `expiresAt`, a cooldown and Nemo's dimension clock all
count the global Turn. The channel's comment claimed Sustainability's scale for the choice. It now runs at
every Turn's end, for every channelling unit, from the Turn it began in (`channelProgress`). The previous
session's HGB.act evidence -- *"nine of her own Turns of `elapsedTicks`"* -- measured the defect. Measured
before §46.4-BV the count also fired on the wrong faction's boundary, which happened to land once a Round
as well.

### CM. Every targeting review confirmed with "Attack" — **fixed 2026-09-30**

**Reached: HGB.act, PC.6, CK's live check.** The review dialog's confirm button read *Attack* for the
Hanging Gardens' activation aimed at Semiramis herself and for De Sterrennacht's five effects. It now reads
*Use* for an ability `classifyAbility` does not call an attack, which since §46.4-CK is every ability
that deals no damage.

### CN. A defeated Unit was still ticked at every boundary — **fixed 2026-09-30**

**Reached: SIK.1, on the noDsc board.** The noDsc Semiramis, summoned without a Master, paid Sikera Ušum's
4 Sustainability and was defeated with 0 left. From then on the log held `disappear` at every Turn, and
her Construction kept rising at every Turn's and Round's end (35 → 41 → 53 → 59 → 69) under a
**Defeated** effect. A defeat never removes the token, and the scheduler's four boundaries walked every
Unit on the board. They now act on the living only, and `checkRemovals` skips a Unit already defeated.

### CO. The Dragon Wing Warriors boarding relief could never apply — **fixed 2026-09-30, ruled by the user**

**Reached: HG.board.dww.** *"If the Unit attempts to board the HGoB on the same Turn it was Attacked by
the HGoB's Dragon Wing Warriors, the roll value required is reduced by 2."* The attack is made on
Semiramis's Turn and a boarding on the boarder's own, so the per-Turn `turnState.attackedBy` was always
stale by the time it was read: Foe Alpha, hit at tick 56, boarded at tick 58 needing 8. Ruled: *"for now
let's say HG.board.dww is 'same Round' instead of turn"*. `attackedBy` moved to the Round Record
(`roundState`), written with `markRoundState` and read by `boardPlatform` against the current Round.

### CP. A defeated Unit still projected its auras and was still offered as a target — **fixed 2026-10-01** (#168)

**Reached: the Quetzalcoatl paper trace (#65).** Medea was defeated at tick 18, and at tick 25 Ehecatle's Sap
on Nemo, two panels from her body, read *resisted — rolled 97 vs 50%*: the 50 was her Item Construction. The
same preview listed "Medea 520–610" as a checked target. §46.4-CN's other half: a defeat never removes the
token, so every reader that walks `board.units` meets the corpse. `collectAuras` now skips a defeated
source, and `resolveTargets` drops a defeated Unit with the reason `defeated`, so the preview lists it under
NOT TARGETED. The sweep that followed found the same gap in `guardsOf` (a dead Servant protected its Master,
redirected a Counter, denied the zone and covered), in the Decoy and Compulsion readers (a dead Decoy or Greek
Male would now have left the attacker no legal target), in `allyReactions`, in the Discover watchers, in
`rescuerFor`, and in the contract's enemy-clearance test. `test/unit/defeated-readers.test.mjs` holds them.

### CQ. A Riding Attack could not be started from the interface — **fixed 2026-10-01** (#113)

**Reached: RI.p2, RI.p2.stop and RI.p2.left.** The action bar handed every targeted action but Attack to
`Hooks.callAll("fgtEnterMovement")`, which nothing listened for, so `performRidingAttack` ran from the
console only, and `ridingAttackPath`, the only writer of `turnState.usedRidingAttack`, and Troias
Tragōidia's `ridingAttack` block were dead with it. `rules/movement.mjs#ridingDestinations` now lists
every panel `ridingAttackPath` accepts, so the overlay and the engine are one rule, and
`apps/canvas/targeting-layer.mjs#pickDestination` paints them for the bar and for an ability that
classifies as `ridesAsAttack`. Measured after: the slot opened the overlay and the ride ran, 12 panels
north at tick 43 and 5 panels through W1, which took 229, at tick 61. Ten other `fgt…` hook names still
have no `Hooks.on` (listed in #113, not looked at).

### CR. A Riding Attack skipped every gate a drag and an attack both pass — **fixed 2026-10-01, pressed live 2026-10-04** (#114)

**Reached: the Quetzalcoatl paper trace (#65).** `ridingAttackPath` tested straightness and the MOV
allowance and nothing else, so a ride could end off the board, on an occupied panel or beside a guarded
enemy Master, leave a field it may not leave, run from a Decoy, and hit Units on other Levels, platforms
and Structures, because its path targets never reached `resolveTargets`. `performRidingAttack` also moved
the token and stamped the Turn Record before `resolveAttack` ran its own gates and threw. The ride now
goes through `canPassThrough` (an enemy in the line is hit, not in the way), `canStopOn` and the pursuit
and Decoy verdicts; Immobilize prevents it; its hits come from the rider's Level through `resolveTargets`;
and `engine/attack-preflight.mjs#attackPreflight`, extracted from `resolveAttack`, runs before anything
moves. Found by reading the code; not seen on a board.

### CS. A Riding Attack never carried the Master — **fixed 2026-10-01** (#115)

**Reached: RI.combo.** Every Riding sheet says the ride *"can be combined with Passenger Seat"*. The carry
was `movement-hooks.mjs#carryMaster`, which runs from `moveToken` and returns for any forced move, and
`performRidingAttack` moves the token with `displaceToken`, which is forced: the Master stayed behind and
nothing was logged. The body moved to `engine/passenger-seat.mjs#carryMasterAlong`, which takes two panels
instead of a movement operation; the drag's hook is a wrapper and the ride calls it right after its
displacement, with the same grant, `carriesMaster` switch and log entry and no pool spent. Measured after:
her Master rode (13,4) → (1,4) at the same offset, tick 43.

### CT. Riding's Active was a free toggle whose +MOV outlasted "this Turn" — **fixed 2026-10-01** (#116)

**Reached: RI.a and RI.cd.** The Active has `activeRules` and no `phases`, so it classifies as a mode, and
the toggle called `useSkill` only for a mode with phases: the sheet's 3◈ cooldown was never gated, billed
or started, and the MovDelta's `duration: "this turn"` stopped at `statDeltas`, since a derived delta
lasts as long as its source (`system.active`), which nothing switched off. Seen live: MOV 13 into Round 2,
and a toggle off and on again in one Turn with `cooldown.remaining` 0 throughout.
`rules/modes.mjs#pricedOnEntry` now sends the switch-on through `useSkill`, and `endsWithTurn` lets the
end-of-Turn step in `scheduler-hooks.mjs` switch the mode off. Measured after: cooldown 9 (3◈) and MOV 7 →
13 at tick 43, MOV 7 again at the Turn's end, tick 44.

### CU. Double Move was decided by an item's name, not by the doubleMove grant — **fixed 2026-10-01, pressed live 2026-10-04** (#117)

**Reached: the Quetzalcoatl paper trace (#65).** The drag gate was handed `unit.hasRiding`, an item slug
or name match, and `canConsume` ORed it with the grant, so the grant was neither necessary nor sufficient:
Pollux and Drake, whose sheets unlock Double Move only on the Turn of the Active, and Pale Rider, whose
Riding grants none, could Move after an Attack every Turn. `rules/movement.mjs#segmentCheck` and
`rules/budget.mjs#canConsume` now ask `hasGranted(unit, doubleMove)` and nothing else; the `hasRiding`
projection, `hasSkill` and the option on `validatePath` and `planMovement` are deleted. Quetzalcoatl's
RI.p1 had been right by accident of the item's name.

### CV. Passenger Seat refused a Master who stood one move behind the Servant — **fixed 2026-10-01, pressed live 2026-10-04** (#118)

**Reached: the Quetzalcoatl paper trace (#65).** The carry runs from `moveToken`, where Foundry still
reports the Servant at her origin until the animation ends, and the landing is the Master's panel plus her
delta. A Master exactly one move behind her, which is the ordinary 1-panel follow, landed on her origin,
`occupantAt` found her there and the carry refused: *"could not ride along: the landing panel is
occupied"*. `rules/movement.mjs#passengerLanding` treats her as already standing on her destination, and
`passenger-seat.mjs#carryMasterAlong` asks it; off the board and a panel held by somebody else still
refuse. The same stale-board timing as §46.4-BZ.

### CW. Riding's Active was refused by No Buff and by a buff immunity — **fixed 2026-10-01, pressed live 2026-10-04** (#119)

**Reached: the Quetzalcoatl paper trace (#65).** For Medusa, Drake and Pollux the Active is a used ability
that applies `ridingActive`, the MOV Up and the marker their Riding Attack and Passenger Seat ask for. The
effect was `polarity: buff`, and `applyEffect` gates every buff on No Buff and on a buff-scoped immunity,
so under either the Active applied nothing and the grants went with it, though the sheets say the MOV Up
is not a buff and Appendix A lists it among the statuses No Buff never blocks. It is `polarity: status` in
`packs/_source/effects/riding-active.yml`. Quetzalcoatl was never affected: her Active is a mode. See
§46.4-DJ for the same question about S.Crit Up.

### CX. Drake's Riding carried the literal cooldown "@cooldown", and the build guard stripped it before it checked — **fixed 2026-10-01, pressed live 2026-10-04** (#120)

**Reached: the Quetzalcoatl paper trace (#65).** `drake.yml` passed no `cooldown` beside
`class-riding-drake`, so her compiled Riding held `"@cooldown"`, which Foundry's `TickField` refuses:
strict construction refuses the Item, a lenient load falls back to `null`, and either way her Riding had
no cooldown. `npm run validate:content` printed 0 Silent Drops because `model-check.mjs` stripped every
whole-string `@name` from every document, embedded Items included, and the duration validators skipped any
`@` value. `drake.yml` now passes `cooldown: "2◈"`; `tools/lib/content.mjs#resolveRef` refuses a rank,
cooldown or duration still holding a placeholder, naming the ref and the parameter; the model check strips
slots only from a standalone template.

### CY. The summon dialog's Region list omitted three Regions that Servants carry — **fixed 2026-10-01, pressed live 2026-10-04** (#121)

**Reached: SB.** The dialog offers `Object.keys(REGION_ADJACENCY)`, thirteen ids, and Quetzalcoatl's
`centralAmerica` and `southAmerica` and Anastasia's `russia` were not among them, so a war that gives
either her +1 rank could be made only by typing the exact camelCase id into the wizard's free-text field.
The three ids join `rules/environment.mjs#REGION_ADJACENCY`, with the edges
`centralAmerica`-`southAmerica` and `russia`-`europe` in both directions and none touching `middleEast`,
so Semiramis's counter is unchanged. A guard holds every `region` id in `packs/_source/servants` to being
a key of the graph.

### CZ. The shared Riding text printed none of the rules it grants — **fixed 2026-10-01, pressed live 2026-10-04** (#122)

**Reached: the Quetzalcoatl paper trace (#65).** No behaviour changed. `class-skills/riding.yml` printed
the names of its grants and none of the rules they switch on (the straight line, the stop, MOV minus the
panels already Moved, the relative position, one Unit) and no cooldown, and linked `@effect[movUp]` inside
the sentence that says the MOV Up is not a buff. Comments said that nothing reads Passenger Seat
(`rules/granted.mjs`), that `mayMoveAgain` holds the mutual exclusion, that the engine "already performs"
a ride, and that her Riding is word-for-word the shared document. Pale Rider's MOV now reads `ridingMov`
at EX instead of a flat 6 under a comment that said EX is not a row of that table.

### DA. A debuff from a Skill that deals no damage ignored the target's resistance — **fixed 2026-10-01, pressed live 2026-10-04** (#123)

**Reached: the Quetzalcoatl paper trace (#65).** `applyPhaseEffects` handed `applyEffect` a context with
`resist: 0`, and the applier reads the target's own resistance with `ctx.resist ?? resistanceOf(target)`;
`0 ?? x` is `0`. Every incoming `ApplicationChance` was skipped on the Skill path: Jack's Information
Erasure read `100% (automatic)` on Quetzalcoatl where the attack path gives `rolled 99 vs 25%`, and
Medea's Atlas ignored her Magic Resistance. The attack path had already fixed exactly this. The context
literal is now `engine/skill-use.mjs#skillEffectContext`, exported, and carries no `resist`; a corpus
guard fails on a literal `resist:` key anywhere in `module/engine` outside the applier.

### DB. The targeting preview tested Magic Resistance against the user's MAG, the resolution against the ability's Rank — **fixed 2026-10-01, pressed live 2026-10-04** (#124)

**Reached: the Quetzalcoatl paper trace (#65).** Stage 11 takes `ctx.attack.rank ?? attacker.mag`. The
resolution set the ability's Rank and the preview built its attack with none, so Karna's Brahmastra (A+,
MAG B) at her Magic Resistance A read *"negated: MR A >= attack B"* in the preview and was halved by the
card, and A Tale for Somebody's Sake (C, MAG A) was halved by the preview and negated by the card: nine
abilities and 44 ability-and-defender pairs disagreed. The preview also sent no `npTags`.
`engine/attack.mjs#attackIdentityOf` now builds Rank, scale tags, NP category and element in one place for
the resolution, the counterfactual and `previewContext`, which moved into `attack.mjs`. The gate and the
display disagreeing, §46.3.

### DC. A Skill that counts as Divinity was invisible to skill:divinity — **fixed 2026-10-01** (#125)

**Reached: GDC.div.** `rollOptionsFor` emitted `skill:<slug>` and `skillRank:<slug>:gte:<grade>` from each
ability's own slug and never read `categorizedAs`, while `hasCategory` and `categoryRankOf` did, so
Goddess's Divine Core was Divinity to Achilles's and Ozymandias's clauses and "no Divinity" to Vasavi
Shakti, which paid ×2.5 against it where ×3.0 is meant. `rules/items.mjs#categoriesOf` is now the one
reader of "has Skill X at Rank R" for all three, and a Unit's own collection pass hands `rollOptionsFor`
`rank`, `categorizedAs` and `categorizedWhile`. Measured after: her options as a defender carry
`target:skill:divinity` and `target:skillRank:divinity:gte:EX`, tick 40.

### DD. A flat bonus's supersedes never fired, so Piedra Del Sol stacked +180 on Divine Core's +120 — **fixed 2026-10-01** (#126)

**Reached: GDC.p1 and PDS.1.** `FlatDamage` stamps `sourceContentId` and stage 7 drops a bonus another one
supersedes, but `contributionsOf` built the ability record without `contentId`, so the bonus always
carried `null` and Core plus the stone added +300 where the ruling is +180. #103's test passed `contentId`
in by hand and agreed with itself, not with the projection: a Silent Drop.
`rules/snapshot.mjs#abilityRecordOf` builds the record in one place for `contributionsOf` and for
`attack.mjs`'s `windowAugmented`, which wrote the same shape by hand and dropped the id too, and
`survival.test.mjs` routes the record as a Hop of its own. Measured after: *"Goddess's Divine Core
(superseded by Piedra Del Sol) 0 · Piedra Del Sol +180"*, tick 39.

### DE. An effect delivered by an event rider was tested against an empty option set — **fixed 2026-10-01, pressed live 2026-10-04** (#127)

**Reached: the Quetzalcoatl paper trace (#65).** Latent: no content is wrong today. `resolveEffects`, the
path every `OnEvent`, scheduler and field `ApplyEffect` takes, called `applyEffect` with `options: new
Set()`, so Magic Resistance's Instakill and Death exemption (`not attack:component:str`, `not
attack:ignoresMagicResistance`) passed both tests and could never apply to a rider-delivered Death:
`rolled 99 vs 75%` where the attack path gives `100% (automatic)`. The `ApplyEffect` action in
`scheduler.mjs` now copies the event's `attack:*` options onto the effect as `attackOptions`, and
`engine/applier.mjs#riderOptions` builds the set from them; the key is read once and not stored.

### DF. Guts revived nobody — **fixed 2026-10-01** (#128)

**Reached: GGW.1.** `guts.yml` authors `restore: {percentOfMax: "@magnitude"}`, and `resolveRuleValues`
substituted the instance magnitude into `value`, `npValue` and the named carriers, never into `restore`,
so the literal string resolved to 0%: every Guts spent itself, restored nothing and left its bearer
defeated (Quetzalcoatl's Good God's Wisdom, Nemo's Indomitable, Van Gogh's Imaginary Numbers Arts). The
same shape as §46.4-AU. `rules/snapshot.mjs#resolveRuleValues` now treats `restore.percentOfMax` as a
named carrier. Her projection carried `revivals [{guts, percentOfMax 10}]` at tick 40; the revival itself
waited on §46.4-ER.

### DG. A chooser: chosen ability could never be used from the interface — **fixed 2026-10-01** (#129)

**Reached: GGW.scope, GGW.1, GGW.2 and every Xiuhcoatl press.** The targeting session built `chosenIds`
from `resolved.units`, which a `chosen` selection leaves empty, and the resolver read the empty list as
"the player chose nobody": 23 abilities were refused. Seen live at tick 7: Xiuhcoatl previewed *"0
target(s) · 1 panel(s) — Legal"* and then *"Nothing is in the area. Aim again?"*.
`rules/targeting/resolve.mjs#validate` now settles a choice among one candidate (21 of the 23 name their
Unit with the anchor); two or more open the review as a pick, whatever `targetingReview` says; a choice
that survives to the engine is refused, so a macro no longer pays and resolves against nobody. Measured
after: the choose dialog listed her allies and refused the enemy, ticks 18 and 33.

### DH. A Skill used from a player's client could not write what it paints, raises or buffs — **fixed 2026-10-01, pressed live from a Player client 2026-10-04** (#130, #144)

**Reached: the Quetzalcoatl paper trace (#65).** A non-attacking ability, and every damage-less Noble
Phantasm since §46.4-CK, ran `useSkill` on the client that pressed it. A Player cannot create a Region
with a Behavior, an Actor, a Token or a Level (no permission can be given for a Level), and is refused a
buff on another player's Unit: a player's Charisma of the Sun would apply its own buffs, throw, paint no
Day and set no cooldown. `net/operations.mjs#OPERATIONS.useSkill` runs it on the GM, and the questions a
Skill asks go to the owning player through `engine/ask.mjs#chooseFor`; `OPERATIONS.deactivateField` does
the same for the End control; `onMove` repaints a following area from the active GM only. Nobody has
pressed it from a Player client: a single-GM board cannot show it.

### DI. Crit Up, S.Crit Up and Crit DmUp raised a Noble Phantasm's crit at full value — **fixed 2026-10-01, pressed live 2026-10-04** (#131)

**Reached: CS.2, LL.1 and LL.2, ruled by the user.** Appendix A says the crit family is *"Not NP unless
stated"*, and both readers fell back to the full value: `checks.mjs#critModifiers` returned `npValue` only
when stated, and stage 2's `sumCritMods` went through `magnitudeOf`, which does the same. After Lucha
Libre her Xiuhcoatl crit automatically and with +50% crit damage. Against an NP a crit modifier now
contributes its `npValue` and 0 where none is stated (Crit Up (Viy)'s 20 against 50 still wins). Crit
chance also asked `attack:kind:np` where the pipeline asks `isNPAttack`, so an attack categorized as an NP
was an NP in stage 2 and a Normal Attack in the coin. The `G.Crit` and `No Crit` short-circuits are left
alone.

### DJ. S.Crit Up's "application cannot be prevented" loses to No Buff and Buff Immune — **open, needs a ruling** (#132)

**Reached: CS.2.** `s-crit-up.yml` models *"application cannot be prevented"* as `baseChance: 500`, which
beats resistance at the chance step and nothing else; `findImmunity` runs before it and refuses any buff
to a Unit holding `noBuff` or a buff-scoped immunity. Probe on the real projection: a plain ally
`applied`, an ally with `noBuff` `blocked`, an ally with a scoped immunity `blocked`, and `applied` for
both with `bypassesImmunity: true`. Nobody applies No Buff today, so the difference is latent. The
question for the author: does No Buff, or a buff-scoped immunity, count as preventing it? Yes is one line
of content; no is a reworded catalogue row. Decide with §46.4-CW, which has the same gate.

### DK. A concealed ally could not be chosen by an allied Skill — **fixed 2026-10-01, pressed live 2026-10-04** (#133)

**Reached: the Quetzalcoatl paper trace (#65).** Step 7 of `resolveTargets` dropped every concealed Unit
from a chosen or counted selection whatever its relation, but Presence Concealment clause 1 forbids less:
*"cannot be targeted for an Attack or an enemy Unit's Skill"*. A concealed ally could not be healed,
guarded or buffed by Teachings of Circe, Scapegoat, Surgical Procedure, AR or Primordial Rune, nor, once
§46.4-DG landed, by Good God's Wisdom. `ability-use.mjs#targetSpecFor` now says whether the use is an
Attack (`limits.forAttack`) and step 7 keeps a concealed ally for a use that is not; a spec that does not
say is an Attack. §46.4-AK fixed the token-visibility half of concealment; this is the targeting half.

### DL. "Day Round" was read from the Round clock in one clause and from the panel in four — **ruled and built** (#134, #185)

**Reached: CS.3.** Jack's Murderer of the Misty Night reads `board.phase` (`attack.mjs`); Maria the Ripper
(`roundPhase`), Ozymandias's Pharaoh of the Hot Sands (`self:phase:day`), Soaked clause c and the Dark
modifiers read `phaseAt`, the panel, which Quetzalcoatl's Sol repaints to Day. On a Night Round inside
Sol, Jack cannot use Maria the Ripper and Ozymandias's Crit Up clauses fire while Jack's pre-emption stays
free. The spend of Sol is Observed (§46.15.3): Ozymandias's clauses 2 and 3 applied during a Night Round.
The question for the author: does *"Day Round"* mean the Round clock or the panel? Option B, the panel for
all five, moves one reader (Misty Night to `phaseAt`) and keeps Ch. 26 and Ch. 29's model.
Ruled 2026-10-05 (#185 readings 12 to 14): the panel of the Unit a rule originates from, for every rule. A
Night-only ability used on a Unit standing in a Day zone is allowed, and that Unit's Day reduction applies.
Misty Night's Luck Check now reads her own phase (`defender.phase`), and no check is asked with no Day-Night
cycle (8a41e92).

### DM. A top-level damage.sources on a primary damage block was never read — **fixed 2026-10-01** (#135)

**Reached: XI.ba.** Xiuhcoatl authored *"BA(STR) plus half of BA(MAG)"* as two sources at the top of the
damage block; `baseSpecFor` read `damage.base`, failed, and built one source from `component: str`, so she
dealt 500 at ×4 where her sheet says 1000. The block reaches the Combat Process and is read only for an
aftermath, so the key dropped at a Hop and nothing failed; the card, the sheet preview and the NP ranking
all read the same way and agreed. `rules/damage/instances.mjs#damageBaseOf` is now the one reader for all
four, and the validator refuses a block that declares both spellings or a key outside `DAMAGE_BLOCK_KEYS`.
Measured after: stage 1 *"BA(STR) × 1 +125 · BA(MAG) × 0.5 +125 = 250"*, tick 79.

### DN. An aftermath was the primary's attack spec with a few keys painted over it, and declared the ability a second time — **fixed 2026-10-01** (#136, #137)

**Reached: XI.splash.** `declareAftermath` overlaid four keys on the primary's spec and `applyDamage`
re-read the rest from the primary's block, so Xiuhcoatl's splash inherited *"Fire damage (half)"* where
the sheet says plain Fire (187 against 125 on a Waterside defender), its Magic Resistance exemption, the
DU's single panel as `areaPanels`, and the primary's Total Damage. It also called `declareProcesses` with
the same ability, so the caster phases and `abilityUsed` ran twice and the Units the splash caught skipped
the Hanging Gardens' interrupt. `engine/attack.mjs#damageBlockFor` answers the aftermath's own block and
`aftermathSpecFor` builds its spec from the panels it caught; `declareProcesses` takes `declaresUse`.
Measured after: BA(MAG) ×1, whole Fire, Magic Resistance applied (ruling 2), and one Xiuhcoatl charged her
Master 60 once, ticks 39 and 69.

### DO. Xiuhcoatl's splash applied its riders twice, before the damage they ride on — **fixed 2026-10-01** (#65)

**Reached: XI.splash.seal.** At tick 39 each splash target ran its riders twice: W1 *"NP Seal resisted 94
vs 25% · Burn applied · NP Seal resisted 30 vs 25% · Burn already present"*, her Master *"NP Seal resisted
47 vs 25% · Burn applied · NP Seal applied · Burn noop"*. `applyAbilityEffects` is called twice per
resolution, `beforeDamage` and then the default `afterDamage`, and the aftermath branch ignored `when` and
answered both. It now answers only `afterDamage` (e13bcaf); Xiuhcoatl is the only ability with aftermath
effects. Measured at tick 69: one roll each, NP Seal *"resisted 65 vs 25%"* and Burn applied on the Sphinx
Queen, *"resisted 35 vs 25%"* on her Master.

### DP. A platform's occupants were dropped from every cross-level resolution — **fixed 2026-10-01** (#138)

**Reached: QZ.aoe, QZ.aoe.m, QZ.aoe.m.fx and QZ.untgt.** Step 4d refused every occupant of a platform
authoring `occupantTargeting: forbidden` for every caster and every kind of resolution, so an ally's buff
on a rider was refused, an enemy Skill was barred where her sheet bars only an Attack, and an area reached
nobody aboard: `aoePassengerFactor`, the sheets' *"50% Total Damage"*, and `aoeMastersImmune` were read by
tests alone. `rules/platforms.mjs#crossLevelLegal` takes the resolution's reach and shape, with
`crossLevel.protectedFrom` and `protectedAgainst` authored per platform; an area catches an occupant,
drops a Master whose platform spares him, and keeps the rest with a `platformFactor` that stage 15
multiplies in. Measured after: mount 656, Quetzalcoatl 123 (stage 11 493 → 246.5, then stage 15 ×0.50 →
123.25), her Master untouched, tick 16.

### DQ. Every platform's end rolled the Hanging Gardens' destruction check — **fixed 2026-10-01** (#139)

**Reached: WS.deact, WS.force and the mount's defeat (ruling 12).** `destroyPlatform` rolled a check for
every passenger and `destructionSequence` dealt 100 Fixed STR to each who failed, whatever ended any
platform, though only the Hanging Gardens' sheet states the ladder. The Quetzalcoatlus's forced close
fires with her Master at 25 Health or less, so it could kill him. Following ADR 0001, a platform now
authors a `collapse` block (`{damage, component}`) to have the ladder, declared beside `knockOff`,
projected, routed and authored on `hanging-gardens.yml`; one without it rolls nothing, deals nothing and
still scatters its riders. Three ends of the mount (owner end at tick 13, defeat at tick 37, forced end at
the Round 19 end) ran no check card and dealt the riders nothing.

### DR. A destroyed platform scattered its passengers only onto its own footprint — **fixed 2026-10-01** (#140)

**Reached: the mount's defeat (ruling 12).** `rules/platforms.mjs#scatterPanels` drew one free ground
panel per passenger from under the footprint and stopped when they ran out, so a 1x1 mount or an occupied
footprint left the rest standing where they were: two Units on one panel when the Quetzalcoatlus, which
`sharesPanel`, fell over an enemy. The surplus now lands on the nearest free ground panels by Chebyshev
distance from the footprint, ring by ring and random within a ring, inside the board and never on a panel
an earlier passenger took. Measured after, on the 2x2 footprint: Quetzalcoatl (12,3) → (13,3) and her
Master (12,4) → (13,4), tick 37.

### DS. No control let an owner deactivate a platform, and a deactivation window was read for Modes and for nothing else — **fixed 2026-10-01** (#141, #150)

**Reached: WS.deact, WS.deact.edge, PDS.deact and PDS.deact.edge.** The action bar built its End slots
from `board.fields` and a platform is a Unit, so the Quetzalcoatlus and the Golden Hind, which author
`deactivation {byOwner: true, window: any}`, could end only by defeat, an unpaid toll, an effect on the
owner or a GM at the console. `platforms.mjs#deactivatablePlatforms` lists them, greyed with the moment it
opens while a lockout runs, and `OPERATIONS.deactivatePlatform` asks the GM, who re-checks the lockout
before `destroyPlatform`; forced closes never meet the lock (ruling 8). `deactivationVerdict` now reads
`window`, so a block that states none means the owner's own Turn; every shipped block states `any`, and
Achilles's duel is authored `any` to keep what its control did. Pressed: ended on her Turn at tick 13,
off-Turn at tick 78 (the mount), at tick 83 (the stone).

### DT. A platform Noble Phantasm, and a bounded field, could be cast again while the first stood — **fixed 2026-10-01** (#142, #148)

**Reached: WS.cd and PDS.cd.** `countFrom: destroyed` and `countFrom: deactivation` start no clock at the
cast, and nothing else refused the next one. A second Winged Serpent raised a second Quetzalcoatlus,
charged the Master again and left two mounts each charging a toll; a second Piedra Del Sol went through
`openField`'s bare `delete`, which skipped `endField`: the first stone stayed, the 8◈ never started and
the new `createdAt` restarted the toll. `rules/costs.mjs#canUseAbility` now refuses `platformStands`
(derived from the ability's `summonPlatform` phases) and `fieldAlreadyOpen` (read off the ability's own
field, so a field authored later is covered). Six fields carry the clock. Measured: *"Its platform is
still standing"* and *"Its area is already open: end it, or wait for it"*, tick 33.

### DU. A rider's Move and Normal Attack were replaced by her mount's in the damage path only — **fixed 2026-10-01** (#143)

**Reached: WS.move, WS.atk, TH.atk.qz, EH.atk.qz and TQ.atk.qz, ruling 10.** `replacesRiderAction` had one
reader that ran, the damage source. The movement gate validated her own snapshot, so the platform's edge
hold refused her drag as an occupied destination; a Move or an Attack stamped only the Turn Record of the
unit that acted, so the mount kept a free Move and Attack; and targeting read her Range.
`rules/movement.mjs#gateMovement` measures a driving rider as the mount;
`rules/platforms.mjs#turnPartnersOf` names the unit whose Turn Record an action is also written to, and
`attackRangeOf` the Range of the swing. Measured after: her drag drove the mount and her Attack was
*"mount BA(STR) × 1 +150"*, one shared Move and Attack, ticks 18 and 21.

### DV. A field's turnEnd interior event fired at every Turn's end, not at the end of the victim's own — **fixed 2026-10-01** (#145)

**Reached: PDS.2.** `onTurnChange` dispatched the field `turnEnd` at every Turn's end and `runFieldEvent`
never asked whose Turn it was, so Piedra Del Sol's 50, Contagion's trigger 2a and Jack's Mist's Poison on
enemy Masters were charged at every faction's Turn end instead of once, at the end of the victim's own.
`fields.mjs#runFieldEvents` now takes the faction whose Turn ended and scopes `turnEnd` to its Units; the
clauses that mean every Turn, Blood Fort Andromeda's and Ramesseum Tentyris's Civilian tiers, say
`anyTurnEnd`, and Blood Fort's two *"every Turn it Acts"* tiers say `actedTurnEnd`. Measured after: W1
took 50 Fire and Burn at the end of its own Turn, tick 60, and at no other Turn's end.

### DW. A field that painted Burning terrain also ran Burning's own Turn-end toll on everyone inside — **fixed 2026-10-01** (#146)

**Reached: PDS.burning.** Piedra Del Sol paints real Burning over its 7x7 and `terrainPeriodics` gave
every Unit inside a Burn and 25 Fixed Fire at every Turn end, so her own Noble Phantasm drained her and
her Master and hit each enemy on top of clause 2's 50. The author ruled *"categorized as Burning"* a label
only. A `zone` spec can now say `labelOnly`: it rides `zonePaintArgs`, `terrainDataOf` and
`repaintFollowing` onto `TerrainBehavior`, `terrainAreasOf` projects it and
`rules/terrain.mjs#terrainPeriodics` skips an area that carries it, while `terrainAt` and `terrainEffects`
still say what the ground is. Measured after: W1 took only the stone's 50, ticks 58–64.

### DX. An applyEffect intent could not say permanent or unremovable, and a terrain's or field's effect never ended on leaving — **fixed 2026-10-01** (#147)

**Reached: PDS.2.perm and PDS.2.exit.** An emitted `expiry: null` reads as *"nobody stated a duration"*,
so Burn's own 2◈ default won over a field action that authored `duration: null`, and the action never read
`unremovable`: Piedra Del Sol's Burn lasted 2◈ and could be cleansed, and Burning terrain's
`sourceTerrain` tie had no reader. The intent's effect now carries `permanent` and `unremovable` through
`engine/effect-applier.mjs#mergeEmitted`, a field `ApplyEffect` reads both, and `sourceTerrain` is
declared, written, projected and swept like `sourceFieldId`. Measured after: W1's Burn inside had `expiry
null` and `unremovable true`, tick 60; it ended when W1 left, tick 64, which is an unruled reading
(§46.15.5).

### DY. A field's forced end was tested only when its toll fell due — **fixed 2026-10-01** (#149)

**Reached: PDS.force, PDS.force.any and WS.force.** `runUpkeep` tested the payer's Health only after
`upkeepDue`, so Piedra Del Sol's *"50 or less at any time → deactivated at the end of the Turn"* waited
out its 1◈ period, and the Quetzalcoatlus's *"25 or less → at the end of the Round"* was never asked: its
toll is a tick period, which `upkeepDue` refuses at a Round boundary. `upkeep.closeWhen
{payerHealthAtMost, at: turnEnd | roundEnd}` is the new authored key, `platforms.mjs#forcedEndDue` answers
it and `upkeepPlan` orders a sweep as the sheets state it: the threshold first, then the toll.
`endWhenUnaffordable` stays for Jack's Mist. Measured: the stone forced off at a Turn's end with her
Master at 45, tick 64; the mount at a Round's end with him at 20, tick 56.

### DZ. Painted terrain had no Level, so a ground area applied to Units aboard a platform above it — **fixed 2026-10-01** (#151)

**Reached: PDS.burning and CS.3.** `terrainAreasOf` projected no Level, `paintTerrain` stamped none and
`terrainAt` compared `i` and `j` only: a ground Burning area burned a Unit at `k: 0`, at `k: 1` and at `k:
20`, the Hanging Gardens. §46.4-BI fixed exactly this for fields (`contains` compares `panel.k`) and not
for terrain. An area now carries a Level, stamped from the caster's, the Fortress's or the DU's;
`rules/terrain.mjs#terrainAreasAt` matches it only when the panel names none, the area names none or they
agree, so a hand-drawn area still covers every Level; and a following area follows its source's Level,
including a change of Level alone (boarding). Measured after: the deck's Burning area (level 20) reached
the mount and Quetzalcoatl aboard and not a ground Unit; a ground area did not reach the deck, ticks 34
and 58.

### EA. Xiuhcoatl treated an antiFortress field as a Fortress NP, and its Burning was never cleared — **fixed 2026-10-01** (#152)

**Reached: XI.fort and XI.fort.end.** `fortressPanels` skipped a field only when its `npTags` held neither
`fortress` nor `antiFortress`, so Xiuhcoatl used beside Piedra Del Sol (`antiArmy, antiFortress,
boundedField`) painted Burning over the 9x9 for ever; and *"until the Fortress NP is deactivated"* had no
reader, so the Burning outlived its Fortress and a second use moved the one area off the first Fortress
while it stood. The author ruled that a [Fortress] NP is one tagged `fortress`, which today is Ramesseum
Tentyris. `skill-use.mjs#fortressesNearby` tests that tag alone and gives each Fortress its own area under
`TerrainBehavior.boundToFieldId`, and `fields.mjs#endField` erases what is bound to the field it closes.
Measured: Burning over the 13x13 Fortress and ring, cleared when the Fortress ended, tick 69.

### EB. A bounded field's interior events still acted on defeated Units — **fixed 2026-10-01, pressed live 2026-10-04** (#153)

**Reached: the Quetzalcoatl paper trace (#65).** The other half of §46.4-CN and the sibling of §46.4-CP:
`runFieldEvent` had no `defeated` test, and a defeat never removes the token, so every interior event kept
acting on the corpse. For damage that is debris; where an action pays someone else it is more: Blood Fort
Andromeda's Civilian tier (a Defeat, then a Heal of 100 and +1 Agility to Medusa or her Master) would pay
the owner again for every corpse at every Turn end, and Ozymandias's Complex would log a fresh `fieldKill`
for it. `engine/fields.mjs#runFieldEvent` now filters on `!u.defeated`; contact events share the filter.
Every author of `interiorEvents` is reached.

### EC. A field's Damage action dropped its element and its fixed flag, and nothing read an element on bare damage — **fixed 2026-10-01, pressed live 2026-10-04** (#154)

**Reached: PDS.2.** The `Damage` branch of `runFieldEvent` read `roll`, `amount` and `component`, so
Piedra Del Sol's `{amount: 50, element: fire, fixed: true}` became 50 damage with no element; and the
applier's `damage` case only subtracted, so what an element does at stage 0 never reached a bare intent: a
Frozen enemy in the stone took the 50 Fire and stayed Frozen where Appendix A says any Fire damage removes
Freeze, and Burn, Poison and Curse damage did not turn into healing under their Heal effects. Stage 0's
two rules are now `pipeline.mjs#elementalEarlyExit`, which stage 0 and `applier.mjs#resolveElements` both
ask; the field action passes its element on, and the build refuses a field Damage with `fixed: false`,
which it can never honour. Two readers of one rule, §46.3.

### ED. usageSpecFor dropped three keys the use gate reads — **fixed 2026-10-01** (#155)

**Reached: TH.gate, EH.gate, TQ.gate and QSP.pds.** `usageSpecFor` is what both use paths and the sheet's
cards hand `canUseAbility`, and it did not carry `isSpell`, `categorizedAs` or `creates`; the action bar
alone passed the raw `item.system`. Seal and Silence met the sixteen Spells backwards at the declaration,
Blind's Mystic Eye clause never refused Medusa's Mystic Eyes, and a Storm Border never refused the five
abilities that create a Large or Giant Unit, while the bar read each the other way.
`rules/ability-use.mjs#usageSpecFor` carries the three keys and the bar passes it; a guard reads the gate
and fails if it names a key the spec does not write. Measured: the Spells refused on the ground and usable
aboard, ticks 1 and 7, and refused while Piedra Del Sol stood, tick 33.

### EE. The Counter path never re-checked canUseAbility and had no way to say an ability cannot be a Counter — **fixed 2026-10-01** (#156)

**Reached: TH.ctr, EH.ctr and TQ.ctr.** The three Spells end *"Cannot be used as a Counter"* and the
content said it with `timing.window: ownTurn`, which is documentary (89 of the 117 window authorings), so
they were offered as one. `cannotCounter` is a new Authored Key with its full route
(`module/data/item/ability.mjs`, `AUTHORED_ITEM_KEYS`, the editor field, a route in `survival.test.mjs`)
that `answersACounter` reads. `runCounter` also computed `canUseAbility` only to price the use and never
refused on it, and the `declareCounter` authorizer checked nothing about the ability:
`rules/counter.mjs#counterRefusal` now refuses before anything is spent, with a `testPredicate` so
predicate-gated Counters stay legal. Measured: `answersACounter` false for all three and `counterOffer`
leaving them out, tick 30.

### EF. A rider and the sheet's ability cards were applied or gated on a bare snapshot, not the board's Unit — **fixed 2026-10-01; the sheet half pressed live 2026-10-04 (#158), the rider half waits for a field with an incoming ApplicationChance on the board (#157)**

**Reached: the Quetzalcoatl paper trace (#65).** The shape §46.4-AF and §46.4-AG fixed at two other sites.
`applyAbilityEffects` built both sides from `unitSnapshot`, so a bounded field's incoming
`ApplicationChance` and Sikera Ušum's Immunity downgrade, written only by `snapshotBoard`, never reached a
rider: a 50% rider rolled at 60 was resisted on the snapshot and applied on the board's Unit.
`engine/attack.mjs#riderSubjects` takes both from the board, once per call. The sheet's `abilitiesContext`
gated every card on the bare snapshot, so `self:onPlatform`, `self:fieldActive` and the like were never
emitted: while she rides, her Spells read *"conditions not met"* and Xiuhcoatl read usable. It now takes
the caster from the board.

### EG. An ability's kind was a free string nobody validated, so the three Quetzalcoatlus Spells resolved as STR Normal Attacks — **fixed 2026-10-01** (#159)

**Reached: TH.1, EH.1 and TQ.1.** `kind` is a free `StringField` read in three places, and the corpus
authored `activeSkill` and `spell`, which nothing reads. The three Spells authored `kind: spell` instead
of `isSpell: true`, so `abilityKind` returned `normal` and they were billed `attack` and resolved as STR
Normal Attacks: no Def Dwn (MAG), STR Reflect, the wrong prevention. The number was unaffected, since
`baseSpecFor` reads the declared component first. They author `kind: skill` plus `isSpell: true`;
`ABILITY_KINDS` in `rules/authoring/ability.mjs` is the one list the editor and `tools/lib/content.mjs`
read, and Semiramis's two `activeSkill` become `skill`. Measured: Tlahuitequiliztli `{kind damageSpell,
component mag, element lightning}` with her BA(MAG), tick 18.

### EH. A Skill marked "Used during your Turn" could be used on any Player's Turn — **fixed 2026-10-01** (#160)

**Reached: LL.when, CS.when and GGW.when.** Seen live at tick 2: Lucha Libre pressed from her bar on
Faction 2's Turn resolved, *"2 effect(s) applied"*, cooldown 12. `timing.window: ownTurn` was read in
exactly one place, `canToggleMode`, so it gated Modes and nothing else. `rules/costs.mjs#canUseAbility`
now refuses an ability whose only window is `ownTurn` when the faction whose Turn is running is not the
Unit's, with the reason `notOwnTurn`; an ability that names another window as well, a use made as a
Counter, and a table with no acting faction are not asked. Measured after: every Skill on her bar read
*"Only during your Turn."*, tick 12.

### EI. A painted terrain area ended a Turn before the effect that painted it — **fixed 2026-10-01, pressed live 2026-10-04** (#161)

**Reached: CS.3.** Seen live at tick 4: Charisma of the Sun stamped the Sol buff, Atk Up and the sunlight
Region with one expiry, 4, and the Region was gone at the start of the Turn while Sol and Atk Up stood.
The terrain sweep was handed the next tick and removed `expiry <= tick` when the Turn began; the effect
sweep is handed the tick that just ended. Both now ask `domain/tick.mjs#expiryReached` of the tick of the
Turn that just ended, so an area and an effect stamped with one expiry are present through that Turn and
gone at its end, together.

### EJ. A platform's "Luck: Shared with" was a copy of its owner's maximum Luck, not one pool — **fixed 2026-10-01** (#162)

**Reached: QZ.luck, ruling 7.** `summonPlatform` resolved `inherit.luck {from: summoner}` once, at the
cast, into a copy of the owner's maximum, and every Luck Check spends 1 from the checking unit's own id,
so the two pools drifted apart. The projection carries `luckFromSummoner`,
`snapshot.mjs#annotatePlatforms` reads the owner's current Luck onto a platform that shares it, and
`io.mjs#adjustStat` writes a spend on such a platform to the owner's pool; `summonPlatform` copies no
Luck. The Golden Hind's *"Shared with Drake"* is the same clause. Measured: a spend charged to the mount
came off her pool, 20 → 19, tick 31.

### EK. The content sync merged a pack item into the world's, so a key the pack removed survived — **fixed 2026-10-01** (#163)

**Reached: the audit board itself, after the lane fixes.** After a pack rebuild and a world load,
Xiuhcoatl's world item still held `anchor.range: 2`, which the pack no longer carried, though every other
change in the item arrived. `migration/runner.mjs#syncContent` wrote each item's whole `system` with a
recursive update, which merges, where the actor write beside it already passed `recursive: false`. The
item write now does too. Invisible in tests, which never run the sync, and on a fresh import; it reaches
every content change that removes a key or a list entry. Measured: after the sync the anchor was `{kind:
withinRange, metric: chebyshev}`, tick 12.

### EL. Ending a platform while its Scene Level was viewed left the canvas blank — **open** (#164)

**Reached: WS.deact and WS.force.** Seen at tick 13 and again at the forced end at the Round 19 end: the
GM was viewing the Quetzalcoatlus's Scene Level, the platform, its token and its Level were removed
correctly, and the client was left with `canvas.scene` null and a black board; the level menu still listed
the deleted Level, and only `scene.view()` brought the board back. Nothing moves a client off a Level that
no longer exists. It reaches every client viewing a platform's Level when the platform ends. The fix
proposed in #164: `scene-levels.mjs#removePlatform`, or a `deleteLevel` hook on every client, moves any
viewer to the scene's default Level first. Not fixed.

### EM. A targeting session left the canvas on the targeting layer — **fixed 2026-10-01** (#165)

**Reached: GGW.scope, seen at tick 18 and after every session.** After Good God's Wisdom's unit picker
`canvas.activeLayer.name` was `TargetingLayer`, `canvas.tokens.active` was false, no token could be
controlled and the action bar was gone; only switching to another control group and back restored
`TokenLayer`. `activate()` deactivates every other layer, and `pick` and the destination session never
handed the canvas back, while the paint session's plain `deactivate()` left no layer at all. Every session
now takes the canvas through `targeting-layer.mjs#takeCanvas` and returns it in its `finally`; a session
superseded by a newer one does not hand back. A source guard fails on any `activate()` without the pairing
(Ch. 36 invariant 8). Measured: `TokenLayer` active after the picker, tick 46.

### EN. No reaction prompt ever timed out — **fixed 2026-10-01** (#166)

**Reached: the audit board, at tick 19 and tick 21.** A Counter rung opened on Faction 2's Turn was still
open two Turns later and armed the bar for the mount on Faction 1's next Turn.
`await-timeout.mjs#policyForMessage` passed the `fgt.process` flag, a JSON string, straight to
`pendingPrompt`, which returned `null` for every card, so no reaction, Luck Check, Command Spell, Counter
or facing prompt ever got a deadline or a countdown, and Ch. 23's rule that an absent player never blocks
the table held for none. It now deserializes, failing closed; a source guard checks every reader of the
flag. Measured: an unanswered Counter rung was declined by the timer about 45 s after `promptStartedAt`,
tick 49.

### EO. The targeting preview and the Range of a rider's replaced Normal Attack read the rider, where her mount's replaces it — **fixed 2026-10-01** (#167, #171)

**Reached: WS.atk.** Both seen live. The preview read *"Nemo 195–240"*, her own BA(STR) 125, where the
card dealt 247 off the mount's 150 (tick 21): `previewContext` built its base from her Normal Attack and
filled no `ctx.units`. Her attack on Nemo at (13,6) was refused *"out of Range (2)"* with the 2x2 mount's
footprint 2 panels away and her own panel 3: targeting swapped the mount's Range number and measured it
from her one panel (tick 36). The third builder of the attack drifting from the resolution, after
§46.4-DB. `previewContext` builds its base through `normalAttackBase`, as `baseSpecFor` does, and
`rules/platforms.mjs#attackSourceOf` answers the footprint and Range together for the preview, resolver,
Counter rung and threat overlay. Measured: a target 3 from her panel and 2 from the footprint read
*"Legal"*, tick 51.

### EP. A platform that shares its summoner's Luck showed 0 Luck and its Luck Check buttons were disabled — **fixed 2026-10-01** (#169)

**Reached: QZ.luck.** The engine routed the shared pool (§46.4-EJ) but three readers took
`actor.system.luck`, the mount's stored 0, where the board's projection carries the owner's: the action
bar's Luck row, the chat card's Luck rung, whose Contest button rendered disabled with
`FGT.Reaction.NoLuck`, and the `luckCheck` dialog in `apps/prompt.mjs`. The shared pool could not be spent
from the interface. All three now ask `engine/board.mjs#luckOf`, and a source guard fails any
`module/apps` file that reads `system.luck` directly. Measured: the mount's bar reads *"Luck 20 / 20"*,
her pool, tick 72.

### EQ. A field raised from a platform's deck put its structure on the ground and its area on the deck — **open, needs a ruling** (#170)

**Reached: PDS.place and PDS.2.** Seen at tick 33, cast from the Quetzalcoatlus at (14,8), elevation 20:
the stone is a `structure` token at (14,8) on the ground Level, the field's `geometry.anchor` is `{i:14,
j:8, k:20}` and the `burning` area is level 20, 49 panels. Nemo ended his Turn at (13,6) on the ground
inside the 7x7 and took no 50 Fire and no Burn (Health 566 → 566; `contains` false for him, true for
Quetzalcoatl on the deck), while the deck's Burning gave the mount *"elementDefUp Burning (water) −50
×0.50"*, 164 → 82. Cast from the ground at tick 58 the anchor is `{5,4,k0}` and W1 inside took the clause.
The question: which Level owns an area raised from a deck? Every self-anchored field raised from a deck
splits the same way (Golden Hind, Hanging Gardens). Not fixed.

### ER. Guts, Undying and every other revival lost the killing blow's overkill — **fixed 2026-10-01** (#172)

**Reached: GGW.1.** `rules/revival.mjs#resolveRevival` subtracted the overkill from what every source
restores, generalising Heracles's God Hand clause, the only sheet that says *"the excess damage is reduced
from his newly restored Health"*. Seen at tick 40: Guts 10 on a 1250-Health Servant at Health 60, hit for
227 (overkill 167), defeated with the Guts spent; `resolveRevival({overkill: 167})` gave `revived: false`,
`restored: 0`, and with `overkill: 0` 125. #128's test had used `overkill: 0`. Only a `cascading` source
carries the excess now; Guts, Undying, Battle Continuation, Divine Protection and Holder Mode restore
their stated amount, and `ignoresOverkill`, Mannanán's alone, is retired. Measured: the mount at 50 took
228 (overkill 178) and Guts revived it with 100, tick 49.

### ES. At a Round boundary the first Turn started for the old order's faction, and the Round numbers ran one ahead — **fixed 2026-10-01** (#173)

**Reached: the audit board, every Round.** At tick 41 the Combat went 14 → 15 while the log read `roundEnd
15 · roundStart 16 · turnStart faction-1 tick 42`, and Faction 2 held tick 42 after the order was
re-rolled. `combatRound` fires before Foundry writes the new Round and is not awaited, so `onRoundChange`
read `combat.round` after an await, and `onTurnChange` took the incoming faction from the order before
`rollTurnOrder` re-sorted it: `budget.reset` ran for the faction not acting. The boundary is now one
ordered sequence in `engine/scheduler-hooks.mjs#onTurnChange`: end the Turn, end the Round (old number),
roll, begin the Round (new number), begin the first Turn for `combat.combatant` after the re-sort.
Measured: `roundEnd 24 · roundStart 25 · turnStart faction-1 tick 72`, matching the Combat.

### ET. Overpower flipped its instant-defeat coin for a Servant's own Master, silently — **open, needs a ruling** (#174)

**Reached: XI.splash, RI.p3 and XI.fort.** Xiuhcoatl's splash hits everyone within 2 panels, and her ZON
is 2, so her own Master is always under it. At tick 39 the card read *400, Injury Roll required* and
nothing else, and he stood at 1540/2000 with `defeated: true`, `defeatCause: "overpowered"` and the skull;
it defeated him three times on this board (ticks 39, 69 and 79) and made her Master's carry at tick 43
look like a failed RI.p3. `relationships.mjs#overpowerCheck` tests kinds only, with no relation test, and
`I.defeat(…, "overpowered")` is written with no card line. For the author: an allied Servant should not
flip it; whether a Master merely caught in an area does needs a ruling against Ch. 32's Cover ladder. Not
fixed.

### EU. The Quetzalcoatlus was never forced off at a Round's end while its Master was home — **open, needs a ruling** (#175)

**Reached: WS.force.** Round 18 → 19: the mount's own toll took her Master 40 → 15 at the end of tick 52,
then the Home Base heal took him to 115 and the mount stood, no `forcedEnd` in the log; `upkeepPlan(…,
payerHealth 15, atRoundBoundary true)` returns `{close: forcedEnd}`, so the rule is right and never saw
15. Two things need a ruling: `scheduler-hooks.mjs#onRoundChange` runs `endRound`, with its +100 heal,
before `runUpkeep` reads `closeWhen` at `roundEnd` (which comes first?); and Home Base membership ignores
Level, so Quetzalcoatl and her Master aboard at `k: 20` read `inHomeBase: true` (is a Unit flying over its
Home Base inside it?). Observed outside a Home Base: forced off at the Round 19 end with the Master at 20,
tick 56. Not fixed.


### EV. An undamageable sheet kept the Health its END table wrote — **fixed** (eef7d99, #180)

**Reached: SB, RI.1.** Pale Rider's header read Health 1500 / 1500: commitWar wrote the END A figure and
`derived.mjs#restoreModifiable` put it back over the null `prepareBaseData` sets, so `isUndamageable` was
false for every Unit authored `undamageable: true`. `restoreModifiable` now skips `health.*` on such a
sheet, and `summon.mjs#sheetPatch` writes null.

### EW. A field's "or" between its own-Turn and acted triggers fired both halves — **fixed** (e0bac17, b557b71, #180)

**Reached: CO.t2.** Medea cast Atlas on her own Turn inside Contagion and lost 200 where the sheet says 100.
The acted half now carries `notOnOwnTurn` (Contagion and Jack's Mist). The fix did not reach the live
board: `ensurePassiveFields` skipped any passive field already open, so the field opened at tick 0 kept
its old `interiorEvents`. A standing passive field now takes its ability's current rule axes
(`staleRuleAxes`). Ruled with it: trigger 1 and the acted half are two triggers, charged twice.

### EX. A field's Health loss that emptied a bar did not defeat — **fixed** (167781e, #180)

**Reached: CO.dc.poison.** Contagion took Medea 122 → 0 and she stood on, undefeated: a `HealthLoss` is a
stat write and nothing asked whether it was lethal. It now carries `defeatsAtZero`.

### EY. A hit on a Unit with no Health defeated it — **fixed** (9d420e6, #180)

**Reached: RI.1.** Asterios's attack on Pale Rider was negated to 0 and defeated him:
`resolveDefeatOf` read his null Health as 0. Hidden until EV, because a stale 1500 sat there.

### EZ. A forced target that was gone forced the attacker to attack nobody — **fixed** (2ce0f79, #180)

**Reached: KF.SB.** Asterios's body was cleared and his Famine, still forced towards him, refused every
target. A forced target off the board, or a Spirit's prey outside its field, now forces nothing; ruled
2026-10-04, a pursuing Spirit's area hits every enemy in it (0e4c0d1).

### FA. Attacking a guarded Master was "an adjacent guard refuses" — **fixed** (b6f281d, #181)

**Reached: KK.rel.untgt.** The rulebook's three cases (a guard in Range, an adjacent guard, an Agility
Check) were one refusal. Built as ruled 2026-10-04; pressed live, Castor stepped in on a 15 against 17.

### FB. Field events, rider chances and Round-end ticks left no record — **fixed** (4e41993, #182)

**Reached: every chance Clause.** Contagion's losses and rolls, a Spirit's Death die and Poison's
Round-end damage were invisible. One card per field per Turn end, rider rolls in the attack card, a
Round-end card, and a log entry for each and for every defeat.

### FC. A charmed Unit kept its side — **ruled and built** (7d53668, #180)

**Reached: CO.t2, IW.scope.** Ruled 2026-10-04: a charmed Unit is its charmer's ally and its own side's
enemy for every rule, and its own Turn is its charmer's. `rules/relations.mjs#sideOf`.

### FD. A choice on an Attack Skill was asked twice — **fixed** (4ce6e2e)

**Reached: KK.banish, on Castor's Mana Burst.** The declaration's caster pass asked the restoration and
the rider step asked again, the first time in raw lang keys.

### FE. A passive ability's card showed a cost it can never pay — **fixed** (7df5998)

**Reached: KK.hdr.** Kagome Kagome read "The Master cannot pay the Health cost … cannot be paid".

### FF. Facing's cones were lopsided — **ruled and built** (#184)

**Reached: HE.front, HE.side, HE.back, on reading.** A half-open 90° quadrant put the front-left
diagonal in the front and the front-right one in a side. Ruled 2026-10-04: of the eight panels around a
Unit 3 are front, 2 sides, 3 back, for every facing rule, read at the declaration; the defender then
turns to the nearest of eight, not four. Ch. 05.

### FG. Directional Evade was in the table and never applied — **ruled and built** (#184)

**Reached: HE.side, on reading Appendix C.** *"Attacked from the left or right +1"*, *"from behind +2"*
had no reader. Built with the cones, single-target attacks only. Ch. 13.

### FH. "Restored above half since the last use" was never recorded — **fixed** (#184)

**Reached: BC.p2.half, on reading.** Two Silent Drops, one under the other. The writer watched a key
no content writes, and the key it would have stamped, `0.5`, is split by Foundry at its dot. Battle
Continuation revived once a match and Rho Aias was usable once. Ch. 10.

### FI. A stance transition was never offered — **built** (#184)

**Reached: ST.dismount, on reading.** Achilles's Dismount at the start of a Combat Phase had a rule
and no offer. The Turn record now remembers a Mounted Turn, for the toll. Ch. 45.

### FJ. A shove that deals damage was a real Attack — **ruled and built** (#184)

**Reached: AK.kb.side, on reading.** Akhilleus Kosmos's sidestep ran a Normal Attack mid-Move: it spent
the budget, offered reactions and was refused once he had attacked. Ruled 2026-10-04: damage measured
as his Normal Attack, not an Attack.

### FK. A complete negation still flipped the Overpower coin — **fixed** (#184)

**Reached: AK.neg.** Akhilleus Kosmos's Anti-Purge took Bellerophon to 0 on Achilles's Master, and the
coin defeated him. Anti-Purge and Substitution now stop the coin and the event riders. Ch. 21, Ch. 32.

### FL. An expended ability kept its passives — **fixed** (#184)

**Reached: AK.broken.** The barrier spent, his shove still walked him through people. Ch. 17.

### FM. A Noble Phantasm on an empty ride was free — **fixed** (#184)

**Reached: TT.cd.** Troias ridden onto an empty line: Agility and Atk Up, no cost, no cooldown, no card.
Ch. 05.

### FN. A ride re-ran its gates after it moved — **fixed** (#184)

**Reached: TT.ride.** Troias carried Achilles out of his Master's ZON, and `resolveAttack` asked the gates
again and refused the Noble Phantasm with the ride already spent. The ride's own preflight, asked before
the move, is now the declaration's. Ch. 05.

### FO. A before-damage self-buff waited for the first-declared defender — **fixed** (#184)

**Reached: TT.atk.np.** Three defenders answered in reverse, and Troias's Atk Up landed with the last
hit. The first Process to strike pays it now. Ch. 21.

### FP. A tier table read Medusa's E- as no Divinity — **fixed** (#184)

**Reached: AA.2.** Andreias Amarantos's cut points were ordinals; E- fell below E's to the zero tier.
`threshold` tables may read by grade. Ch. 03.

### FQ. Nothing emitted `attack:kind:ridingAttack` — **fixed** (#184)

**Reached: TT.p.** Troias's *"Riding Attack damage +25%"* never applied to any ride. Ch. 11.

### FR. Movement never asked a field's entry policy — **fixed** (#184)

**Reached: DA.noenter.** Karna walked into the duel; UBW's `forbidden` entry was as unenforced.
`rules/movement.mjs#blockedByFieldEntry` beside the exit check. Ch. 28.

### FS. Command Spells crossed a field that blocks them — **fixed** (#184)

**Reached: DA.nointerfere.** `blocksCommandSpells` was read by nothing that spends one. `canSpend` asks
`isolationBlocks` with `isCommandSpell`. Ch. 33.

### FT. The Heel's Luck option inside the duel, and no record of its roll — **fixed** (#184)

**Reached: DA.noluck, HE.miss.** The offer read a bare snapshot, without the field's suppression; and a
failed Heel left a card with nothing but "noDamage". The roll is now on the card. Ch. 45.

### FU. A negated effect's contributions stayed — **fixed** (#184)

**Reached: DA.foreign.** The duel took Karna's Atk Up off Achilles's board and its +10% still reached his
hit. Every contribution an effect makes carries its instance (`EFFECT_INSTANCE`), and the duel drops
them with it. Ch. 10.

### FV. A rule's own options carried no Turn record — **fixed** (#184)

**Reached: TT.toll.** `self:stance:mountedThisTurn` was tested at collection with the stance alone, so a
Turn he Dismounted in charged his Master nothing. `contributionsOf` reads the record at its tick. Ch. 45.

### FW. A post-pipeline row printed "Stage undefined" — **fixed** (#184)

**Reached: DA.end.** God Hand's survives-at-1 took 71 to 0 under that label. Ch. 22.

### FX. The shove reached only the panel he stopped on, and leapt — **ruled and built** (#184)

**Reached: AK.kb, AK.kb.side.** Units he walked through were passed; the one where he stopped was set down
past whoever stood behind it. Ruled 2026-10-05 (readings 14, 15): carried ahead along his path, one panel a
step; a taken panel means a sidestep and the hit. Ch. 45.
### FY. Jack's pre-emptive strike stopped at its miss check — **fixed** (#185)

**Reached: MM.p1.** `runPreemption` advanced her Process to `missCheck` and posted the card, which offered
nothing: every other declaration goes through `runMissCheck`. It now does too (3766302). Ch. 21.

### FZ. The attack she pre-empted came back refused for its own budget — **fixed** (#185)

**Reached: MM.p1.** The resumed declaration asked the budget gate again and was refused *"already attacked
this turn"*. `attackPreflight` takes `resume` and skips the gate it already paid (3766302). Ch. 21.

### GA. An area that caught one concealed Unit flipped no coin — **fixed** (#185)

**Reached: PC.1.aoe.** `state.isAoE` counts distinct defenders, so Rain of Light's 3×3 around Jack alone
landed its 525 in full. The resolver's `concealedAoE` (caught by the shape, not chosen) rides on the Process
as `caughtConcealed`, and the coin reads it (3766302). Ch. 30.

### GB. Every conceal and reveal threw, and no visibility pass ran — **fixed** (#185)

**Reached: PC.when.** `token-vision.mjs` named `refreshVisibility`, a flag Foundry v14's PerceptionManager
does not define, and `update` threw on it. `refreshVision` alone ends in `canvas.visibility.refresh()`
(7067055). Ch. 30.

### GC. A credited field kill credited nobody — **fixed** (#185)

**Reached: MI.1.credit, FS.** `creditOwner` wrote a `fieldKill` log line nothing read: the defeat named no
killer and `unitKilled` never fired, so no Free Servant's Sustainability grew from a field kill (Jack's Mist,
Blood Fort Andromeda, Ramesseum Tentyris). The attack path's Civilian kill had the same gap. Both now name the
killer and fire `unitKilled` (7067055). Ch. 28.

### GD. The preflight read only `targetId`, and the canvas sends `unitId` — **fixed** (#185)

**Reached: MA2.near.** Every `target:` requirement failed from the interface, so Maria Method 2 was refused
on a Female inside the Mist at Night (5e54249). Ch. 21.

### GE. A failed requirement printed its raw kind — **fixed** (#185)

**Reached: MA2.night.** *"Cannot use this ability: roundPhase"*. It is worded from
`FGT.Ability.Refused.<kind>`, as the sheet and the bar are (5e54249). Ch. 21.

### GF. An Instakill rider after the damage left its target at 0 Health, undefeated — **fixed** (#185)

**Reached: MA2.far.** Only a before-damage phase was followed by `resolveEmptiedDefender`. Medusa sat at 0 on
the board after Method 2 at Range 3. The check now follows the after-damage riders too (5e54249). Ch. 21.

### GG. The Mist charged its toll on the Turn Jack fell — **fixed** (#185)

**Reached: MI.toll.none.** The owner-defeat close runs at the next Turn's start and the toll at the ending
Turn's end, so her Master paid 15 for a Mist that was closing. `runUpkeep` skips a field `endsForOwnerDefeat`
names (455ef16). Ch. 28.

### GH. A defeated Jack was offered the end-of-Turn reshape — **fixed** (#185)

**Reached: MI.defeat.** `offerReshape` skips a defeated owner (455ef16). Ch. 28.

### GI. No card when a field closes — **fixed** (#185)

**Reached: MI.toll.force.** The Mist's forced close was only a log line, and an owner-defeat close was not even
that. Every field, not Jack's alone. `endField` now logs the close and posts a card naming the reason. Ch. 37.

### GJ. An attack card listed no effect at all — **fixed** (#185)

**Reached: MA2.near.ik.** *"rolled 59 vs 50%"* was in the card's `effects` flag and not on the card, and a
chance that succeeded kept no roll at all. The card read `state.appliedEffects`, which nothing writes. It reads
the flag now, with the roll for both outcomes. Every attack rider. Ch. 37.

### GK. A healing Skill's card read "No effects were applied" — **fixed** (#185)

**Reached: SP.heal.** Surgical Procedure healed 50 and restored 1 Agility. The skill card counted effects only.
A heal and a stat change now add rows: *"Health +50"*, *"Agility +1"*. Ch. 37.

### GL. A click on an illegal Unit attacked the focused legal one — **fixed** (#187)

**Reached: MR.cut.** The unit picker confirmed its focused option wherever a click landed: Medea's Aero, clicked
on Drake out of Range, hit Karna. A click picks the Unit under it or warns with that Unit's own exclusion and
keeps aiming (f4e23ea, d8029ae). Ch. 20.

### GM. Magic Resistance's row printed its amount as a percent — **fixed** (#187)

**Reached: MR.cut.** *"−108%"* for 108 MAG removed: `magicResistance` sat in the explainer's percent sources
(f4e23ea). Ch. 37.

### GN. Raising the Golden Hind charged the ordinary NP cost — **fixed** (#187)

**Reached: GH.toll.np.** The Skill path paid an ability's own costs beside the NP cost, so the upkeep that
`supersedes: [npCost]` charged 0 and the NP cost 53 anyway. It resolves them together (68a5aac). Ch. 27.

### GO. A deep token stood on each panel once per layer — **fixed** (#187)

**Reached: GH.size.** The 4×3 Hind at token depth 3 projected 36 panels. One per panel, the lowest layer
(68a5aac). Ch. 27.

### GP. A chance roll was filed where its clause did not apply — **fixed** (#187)

**Reached: BG.crit.tok.** The 15% Galleon Token roll printed *"missed"* on attacks that did not Crit. A
chance roll is filed only where the handler's condition holds (68a5aac). Ch. 37.

### GQ. A conditional anchor never chose its branch — **fixed** (#187)

**Reached: BU.hind.** Step 0b read `placement.options`, which no caller passed, so every conditional anchor
took its fallback (Beyond the Uncharted from the deck; Nemo's two Storm Border Skills share the shape). It
defaults to the caster's options (5c6629c). Ch. 20.

### GR. A platform anchor did not find the ship its content names — **fixed** (#187)

**Reached: BU.hind.** It matched the actor id, and content names `platform-golden-hind`. It matches either,
the caster's own first (5c6629c). Ch. 20.

### GS. A shape from a ship started at its owner's panel — **fixed** (#187)

**Reached: GW.area.** From the stern the broadside began inside the ship. It starts at the bow (5c6629c).
Ch. 20.

### GT. The Golden Hind took buffs — **fixed** (#187)

**Reached: GH.nobuff.** *"Cannot be affected by buffs and/or debuffs"* was unauthored. Two `Immunity` rules,
as the Gardens (5c6629c). Ch. 27.

### GU. The aiming session used a snapshot without the caster's ship — **fixed** (#187)

**Reached: BU.hind.** `pickPlacementFor` handed the layer a bare snapshot, so the session took the fallback
even after GQ. It hands the board's unit, and so does the preview (d8029ae). Ch. 20.

### GV. A content Base Attack was missing from the preview — **fixed** (#187)

**Reached: GW.ba.** Golden Wild Hunt previewed 117 and dealt 1341: the preview gave stage 1 no
`contentBaseAttack` (d8029ae). Ch. 20.

### GW. A melee Attack from the ground reached the Hind's hull — **fixed** (#187)

**Reached: GH.ranged.up.** `hullTargeting` was unauthored. `rangedOnly`, as the Gardens (d8029ae). Ch. 27.

### GX. A platform's end posted no card — **fixed** (#187)

**Reached: GH.toll.force.** `destroyPlatform` posts the field-closing card with its reason from every path
(bda2106). Ch. 27.

### GY. A Skill refusal printed its raw kind — **fixed** (#187)

**Reached: GH.deact.** *"Golden Hind: Wild Hunt cannot be used: zon."* Worded from
`FGT.Ability.Refused.<kind>` (bda2106). Ch. 37.

### GZ. The Golden Hind's Attack carried Drake's MAG E for Magic Resistance — **ruled and built** (#187)

**Reached: GH.na.** The ship's BA(MAG) 200 Attack is compared against Magic Resistance at Drake's own MAG Rank,
E, so any Magic Resistance of E or better negates it outright: EMIYA's D, *"negated: MR D ≥ attack E"*, 258 →
0. The ship's sheet gives it no MAG Rank. Golden Wild Hunt is compared at its own Rank, A+.
Ruled 2026-10-05 (reading 8): the Noble Phantasm's Rank, A+. The ship's Normal Attack authors `attackRank` and
stage 11 reads it before the attacker's MAG; live, *"−20% MAG (MR D < attack A+)"*. Ch. 22.

### HA. A Skill's check left no line on its card — **fixed** (#188)

**Reached: ME.c.ok.** Mystic Eyes read *"No effects were applied"* over an Agility Check that took 2 Agility:
only effects were reported. A `check` phase adds its roll and what it decided, *"Agility Check 3 vs 18:
success"*, *"Agility -2"* (fda14b5). Ch. 37.

### HB. A Skill's cooldown change left no line on its card — **fixed** (#188)

**Reached: BT.npcd.** Blood Temple read *"NP Regen"* over a 2-Turn cut to Bellerophon. A `cooldown` phase
adds *"Bellerophon: Cooldown 22 → 20"*, and nothing for an ability already ready (fda14b5). Ch. 37.

### HC. A Structure was asked to react — **fixed** (#188)

**Reached: BF.destroy.** A Master's Attack on a Bloodmark stopped to ask the Bloodmark to Block, Evade or spend
a Command Spell, and waited. A Structure takes no action: the Process records `defenderInert` and its rungs
answer themselves (fda14b5). Ch. 21.

### HD. A Bloodmark could not be broken — **fixed** (#188)

**Reached: BF.destroy.** `baseHealth: 1` never became Health on a Structure, and `null` Health reads as
invulnerable by nature: a Master's swing dealt 0. `StructureData` derives it as a Platform does (fda14b5).
Ch. 06.

### HE. A broken Structure stayed on the board — **fixed** (#188)

**Reached: BF.destroy.** The mark sat under a skull. A defeated Structure is destroyed: its token and actor go
(fda14b5). Ch. 06.

### HF. A Servant aiming at a Bloodmark was told only "a structure" — **fixed** (#188)

**Reached: BF.destroy.** The kind filter refused it before the step that names who may break it. Now
*"destructible only by master"* (fda14b5). Ch. 20.

### HG. An exclusion refusal named its partner by content id — **fixed** (#188)

**Reached: SM.excl.** *"Cannot be used on the same Turn as medusa-monstrous-strength."* The bar and the
sheet name it, *"…as Monstrous Strength"* (fda14b5). Ch. 17.

### HH. A field's card listed its losses and not its heals — **fixed** (#188)

**Reached: BF.pool.** Blood Fort Andromeda's Turn-end card named every drain and none of the heals it paid.
The report carries heals and stat changes (072eda8). Ch. 28.

### HI. A field's contact pass posted no card — **fixed** (#188)

**Reached: BF.civ.enter.** A Civilian walked into the Fort, died and healed Medusa with no card. Every contact
pass posts *"{field}: on contact"* (072eda8). Ch. 28.

### HJ. A Civilian was never an "enemy Unit" — **ruled and built** (#188)

**Reached: ME.h.ok.** Mystic Eyes is *"used on an enemy Unit"*, and its first tier names Humans, which #185
ruled are Civilians and Masters. A Civilian is neutral, so the Eyes refuse it: *"Civilian M1 cannot be
targeted: a Civilian, and Civilians are neutral; this ability targets enemy"*. The Human tier reached Masters
only. Ruled 2026-10-06 (readings 15, 17): the Eyes target enemies and Civilians, by a `civilian` relation that
admits nothing else neutral; a Civilian's Agility Check is against 0 and always fails. Live, *"Agility Check 9
vs 0: failure"*, *"Petrify"*. Ch. 20.

### HK. The Mark Action and the first Round — **ruled again: allowed** (#188)

**Reached: BF.mark.** No Attack is permitted in the first Round, and a Mark *"counts as her Attack for the
Turn"*. The Mark was placed on Turn 1 all the same. Ruled 2026-10-06 (readings 16, 18): the ban reaches every
action that counts as an Attack, written once as the Attack pool's actions. Live, in a staged Round 1: *"No
attacks are permitted during the first Round, and a Mark counts as her Attack."* **Ruled again 2026-10-06
(reading 16):** the Mark is allowed in Round 1. It still spends her Attack for the Turn. `FIRST_ROUND_EXEMPT`
holds it, and `placeMark` no longer asks. Live, in a staged Round 1: the Mark placed a Bloodmark on (11,5); her
Normal Attack on Medea was refused, *"No attacks are permitted during the first Round."* Ch. 19.

### HL. An ally's Noble Phantasm cooldown cut landed on the caster — **fixed** (#189)

**Reached: PR.npcd.** Protection from Ra cuts *"each ally's"* NP cooldown. Cast on three allies, it cut his own
Mesektet three times, 10 → 4, and Medea's Rule Breaker not at all: the phase named no unit, so it read the
caster. It and Serenity's Shapeshift carry `unit: target` (7ea3a9d). Ch. 17.

### HM. A landed chance effect hid its roll — **fixed** (#189)

**Reached: IP.atk.** Imperial Privilege's card showed *"rolled 83 vs 60%"* on a miss and nothing on a hit. A
Skill card row reads `effectLine(summary)`, and the summary carries the chance: *"Atk Up (rolled 27 vs 60%)"*
(7ea3a9d). Ch. 37.

### HN. A Civilian an attack killed still got a Process — **fixed** (#189)

**Reached: DB.area.** The Bulb's 2×2 killed a Civilian, which then got its own card, *"0 — Negated by
invulnerable-by-nature"*. The fan-out is built from the defenders left after the Civilians died (3e7d470).
Ch. 21.

### HO. A straight reach from a field's edge was measured as diagonal — **fixed** (#189)

**Reached: DB.range.** The Bulb reaches *"4 panels away from the border (if diagonal, 3)"*. A Unit four panels
straight out is also four from a corner panel, and the first in the list decided: *"Range is 3 on the
diagonal"*. `fieldEdge` prefers a straight panel on a tie (3e7d470). Ch. 20.

### HP. A band that names only its component did not re-source the swing — **fixed** (#189)

**Reached: SX.w.mag.** The Sphinx Wehem-Mesut deals MAG at Range 2 or more. The band named the component and
no source, so the swing stayed BA(STR) under a MAG label, and Magic Resistance never saw it. Such a band now
re-sources the swing from its own component: *"BA(MAG) self +200"* (2299fa0). Ch. 22.

### HQ. Magic Resistance named a Unit with no MAG Rank "attack null" — **fixed** (#189)

**Reached: SX.w.mag.** Stage 11 read *"MR D < attack null"*. It reads *"…with no MAG Rank"* (2299fa0).
Ch. 22.

### HR. God's Curse prevented what is only Categorized as a Noble Phantasm — **fixed** (#189)

**Reached: RT.gc.cat.** *"Servants cannot use their Noble Phantasms."* EMIYA's Overedge, only Categorized as
one, was *"Prevented"* beside Caladbolg. The Suppress carries `sparesCategorizedNP`, and `preventedBy` takes
`categorizedOnly` (4b75b56). Ch. 19.

### HS. A revival posted no card — **fixed** (#189)

**Reached: RT.dp.rev.** Divine Protection brought Ozymandias back at 200 and only the log said so. Every
`revive` entry posts a card: *"Sphinx Queen is defeated and revived by Ramesseum Tentyris…, with 150
Health."* (`engine/revival-report.mjs`, e37d983). Ch. 37.

### HT. The Sphinxes came back at full Health — **fixed** (#189)

**Reached: RT.off.sph.** *"…the Sphinxes will respawn …with the same Stats as when they disappeared."* The
memory read the base actor, not the token's, and the Queen wounded to 600 came back at 1500. `endField` reads
the token's actor (07c81c1). Ch. 28.

### HU. Pyramid Drop ended the Complex after its damage — **fixed** (#189)

**Reached: RT.pd.** *"Ramesseum Tentyris ends first, then the Pyramid Drop occurs."* The caster pass runs after
the Processes are declared, and one with no reaction to wait for resolves inside the declaration: the Drop
defeated a Master under the Complex's rules, hit a Sphinx that then vanished with its Process open, and only
then ended the Complex. `declareProcesses` calls `endExpendedFields` first and drops a defender the field took
with it (1f87bd0). Ch. 21.

### HV. A worded refusal was ended twice — **fixed** (#189)

**Reached: PD.area.** *"Refused: Anchor panel is 6 panels away; Range is 5.."*: the reason ends its own
sentence and the template ends it again. `presentRefusal` strips the stop from the parameter (1f87bd0). Ch. 20.

### HW. The element's stage read "Stage 4.5" — **fixed** (#189)

**Reached: PD.dd.** Every attack carrying an element showed an unnamed row. It reads *"Element"*
(`BETWEEN_LABELS`, 1f87bd0). Ch. 22.

### HX. A MAG attack from a Unit with no MAG Rank — **ruled, as built** (#189)

**Reached: SX.w.mag.** Magic Resistance negates *"MAG damage from a MAG Rank of up to B"*. The Wehem-Mesut has
no MAG Rank, and the content cuts its MAG by the percentage, never negating it. **Ruled 2026-10-06 (reading 19):** as built.

### HY. One Noble Phantasm used within the Complex, or two — **ruled, as built** (#189)

**Reached: RT.break.in.** *"…2 [Anti-Fortress] or higher Noble Phantasms in the same Round from outside, or
they are used by enemy Units within the Complex."* The content counts two, inside or out. Xiuhcoatl from inside
alone left the Complex standing. **Ruled 2026-10-06 (reading 20):** two, from outside and within together, as built.

### HZ. S.Crit Up could be prevented, and was held by every ally — **ruled and built** (#132)

**Reached: the Quetzalcoatl paper trace (#65), CS.2.** *"Application cannot be prevented and it is Unremovable"*
was chance 500 and a copy on every ally, which No Buff refused anyway. Ruled 2026-10-06: an **aura its caster
holds**. Its Crit Chance reaches allies within 2 panels as they walk in and out; it is removed only from the
holder, which ends it for all; a recipient's No Buff or buff Immunity refuses its share and the holder's stops
nothing; two sources stack. Twelve casters put it on themselves; Scapegoat on Kiritsugu and his target, reaching a
Unit once; the Pollux buff's reaches the partner; Journey's Guidance under Zero Sail, the Storm Border. Ch. 12, 15,
Appendix A.

### IA. Rho Aias was a buff — **ruled and built** (#132)

A barrier EMIYA projects, filed as a buff at chance 500, so No Buff on a covered ally refused the barrier. Ruled
2026-10-06: a status at chance 100. Ch. 15.

### IB. Decoy skipped its own side's gates — **ruled and built** (#132)

`allySelfBypassesResistance` let Decoy and Decoy (Scapegoat) skip immunity, resistance and declared modifiers when
self- or ally-applied. Ruled 2026-10-06: no application skips the target's gates for being its own side's. The
key is gone. Ch. 14, 15.

### IC. Hatred of Achilles never switched Mad Enhancement on — **fixed** (#190)

**Reached: HA.me.** Achilles walked to 4 panels of her and nothing happened. In v14 a TokenDocument's `x` and `y`
read the animated position until the move finishes, so the board projected in `updateToken` still had him at 5.
The move's invalidation waits for `movementAnimationPromise` (d2725d1). Ch. 12.

### ID. The End Turn gate never saw a compulsion — **fixed** (#190)

**Reached: HA.end.** She could end her Turn without moving towards him: the HUD built its verdict from bare
snapshots, and only the board pass annotates a compulsion. It reads the board's Units; a Round that forbids every
Attack demands only the Move (64828b9). Ch. 19.

### IE. A one-panel drag compared nothing — **fixed** (#190)

**Reached: HA.move.** A sideways step under Hatred went through: the drag gate never asked Hatred, and Foundry's
waypoints carry only where a move goes, so a one-panel path had no start to measure from. Decoy's *"cannot Move
away"* and a Kagome Spirit's pursuit let every single step through for the same reason. The gate measures from
the move's origin and asks Hatred (64828b9). Ch. 19.

### IF. A Turn end that moved a Health bar said nothing — **fixed** (#190)

**Reached: ME.drain.** Her Master lost 30 at each Turn's end and no card said why. A `StatDelta` from the
scheduler carries its handler's `source`, and the Turn end posts *"Master of Berserker of Faction 1 loses 30 Health
(Mad Enhancement)."* (7ac7e39). Ch. 37.

### IG. A Normal-Attack-only rider was filed on a Noble Phantasm — **fixed** (#190)

**Reached: ME.dt.np.** Karna's Brahmastra card read *"Karna: burn on Penthesilea … 12 against 25%: hit"* and no
Burn landed: his Burn rides Normal Attacks, and the filing test unioned the hearer's bare options, which carry
`attack:kind:normal` for an attack they were not given. It takes only `self:` facts (0f32e05). Ch. 37.

### IH. Goddess of War's d4 was on no card — **fixed** (#190)

**Reached: GW.def.np.** *"Def Up Goddess of War −20%"*, and nothing said which die made it. Each rolled modifier
the breakdown used is filed in the card's Rolls, matched on its key and its ability (0fe8bc7). Ch. 37.

### II. No control spent a Command Spell in the Master's own Turn — **built** (#190)

**Reached: ME.cs.** Suspend Skill and the cooldown commands were spendable only from an attack card's interrupt.
The Master's bar offers Command Spell: the command, then the Skill it reaches; a spend posts a card (0349eb7).
Ch. 33.

### IJ. A suspended passive kept its rules — **fixed** (#190)

**Reached: HA.cs.** `suspendedUntil` was read for a Mode only, so Hatred bought off by a Command Spell held its
compulsion. A suspended Skill contributes nothing until its span passes (0349eb7). Ch. 33.

### IK. A suspension lapsed only when somebody moved — **fixed** (#190)

**Reached: ME.cs.re.** Mad Enhancement bought off to tick 23 beside Heracles stayed off past it: the reconcile a
Turn change raises ran before the tick moved. It runs again after (0349eb7). Ch. 33.

### IL. A conquered Servant kept the side that lost her — **fixed** (#190)

**Reached: ME.sus.** Karna's Master conquered her and she stayed on faction-1. A contract and a Conquest write the
new Master's faction (4c1ccab). Ch. 32.

### IM. The Grand Order setting spared nobody from Hatred — **fixed** (#190)

**Reached: HA.go.** The setting's own comment said it switched Hatred off against allies; nothing read it. The
board carries `grandOrder`, and Hatred's compulsion declares `spareAlliesInGrandOrder` (ffedd17). Ch. 32.

### IN. Hatred against Mad Enhancement's forced deactivation — **ruled and built** (#190)

**Reached: ME.force.** *"When its Master's Health is 30 or less, ME is forcibly deactivated"* against Hatred's
*"regardless of … any other factors"*. Built: it switches off at the Turn's end and Hatred switches it back on, and
the floor then holds her Master at 30. **Ruled 2026-10-06 (reading 11):** while her Master is at 30 or less, Hatred cannot switch it on.

### IO. The floor during the 2◈ lock — **ruled and built** (#190)

**Reached: ME.floor.** The floor holds only while Hatred holds the mode on, not during the 2◈ after activation,
when it cannot be deactivated either. **Ruled 2026-10-06 (reading 12):** it holds then too; Raikou's identical sentence reads the same.

### IP. A drain that takes the Master to 0 — **ruled and built** (#190)

**Reached: ME.drain.** With no floor, a Master at 30 loses 30 and is defeated; the forced deactivation is checked
after the drain, not before. **Ruled 2026-10-06 (reading 13):** it is checked at any moment, so a Master at 30 or less is never drained.

### IQ. Two choice windows on one client were one window — **fixed** (#191)

**Reached: ZS.enemy.** Every `ChoiceDialog` carried the id `fgt-choice-dialog`; Zero Sail asks every enemy in
reach at once, and with nobody else connected all of them are the GM's, so the second never showed and the
Skill waited on it for good. Each dialog has its own id. Ch. 38.

### IR. An effect entry's own predicate read a bare snapshot — **fixed** (#191)

**Reached: VS.ws.** The Skill path tested a per-entry `predicate` against `unitSnapshot(actor)`, which carries
no board annotation, so `self:terrain:*` and `self:onPlatform:*` never passed there while the phase gate and the
cooldown branch beside it did. The board-derived caster travels as `phaseCtx.self`. #157's family. Ch. 15.

### IS. An action-level rider chance was rolled twice — **fixed** (#191)

**Reached: NA.slow.** `dispatch` gated an `OnEvent` action's `chance` on the die the card files, and the
instance carried the same `chance` into the applier, which rolled a second d100: every such rider in the corpus
landed at its chance squared. The gated die travels as `effect.rolled`; the gate leaves an `ApplyEffect`'s
verdict to the application. Ch. 15.

### IT. A phase listed first still ran after the damage — **fixed** (#191)

**Reached: GR.npd.** On the attack path an unstated `when` means after the damage, whatever the list's order.
Great Ram Nautilus's NP DmUps and Anastasia's Snegleta's Def Dwn (A) missed their own hit; both now state
`when: beforeDamage`, and a corpus test refuses the shape. Ch. 17.

### IU. An Attack ability stayed lit after its Unit had attacked — **fixed** (#191)

**Reached: RD.ra.stop.** The bar consulted the Turn's budget for the actions row only; Triton's Conch stayed
lit after a Riding Attack and the declaration threw. An Attack ability asks the same `afford("attack")`. §46.3's
"gate and display" shape. Ch. 34.

### IV. A `revival:` predicate was judged at collection time — **fixed** (#191)

**Reached: IN.ind.** `revival:source:<id>` lives only in `unitRevived`'s own options, and `revival:` was not a
deferred prefix, so Indomited's handler was dropped before it existed. Heracles's unconditional Indomitable was
unaffected, which is why nothing showed. Ch. 11.

### IW. A Level created or deleted left the canvas not ready — **fixed** (#191)

**Reached: ZS.rs.place.** Every submerge and surface left the GM's canvas blank until `canvas.draw()`. A
`createLevel`/`deleteLevel` hook redraws on any client showing the scene. Any platform's Level is the same
event. Ch. 27.

### IX. An Erased Unit left a body — **fixed** (#191)

**Reached: ZS.def.fail.** Erase is *"removed from the game"*; `io.defeat` treated it as any defeat and left the
token under a skull. It now deletes the token and keeps the actor, defeated. Ch. 14.

### IY. A figure with no Base Attack met the crit roll, once per hit — **fixed** (#191 reading 14)

**Reached: QF.dice, QF.inj.** Stage 2 took ±5d10 off each of Quickfire's 25s and stage 9 took the ZON penalty
off each again, so six successes dealt 0. Attack± is a Base Attack plus or minus 5d10; a dice count and Barrel
Bombing's flat 150 have none, so stage 2 now rolls nothing for them, and the ZON penalty is one roll carried
across the hits. Unit tests that used `fixedValue` as a stand-in for a Base Attack of 200 now name a real
source. Ch. 22.

### IZ. Silence let through every Spell that was a Spell by category only — **fixed** (#193)

**Reached: Medea HS.silence.use.** `costs.mjs#preventionActionFor` called an ability a Spell only by `isSpell`,
which her two Damage Spells and EMIYA's Thaumaturgy carry. Argos, Keraino, Trofa, Atlas and Dragon Tooth Warriors
carry `category: spell` alone, and High-Speed Divine Words finds her Spells by that category. Silenced, only Aero
greyed. The category now counts as a Spell. Ch. 19.

### JA. A Skill's debuff, and an event's, read a caster with no auras — **fixed** (#193)

**Reached: Medea AT.stack, IC.out.** `skill-use.mjs#applyPhaseEffects` and `applier.mjs` handed `inflictBonusOf` a
bare `unitSnapshot`, which has no auras. Item Construction is an aura Medea holds on herself, so Atlas on Medusa
rolled against 30% where the sheet makes it 80%. The Skill-path test built its caster from the board and agreed with
the code. Both take the board's unit now, and the chance line names the ability's own modifiers. Ch. 15.

### JB. "A Rank of B or higher" left out B− — **fixed** (#193 reading 11)

**Reached: Medea AT.mag.** `options.mjs#gradesClearedBy` compared the whole rank, so B− sat below B. The ladder is
read at the letter now, for every `rank:` and `skillRank:` comparison in the corpus. Ch. 11.

### JC. NP Regen ticked on the Turn it expired — **fixed** (#193 reading 7)

**Reached: Medea CI.regen.tick.** `scheduler.mjs#npRegenOf` asked only whether `npCooldownRegen` was held. Every
`periodic:` tick skips the Turn an instance expires on, and this second reader did not, so 1◈ took 1⅓◈ off. Ch. 25.

### JD. Two cards hid what happened — **fixed** (#193)

**Reached: Medea CI.debuffs, DT.count, DT.choice.** A `removeEffect` phase wrote nothing to the Skill card, so
Teachings of Circe's removals were invisible. A summon's card read "3 summoned" without its dice. The summon-type
choice listed content ids. Each now says what it did, by name. Ch. 37.

### JE. A reaction ability could not leave the reaction open, nor Block follow a failed automatic Evade — **fixed** (#193 readings 8, 9)

**Reached: Medea AR.atk, AR.notboth, TR.np.fail.** Any ability taken at the reaction rung advanced the ladder as
"nothing". `reactionFree: true` (Argos) now keeps the rung open with the reaction abilities withdrawn, so Trofa
cannot follow Argos. A failed automatic Evade (Trofa against a Noble Phantasm) offers Block beside accepting at the
escape rung, after Lucky Evasion. Ch. 21, Ch. 23.

### JF. Half Heal and Full Heal restored nothing — **fixed** (#193)

**Reached: Medea RB.cs3.** `command-spells.mjs#deltaFor` read `unit.health.max`. The live context is the board
snapshot, whose `health` is a number with `maxHealth` beside it, and the unit test's `{value, max}` pools agreed with
the code. Every percent-of-maximum Command Spell in the game restored 0. It reads `max<Stat>` beside a number now,
and the snapshot projects `maxAgility`. Ch. 33.

### JG. A Servant could not be a Master — **fixed** (#193 readings 18–21)

**Reached: Medea RB.give, RB.cs3, RB.zon, RB.tax.** Four readers assumed a Master is a `master` actor. Rule Breaker
gave the Contract and spells to Medea's Master. A Servant had no `commandSpellsPerServant`. The multi-Servant tax
billed only `master` Units. The freeing pass on a defeat returned for anyone else. And `zon.mjs` read a Servant
Master's own annotated zone as a stated ZON, while `annotateZon` nulled every real Master's stated ZON for Servants
annotated after it. All five are fixed: whoever holds a Contract is a Master. Ch. 06, Ch. 32.

### JH. A dismissed summon left its world actor behind — **fixed** (#193 reading 15)

**Reached: Medea DT.vanish.** `io.mjs#dismissSummon` deleted `resolve(id)`, which prefers an unlinked token's
synthetic actor. That removed the token and left the world actor, and dismissing two in one go threw. Summons that go
with their summoner (`leavesWithSummoner`) had no reader at all. Both are fixed, and the dismissal runs after the
defeat is written. Ch. 31.

### JI. A signed span threw inside the Damage Step — **fixed** (#195)

**Reached: Raikou RB.buff.** The `Raikou` buff's `CooldownDelta` read `"-⅓◈"`. `parseTick` refuses a sign, so it threw
mid-Process; the Damage Step never saved and every retry applied the hit again. The span is positive now, every
authored span is parsed by a test, and a throwing `damageDealt` handler is reported, not fatal. Ch. 04.

### JJ. An effect in its last Turn skipped its in-Turn handlers — **fixed** (#195)

**Reached: Raikou GJ.critdm.use.** `fireEvent` skipped every instance on its expiry tick, so Crit DmUp (Martial),
expiring that Turn, applied its modifier to a crit and never spent the use. The skip holds for boundary events
only. Ch. 25.

### JK. Every damage instance read the ability's top-level block — **fixed** (#195)

**Reached: Raikou DH.four, DH.np.** Dohatsu Tenshou's five Processes carried their instance's `kind` but the damage
step read multiplier, base and element from the block, which holds only `instances`. Each Process carries its
`instanceBlock` now. Ch. 22.

### JL. A Counter was offered after every instance — **fixed** (#195 reading 17)

**Reached: Raikou DH.counter.** `counterAvailable` is false for all instances but the last. Ch. 21.

### JM. A copy inherited the derived stat — **fixed** (#195)

**Reached: Raikou TK.stats.** A scalar `inherit` read the summoner's prepared `system.mov` (9, Riding included). It
reads the source stat. Ch. 31.

### JN. A granted element reached the resolution and nothing else — **fixed** (#195)

**Reached: Raikou TK.rider.elem.** `AttackProperty` dropped a string value, and the granted element was added only in
`applyDamage`'s context: the preview and every `attack:element:*` option missed it. `attackFacts` adds it. Ch. 22.

### JO. A damage-type resistance reduced the whole total — **fixed** (#195)

**Reached: Raikou MB.light.** Mana Burst's *"All Lightning damage taken is reduced by 50%"* was a stage-4 `Ward`, so a
half-Lightning attack lost 50%, its STR half included. `DamageModifier` dropped `element`, so the stage-4b key could
not be authored. It carries it, and the passive is `elementDefUp` (lightning). Karna's *"All Total Fire Damage"*
keeps its Ward: his sheet says Total. Ch. 10, Ch. 22.

### JP. A rider's card said "hit" over a resisted effect — **fixed** (#195)

**Reached: Raikou TK.usu.** The chance roll was filed before the effect flow rolled the same die against the
resisted chance. The flow logs `effectResisted`, and the card files after it. Ch. 15, Ch. 37.

### JQ. A moment limit was read as a state — **fixed** (#195)

**Reached: Raikou TK.force.** `forcedOffNow` read every mode's `SetMode active:false whenValue` at any moment, which
was ruled for Mad Enhancement alone. `atAnyMoment: true` opts in. Ch. 24.

### JR. A mode's `countFrom: deactivation` cooldown had no writer — **fixed** (#195)

**Reached: Raikou TK.cd.** Only fields, platforms and Zero Sail wrote it. `onModeEnded` writes it for any mode. Ch. 24.

### JS. A Turn-end upkeep missed its own Turn and every other — **fixed** (#195)

**Reached: Raikou TK.upkeep.** `turnEnd` fires only for the active side, and the gate asked only whether she Acted.
`self:ownTurn` is an option at a boundary, and the upkeep is one `anyTurnEnd` handler. Ch. 25.

### JT. An Evade and a Block were not Acts — **fixed** (#195 reading 12)

**Reached: Raikou TK.upkeep.react.** The defender is marked `acted` when it takes either rung. #194 re-rules
Penthesilea by it. Ch. 23.

### JU. Modes ended at a Turn's end went unsaid — **fixed** (#195)

**Reached: Raikou TK.force, TK.defeat.** The Turn-end card reported Health only. It names each mode a handler
switched off, deferred handlers included. Ch. 37.

### JV. An active mode's slot asked the activation gate, and a queued End could not be cancelled — **fixed** (#195 reading 14)

**Reached: Raikou TK.end, TK.end.queued, ME.lock.tip.** The slot greyed *"The Master cannot pay the Health cost"* while
the NP ran. It asks `canToggleMode` off, in the `FGT.Mode` sentences. A second press takes a queued End back. Ch. 24,
Ch. 34.

### JW. The last summon standing was not the last — **fixed** (#195)

**Reached: Raikou TK.last.** `annotateLastOfSummonGroup` counted defeated bodies, which stay a Turn. Ch. 31.

### JX. A Counter shared its parent's fan-out — **fixed** (#195)

**Reached: Raikou MB.na.counter.** `siblingMessages` grouped by `groupId`, which a Counter shares with its parent, so
the counter's once-per-Phase self rider never paid. Siblings share the attacker too. Ch. 21.

### JY. A turn-boundary hook can skip right after a page reload — **fixed** (#230; found #195)

Twice, within about a minute of a page reload, a `nextTurn` ran no boundary, and once `onModeEnded` did nothing; the
same steps later worked. Recorded in `docs/surprises/2026-10-11-boundaries-skipped-after-reload.md`. Reproduced in
Arturia's war and found: `ready` awaited the migration before binding the engine's listeners, so a Turn changed in
those seconds had no listener. The Turn and Round hooks are bound first and wait for the engine
(`engine/engine-ready.mjs`). A mode ended in that window is still unheard; no case has needed it. Ch. 04.

### JZ. A duration `until <event>` never ended — **fixed** (#197)

**Reached: Mannanán TC.spend.dur; Anastasia's Watermelon.** `parseTick` read the form and lowercased the event; no
module removed the instance, so Anastasia's Blind outlived its Combat Process by the match. The instance carries
`endsOn`, and `fireEvent` removes it. Ch. 04.

### KA. The automatic counter answered every Process — **fixed** (#197)

**Reached: Mannanán FX.multi.** `flushAutoCounters` ran at each Process's end, so Dohatsu Tenshou owed five. A
provocation now waits while its provoker has a Process open against the bearer in the same Phase. Ch. 23.

### KB. The reaction timeout answered with an illegal event — **fixed** (#197)

**Reached: every reaction prompt left unanswered.** `await-policy.mjs` defaulted to `none`; the ladder's event is
`nothing`, so the prompt threw. Every default is now held against its rung's legal events. Ch. 23.

### KC. An engine-declared counter was a button — **fixed** (#197)

**Reached: Mannanán's bar.** The Fragarach Counter classified as a clickable Attack Skill. The `automatic` window
classifies it unclickable. Ch. 17.

### KD. An automatic counter and a cancellation were not Acts — **fixed** (#197)

**Reached: Mannanán HM.act.** Only `runCounter` stamped `acted`. `flushAutoCounters` and `resolveNPCancellation` do
now. Ch. 23.

### KE. A cancelled NP's Instakill read "inflicted" whatever the roll — **fixed** (#197)

**Reached: Mannanán FG.ik.** The card shows the roll and says "resisted" when it was. Ch. 33.

### KF. Holder Mode revived her twice — **fixed** (#197)

**Reached: Mannanán HM.max.** The revival source was not consumed and gated only on a token. It needs Holder Mode
off. Ch. 10.

### KG. A world test's first test paid Foundry's load — **fixed** (#197)

**Reached: eight files using `withWorld`.** Each failed alone, its first test timing out at 5 s. `prepareWorld`
loads Foundry and the engine in `beforeAll`. Ch. 44.

### KH. An Unremovable instance was cleansed — **fixed** (#198)

**Reached: SS.unrem.** Self-Suggestion took a staged Unremovable Atk Dwn with the rest. Both removal paths read
`def.unremovable ?? instance`, and the registry reports `false`, never `null`. One reader,
`rules/removal.mjs#isUnremovable`. Ch. 15.

### KI. Two growth dialogs for one growth — **fixed** (#198)

**Reached: PS.grow.** A stock is an ActiveEffect and a Health write; each queued a resize, and the second asked the
owner again while the first waited. `engine/token-footprint.mjs#syncFootprint` waits for a resize in progress. Ch. 05.

### KJ. A fan-out's Processes raced at the Damage Step — **fixed** (#198)

**Reached: MS.aoe, AK.npup, AK.atk.** Airavata's three Processes reach the Damage Step together. Three windows opened
and Monstrous Strength reached one target; then the before-damage NP DmUp landed three times, then once and counted
on one card; then the after-damage Atk Up landed between hits. The group's first asks and its siblings wait for that
answer; the first to strike pays a before-damage self rider and its siblings wait for it; an after-damage self rider
waits until every sibling is past its damage (`engine/attack.mjs`). Ch. 21.

### KK. A strip took every stock and said nothing — **fixed** (#198)

**Reached: PS.buff, HS.rem.** Suppression's one strip removed by definition id, so every Proliferation stock went.
It removes the rolled document and posts *"Proliferation is removed from Kingprotea (removal roll 24)"* or the resist.
Ch. 15, 37.

### KL. No Caster could contract a Servant — **fixed** (#198)

**Reached: IA.contract.** `rules/contract.mjs` read `servantClass`; the board carries `servantClasses`, and the tests
built the read shape by hand. Medea was "notAContractor"; a Caster could not claim a kill either. Ch. 32.

### KM. A billed Damage Step use raised no `abilityUsed` — **fixed** (#198)

**Reached: GA.on.** Found building the rulings: Monstrous Strength is billed at the window, and that path fired no
event, so Giant Monster of the Great River never heard it. App. E.

### KN. A `count` re-application doubled its charges — **fixed** (#198)

**Reached: GA.x.** `count` was not a replacing action, so a second NP DmUp (GAO) was created beside the first and both
were counted. The instance is replaced by the sum, stamped with this Turn. Ch. 15.

### KO. A handler on two Turn-end passes fired twice — **fixed** (#198)

**Reached: GA.decay.** §E.2's deduplication was written down and never built: GAO lost two charges where her Turn and
her Acting coincide. `scheduler.mjs#endTurn` shares one `firedThisBoundary`. App. E.

### KP. A slot kept a ZON refusal after the Master came back — **open** (#198)

**Reached: AK.** The action bar renders on control; her Master's move did not re-render it, and the NP slot refused
"Outside the Master's ZON" until she was reselected. Ch. 34.

### KQ. Rolls nobody else sees — **open** (#198)

**Reached: TC.taken, IA.contract.** Territory Creation's 3d10+30 is on no Rolls list, and a Contract Servant attempt
reaches only the attempter's notification. Ch. 37.
Reached again on Serenity (#199): Medea's four contract dice, `[1, 5, 5, 6]`, reached no card.

### KR. The aura asked whether the victim was concealed — **fixed** (#199)

**Reached: ZA.secret.** Zabaniya P2's Poison landed `public` on five Units while she was concealed:
`concealedNow(u)` read the recipient a `nearby` action hands in as `u`, not the bearer. Ch. 30.

### KS. Normal-Attack riders fired on a Noble Phantasm — **fixed** (#199)

**Reached: ZA.poison.** Zabaniya's Stage 3 landed as stage 5: `fireEvent` tested `targetPredicate` against a bare
`rollOptionsFor`, which emits `attack:kind:normal` for any attack, so Projectile's two riders and Macabre fired too.
The owner's options now carry no `attack:` option. App. E.

### KT. The Heel was offered on the GM's screen — **fixed** (#199)

**Reached: PC.3.masters.** Her Attack on a guarded Master was redirected onto Achilles, and "Aim for Achilles's weak
point?" opened on the GM's page. `offerWeakPoint` asks the attacker's owner through `chooseFor`. Ch. 45.

### KU. A Round's end read the next Round's records — **fixed** (#199)

**Reached: PC.4.master.** Heracles's Master, cut down in its Home Base, was healed 100 by E1 at the Round's end:
`currentBoard` projected units at the live Round, already the next one, so `combatInBaseThisRound` read stale. Units
are now projected at the Round the caller names. Ch. 29.

### KV. The rider loop never read `ignoresResistanceFrom` — **fixed** (#199)

**Reached: ZA.mr.all.** Found building reading 11: only the check path passed the key, so Kiritsugu's Mark has met
Debuff Res Up since it was authored. Ch. 15.

### KW. A kept Shapeshift break left no trace — **fixed** (#199)

**Reached: SH.break.** Five kept rolls posted nothing. A kept roll is whispered to the GM and her owners. Ch. 30.

### KX. A copy carried nothing about its use — **fixed** (#204)

**Reached: W1.effect.** Scáthach's two copies sat off her action bar: `classifyAbility` read each as passive. Only the
phases resolved by reference (`effectivePhases`); the window, targeting and damage were the copy's own, empty. A copy
now carries its source's use (`engine/copy.mjs#carriedUse`), and its phases still run from the source. Ch. 17.

### KY. The bar's dialog button used the Skill — **fixed** (#204)

**Reached: WD.redo.** Player1 pressed Wisdom of Dún Scáith on the bar: it spent a Servant move and posted "No effect".
The sheet and the bar now share one door, `FGTActorSheet.openAbilityDialog`, and `useSkill` refuses an `opensDialog`
ability. Ch. 34.

### KZ. The copy list offered a Class Skill — **fixed** (#204)

**Reached: WD.class.** "Medusa: Riding A+" was offered. Five Riding files carried no `copyable` refusal, which every
other Class Skill file does. Ch. 17.

### LA. The picker never offered the caster — **fixed** (#204)

**Reached: AR.range, RU.ally.** Ár (`relations: [ally, self]`) could not pick Scáthach: hovering her own panel chose
Nemo. The picker's candidates dropped the caster unless `includeSelf` was stated; the resolver's own
`resolveIncludeSelf` said yes. The candidates now ask it. Ch. 20.

### LB. The bar kept replaced abilities — **fixed** (#204)

**Reached: GK.block.** After a re-pick replaced both copies, the bar showed the old ones, cooling, until the token was
reselected. It now refreshes on `createItem` and `deleteItem`. Ch. 34.

### LC. A copy carried its source's Passive part — **fixed** (#204)

**Reached: W1.effect.** The Eye of the Mind copy refunded ⅓◈ on her Evade, its source's Passive (`passiveRules`).
Reading 10 copies the Active part only. Ch. 17.

### LD. A reaction ignored a group lock — **fixed** (#204)

**Reached: W1.lock.** Karna's Brahmastra card offered the Eye of the Mind copy while the other copy cooled. A reaction
checks a list of self requirements, and `abilityOffCooldown` was not on it. Ch. 23.

### LE. A sheltered Master still took the Overpower coin — **fixed** (#204)

**Reached: GK.cover.** A Master its Servant shoved clear took no damage and was defeated by the coin. A Master the cover
record names is not flipped for. Ch. 32.

### LF. A failed Evade opened two more escapes — **fixed** (#204)

**Reached: GK.noevade.** An Evade that fails goes to Lucky Evasion and the Command Spell escape, both of which avoid the
attack. An `unavoidable` attack closes its Evade rung instead. Ch. 21.

### LG. The copy reasons were three lists — **fixed** (#204)

**Reached: WD.unique.** The validator refused `named`, which the DataModel and the rule accepted. One `COPY_REASONS`
in `domain/enums.mjs`. Ch. 17.

### LH. A Master's guards were the whole side — **fixed** (#204)

**Reached: GK.cover.** Heracles shoved Medea's Master: `guardsOf` returned every Servant of the side, an engineering
default from the first targeting code (2026-08-14) that nobody ruled. Ruled 2026-10-14: only the Servants contracted to
that Master guard it. One reader, so the protection, both step-ins, the shove and the Counter redirect all follow.
Pressed: the Master of Lancer of Faction 2 was a legal Gáe Bolg target with Heracles beside him. Ch. 32.

### LI. `damageStepEnd` fired only on damage — **fixed** (#204)

**Reached: AL.half.** App. E said it fires at zero damage; the code fired it only above zero. Ruled 2026-10-14: the
reference stands. It fires on a hit, not a hurt, through `rules/damage/riders.mjs#ridersFire`, the rule the on-hit
riders already use. Alpi stays on `attackLanded`, once per Attack. Pressed: Nemo's Normal Attack on an Invuln Master,
"0 · Negated by Invuln", paid Pollux's S.Crit Up. App. E.

### LJ. The bar offered an Attack the first Round refuses — **fixed** (#204)

**Reached: TH.spell.** Þurs stayed lit in Round 1, and the declaration refused it. The finding said the refusal was
silent; re-pressed, it was a red toast, *"FGT | No attacks are permitted during the first Round."* Ruled 2026-10-14:
`engine/budget.mjs#affordable` asks the first-Round rule, so every Attack slot greys with it as its tooltip, and the
toast drops its `FGT | ` prefix. Ch. 34.

### LK. A card left out what a resource phase did — **fixed** (#204)

**Reached: AR.agi.** Ár's card read "Atk Up" over 4 Agility restored. Ruled 2026-10-14: a Skill card lists each
resource change with its real numbers, *"Agility 10 → 14"* (`engine/skill-use.mjs#resourceLine`). The attack path ran
the same caster phases and dropped every line; it now posts them on a card of their own. Ch. 37.

### LL. Escape and Teleport Servant moved nobody — **fixed** (#204)

**Reached: Q6.** Both commands author a `teleport`, which needs a destination, and no caller ever sent one: the card
and the Master's bar paid the Command Spell, logged `commandNeedsDestination`, and left the attack running. The Process
has had an `escape` interrupt since it was written, and no command made one. Now the player picks a panel before the
spend, a spend with no legal landing is refused before it is paid, Escape's pair lands side by side, and a teleport
that carries a Process's defender away escapes it and its siblings. Ruled 2026-10-14: this beats Gate of Skye.
Pressed: Teleport Servant on Heracles's Gate card landed him beside his Master, `noDamage`, 1 Command Spell; Escape
from the Master's bar put Scáthach's Master and Scáthach side by side in their Home Base. Ch. 33.

### LM. The escape rung's Command Spell was free — **fixed** (#204)

**Reached: Q6.** `s23_acceptOrEscape` offered "Spend a Command Spell", whose `cs` event went to `noDamage`, and nothing
spent one. Ruled 2026-10-14: the button goes. The escape is the paid Escape the card already offers at that window.
Ch. 21.

### LN. A command was offered for a Servant that is not on the board — **fixed** (#204)

**Reached: Q6.** The Gate's card offered Teleport Servant to Medea's Master, whose Servant was defeated and gone. Ruled
2026-10-14, with two more that came out of it. A Command Spell is a spell for the Master's own contracted Servant:

1. **Alive on the board, or nothing.** `canSpend` refuses `noServant`, and the Master's bar offers no Command Spell.
2. **Only on its own attack.** A command that changes the attack is offered only for the Master's Servant in it, on
   the side it acts for (`rules/command-spells.mjs#processRoleOf`, `servantsForProcess`). Every Faction 2 Master was
   offered Damage Block on an attack on one Master. Commands that leave the attack alone show on any card.
3. **The Servant the Master means.** Drake's Master holds Drake, Castor and Pollux, and every command acted on the
   first the board listed. A card's button names its Servant; the bar asks first.

A spend from a card is refused, before it charges, when that card does not offer it or can no longer be interrupted.
The card and `attack.mjs#awaitInterrupt` read one list, `engine/command-spells.mjs#processOffers`. Ch. 33.
Pressed: Nemo's attack on Heracles offered Damage Block and Escape to Heracles's Master alone, and Player1's two
Masters only heals, Cure and Teleport Servant.

### LO. Every rung listed the reaction abilities — **fixed** (#204)

**Reached: LM.** Heracles's failed Evade reached the escape rung with Eye of the Mind (False) among the prompt's options,
an `ability:` event that rung's transitions refuse, and the card drew Accept alone. Ruled 2026-10-14: an ability does
not answer after a failed Evade. `combat-process.mjs#pendingPrompt` lists reaction abilities on the reaction rung only.
Ch. 23.

---

### LP. Three Skills said "during your Turn" and worked on any — **fixed** (#206)

**Reached: the paper trace.** Discernment of the Poor, End of Charity and Flash of the Sun God print *"Used during your
Turn"* and carried no window, so `canUseAbility` asked nothing. They take `timing: ownTurn`, and so does Vasavi Shakti's
Activation (reading 9). Pressed: on Faction 2's Turn each slot read *"Only during your Turn."* Ch. 17.

### LQ. Riding's Active did not gate its passives — **fixed** (#206)

**Reached: RI.gate.** Karna's sheet: *"Additionally, 'Double Move', 'Riding Attack', and 'Passenger Seat' can be used on
this Turn"*. He took the shared `class-riding`, which grants all three always, and rode with Riding off; Raikou prints
the same sentence and took it too. `class-riding-unlocks` gates them on `ridingActive` as Drake's does, MOV a slot; her
copies exclude it. Pressed: no ride offered with Riding off; Double Move, Passenger Seat and the ride with it on. Ch. 17.

### LR. A player's move ran the GM's bookkeeping — **fixed** (#206)

**Reached: RI.p1.** Player1 moved Karna and read *"User Player1 lacks permission to update Combat"*, and the GM's
console *"Displacement of Master … did not complete"*: `moveToken` fires on every client and the owner ran the move's
bookkeeping beside the GM. The active GM runs it, the owner only with no GM connected. Ch. 05.

### LS. A Round's limit printed its key — **fixed** (#206)

**Reached: UA.round.** The slot read *"Uncrowned Arms Mastership — oncePerRound"*: the reason had no wording, while
`oncePerTurn` beside it had. *"Already used this Round"*. Ch. 34.

### LT. A negated hit dropped its riders — **fixed** (#206)

**Reached: MR.debuff.** Þurs on Karna read *"0 Negated by Magic Resistance"* with no Shock rolled, though Magic
Resistance says other debuffs *"will still have their inflict chance reduced"*. `applyAbilityEffects` returned on any
`negatedBy`; it asks `ridersFire` now, hit and not hurt, as §46.4-LI ruled for the event riders. Ch. 21.

### LU. A branch was chosen before the defender — **fixed** (#206)

**Reached: BR.2x.** Brahmastra on Heracles, whose STR, END and LUC beat Karna's, read *"4× damage"* and dealt 770 where
the preview showed 2x. The declaration resolved `damage.branches` once with no defender and froze the block on every
Process (the #195 Dohatsu fix). Resolved per target now: 2x on Heracles, 4x on a Master. Ch. 22.

### LV. A sealed mode still switched — **fixed** (#206)

**Reached: UA.seal.** Under Skill Seal, Uncrowned Arms Mastership lost its crit modifiers and Player1's press switched
Effect 2 to 1. `canToggleMode` never read `negatedBy`; it refuses `negated` now. Ch. 24.

### LW. The second rider on one die went unfiled — **fixed** (#206)

**Reached: VA.4.** After the Activation his Normal Attack landed Burn with no line on the card. Mana Burst's 25% and
Vasavi's 50% share one chance key, and the second was skipped as already rolled. Every spec whose clause applies is
filed against the one die. Ch. 37.

### LX. A defeated Unit was asked to spend Luck — **fixed** (#206)

**Reached: BK.dd.** Brahmastra Kundala overpowered the Master of Lancer of Faction 2, and its riders asked the GM, once
each, whether that Master would make a prevention Luck Check. The Process waited on the question with its card at
*"Choose a reaction"*. Not offered to a defeated Unit (Wave B's Prevention, Ch. 15). Still open: a card is not rewritten
while its Process waits on a question inside a rung.

### LY. A choice window printed link codes — **fixed** (#206)

**Reached: BK.** The Start-of-Combat-Phase window offered Uncrowned Arms Mastership as *"negated by
@UUID[Compendium.fgt.effects.Item.…]{Skill Seal}"*. Every caller hands a raw description; the window reads each link as
its label. Ch. 35.

### LZ. An area refusal named a fallen Unit — **fixed** (#206)

**Reached: FR.only.** Brahmastra Kundala over a Master and not the rival read *"No legal targets: Kingprotea is
defeated (and 3 more excluded)"*. Defeated Units are listed last, and the rival's reason reads after "is". Ch. 20.

### MA. A choice window's rows overlapped — **fixed** (#206)

**Reached: FR.cs.** In the Command Spell window each option's line ran under the next, and a click on Suspend Skill
took Reduce Cooldown (declined, nothing spent). Foundry gives a button one line; the option buttons are as tall as
their text now. Ch. 35.

### MB. Aim and the Evade action — **fixed** (#206)

**Reached: BR.aim.** Appendix A says Aim *"Ignores Dodge and the Evade action"*. Brahmastra carries `aim: true`, Eye of
the Mind (Dodge) was not offered, and Heracles still rolled Evade. Ruled 2026-10-14: an Aim attack cannot be Evaded at
all, Block still answers, and Aim beats Trofa too. The Evade rung closes at declaration and the check fails first on
Aim. Five attacks carry it: Brahmastra, Hrunting, Great Ram Nautilus, Ice Block Launcher and Spirit Eyes. Ch. 13, 21.

### MC. A Mana Burst rode along — **fixed** (#206)

**Reached: the ruling on Raikou.** Karna's Mana Burst was ruled off the ride (reading 5); Raikou's rode by #195 reading
4. Ruled 2026-10-14: no Mana Burst rides. `usedWithNormalAttack` is gone, and the ride engine refused nothing it was
handed, so a socket call rode with any ability; it refuses one that is not a ride now (`notARide`). All four Mana
Bursts count as their user's Normal Attack. Ch. 17.

---

### MD. A categorized-as-NP attack had no option of its own — **fixed** (#208)

**Reached: Overedge, and any later Attack Skill the sheet categorizes as a Noble Phantasm.** `isNPAttack` (kind `np`
or `categorizedAsNP`) was the pipeline's and the crit coin's one definition; the option set had only `attack:kind:np`, so
no clause could ask "an NP" and hear Overedge. `attack:isNP` is emitted from the same function. The `attack:kind:np`
readers (NP DmUp, Rho Aias's scope, Nemo's) are unchanged; whether they should hear a categorized-as-NP attack is open.
Ch. 11.

### ME. A passive Noble Phantasm's use raised nothing — **fixed** (#208)

**Reached: Kanshou & Bakuya, and any passive that "is used when ...".** A passive has no button, so `abilityUsed` was
never raised for it and the two handlers that listen for a use (Magecraft, Atk Up (Trace)) never heard it. The
`AbilityUsed` rule action says it, and the applier hands the event's subject to `fireEvent`. Ch. 10, E.9a.

### MF. `onRemove` was paid by running out alone — **fixed** (#208)

**Reached: every effect with an `onRemove`; today Atk Up (Trace) and Shock.** A Cure, a strip, a dispel or an
`until <event>` took the effect and skipped its clause. `applier.mjs#resolveRemovals` pays it for every removal but an
expiry (already paid) and a refresh or replacement. Shock's *"current Agility +1 when max is restored"* is now paid by a
Cure too. Ch. 14, 15.

### MG. A handler's `ApplyEffect until <event>` was permanent — **fixed** (#208)

**Reached: any handler authoring an `until` duration.** The action kept `expiry` and dropped the duration it was authored
with. A phase's `applyEffects` carried it; an event handler's did not. Ch. 4, 15.

### MH. `combatProcessEnd` carried no attack — **fixed** (#208)

**Reached: any clause about "an Attack he performs".** The event was raised on both combatants with no options, so a
miss reached neither `damageStepEnd` (a hit's event) nor anything that could ask who attacked. The attacker hears it with
the attack's options and `attack:performed`; firings queue per attacker, because two Processes of one declaration
finished together and both spent a one-shot's charge. Ch. 21, E.

### MI. A guard read `ticks` and the Damage Step read `duration` — **fixed** (#208)

**Reached: any `ApplyEffect` duration.** `content-ticks.test.mjs` parsed `ticks` keys only; `parseTick("thisRound")`
throws inside the Damage Step. The guard reads `duration` and `defaultDuration`. Ch. 44.

### MJ. An `inField:` that is no field passes the validator — **fixed** (#208)

**Reached: only EMIYA's two Circuits, which asked the slug.** A field's id is its ability's content id;
`test/unit/in-field-names.test.mjs` fails for any other name. Ch. 11, 44.

### MK. A window-only ability was pressable any time — **fixed** (#208)

**Reached: 14 abilities: Trofa, Eye of the Mind (True) at B and (False), Rho Aias, the three Monstrous Strengths, Runner
Comet, Watermelon, Akhilleus Kosmos, Uncrowned Arms Mastership, Kiritsugu's shot, Scales of the Sacred Fish and
Fragarach.** An ability whose windows
exclude `ownTurn` has no sheet button, and the use gate had no way to say so: only the converse (`ownTurn` alone,
`notOwnTurn`) was refused. `canUseAbility` refuses it with `windowOnly` unless the engine says `atWindow` (the reaction,
the window cast, the Noble Phantasm cancellation); the socket operations cannot. Ch. 17, 23.

### ML. A handler's `noneExtend` restamped instead of extending — **fixed** (#208)

**Reached: only EMIYA's Magecraft, the one handler-applied `noneExtend` in the corpus.** The flow extends (prior expiry +
span); the merge of what the emitter stated laid `now + span` over it, so a second Spell in the same Turn changed
nothing. The flow tags its extension and the merge adds the span to it. A phase's `applyEffects` always extended (Atk Up
(Trace), Suppression). Closes the handler half of #23. Ch. 14, 15.

### MM. An `until combatPhaseEnd` effect on a Unit the Phase never named stood for ever — **fixed** (#208)

**Reached: Rho Aias's 3x3 recipients and its projector; any effect a reaction puts on a Unit outside the fan-out.** The
event is heard by the attacker and the defenders, so a barrier raised by a third party over a 3x3 of allies the Noble
Phantasm did not hit had no clock. `attack.mjs#barriersOfThisPhase` takes it from the Units the Phase did not name, scoped
to those holding an effect that one of the Phase's reactors cast. Ch. 23.

*From the live press of EMIYA (#208, 2026-10-15, PC world `fgt2026`).*

### MN. Unlimited Blade Works' slot stayed lit after his Attack — **fixed** (#208, live)

**Reached: every non-damaging Noble Phantasm on the bar.** After EMIYA's Normal Attack the slot showed no reason, and the
press toasted *"cannot be used: this unit has already attacked this turn"*. The bar asked the budget only for abilities
that open an Attack; the use path bills a non-damaging NP as `np`. `rules/ability-use.mjs#useBudgetKind` is the one
kind both read. Ch. 19, 34.

### MO. Clairvoyance's die was rolled and shown nowhere — **fixed** (#208, live)

**Reached: every chance a check plan rolls.** The Evade at Range 3 showed the d20 and not the 80% die that gated it.
`checkPlan` returns its `chances`, and `rollLog.fromCheck` writes each: *"Clairvoyance: 1d100 → 43 against 80%, in
force"*. Ch. 13, 37.

### MP. A wall's refusal printed the field's id — **fixed** (#208, live)

**Reached: every bounded field that separates.** The Marble's wall read *"separated by emiya-unlimited-blade-works"*. The
board projects the Region's name, and the resolver says *"separated by {name}"*. Ch. 20, 28.

### MQ. Kanshou & Bakuya's guard outlived the Turn — **fixed** (#208, live)

**Reached: EMIYA.** *"For the rest of that Turn"* was authored ⅓◈, so Magic Resistance C still held on the enemy's Turn.
Both K&B and Overedge author `until anyTurnEnd`: `turnEnd` is heard by the active faction alone, and a guard from a
Counter in the enemy's Turn would outlive it. Ch. 15.

### MR. An ally's reaction offer skipped its requirements — **fixed** (#208, live)

**Reached: every ally reaction (Rho Aias first).** A second Rho Aias, Health never restored, was offered on the card and
refused only when pressed, with a toast on the GM's screen. `allyReactions` asked no requirement, and the window offer
lacked `lastUsedTick`. One `selfGatesPass` serves both, and `tellReactionRefused` whispers the owner in words. Ch. 23.

### MS. A field's toll at the start of a Turn had no card — **fixed** (#208, live)

**Reached: every `turnStart` field event.** The Marble took 25 and 50 from two Servants and no card, line or roll said so.
`scheduler-hooks.mjs` reports them under *"{field}: start of the Turn"*. Ch. 28, 37.

### MT. An attack whose damage was skipped showed none of its effects — **fixed** (#208, live)

**Reached: every Instakill and pre-damage rider.** Gáe Bolg's card on Nemo showed only its ladder: the visibility was built
from a damage result, and an Instakill skips the damage. `cards.mjs` builds it from the effects alone, and `attack.hbs`
shows the damage block only with a result. Ch. 37.

*From the Dioscuri's build (#218 to #223), and then from their live press (#209, 2026-10-15).*

### MU. A rule element in an `applyEffects` phase did nothing — **fixed** for two (#219), **open** for one

**Reached: Anastasia, the Jabberwock.** Castor's Mana Burst (*"Then, reduce Castor's NP Cooldown by 1◈ Turns"*) and
Anastasia's Shvibzik (*"NP Cooldown is reduced by 1◈+⅔◈ Turns"*) wrote the cut as `{ key: CooldownDelta, … }` inside an
`applyEffects` phase. That phase lands effects, every reader of it reads an entry through `entryOf`, and an entry with no
effect id is `null`: the cut was dropped without a word, and neither Skill had ever turned a clock. Found on the first arena
press of Mana Burst (the NP read 18 before and after). Both are `cooldown` phases now, and the build refuses the shape.
**Open:** Jabberwock's Alice Eater (`{ key: DurationDelta }`, *"extends its period of existing for 3◈ more Turns"*) is
dropped the same way (a probe: its Atk Up lands and `expiresAt` stays 40) and no phase kind moves a summon's expiry. It is
the one name in `PHASE_ACTIONS_STILL_DROPPED`, which may only shrink. Ch. 17, 40.

### MV. Def Dwn (A) and (C) drained Luck and Agility on a Knockback's damage — **fixed** (#223)

**Reached: Anastasia, Van Gogh, Mannanán (every Servant who inflicts them).** *"Luck is reduced by 1 whenever damage is
received from an Attack."* A field's damage, a toll and a cost never raise `damageTaken` (a bare `damage` intent drains
nothing, now pinned). The one that did is the measured damage of Akhilleus Kosmos's Knockback, which runs a Combat Process
for the arithmetic and is ruled *not an Attack* (#184 reading 8): the Process closed the reaction rungs and nothing else.
The declaration carries `plainDamage` now, `rollOptionsFor` emits `attack:plainDamage`, and both handlers are gated on
`not:attack:plainDamage`. The +15% damage they add is not gated. Ch. 21, A.

### MW. The second twin of a war-setup slot had nothing — **fixed** (#218)

**Reached: only the Dioscuri (the one `summonTogether` group).** `commitWar` filled a slot with `commitSummon`, which
summons the partner with no Master and no faction, and then wrote the faction, the Contract and the token of the drawn
Servant alone: the second twin stood on no side, under no Master and off the board. `seatPartners` gives it the slot's side,
container and Contract, and `deployTokens` puts it on the panel nearest its twin before the Master takes one. `commitWar` has
no test of its own; the two pieces are held on their own. The live press (#209) built a war with the wizard and found the
pair seated, contracted and on the board. Ch. 31, 32.

### MX. Self-Replenishment (Mana) set the Noble Phantasm's clock to 0 — **fixed** (#219)

**Reached: Castor.** *"At the end of Castor's Turn … NP Cooldown −2 Turns"* is `CooldownDelta` with a rank table and
`direction: down`. The table's figure arrives as `amount`, which `StatDelta` reads and `CooldownDelta` did not, so the action
had neither `ticks` nor `delta` and `set` the clock to 0: at every Turn end the Noble Phantasm came back. Seen as `mode:
"set", ticks: 0` the moment the shared-clock test fired the event on real Castor. Ch. 17, B.3.

### MY. NP Degen never adds its Turn — **open**

**Reached: every Servant who inflicts it.** `cooldownRate` answers -1 for a Noble Phantasm under NP Degen (*"a negative rate
is cooldown ADDED"*) and `advanceCooldowns` pushes a tick only for a rate above 0, so Degen stops the natural reduction and
never lengthens the clock. Found while writing the shared-clock tick test; not part of any ruling here, so left. Ch. A.

### MZ. The leash read "occupied" over an empty panel — **fixed** (#209, live)

**Reached: the Dioscuri.** Castor three from Pollux was refused with *"The destination panel is occupied."*
`movement.mjs#leashBreakAt` is the one reader for `canStopOn` and the reason: *"Castor must stay within 2 panels of
Pollux."* Ch. 05.

### NA. Stars of the Chief God skipped the twin — **fixed** (#209, live)

**Reached: every self-only Skill that also includes a partner.** *"2 effect(s) applied"*, both on Castor.
`skill-use.mjs#targetsSelfOnly` short-cut the spec before the resolver's `alsoIncludes: partner`. Ch. 17, 20.

### NB. Mad Enhancement's drain never halved beside Pollux — **fixed** (#209, live)

**Reached: the Dioscuri.** Diagonally next to Pollux, the Master still lost 20. The halving is a `tableFactor` on
`self:withinOfPartner:1`, settled when the rules compile, and they compiled in `snapshotUnit` before the board gave the twin
a distance. `linked-group.test.mjs` handed the distance in by hand. `snapshot.mjs#recollectForPartner` re-collects a twin's
handlers with it. Ch. 09, 32.

### NC. Mana Burst's "both twins" restored the user alone — **fixed** (#209, live)

**Reached: both Mana Bursts.** The branch's `target: linkedGroup` fell to the caster in `skill-use.mjs#phaseTargets`. It is
the caster and its twin now, and `phase-targets.test.mjs` walks a `choose` branch's phases. Ch. 17.

### ND. A handler's cooldown cut, and its die, showed nowhere — **fixed** (#209, live)

**Reached: every `damageStepEnd` handler and every sourced Turn-end cut.** The Castor buff's Crit took the joint NP 7 → 6 on
both copies under a card that said nothing, the Divine Core's 5% was filed nowhere, and Self-Replenishment's 2 Turns went
unnamed at the Turn's end. `attack.mjs#applyWithCooldownLines` is one reader for the attack path's cuts; the Damage Step's
end files its chances through the helpers `damageDealt` uses (`rollChances`, `chanceRecords`); `turn-report.mjs` names each
sourced cut as what it took (`clocksBefore`). Ch. 21, 37.

### NE. The joint NP's own hit drained the Def Dwn it inflicted after — **fixed** (#209, live)

**Reached: every rider that listens for damage received.** *"Then, inflicts Def Dwn (A) and (C)"*, and both heard the hit
that came before them: Heracles lost a Luck. `damageTaken` is raised as the damage lands, before the riders. Ch. 21.

### NF. A guarded panel beside an enemy Master read "occupied" — **fixed** (#209, live)

**Reached: every Unit.** The step said *"may not enter"* and the destination *"is occupied"*, over an empty panel.
`movement.mjs#guardedMasterBeside` names the protection; "occupied" is said only when the step was allowed. Ch. 05.

### NG. The restore card printed the authored delta — **fixed** (#209, live)

**Reached: every `statChange` phase.** *"Luck +2"* at a full 9, and the twin's rows named nobody. The rows read the stat
before and after, *"Luck 9 (no change)"*, and a row that is not the caster's names whose: *"Pollux: Agility 10 → 11"*.
Ch. 37.

### NH. The killing blow forced Mad Enhancement off before the defeat read it — **fixed** (#209, live)

**Reached: every Mad Enhancement bearer.** Clause 5, *"Sustainability is reduced by 2◈ if its Master is defeated while
Active"*, could never charge: the blow's own Health drop met the forced deactivation (0 ≤ 20) in `reconcileForcedModes`
before the defeat path asked. The sweep leaves a Master at 0 to the defeat path (`forcedOffNow`'s `masterDefeatAnswers`); a
compulsion still reads the valve. Ruled 2026-10-15 by the author: a Master felled in one blow leaves Mad Enhancement on at
the defeat, and the −2◈ charges. Ch. 24, 32.

### NI. A Sustainability defeat did not take the twin — **fixed** (#209, live)

**Reached: the Dioscuri.** Castor ran out of Sustainability and Pollux stood on at 1383. Only the damage path's defeat chain
emitted the binding; the Sustainability sweep, Instakill, Erase, Command Spells and fields wrote `defeat` without it.
`io.mjs#defeat` carries it at the one door every defeat passes, and counts a Unit towards the Grail once however many
writers defeat it. Ch. 32.

### NJ. Rho Aias stopped an NP's damage and let its riders through — **fixed** (#208, ruled 2026-10-16)

**Reached: Rho Aias.** Gáe Bolg Alternative's Stun landed on the Unit the barrier covered, and its Instakill would have.
*"To protect the allied Unit(s) from the Noble Phantasm"* is the whole NP. The `rhoAias` effect says `holdsRiders`;
`shield.mjs#ridersHeldBy` is asked before the Damage Step computes anything, and `applyAbilityEffects` keeps the
defender's riders back (`riders: "hold"`). Held, they are filed `blocked`; broken (`barrierBroken`), they land after the
damage. A check the Unit fails is not held (Gate of Skye, #204 reading 15). Ch. 22, 23.

### NK. An attack only categorized as an NP was not an NP to most NP rules — **fixed** (#208, ruled 2026-10-16)

**Reached: Overedge, Fragarach Counter, Magic Crest.** The crit coin and the pipeline asked `isNPAttack`; the option
`attack:kind:np`, Rho Aias's trigger, Damage Block's `attackIsNotNP`, the Evade +3, Magic Resistance's NP dice, the
Injury Roll, Cover and the Grail asked `kind` alone. All now ask `isNPAttack`, and `attack:isNP` is retired into
`attack:kind:np`. A Master's NP cost and NP uses stay real-NP only. Ch. 11, 17, 33, Appendix D.

---

*From Hundred-Faced Hassan's build and live press (#226, 2026-10-16).*

### NL. A Skill's card listed effects on other Units without naming them — **fixed** (#226, live)

**Reached: every Skill whose phase lands on somebody other than its caster** (Librarian's Passive 2, Expert's Passive 2,
EMIYA's Eye of the Mind EX, Gogh's Het Gele Huis, Kiritsugu's Scapegoat). `postCard` printed each row's effect and
dropped the recipient every row carried; only a stat change named one. A row on anyone but the caster now reads
`<name>: <effect>`, the real name, since a row is shown only to its recipient's controllers. Ch. 37.

### NM. A Caster's Conquest granted Command Spells per body of a legion — **fixed** (#226 reading 17, live)

**Reached: Hundred-Faced Hassan.** `conquestContract` granted 3 Command Spells for every actor bound to the dead
Master, so six bodies were 18. One grant per legion now, namespaced to its key, which `canSpend` and
`io.spendCommandSpells` read for any body. Ch. 32, 33.

### NN. A heal phase printed the amount asked, not the Health gained — **fixed** (#226, live)

**Reached: every `heal` phase** (Battle Retreat, Surgical Procedure, Teachings of Circe). Battle Retreat at 750/750
read "Health +300". The line is now `Health before → after (+gain)`. Ch. 17.

### NO. A phase's own targeting refused a concealed ally — **fixed** (#226, live)

**Reached: every Skill phase with targeting of its own.** It was resolved with no `limits.forAttack`, which the resolver
reads as an Attack, so a concealed ally was dropped as for an enemy: Librarian's Passive 2 never offered a concealed
Hassan. A phase is resolved with `forAttack: false`, as the Skill's own targeting already was (§46.4-AK). Ch. 20.

### NP. What an application wrote as it landed never reached the card — **fixed** (#226, live)

**Reached: Expert's restores, and any `onApply` stat on the Skill path** (Shock). The card printed the effect alone.
`applyPhaseEffects` reads each landing stat before and after, and the row carries it (`after`). Ch. 15, 37.

*From Arturia's build and live press (#230, 2026-10-16).*

### NQ. A bearer's own clauses could not ask about an effect family — **fixed** (#230, test)

**Reached: every `self:effectFamily:` clause collected by its own bearer** (Charisma's *"negated if this Unit has Atk
Up (Charisma)"*, asked by family since #230). `contributionsOf` built the bearer's option set with its effects and no
families, so the clause was false at collection while the board projection carried the families. The collection now
carries them. Ch. 11.

### NR. A survival floor was written before the damage it was meant to survive — **fixed** (#230, test)

**Reached: CS Survive Kill, and Avalon's floor.** `resolveDefeatOf` returned a `statDelta` restore into the batch that
also held the `damage`, and `statDelta` orders first: the restore landed, then the damage emptied the bar. Survive Kill
had that shape since it was written and nothing played it. A floor now takes the damage down before the batch
(`attack.mjs#survivalFloor`), as the recorded-attack floor already did. Ch. 21.

### NS. A mode's slot asked the use gate; its switch asks the mode's rules — **fixed** (#230, live)

**Reached: Invisible Air IA.lock.** Switched off in Round 1, its slot greyed *"Ready from Round 2"* while the switch went
through; through Strike Air's lockout it stayed lit while the press refused *"is suspended and cannot be switched on
yet."* A mode's slot now shows the verdict its press acts on (`apps/hud/present.mjs#modeSlotVerdict`): the switch's own
rules, then the use gate for a mode priced on entry only. Invisible Air also carries `ignoresNPGate` (on from the
summon). Ch. 34.

### NT. A second Move skipped every prevention — **fixed** (#230, live)

**Reached: Avalon AV.2.lock.** The move hook asked a prevention only inside the budget, which a Unit that has Moved
already skips: Arturia placed [Avalon] after riding a panel and the next drag carried her and her Master on. Every
Move now asks `preventedBy` first, and the banner names the effect (*"Arturia cannot Move: Item Rite."*). Ch. 05.

### NU. A passive automatic Evade was granted on the Evade rung only — **fixed** (#230, live)

**Reached: Instinct IN.1, IN.1.fail, IN.1.np.** No Instinct rolled unless she chose Evade, and then it never failed. An
`AutoSucceed` marked `whenAttacked` rolls at the reaction rung's door (`attack.mjs#instinctOf`): a success is an
Evade that succeeded, a failure a line on the card; the rung no longer grants it, so an Evade chosen after a failure
is rolled. Radiant lends it whole. Ch. 13.

### NV. Public card lines named a concealed Servant — **fixed** (#230, live)

**Reached: Instinct, Avalon AV.1, Master-guard case 2.** Under a *"Lancer ⚔ Saber"* header the roll lines read
*"Arturia's Instinct"* and *"Medusa evades Arturia"*, the guard line *"Arturia stands next to …"*, and an ally's offered
reaction *"Avalon … (Arturia)"*. All four ask `publicIdentityOf` now (`attack.mjs#shownName`,
`master-guard.mjs#shownName`). Ch. 30.

### NW. A Round's legion deploy asked every actor in the world — **fixed** (#230, live)

**Reached: no Clause; Arturia's war had no Hassan.** At each Round's start Player1 was offered *"Hassan 12"* onto her
board: the Hassan audit's Master, in another war, still held his pool, and faction ids repeat. Only a holder on this
board, or a legion with a living body on it, is offered. Ch. 32.

### NX. Avalon healed after a hit for nothing — **fixed** (#230, live)

**Reached: AV.b.when.** `damageTaken` fires on a hit for 0 (#204, riders), and Avalon's three heals listened with no
amount. They carry `eventFilter: { amount: positive }`: a Damage Step that damaged him. Ch. 18.

### NY. Content sync froze an Item play had placed — **fixed** (#230, live)

**Reached: Avalon inside a Master.** An item on an actor that is real content but not on its template was kept and
never compared again, so the [Avalon] inside her Master missed the pack's new filter through two rebuilds. It is
refreshed from its own pack document now, keeping what play wrote; an item with provenance is still only kept. Ch. 41.

### NZ. A cut made after the Combat Phase reached no card — **fixed** (#230, live)

**Reached: EX.cut, KU.4.** `attackPerformed` cut the clocks with no line anywhere, though a Damage Step's cut prints
(#209). Its cuts print on the attacker's last card of the Phase (`applyWithCooldownLines`). Ch. 21.

### OA. A won chance die was filed nowhere — **fixed** (#230, live)

**Reached: EX.p.** A lost 50% says *"rolled 51 vs 50%"* in the breakdown; a won one left no roll. A `FlatDamage`
chance die is filed when its bonus lands (`roll-log.mjs#modifierDiceRecords`). Ch. 13.

### OB. The bar greyed a use the gate allowed over its Cooldown — **fixed** (#230, live)

**Reached: MB.oncd.** Mana Burst on its Cooldown, inside the ZON: the gate said yes at 20 of the Master's Health and the
slot greyed *"Cooldown 1◈"*. A verdict with `overCooldown` keeps the slot lit and names the price. Ch. 34.

### OC. The preview described an attack without its damage instance — **fixed** (#230, live)

**Reached: SA.flat.** Strike Air previewed 375 under Knight of Utopia and dealt 300: `bypassModifiers` lives on the
damage instance each Process spreads over its attack, and the preview never spread it. One reader of a defender's
instances, `attack.mjs#instancesAgainst`, for the declaration and the preview; the sweep that holds the two together
models the instance too. Ch. 22.

### OD. A selection filter asked a vocabulary of its own — **fixed** (#230, live)

**Reached: AV.pass.** Avalon's pass names `target:inHomeBase`, and `resolve.mjs#optionsForUnit` held only type,
attribute and effect, so no Master was ever a legal target. The filter adds the candidate's whole target side from
`rollOptionsFor`. Ch. 20.

### OE. A summon's own Item was granted to a Unit not yet on the board — **fixed** (#230, live)

**Reached: AV.gate.** The war built with an 8 on her die and no [Avalon]: `commitSummon` granted through the
acquisition intent, which asks for the Unit on the board, before her token existed. A Servant's own starting Item is
written straight onto her. Ch. 31.

### OF. An Item hand-over's card named the receiver twice — **fixed** (#230, live)

**Reached: AV.2.give.** *"Master of Saber of Faction 1: [Avalon] → Master of Saber of Faction 1"*, and two Item Rite rows
naming nobody. The hand-over row is the giver's and each lock row its holder's. Ch. 18.

### OG. The use gate weighed a cost the use does not charge — **fixed** (#232, live)

**Reached: Enki EK.cost.** His Master on 95 of 115, the slot greyed *"The Master cannot pay the Health cost"*: the
gate weighed the EX table's 100, the payment charges half the maximum *"instead of the normal Master's Health
cost"* (`supersedes: [npCost]`). The gate now resolves the charged costs as the payment does, summed per pool; the
usage spec carries `additionalCosts`. Ramesseum Tentyris carries the same `supersedes`. Ch. 17.

### OH. A swing that missed was sent `nothing` and threw — **fixed** (#232, live)

**Reached: Drowning EK.drown.** Karna under Drowning missed Gil and the declaration threw *"Illegal Combat Process
transition "missed:nothing""*, leaving the Process at `missed` and its Phase open. The guard that answers an
unanswerable rung (Kiritsugu's) reached every Process with no prompt, a missed one too: every Blind or Drowning miss.
A missed Process is closed with `done`; its roll line printed *"undefined undefined → undefined"* and names its die
now. Ch. 21.

### OI. A strike's clock moved with no line — **fixed** (#232, live)

**Reached: GR.p.enki.** Golden Rule's Crit brought Enki a Turn closer and nothing said so: the clock is on no
document a player opens. The move posts *"Enki: Sword of the End comes a Turn closer (Golden Rule): Archer's strike
lands in N Turn(s)."* Ch. 21.

### OJ. The follow-up's line named the Units — **fixed** (#232, live)

**Reached: BI.p.** *"Proto Gil makes an additional Normal Attack on Jack the Ripper"* under cards reading Archer and
Assassin, and the offer named the DU the same way; the Enki lines read `actor.name` too. All ask `publicIdentityOf`.
Ch. 30.

### OK. A granted attack property ignored its condition — **fixed** (#234, test)

**Reached: Agni RF.4.fire.** `AttackProperty` stores its predicate deferred, and no reader ever answered it:
Anastasia's Watermelon, *"at a Range of 1 to 2 while inflicted with Blind"*, granted Pierce to every Attack she made,
and Agni's Fire, *"Normal Attacks"*, would have reached Pashupata. The declaration reads the unconditional grants; the
conditional ones are decided per defender in `attackFacts` (`conditionalGrants`). Ch. 10.

### OL. Watermelon granted a property nobody reads — **fixed** (#234, test)

**Reached: OK.** `property: ignoreDef` beside every reader's `ignoresDefUp`: stored, read by nobody, validated clean.
The names are a closed set now (`tools/lib/content.mjs#ATTACK_PROPERTIES`). Ch. 10.

### OM. Every Regen healed 10% — **fixed** (#234, test)

**Reached: AH.2.** `regen.yml` healed a literal 10: Van Gogh's two `magnitude: 5` Regens healed 10%. The percent is
the instance's, 10 by `defaultMagnitude`, read by landing and by the projection for an instance stating none. Ch. 15,
Appendix A.

### ON. A heal at a Turn's or a Round's end was said nowhere — **fixed** (#234, live)

**Reached: AH.2.when.** Arjuna went 1089 -> 1250 at his Turn's end under a card naming only Kavacha's toll: the card
read Health deltas, a heal is its own intent, and a Round's end posted no Health card. Both say heals as what they
gave (*"Archer regains 66 Health (Regen)."*, clamped at the maximum). Ch. 25.

### OO. Four more cards named True Names — **fixed** (#234, live)

**Reached: FR.cs.** *"…Suspend Skill, on Arjuna's Fated Rivals of the Mahabharata."* on a public card; the Turn and
Round end cards, the periodic card, the revival card and a compulsion's culprits read `actor.name` the same way. All
ask `publicIdentityOf`. Ch. 30.

### OP. A choice's option drew over the next one — **fixed** (#234, live)

**Reached: FR.cs.** In the Command Spell list each option kept Foundry's one-line button height and its detail line
overlapped the option below: a click on "Suspend Skill" picked Reduce Cooldown (closed unspent). The option is as
tall as what it says (`styles/src/_apps.scss`).

### OQ. What a handler did was said on no card — **fixed** (#202, #239, live)

**Reached: SL.g, CM.2, DS.terror.stun, HG.e2.agi; every handler in the game.** The 'Gogh' buff ate a Curse stage and
gained Atk Up under a card reading *"Foreigner ⚔ Lancer, Normal Attack, 28"*. An effect a handler lands goes through
`applier.mjs#resolveEffects`, which threw the landing's summary away; a stage it took, a clock it cut and a stat it
moved were said nowhere either, and the handlers a write raises (Channel Marker Soul on `curseStageChanged`) applied
deeper still. `applyIntents` returns them as `lines`; the attack path, a Skill and a boundary print them. An attack
card's row says whose it is, so the attacker reads her own gains and the defender a count. Ch. 37.

### OR. A named amplifier applied only to a Unit "weak to" its effect — **fixed** (#239, live)

**Reached: CM.1.** Channel Marker Soul's *"Curse Damage taken is halved"* never halved a tick: Van Gogh took Stage 5's
125 beside Medea's 125. `scheduler.mjs#amplify` multiplied a named `VulnerabilityAmplifier` only `if (isWeakTo(...))`,
Sikera Ušum clause e's condition written into the reader every holder shares. The gate is the amplifier's own
`ifWeak`, authored on Sikera Ušum's interior rule alone. Ch. 15.

### OS. A floor scoped to one source never met a periodic tick — **fixed** (#239, live)

**Reached: SC.2.** Sunflower's Curse (`DamageFloor`, defId curse) was read at stage 16 of the damage pipeline, keyed on
the attack; a Curse tick is a bare periodic damage intent and never entered it. `scheduler.mjs#flooredTick` holds a
tick to the Unit's floors for its effect: *"Foreigner takes 59 from Curse"* from 60. Ch. 15.

### OT. A Turn's periodic damage was said nowhere — **fixed** (#239, live)

**Reached: CM.1.** Curse ticks at every Turn's end and the periodic card posted at the Round's end only: 125 off two
Servants with no line. The Turn's end posts it too, the effect by its name. Ch. 37.

### OU. A Skill card's rows named True Names to the caster's player — **fixed** (#239, live)

**Reached: HG.** *"Karna: Def Dwn · Proto Gil: Def Dwn (C)"* to Van Gogh's player. `postCard` prefixed each row with
`recipient?.name`, reasoned shown only to the recipient's controllers; `skillEffectsFor` shows every row to the
caster's controllers too, and #235 had marked the stat row safe on the same reason. Both say `shownName`; the guard
reads `recipient`. Two tests that asserted the True Name assert the public one. Ch. 30.

### OV. The Evade rung spent no use of an automatic evasion — **fixed** (#239, live)

**Reached: HG.a1; every count-limited Evade or Dodge (Mannanán's, Pollux's).** Het Gele Huis's *"Evade … 1 time"*
evaded Asterios and kept its use: the plain rung takes a plan's `AutoSucceed` and spent nothing; only the
reaction-ability path (Trofa) did. `rollEvade` returns `spends` and the rung consumes it. Ch. 21, Appendix A.

### OW. Terror's flat chance met resistance — **fixed** (#239, live)

**Reached: DS.terror.stun.** *"Lancer: Stun: resisted, rolled 74 vs 45%"*: since #191 an action's die is decided at the
landing, and Terror's file still reasoned that nothing stood between its 60 and the roll. It states
`bypassChanceModifiers`, Queen's Poison's flag. Appendix A.

### OX. A moved effect rolled as a new infliction — **fixed** (#239, test)

**Reached: SL.pull.apply.** Shadow of Longing's arrival went through the landing door at 100% less Van Gogh's own 60
(her two resistances), once for every stage gathered, after the others' Curse was already removed: 40% to keep any of
it. A transfer arrives with `bypassChanceModifiers` (reading 6b). Found reading the path for reading 6; pressed live
after the fix (four stages through her 60%). Ch. 15.

### OZ. Def Dwn (A) and (C) drained per hit, and "successful" meant three things — **ruled and built** (#239 reading 3)

**Reached: HG.e2.agi, YH.e2.agi; every Def Dwn (A) and (C), Alpi, the 'Gogh' buff.** The drains hung from
`damageTaken`, once per hit and never on an Instakill that skipped the damage; Alpi counted a completely negated Attack.
Ruled 2026-10-17 for all of them: one test, `riders.mjs#successfullyAttacked` (hit, not hurt, plus the Instakill's skip;
not a complete negation or a concealment coin); Def Dwn (A) and (C) drain once per Attack on `attackReceived`, whatever
their sheet's wording. Overedge's two swings drained 2 and drain 1 (`def-dwn-239-arena.test.mjs`). Ch. 21, Appendix E.

### OY. A revival named its effect by its id — **fixed** (#239, live)

**Reached: IN.1.revive.** *"Foreigner is defeated and revived by guts"*. The revival card names an effect source by
the effect's name, as the Turn's card does (§46.4-ON).

### PA. The Master Essences were a seam with nothing behind it — **ruled and built** (#241 readings 1 to 13)

**Reached: every `ME.*`, `HR.*` and `E.*` Clause.** `MasterData.essences` was a set nothing wrote, the
`master-essences` pack had no source, `np-gate.mjs#ESSENCE_SHIFT` named four Essences nobody could hold, and under the
default `masterMode` every Master was Rankless. Built: thirty-five Essences in `packs/_source/master-essences/`; the
wizard drafts one per container under the Faction's limits (`rules/master-essence.mjs#fitsLimits`, a custom war's own);
the Master holds the Item and its Rank; its Servant holds a copy (`engine/master-essence.mjs`), made and removed by one
hook on `masterId` and `defeated`, so the Essence follows the Contract and ends with the Master. The one-use Essences are
commands, spent through the Command Spell path at no Command Spell. Ch. 31, Ch. 32, Ch. 33.

### PB. A High Rank Master's +1◈ Sustainability never reached a Free clock — **fixed** (#241 reading 4, live)

**Reached: HR.sus, NM.hr.** The board added +1 TURN while the Master lived (`snapshot.mjs#annotateMasterRank`), and a
Servant's clock only counts once its Master is dead. Now `relationships.mjs#onMasterDefeated` adds a Round of Turns to
the clock the death starts, netted with Mad Enhancement's −2◈ in one write. Live: Scáthach 6 → 9, the Normal Archer 15
→ 18. Ch. 32.

### PC. A Free Servant's Noble Phantasm cost a third of its price — **fixed** (#241, live)

**Reached: SU.np.** Appendix B's table is ◈ (*"EX 6◈ ... E 1◈"*), the clock it is charged against is Turns, and
`npCostAt` charged the bare number. Now ◈ × `turnsPerRound`. Free test subjects stand with a long clock
(`test/helpers/subject.mjs`), since most tests are about something else. Ch. 32, Appendix B.

### PD. The window before an attack was never on a card — **fixed** (#241, live)

**Reached: E.heavensFeel and kin; Damage Up and Noble Phantasm Max as well.** A declaration is driven `declare →
missCheck` before its card is rendered, so `beforeAttack` never sat on one and every command timed to it was offered by
the rules and by nothing on screen. The damage commands were offered on the card's first rung (`timing.states:
[react]`), until the declaration window took them (§46.4-PO). Noble Phantasm Max now asks `attackIsNP`: it was offered
on every attack. Ch. 33.

### PE. A spend on a card asked its requirements without the card's attack — **fixed** (#241, live)

**Reached: E.heavensFeel.use.** `processOffers` asked with the Process's rung and attack; `spendCommandSpell` asked
with the click's payload, which carries neither. Heaven's Feel was refused *"attackIsNP"* from the button just offered,
and Damage Up's `attackIsNotNP` passed on a Noble Phantasm. The spend reads its card's Process first. Ch. 33.

### PF. A card offered every Master's commands — **ruled and fixed** (#241, the user, live)

**Reached: every card.** Seven unnamed "Half Heal", "Full Heal" and "Cure Servant" buttons on Pollux's Noble Phantasm:
`processOffers` walked every live Master on the board. Ruled 2026-10-17: a Master offers on a card only when it is in a
Contract with a Unit of that Process, or in it itself; it is the Master–Servant relationship, never the player. #204's
naming stands. Ch. 33.

### PG. A player's Contract attempt ran on the player's client — **fixed** (#241, live)

**Reached: CT.fr.ally, CT.cs.** The dialog called `attemptContract` where it was pressed; its batch writes the match log
on the Combat, which only the GM may: *"User Player1 lacks permission to update Combat"*, and the dialog said nothing.
Now the `attemptContract` socket operation, run on the GM, authorized for the contractor's owner. Ch. 32.

### PH. A Master collected its own Essence's rules — **fixed** (#241, live)

**Reached: ME.bind.** *"Dmg Up Pendant"* in the breakdown of its Master's own Magic Crest: `contributionsOf` and the
document's `ruleElements` collect every Item a Unit holds. An Essence contributes only as a Servant's copy. Ch. 08.

### PI. The Magic Crest was read as an NP alone, and Silence let it through — **fixed** (#241 reading 14, live)

**Reached: MC.spell.** The Seal gate asked one action per ability, and `categorizedAsNP` answered `np` before `isSpell`
was asked. `costs.mjs#preventionActionsFor` returns every action an ability is; Silence and NP Seal each refuse the
Crest. Ch. 19.

### PJ. The Underpower coin was said only on Tails — **fixed** (#241, live)

**Reached: MC.under.** A Master's attack on a Servant flipped the coin and kept no record unless it halved the damage.
The flip is stamped on the result and the card prints it either way, as Overpower's (#174). Ch. 32.

### PK. The Normal ruleset paid the Advanced Contract rules — **ruled and built** (#241 reading 15, live)

**Reached: NC.tax, NC.ban, NC.np, NC.np.a, NC.np.b.** The tax was 25 flat in every ruleset (`multiServantRule`: Normal
is 20 per additional Servant, the ban at 20), and a Free Normal Servant paid the Advanced Rank table. Now every Normal
NP states `freeServantCost` (`disappear`, or `sustainability` 2◈ for the Archer's and Caster's NP (a)), and
`attack.mjs#freeServantAftermath` takes a Servant that paid with itself off the board as its Combat Phase ends, with a
line. Found live: the aftermath read the Phase's messages as Processes and found nobody. Ch. 32.

### PL. Kill Humans could not be spent, and its Contract half was read by nothing — **ruled and built** (#241 reading 16, live)

**Reached: CT.kh.** Authored at a `validationFailure` window nothing offered, with an `overridesValidation` and a
`permanentConsequence` nothing read. Now an own-Turn command that lays the `killHumans` mark, its Master the source:
the mark lets a Good Servant kill Civilians, a spend that leaves the Servant Unbound frees it with a line
(`io.spendCommandSpells`), and `canAttemptContract` and a Conquest refuse its old Master. Ch. 33, Ch. 32.

### PM. An Unbound Servant could never be contracted — **fixed** (#241, live)

**Reached: CT.ub.ally, CT.ub.roll.** Unbound is derived from its Master's pools and never stored
(`cs-namespacing.mjs#isUnbound`); `contract.mjs` read the stored word, which says "contracted", and the dialog
answered *"Already contracted"* for every Master. The board now derives `unbound` (`snapshot.mjs#annotateMasterRank`),
and the Contract rule and the dialog read it; the dialog no longer labels an Unbound Servant "contracted". Not stored as
`contract: "unbound"`, whose readers would price an NP and run a clock as for a Free Servant. Ch. 32.

### PN. A Grand Order war lifted the ban and still charged the tax — **fixed** (#241, live)

**Reached: CT.go.** The Turn-end context never carried `grandOrder` (`scheduler-hooks.mjs`); the Round's did, and the
ban reads the board's. Live, a Master at 25 ordered a second Servant and paid 25 at the Turn's end, left at 0. The tax
now reads the board's `grandOrder`, the one the ban reads (`scheduler.mjs#endTurn`). The test had asked the rule, never
the boundary. Ch. 32.

### PO. A boost bought on one card of an area NP reached one target — **ruled and built** (#241, the user, live)

**Reached: E.heavensFeel and kin, Noble Phantasm Max, Damage Up.** An area NP opens a Combat Process per target, and the
boosts were offered on each defender's card: Heaven's Feel boosted one target of five, and an Essence, one use, could
never cover the rest. Ruled 2026-10-17: one spend boosts every target. I began a first-card offer with the other cards
waiting for it; the user proposed a window of its own after targeting and before the ladder, which Ch. 33's
`beforeAttack` already named and no card had shown. Built: `engine/declaration-window.mjs`, a whispered card held
until Continue, and every Process starts with what it bought. Live: Excalibur over two Masters, Noble Phantasm Max and
Angel's Song bought once, both cards *"Total Damage x3.5"*, 3892 and 3696. Ch. 33.

### PP. A multi-Servant tax left a Master at 0 Health, alive — **ruled and fixed** (#241, live)

**Reached: CT.tax, NC.tax.** The tax is a loss, and only a field's toll asked whether a loss was lethal: a Master at 25
paid 25 and stood at 0, undefeated. Ruled 2026-10-17: it defeats, nobody's kill. The tax's `statDelta` carries
`defeatsAtZero`, and the Turn-end card names the death, which it did not: *"Caster loses 25 Health (Multi-Servant tax).
Caster is defeated."* Ch. 32.

### PQ. A re-Contracted Servant went Free again on what was left of its first clock — **ruled and fixed** (#241, live)

**Reached: SU.clock.** Semiramis's two conquered Scáthachs went Free at her death with 8 and 6 Turns: one had kept
what was left of her first Free period, since nothing reset `sustainabilityRemaining` on a Contract. Ruled 2026-10-17:
the clock restarts once per Master's death. `io.setContract` clears it for a Free or Unbound Servant contracted again,
keeping Hanging Gardens' +2◈ while they stand. Live: the Scáthach at 5 Turns, contracted by Player1's Master of Archer,
read a full 6. Ch. 32.

### PR. An NP met no Invuln at all — **fixed** (#243)

**Reached: PE.invuln.** Ruling reading 11 asked what Penetration does to Invuln's 50% cut against an NP, and there was
no cut: the pipeline's comment said *"the NP halving already happened at stage 15"*, and nothing anywhere read Invuln
against an NP, 300 in, 300 taken. Stage 16 now cuts an NP by 50%, by 25% under Penetration. Reaches Anastasia's
Freezing Summertime and every Invuln. Ch. 22, Appendix A.

### PS. A rung with only "Do nothing" left on it still asked — **fixed** (#243)

**Reached: LG.react, LG.shot.** `pendingPrompt` counted the three standing rungs, never what `forbiddenReactions` left,
so its guard for an unanswerable rung never fired. Kiritsugu's shot, which refuses all three, waited on its defender
to press the one button drawn, and landed after the Attack it answers. Reaches a Knockback's measured damage and every
attack that refuses every reaction. Ch. 23.

### PT. A use granted at another ability's moment met the used ability's own — **ruled and fixed** (#243)

**Reached: LG.spell.** The free Thaumaturgy Spell before the shot was refused on the enemy's Turn it is taken on:
Penetration and Familiars by `notOwnTurn` (#160), Reinforcement by `windowOnly` (#208 reading 8). Ruled: the trigger is
the Spell's moment (reading 9). `useSkill({anyMoment})`, set by the engine only. Ch. 17.

### PU. What a free reaction made answerable was never offered — **ruled and built** (#243)

**Reached: SG.ally, LG.trigger.** A rung's offers are decided at the declaration, so a Decoy given at the rung never
added the shot on that Attack. Ruled: it does (reading 6). After a free reaction the offers are asked again and only
the never-offered are added; Trofa still cannot follow Argos. Ch. 23.

### PV. A reaction could land only on the Unit in peril — **ruled and built** (#243)

**Reached: SG.ally, SG.who.** Scapegoat is used *"when an allied Unit within 2 is Attacked"* and *"on an allied Unit
within a 2 panel area"*: any of them (reading 5), himself included (reading 4). `timing.aimedAt: chosen` asks its
player, through `legalSkillTargets`, the reader the use passes. Ch. 23.

### PW. A rider the sheet gates on hurt rode a hit for 0 — **ruled and built** (#243)

**Reached: MB.ik.gate.** Mystery Bisection's Instakill comes *"if damage was dealt"*; since §46.4-LI riders land on a
hit, so a Block to 0 rolled it, and the test that said no gate was needed asserted an absent key. `requiresDamage` on
an `applyEffects` phase (reading 15); the mark keeps the hit (16). Ch. 17.

### PX. A shot stayed on the rung, and its victim kept its Attack — **ruled and fixed** (#243)

**Reached: LG.shot.** An attacking reaction left its offer on the rung, pressable again; one per Attack now (reading
8). It lands *"instantly"*: an attacker it defeats loses that Attack on every Process still open, said on the board
(*"falls before its Attack lands"*, reading 7). Ch. 23.

### PY. A clamped restore that named a pool wrote nothing — **fixed** (#243, live)

**Reached: LA.luck.** Player1 pressed Lethal Gunfire Suppression at Luck 19/22 and the card read *"Luck 19 (no
change)"*: the content named `luck`, the pool, and a clamped change passed its key raw to `statDelta`, which added 4 to
`{value, max}` in silence. The clamped change goes through `resourcePathFor`, as the unclamped one did; `adjustStat`
refuses a path that is not a number out loud; a test walks every clamped restore in the content. Ch. 17.

### PZ. A handler named an element as its action, and did nothing — **fixed** (#243, live)

**Reached: MC.ext.** Magecraft's `then:` named `DurationExtension`, a standing element; the scheduler runs
`ExtendEffect` and logged "unhandledAction", so Suppression kept 1◈ after a Spell. `scheduler.mjs` exports
`ACTION_KINDS`, and a test walks every `OnEvent` in the content against it. A handler's extension is now a card line
(*"Suppression: 6 → 9 Turns left"*), as its clocks and stats are (#202). Ch. 10.

### QA. A free use was counted by the cap it was free of — **fixed** (#243, live)

**Reached: LG.spell.cap.** The free Spell before the shot was recorded like any use, and the per-Turn category cap
counted it: Reinforcement at the shot's Combat Phase was refused *"categoryUseLimit"*. The Turn record keeps
`categoryExempt`, declared on the DataModel and `TURN_RECORD`, and the cap reads it off. Ch. 17.

### QB. A window offered what its gate refused, and said it was used — **fixed** (#243, live)

**Reached: RE.when.** `abilitiesAtWindow` re-implements the use gates and never asked the category cap; a refused cast
was still announced (*"Assassin uses Thaumaturgy: Reinforcement."*) and carried as a contribution. The window asks
`costs.mjs#categoryLimitFor`, the use gate's own reader; only a use that landed is announced, and no cast is carried.
Ch. 23.

### QC. The Counter rung did not read the attack's own refusals — **fixed** (#243, live)

**Reached: LG.react.** The shot refused Block, Evade and Counter at its declaration, and its card then asked Karna
*"Counter-attack?"*: `counterAvailable` asked the Units and concealment, never the Process's `forbiddenReactions`. It
does now. Reaches every attack that refuses a Counter by its own clause (Fragarach's *"cannot be Blocked"* rides the
same list). Ch. 21.

### QD. Clause 7 of Presence Concealment read only the ability's own targeting — **fixed** (#243, live)

**Reached: PC.7.** Concealed, Kiritsugu used Affection of the Holy Grail, whose Debuff ResDwn reaches *"all Units
within a 2 panel area"* from a phase of its own. `usageSpecFor` projects every phase's targeting (`phaseTargeting`)
and clause 7 reads it; the bar reads *"Presence Concealment forbids this while concealed"*. A Spell a Silence stops
now says so (*"Prevented by Silence"*), as one a Skill Seal stops did. Ch. 30, Ch. 34.

### QE. The forest's Token was written to the root of `system` — **fixed** (#247, test)

**Reached: FO.token.** `resourcePathFor` sends a key the Unit does not hold to the root, and the forest named
`namelessForestTokens`; the test world refused it as a Silent Drop, a live world would have dropped it in silence. The
marker names `resources.namelessForestTokens.value`. Ch. 07.

### QF. A resistance to a status was never subtracted — **fixed** (#247, test)

**Reached: FO.resist.** `chanceContribution` skipped every contribution about a non-debuff, and the forest's marker is
a status. A contribution that names its effect skips the polarity filter. Ch. 15.

### QG. The forest's losses landed past its resistance — **fixed** (#247, retraction)

**Reached: FO.hp, FO.ba, FO.luck.** Six actions, one chance: only the marker's `ApplyEffect` was gated, so a Unit that
resisted lost its Health, Base Attack and Luck anyway. The Token and losses are the marker's `onApply`, paid on every
landing (`onApplyEachLanding`). Ch. 15.

### QH. The Glass Game's clock was read by nothing — **fixed** (#247, retraction)

**Reached: GG.1.when, GG.1.cond, GG.1.reset, GG.1.again.** Its handler rewound everyone within 3 at every Turn end she
heard; `rules/glass-game.mjs#glassGameClock` was tested and never called. `glassGameScript` keeps the clock on her
actor (D1, readings 7, 8). Ch. 42.

### QI. The Jabberwock's guard was never authored — **fixed** (#247, retraction)

**Reached: JW.guard.** The Trump Soldier carried the guard and the Jabberwock's statblock did not. It carries it word for
word (D2). Ch. 31.

### QJ. The Vorpal Blade worked in no hand — **fixed** (#247, retraction)

**Reached: VB.ba, VB.str.** Contributions are collected from an Item only while `equipped`, which nothing writes, and
*"Normal Attacks … use Base Attack (STR)"* was never authored. `worksWhenHeld`, `BaseAttackModifier` with `exceptNP`,
`NormalAttackComponent` (readings 12, 14; D4). Ch. 18, Ch. 22.

### QK. Disable left Block and Evade on the rung — **fixed** (#247, user)

**Reached: PW.disable, PA.rungs.** Two readers of "may this Unit act": `forbiddenReactions` read `ForbidReaction`,
`canAct` read `preventsAction`. Any effect that prevents Acting now forbids all three rungs (readings 4, 17, 18). Ch. 23.

### QL. A killed Jabberwock started no cooldown — **fixed** (#247, retraction)

**Reached: JW.cd, JW.again.** Only the timed departure wrote the summoner's record and started the clock.
`io.mjs#rememberDeparture` runs at both doors (reading 11). Ch. 31.

### QM. A Tale hit a defeated Drake twice — **fixed** (#247, live)

**Reached: TA.area.** A timeout answered a rung a held run was still answering: 699, Drake defeated, then 1070 on the
same Process. One driver per Process (`serialized`); a stale answer does nothing. Ch. 21.

### QN. Alice Eater extended nothing — **fixed** (#247, live)

**Reached: AE.stay.** `applyPhaseEffects` dropped a phase rule with no effect entry, and the board carried no
`expiresAt` to extend. Action rules are dispatched; the projection carries `expiresAt`. Ch. 09, Ch. 17.

### QO. The Jabberwock's stay was never on the board — **fixed** (#247, test)

**Reached: JW.stay.** The summon wrote `system.expiresAt` and the projection never carried it, so the Round's end never
dismissed it. Projected. Ch. 09.

### QP. Alice Eater's card printed the action's key — **fixed** (#247, live)

**Reached: AE.stay.** *"Atk UpDurationDelta"*: the new action row named its kind. It reads *"Stay on the board: 18 →
27 Turns left"*. Ch. 17.

### QQ. The Jabberwock knocked Heracles sideways — **fixed** (#247, live)

**Reached: JW.move.** Moving right onto him sent him up: the default push fans out from the mover's centre. The
statblock carries Kingprotea's `Knockback` `direction: arrival`; re-pressed, he went straight on (reading 10). Ch. 05.

### QR. A summon's card read its world statblock — **fixed** (#247, live)

**Reached: JW.steal.** The lifesteal healed 746 → 936 and the card said *"Health 1500 (no change)"*: an unlinked
token's synthetic actor shares the statblock's id. `board.mjs#unitActor`. Ch. 08.

### QS. A dead Jabberwock was offered a Counter and an Injury Roll — **fixed** (#247, live)

**Reached: JW.cd.** `counterAvailable` and the injury rung read the statblock, alive at 1500. 258 engine reads go
through `unitActor`; a guard refuses a new raw one. Ch. 08.

### QT. Taking or being refused an Item said nothing — **fixed** (#247, live)

**Reached: JW.blade.take, VB.barred.** The grant was logged and read by nobody; a refusal returned nothing, and a
Trump Soldier's refusal shared Nursery's reason. `item-report.mjs`; `notItsKind`. Ch. 18.

### QU. The Blade's blow said nothing of what it took — **fixed** (#247, live)

**Reached: VB.jw.steal, VB.break.** A handler's `itemQuantity` and `suppressRule` printed nothing. `itemLines`,
`suppressionLines`. Ch. 37.

### QV. The Blade's blow still healed the Jabberwock — **fixed** (#247, live)

**Reached: VB.jw.steal.** 905 dealt and *"Health 95 → 773"*: the lifesteal's `damageTaken` ran before the Blade's
`damageStepEnd` removal. Ruled 2026-10-17: the blow that removes the lifesteal heals nothing. The removal is at
`damageStepStart`, the break stays at the end, both on a Normal Attack as the 3× is. Re-pressed: 439 dealt, 1000 → 561,
*"Its lifesteal is removed for good"*. Ch. 18.

### QW. The second Jabberwock's card reported a Blade it rightly did not place — **fixed** (#247, live)

**Reached: JW.blade.** *"vorpal-blade-cache — couldNotPlace"*: a spent `once` phase read as a failure, by content id,
with a raw reason. Skipped; named; worded. Ch. 17.

### QX. The forest left a Master's Base Attack — **fixed** (#247, live)

**Reached: FO.ba.** A Master declared no `baseAttackPenalty`; a summon stored it and nothing subtracted it.
`penalizedBaseAttack` in both models' derived pass; the test world runs it (Ch. 44). Re-pressed: 100/100 → 90/90. Ch. 06.

### QY. The forest's escape and death die said nothing — **fixed** (#247, live)

**Reached: FO.escape, FO.death, FO.death.home.** Both were logged and read by nobody. `postEscape`, `postDeathRoll`.
Ch. 37.

### QZ. The forest rolled on a body — **fixed** (#247, live)

**Reached: FO.who.** *"Berserker: Nameless Forest: resisted, rolled 97 vs 90%"* on Heracles' body. `nearby` leaves
defeated Units out. Ch. 25.

### RA. The Glass Game rewound nothing on the board — **fixed** (#247, live)

**Reached: GG.1.rewind.** No boundary or defeat context carried `history`; every test handed it to the script.
`historyOf(combat)` in all three. Ch. 42.

### RB. A rewind's update was dropped whole — **fixed** (#247, live)

**Reached: GG.1.rewind.** The buffer recorded Ranks, cloned to `{}`, and `"system.parameters": {str: {}, …}` voided the
update, Health with it. `storedParameters`; `io.rewind` writes letters only. Ch. 42.

### RC. A rewind stripped the forest's marker — **fixed** (#247, live)

**Reached: GG.1.nft.** The Token stayed and its marker went, so nothing read the Token. `REWIND_EXCLUDED_EFFECTS`
(reading 6). Ch. 42.

### RD. A rewind cut Van Gogh's Max Health to what was left — **fixed** (#247, live)

**Reached: GG.1.rewind.** 599/1250 → 299/299: a flattened pool was recorded as `{value: n, max: n}`. Each pool's
maximum from the projection, `maxLuck` projected. Ch. 09, Ch. 42.

### RE. A defeated Nursery rolled an Injury — **fixed** (#247, live)

**Reached: GG.2.stay.** Effect 2 wrote her Health back to 350 before the injury rung, which judged defeat by Health
alone. `injuryCheck` asks `defeated`. Ch. 22.

### RF. The forest's escape ladder was counted twice — **fixed** (#247, live)

**Reached: FO.mag.** *"(MAG A −2, namelessForest −2)"*: the marker authored the ladder as `check: luck`
CheckModifiers and the engine added `escapeModifiers`. The marker carries none. Ch. 13.

### RG. Presence Concealment ended with an area Attack's first Process — **fixed** (#249)

**Reached: FF.pc.break.** PC.5 ran as each Process closed, so a defender who answered after the first lost PC's +100%
and its Block/Counter refusal; every concealed area Attack in the roster did it. PC ends when the attacker's last open
Process of the declaration closes (`attack.mjs#siblingStillOpen`). Ch. 21, Ch. 30.

### RH. A Unit granted Presence Concealment was found every time — **fixed** (#249)

**Reached: PCC.6.** Three readers found PC's Rank on the Skill only; `discoverChance` kept its own table and answered
100% without one, the Evade bonus fell back to 4. One reader, `concealmentProfile`, instance first (`EffectData.params`).
Ch. 07, Ch. 30.

### RI. A damage source naming the target read the attacker — **fixed** (#249)

**Reached: YY.dmg.** `stage1Base` sent any `unit` it did not know to the attacker. `unit: target` reads the defender
(`stat: currentHealth`), and the build refuses any other unit. Ch. 22.

### RJ. An Attack Skill's concealment break chance was never rolled — **fixed** (#249)

**Reached: FF.pc.break.** `rollConcealmentBreak` had one caller, the Skill path. `payAbilityPrice` rolls it on use for
a declaration and a Counter; a held roll keeps PC past PC.5 (`keepsConcealment`). Ch. 30.

### RK. Invuln "N times" spent nothing — **fixed** (#249)

**Reached: FB.invuln.times.** A counted Invuln held its charges and the Invuln stage never spent one. A charge goes on
every hit Invuln touches, a halved NP included, none on a pierced one. Appendix A.

### RL. A defeat posted no card — **fixed** (#249)

**Reached: KH.shown.** `io.defeat` logged and drew a skull; the log entry never reached the structured log either.
Every first defeat posts a public card (`engine/defeat-card.mjs`), which a Feigned Defeat shows in its place. Ch. 37.

### RM. A swap's card said nothing happened — **fixed** (#249)

**Reached: KW.continue, live.** Kawarimi's Skill card read *"No effects were applied"* beside the trade line: a swap
lands no effect. The card says *"Two Units trade places."* (`FGT.Skill.Swaps`). Ch. 37.

### RN. A ghost's Skill card told every player — **fixed** (#249)

**Reached: KH.secret, live.** Kirihanasu's own card and a ghost's later Skills posted publicly, naming her. A
Feigned Defeat's Skill cards go to the GM and her owners only (`engine/skill-use.mjs`). Ch. 30.

### RO. An Attack refused out of Range still revealed the ghost — **fixed** (#249)

**Reached: YY.range, live.** Range is refused by `resolveTargets`, after the preflight, and the reveal ran before
both. It now waits for the gates and the aim, then asks both again from where she steps. Ch. 30.

### RP. An ally's area offered Jack his pre-emption — **fixed**

**Reached: DG1.area, live.** *"Attacked by an enemy Unit"*: `offerPreemption` checked his Range only, so Danzō's
Dongyū (Concealment) asked *"Attack first?"* for an allied Jack. A non-enemy attacker is skipped. Ch. 21.

### RQ. PC.5 ended a Presence Concealment the Attack itself landed — **fixed** (#249)

**Reached: reading 41.** Kawarimi into her own Dongyū (Concealment) put its C+ on her, and PC.5 ended it at the
Process's end: it ended the attacker's PC whether or not she held one when she attacked. The spec records
`concealedAtDeclaration`, and PC.5 reads it. Ch. 30.

### RR. A targeting selection's relation was never checked — **fixed** (#253)

**Reached: Doppelganger's first draft, in a test.** `relations: [any]` passed `validate:content` and targeted nobody:
`any` is the scheduler's `nearby` word (Zabaniya's cloud), and the resolver knows `self`, `ally`, `enemy`, `neutral`
and `civilian`. `RELATION_IDS` (`rules/targeting/vocabulary.mjs`) is now checked at build, as `CHOOSER_IDS` was.

### RS. The Good-aligned Civilian rule read `alignment.moral` — **fixed** (#253)

**Reached: reading Yan Qing's alignment predicate.** A Servant's Alignment is `{order, morality}`, and
`resolve.mjs`'s *"Good-aligned Servants will not use an AoE Noble Phantasm with a Civilian in range"* read `moral`, so
it could never trip. Its test built the same invented shape. No content authors the limit yet. Ch. 20.

### RT. The bar read the world's first-Round rule, not the War's — **fixed** (#256)

**Reached: Heracles's first Attack.** War *Heracles Audit* was set up with `noAttackRound: 0`, and every Attack slot
greyed *"no attacks are permitted during the first Round"*: `engine/budget.mjs#affordable` and `#endTurnVerdict`
read `game.settings.get("fgt", "noAttackRound")`, while the preflight read `warRule`. Both read the War now; a sweep
of every `settings.get("fgt", <War Rule>)` found no other. Ch. 34.

### RU. An End Turn warning named the other side's hidden Servants — **fixed** (#256)

**Reached: Red's Round 1.** The gate reads the whole board (#204 reading 8, #206 reading 3), so Blue's owed choices
blocked Red's Turn, and Red's player read *"Scáthach must pick the two Skills Wisdom of Dún Scáith copies"* and
*"Karna must choose which effect a Skill starts with"*. `apps/hud/turn-panel.mjs#forViewer` (now `engine/end-turn.mjs#unmetFor`) names a Unit the viewer
does not own as every card does and leaves the Skill out (`FGT.HUD.UnmetOther`). Ch. 34.

### RV. The copy offer listed the board the GM was looking at — **fixed** (#256)

**Reached: Scáthach's Wisdom of Dún Scáith at the War's build.** The GM was on another scene, and the offer read
*"Nothing on the field can be copied"* over a pool of three Servants. `engine/copy.mjs#offerCopies` returns no list for
a copier not on the canvas's board, the dialog says to open the War's scene, and `canvasReady` redraws it. Ch. 17.

### RW. Every prompt on a card ran on the card's first prompt's clock — **fixed** (#256)

**Reached: Karna's Counter against Heracles.** Offered (`counter: {available: true}`) and declined unseen three
times: `promptStartedAt` was stamped once per card, at the reaction, and never moved, so a Counter reached after two
15 s Command Spell windows had expired before it was drawn. The `updateChatMessage` hook re-armed the timer "because
the old deadline is meaningless" and re-read the same stamp. The clock is keyed to its prompt now
(`engine/await-timeout.mjs#promptKey`). Every later prompt on a card was exposed: a Counter, a Lucky Hit, an Injury's
Command Spell offer. Ch. 23.

### RX. A crossing in the Turn of the activation reopened Battle Continuation — **fixed** (#256)

**Reached: BC.p2.half.** *"Restored back to above half … at least once since the last activation"* compared a
crossing's tick with the activation's, and a Unit above half that fell and came back in one Turn had both at the same
tick: the gate read open with no restore. `engine/io.mjs#recordUse` wipes the mark when the ability fires. Rho Aias
asks the same question and is covered by the same write. Ch. 06.

### RY. A mode that never comes off stayed off after a Command Spell — **fixed** (#256)

**Reached: ME.cs.re.** The lapse back on is `reconcileForcedModes`, which re-arms a mode held by a compulsion or a
`ForceMode`; a `cannotDeactivate` mode has neither, so Heracles's Mad Enhancement stayed off for good after its 1◈
(Bravery live with it). `rules/modes.mjs#lapsedConstantModes` re-arms one a suspension switched off, with a card.
Ch. 24.

### RZ. A counted revival's spend, its dice and its failure were said nowhere — **fixed** (#256)

**Reached: God Hand's cascade and its last use.** The revival card read only the Health: a cascade that burned two of
eleven said nothing of it, and an attempt that fell short (charges spent, *"and so on"* is an attempt) posted no
line at all. The `revive` entry carries the dice and what a counted source has left; a failed one is `reviveFailed`
with the damage left over (`engine/revival-report.mjs`). Ch. 37.

### SA. A class the sheet never printed was filled in as Caster, and read as one — **ruled and fixed** (#258)

**Reached: SB.class.** *Anastasia & Viy* prints no class; the build gave her `servantClasses: [caster]` as *"what her
opponents would call her"*, and four readers took the label for the class: she could contract enemy Servants and
inherit a Contract by killing a Master (`rules/contract.mjs`), was `Magus`, and gave her Master the Caster's ZON base.
Ruled an **Archer**, her sheet the summer form of the Caster's (*Copia de Anastasia.md*), and renamed *Anastasia
(Summer)*, ids `anastasia-summer-*` (readings 1, 9). Region Russia alone (reading 2). Appendix D §D.27.

### SB. Crit Up (Viy) asked what an attack counts as, not what it adds up — **fixed** (#258)

**Reached: SE.2.mix.** *"Crit Chance of Attacks which use Base Attack (MAG)"* read `attack:component:mag`; her ranged
Normal Attack is BA(STR) plus 10% of BA(MAG) and counts as STR, so it never got the 50 its comments promised. The
crit coin is flipped before the pipeline's stage 1 derives `attack:usesBase:`, so the fix is one helper both read
(`rules/damage/pipeline.mjs#usesBaseOptions`). Reading 3. Ch. 11.

### SC. Soaked froze nobody: its Freeze only raised a chance the Attack carried, and `damageTaken` had no dice — **fixed** (#258)

**Reached: SK.a.** *"A 25% chance of being inflicted with Freeze, additive to any Freeze chance the Attack might
have"* was an incoming −25 on Freeze alone, and none of her Ice Attacks inflicts Freeze. Reading 4 makes the 25 a roll
of its own on an Ice Attack that dealt damage and carries none: a `damageTaken` handler, inflicted by the attacker
(`inflictedBy: victim`), asking `attack:inflicts:freeze` (new). `damageTaken` fired its handlers on `rolls: {}`, so a
chance hung there never fired; its chances are now rolled and filed as `damageDealt`'s. Ch. 11, 15, App. E.

### SD. Watermelon's sure hit reached every Attack in the band — **fixed** (#258)

**Reached: WM.p.kind.** *"When Anastasia performs a Normal Attack at a Range of 1 to 2 while inflicted with Blind"*:
all four rules read `[self:effect:blind, attack:range:lte:2]`, so her Blind Ice Bucket Challenge skipped its Miss check
and took Ignore Def and Pierce. Each now asks `attack:kind:normal`; re-pressed after the rebuild, the Skill rolled
its Miss check (87 against 80). Ch. 21.

### SE. Skill Seal stopped every Normal Attack — **fixed** (#258)

**Reached: SN.seal.** Snegleta's Skill Seal on Karna refused his Normal Attack: *"Cannot use this ability:
Prevented"*. A Normal Attack is the one press with no Item, and `rules/costs.mjs#preventionActionsFor(null)` fell to
its default, `skill`. No ability is now an `attack`: Seal and Disable stop it, Skill Seal does not. Ch. 19.

### SF. A broken Freeze stayed on, and Fire on it landed the attack's effects — **fixed** (#258)

**Reached: SK.b.frz.** The pipeline raises `removeFreeze` (Fire at stage 0, 150 or more at stage 16) and no engine
file read it: Barrel Bombing on a Soaked, Frozen Asterios was *"negated by Freeze broken by Fire — 0"*, consumed the
Soaked, and left the Freeze with a Burn beside it. `engine/attack.mjs#frozenBrokenBy` removes it (Crystalfreeze too at
150 or more), and a Fire hit on Freeze lands none of the attack's own effects, *"no damage or effects"*; its
`damageTaken` still runs, so Soaked is used up (design R2). Ch. 22, App. A.

### SG. Blind's and Slow's Evade penalties counted twice — **fixed** (#258)

**Reached: WM.p.own.** `engine/attack.mjs#evadeModifiers` added Slow's +2 and Blind's +3 by hand; `slow.yml` and
`blind.yml` author the same, reaching the roll through the check plan: *"Blind 3"* and *"blind 3"* on one Evade, and
Blind's Eye of the Mind and Clairvoyance exemptions never touched the hand-written copy. The two lines are gone;
Immobilize, which authors none, stays. Ch. 23.

### SH. A rule about the phase was asked before the board knew it — **fixed** (#258)

**Reached: SK.c.** Soaked's *"removed at the end of a Day Round"* was dropped at collection: `self:phase:` is a board
annotation written after the rules are collected, and was not a deferred prefix. Round 1 (Day) ended with Soaked on.
`self:phase:` is deferred beside `self:inHomeBase`; Round 2 (Night) kept it, Round 3 (Day) dried it. Ch. 10.

### SI. A removal said nothing on the card — **fixed** (#258)

**Reached: FS.2, SK.b.rm, SK.c.** Rule Breaker's removal went through `applyBatch` and returned no line, so the buffs
Anastasia's BuffRemoval ResUp held were invisible; and a `RemoveEffect` an event rule wrote (Soaked dried, used up by
Fire; Webbed broken; a Curse spent) reached no card. The removal phase lines each effect removed or held (*"Atk Up:
resisted, rolled 7 vs 0%"*), and `engine/applier.mjs#removalLines` lines a rule's removal (*"Soaked: removed"*). Ch. 37.

### SJ. A rider's die read against its raw chance — **fixed** (#258)

**Reached: RS, FC.inf.** Rock Snowball's 10% is 15% under Fae Contract: a die of 20 read *"against 10%: missed"*
beside *"Bleed: resisted, rolled 20 vs 15%"*, and 11 to 15 would have read "missed" on a card that applied the Bleed.
`chanceRecords` takes the landing's own row as the verdict, and names an effect's handler by its display name. Ch. 37.

### SK. A Servant that holds a Contract dropped its side of it — **fixed** (#258)

**Reached: Rule Breaker, in the test world.** #193 let a Servant be a Master (`commandSpellsPerServant`) and not
`servantIds`, so `setContract` wrote Medea's roster to a field Foundry silently dropped. Declared on the Servant. Ch. 07.

### SL. Conquest took a Servant Independent Action forbids — **ruled and fixed** (#258 reading 12)

**Reached: IA.3.** Medea's Rule Breaker gave Anastasia's Contract to Medea, past Independent Action EX's *"Cannot be
contracted by enemy Casters and Masters"*. Ruled: right as built; Independent Action is meant against the normal
Contract option, or Conquest. Conquest never asked it: `rules/contract.mjs#conquestContract` claimed every Servant of
the dead Master. An EX or A+ Servant is now left out and goes Free, and the card says *"No Conquest: Archer's
Independent Action refuses Caster's side, and Archer is Free."* Ch. 32.

### TA. A flat bonus against an Attribute was not "extra damage" to it — **fixed** (#260)

**Reached: HO.split.vs.** A Horror defeated *"with an Attack that deals extra damage to 'Dark' Units"* does not split.
Arturia's Excalibur passive (*"50 if the DU has the 'Dark' Attribute"*) is one, and `attack:vsAttribute:dark` never
held: `rules/options.mjs` reads modifiers whose `direction` is `dealt`, and `FlatDamage` stated none. It does now;
live, the Horror she defeated did not split. Ch. 10, 11.

### TB. Skill Seal claimed to end a mode its sheet says never ends — **fixed; ruled 2026-10-21** (#260)

**Reached: WR.me.seal, staging it on Heracles.** Revised Mad Enhancement clause 7 ends the mode on Skill Seal;
Heracles's sheet prints *"Constantly Active. Cannot be deactivated."* and `io.setMode` refuses every forced switch on
him. The seal reader would have carded an end that never happens. `engine/seal-ends.mjs#sealVerdicts` holds a
`cannotDeactivate` mode with its own line. **Ruled 2026-10-21: his sheet wins.** A mode that *"cannot be
deactivated"* holds against every forced end, Revised clause 7 and the Master's-Health end alike; a Command Spell is
his one way out, as his sheet prints. Ch. 24.

### TC. A Spell made as a Counter left no Cooldown — **fixed** (#260)

**Reached: HO.counter.** Summoning: Horrors answered Heracles's Attack and two Horrors came, and the Spell stood off
Cooldown: `runCounter` pays the price before the phases, and a `perUnit` clock priced at a count of 0 is none.
`resolveWithoutProcess` sets it once the count exists (cooldown 4, live). Ch. 21.

### TD. The card's Counter button read as the way to choose one — **fixed** (#260)

**Reached: HO.counter.** The button sends the rung's `counter` event with no ability, a Normal Attack Counter, and
read only *"Counter"* while the bar glowed with the abilities that answer one. It reads *"Counter with a Normal
Attack"*, and its hint sends an ability to the bar. Found by pressing it twice expecting the choice. Ch. 21.

### TE. His summons left the board with no line — **fixed** (#260)

**Reached: HO.leave, EH.leave.** `leavesWithSummoner` summons were dismissed at his defeat with a log entry only.
`defeat-card.mjs#postLeftWithSummonerCard`: *"2 × Horror, Elder Horror leave the field with Saber."* Ch. 31.

### TF. A Master's death said nothing of its Servants — **fixed** (#260)

**Reached: ME.5.lock, ME.5.stn, WR.me.rev, WR.me.cls.** Freed, the clock, Mad Enhancement's clause 5 and the
modes held were writes and log entries; the table read *"No Conquest"*. One card after the defeat and Conquest cards:
*"Saber is Free, with 9 Turn(s) of Sustainability left. … Mad Enhancement was Active when its Master fell: it cannot
be deactivated, and Saber's Sustainability falls 1 more Turn at the end of every Turn."* Classic says the 2◈. Ch. 32.

### TG. A word set outright read as 0 on the sheet — **fixed** (#260)

**Reached: ME.align.** *"alignment.order 0 — Gilles de Rais (Saber)"* under *"NEUTRAL EVIL"*: the derived pass learned
`set`, the sheet's `rankAmount` did not. It reads *"→ neutral"*. Ch. 08.

### TH. An effect's id named its row on the damage card — **fixed** (#260)

**Reached: HM.m4.horrors.** *"Dmg Boost dmgBoostGilles +30"* on his Horror's card. Effect instances are named by their
ids; renaming them broke 14 tests, because a contribution's `source` is an identity (rolls key on it, and two
definitions share *S.Crit Up*). `rules/explain.mjs` maps the id to its name at display. Ch. 37.

### TI. A refusal named nothing it waited on — **fixed** (#260)

**Reached: HO.book, EH.book.** *"An ability it depends on is still cooling."* The refusal names it: *"Not while
Prelati's Spellbook: … is on Cooldown."* Ch. 17.

### TJ. A phase's missed die printed its kind — **fixed** (#260)

**Reached: PE.roll.** Prelati's Encouragement's die that missed read *"chance"* on the card. The phase says
*"missed"*, with the die. Ch. 17.

### UA. Van Gogh held no Class — **fixed** (#323)

**Reached: PS.a.1.** The Spellbook cut her De Sterrennacht 9 → 7, the ½◈ of a non-Foreigner: she stated
`classContainer: foreigner` and no `servantClasses`, the list every Class reader asks. The test had built its
Foreigner with the list written in. Drake and Kiritsugu state none either: open. Ch. 45.

### UB. A known NP rolled again, and the miss denied it — **fixed** (#323)

**Reached: AA.learn.** Learned on a 9, the next use whispered *"does not learn"* on a 64. A Notebook that holds the NP
now rolls nothing. Ch. 30.

### UC. An outcome was said before its die — **fixed** (#323)

**Reached: PS.f.eh.** *"5 of 5 Elder Horror appear"* came above *"rolls 56 against 10%"*. A log batch's lines are
posted first, then the summons, splits and forms they bring. Ch. 31.

### UD. A gate reason showed as its key — **fixed** (#323)

**Reached: GH.storm.** *"— forbidCreating"* on the bar. The use gate's own reasons now have strings, and the i18n guard
scans them. Ch. 44.

### UE. A form kept a derived Attribute — **fixed** (#323)

**Reached: GH.attr.** The Gigantic Horror read Magus beside Dark, Large, Outsider, from his Caster Class; his passives'
gate never saw the form at all. One reader, `snapshot.mjs#attributesOf`. Ch. 24.

### UF. A Command Spell's refusal named nothing — **fixed** (#323)

**Reached: GH.cs.** *"No Command Spell can be spent now."* The bar says the one reason: *"Command Spells have no effect
on this Servant."* Ch. 24.

### UG. "When it Attacks" bound its Skills, and narrowed its area — **fixed** (#323)

**Reached: GH.eg, GH.near.** His Evil Gaze was refused, every enemy *"compelled to attack another unit"*; his 3×3 kept
the nearest alone, and took enemies only, so his own Horror could never be Attacked. `attacksOnly`,
`areaMustInclude` and the form's `normalAttack.relations`. Ch. 24.

### UH. A form hid the Spellbook its Spells read — **fixed** (#323)

**Reached: GH.spells.** Whole and resting, the Spellbook still refused the Spells `abilityAllows`: the form had
dropped it from the abilities the gate reads. `formDropped`. Ch. 17.

### UI. The roster's sync gave a GM form's summons back — **fixed** (#323)

**Reached: GH.ctrl.** Four Horrors summoned in the GM's slot came out Owner for Player1. `syncOne` asks
`gmControlled`. Ch. 24.

### UJ. A Range grew on the Round's last moment — **fixed** (#323)

**Reached: GH.grow.** Nemo stood beside him all Round 25 and was moved off in the GM's slot; the Range grew. Every
Turn's end with a Unit in reach marks the Round. Ch. 25.

### UK. The GM side's pool never refilled — **fixed** (#323)

**Reached: GH.turn.** *"Servant attacks exhausted (2/2)"* three Rounds after his two Attacks. The GM's slot resets the
`gm` side's pool. Ch. 25.

### UL. A transformation was said as a revival with Health — **fixed** (#323)

**Reached: PS.f.gh.** *"revived by … Gigantic Horror, with 500 Health"* over a form at 2000. *"does not fall: … takes
over instead."* Ch. 45.

### UM. A reload reset the stamp that lets a summon outlive its summoner — **fixed** (#323)

**Reached: PS.f.eh, GH.final.** His final defeat took the five Elder Horrors that had outlived his first: the content
sync put the pack's `leavesWithSummoner: true` back. Seeded, then the world's. Ch. 31.

### UN. Summons left the dimension their summoner stood in — **fixed** (#323)

**Reached: GH.storm.eh.** He fell inside the Storm Border and his Elder Horrors appeared on the ground Level. A
summoner in a pocket dimension summons onto its own Level. Ch. 31.

---

---

## 46.5 The per-Servant checklist

§46.1's procedure is the *order*; this is the list of things to have looked at while running it.
Run all of it. An item that is obviously inapplicable is still an item you looked at.

**Statblock**
- [ ] Parameters, Base Health, MOV, Range/targets, Base Attack, Sustainability, alignment, region, attributes all match the sheet.
- [ ] Base Health derives from the END table; a sheet figure that disagrees is the table's to win only where the rulebook says so (§46.6).
- [ ] Attributes carry nothing the sheet does not list — and nothing granted twice (an attribute in the base list *and* from a class skill).

**Per ability**
- [ ] Every clause of the description has an element, and every element has a reader that is reached.
- [ ] Rank-table values match the figures the sheet prints for **this Servant's rank**, including the `[normal, vsNP]` pairs.
- [ ] Cooldowns, durations and counts parse to the right number of Turns (`◈` arithmetic, including the `±⅓◈` forms).
- [ ] Anything the sheet does **not** state a number for inherits from the unit rather than freezing a literal (§46.3, "absolute where the sheet is silent").
- [ ] Timing window is the one the sheet describes — a reaction is offered on the ladder, not only on the owner's Turn.
- [ ] Riders fire on the condition the sheet names, not on a proxy (`damageDealt` is "a hit that landed", which is not "inflicts").

**Class skills**
- [ ] The shared template's clauses **all** appear on this sheet. If not, §46.4-C is the pattern.
- [ ] A slug the template states by hand still matches what predicates name (camelCase, not the kebab-case id).

**On the board**
- [ ] Imported fresh from the compiled pack, in a match, with **one** GM connection.
- [ ] Every ability pressed through the interface; refusals read and understood rather than worked around.
- [ ] The sheet's own numbers checked after each press — the counters, the cost lines, the modifier provenance list.
- [ ] Chat card and audit log agree with the sheet. A disagreement between them is §46.3's "gate and display" shape.

---

## 46.6 Not defects

Recorded so they are not filed again.

- **Rho Aias keeps absorbing for the rest of the Turn it was raised in.** Reported as §46.4-U and
  retracted. `shield.mjs#barrierOn` reads the defender's **effect instances** for one whose
  definition carries `absorbs` — so the barrier exists exactly while the `rhoAias` effect does, and
  that effect is applied for **⅓◈**. A second Noble Phantasm inside the same Turn meets the same
  standing barrier, which is what the duration is for; and a second *raising* of it is declined by
  the recovery clause, which is what that clause is for. Two correct behaviours read as one defect.
  Settled by letting the clock run: `expiry: 11`, gone by tick 12, and the next Noble Phantasm left
  the pool untouched at 275.

- **Max Health is derived from END and the table beats the sheet**, as Base Attack's does. This was
  raised by the Asterios audit as an open question — his sheet prints 1500 where END A++ derives
  1700 — and **settled by the game's author: it is overridden.** `domain/health.mjs#maxHealthFor`.
  Four sheets disagree and every one disagrees downward: Asterios, Castor and Pollux print 1500
  against 1700, Penthesilea 1250 against 1350. The authored figure survives only where there is no
  parameter to derive from, which is summons and platforms.

- **An authored `baseAttack` is overwritten by the STR/MAG table.** Deliberate, and
  `domain/base-attack.mjs` quotes the rulebook doing it: *"If you find a value of Base attack that
  differs from this calculation choose the value of this table instead of what is on the character
  sheet."* Three of the eleven authored sheets disagree with the table; the table wins.
- **The revival chain tries only the best available source.** If Undying fires, fails and is spent,
  God Hand's eleven charges are not consulted. That matches Ch. 45's own pseudocode exactly. It is a
  reading of the sheet's priority list, not an oversight — but it is a *reading*, and it is the
  kind of thing to put to the game's author rather than to re-derive per Servant.
- **Overkill is subtracted only by God Hand.** *Corrected (#172):* this bullet used to read
  *"subtracted from every revival source"*, on the reasoning that `rules/revival.mjs` generalised
  God Hand's clause. Nothing but God Hand's text states it, and the generalisation left a Guts 10
  Servant dead to a 167 overkill. Only a `cascading` source carries the excess now; Ch. 10 records it.

---

## 46.8 Asterios — what was his own

**Re-audited 2026-09-17 under the clause scheme**, clause by clause, against the list his tracker
issue carries: 30 Clauses across five Abilities plus the statblock, every one taken to `Pressed` or
`Observed`. The first audit of him (2026-09-16, below) predates the evidence levels and found four
defects; this one found **seven more**, and only one of the seven was his.

That ratio is the programme working. Of the seven, six are general — §46.4-AO, AP, AQ, AR, AS, AT,
AU and AV — and reach every war, every bounded field, all six Mad Enhancement bearers, every mode
carrying a lockout, and two shipped effects. Asterios found them because his kit stands on all of
those at once.

**The board.** Built with `commitWar` on a neutral Region, 15×15, one GM connection, all three
Servants imported fresh from the compiled pack by the summon path. He arrived at Max Health
**1700** — his sheet prints 1500 and the END table wins (§46.6) — with Agility and Luck rolled by
`servantSetupPlan`, and BA(STR) 170 / BA(MAG) 125 exactly as printed. A second war on Greece
supplied clause `CL.geom`'s other half and, incidentally, the Region defect that opens the register.

**What the clauses cost to press.** The two that fought hardest were the ones with no control of
their own: `ME.5` needed a Master killed with the mode active, and `CL.8` needed Asterios himself
defeated with a field standing — both scheduler-fired, both satisfied at `Pressed (engine)` under
ADR 0004. The escape ladder was the most expensive by wall-clock: one attempt per Turn, because the
gate wants movement left and only a Turn restores it, which is the clause rather than a workaround.
It measured **20% → 25% → 30% → 35% → 40%**, +5% per failure exactly, each failure relocating the
escapee to a different random interior panel.

**Two things this audit could not settle by pressing.** `NM.p` — *"the source of Asterios' inhuman
STR and END"* — states no mechanic at all; its one mechanical consequence is the `physical` copy
exclusion, which refuses where Avyssos of Labrys allows on the same Servant. And `AL.3`'s 10% is a
die: the rider is proved to fire on every landed Normal Attack and, once §46.4-AU let its chance
resolve, to inflict Bleed for 1◈ on the victim — but the 10% itself did not come up in the attacks
made here, and was pressed with the chance staged instead.

### The findings that were his

- **A Region override moved his Labyrinth and not the area that debuffs it** (§46.4-AV). The only
  finding of the seven that belongs to Asterios alone, because his is the only content carrying a
  `regionSizeOverride` — and it is the clause that gives him his home ground.

### From the first audit, 2026-09-16

The statblock, all seven clauses of Mad Enhancement, Natural Monster, Avyssos of Labrys and eight of
Chaos Labyrinthos's ten clauses held. Measured on a live board: the Labyrinth opened at **81
panels**, Asterios's MOV read **10** inside (4 base, +2 Mad Enhancement, +4 interior), the enemy's
read **5** (7 − 2), the activation debuffs landed, and the Noble Phantasm dealt **0** damage as
*"(Non-damaging)"* requires. All of that still holds; what the re-audit added was that the MOV
numbers were **read** correctly and **spent** wrongly (§46.4-AP), which reading them alone could
never have shown.

Two of his four findings then were general and live in §46.4-H and §46.4-I. The two that were his,
both fixed at the time:

- **The preview promised damage a non-damaging Noble Phantasm would not deal.** The confirmation
  dialog offered *"AT Foe 192 – 264"*; the resolution dealt 0 and the log agreed. `dealsNoDamage`
  was applied in `engine/attack.mjs` when it builds the base spec and **not** by the preview, which
  fell back to the caster's Normal Attack the way the resolver itself used to. The §46.3 shape is
  "the gate and the display disagree", and it is §46.4-A with the sides reversed: there the sheet
  under-promised what the engine allowed, here it over-promised.

  The predicate moved to `rules/ability-use.mjs`, beside `classifyAbility`, because the preview is
  layer 2 and could not reach into the engine to ask. One definition, two readers. **Measured
  live**: the dialog now shows the target with no damage figure at all.

- **Monstrous Strength read *"PASSIVE — ALWAYS IN EFFECT"* on his sheet.** It is *"(Active) Used at
  the start of a Damage Step when performing an Attack"* with a 3◈ Cooldown, and it always **was**
  offered correctly at that window — the Damage Step dialog names it. `classifyAbility` had
  answered `kind: "windowed"` since he needed it; the ability card had no branch for that kind, so
  every non-clickable ability fell through to the passive label.

  It now names the window: **"Active — offered at: Start of the Damage Step"**. The wrong label was
  wrong in the direction that matters — a player reading *"always in effect"* does not go looking
  for the prompt, and does not know a Cooldown is being spent when they answer it.

---

## 46.9 Karna — one clause, and the scale it was hung on

Audited 2026-09-16. Thirteen abilities and four Noble Phantasms, the most of the original twelve,
and Ch. 45 names him beside Asterios as a Servant who was on the "fully authored" list while nine
of his abilities did not exist. They exist now, and all but one clause holds.

**What held**, listed because several of these are the clauses most likely to be wrong and were
not: Vasavi Shakti's *"Base Attack (STR) is increased by 25, STR Rank is increased from B to A"*
lands on **150 and rank A** — the sheet states one change twice and the code applies it once;
Brahmastra's fork takes **2×** against a defender who beats him on any Parameter and **4×** against
one who beats him on none; Vasavi's three Divinity tiers resolve 3.0 / 2.0 / 2.5 against B–EX, E–C
and Divine-without-Divinity; Magic Resistance's Instakill/Death carve-out applies to those two
severities only and leaves **Erase completely unaffected**, because Erase carries its own severity
and neither chance rule matches it; Mana Burst's *"Burn at 50% **instead of** 25%"* is a predicate
on the 25% passive rather than a second roll; and `Fated Rivals` is inert with no Arjuna on the
board, as designed (built against a stand-in in §46.29).

**The defect.** `Kavacha and Kundala` charges *"20 Health at the end of every Turn that Karna is
**involved in a Combat Phase**"*, authored as `event: actedTurnEnd` — which fires for a unit that
**Acted**. Being attacked is involvement and is not acting: a defender who answers nothing has done
nothing. `turnState` recorded `acted`, `moved` and `attacked`, and none of the three is the
question, so the clause had nothing to gate on.

`docs/E-event-reference.md` draws this exact distinction and cites Karna as the reason
`combatProcessEnd` exists separately — his *other* upkeep, Vasavi Shakti's, is per **Process** and
was correct. The Phase-scaled half landed on a third thing.

Closed by `turnState.inCombatPhase`, stamped by `engine/attack.mjs` on the same set
`combatPhaseEnd` already fires for, and a matching `involvedTurnEnd` boundary event.

**Measured live**, all three branches:

| Karna's Turn | Master | |
|---|---|---|
| Attacked for 143, did not act | 250 → **230** | was 250 → 250 |
| Acted, no Combat Phase | 250 → **250** | correct, and not over-charged |
| Both acted and was attacked | 250 → **230** | billed once, not twice |

**Not a defect, recorded because it surprises.** Heracles hit Karna through a stated *"all damage
received reduced by 90%"* for 184. Stage 4 of the pipeline puts `atkUp +60` (Mad Enhancement) and
`defUp −90` in the **same additive bucket** — −30% → ×0.70 — which is Ch. 22's composition
rule and the arithmetic `class-skills/mad-enhancement.yml` defends against the multiplicative
alternative. Karna's armour erodes against a large enough attacker bonus rather than flatly
dividing by ten.

---

## 46.10 Penthesilea — the last of the three clause-1 shapes

Audited 2026-09-16, and the reason §46.4-C could be closed: hers is the sheet that prints Mad
Enhancement's clause 1 **in full**, the forced deactivation *and* a floor, with the floor
conditional on the skill being held on. The predicate that says so is §46.4-C's residue, and
building it took her audit to motivate.

**What held.** The statblock (she reads **1350** now, not the 1250 her sheet prints — §46.6's END
override); Divinity B → +40; *Hatred of Achilles* as a `Compulsion` that forces both her target and
her mode, lifting the instant the Greek Male leaves; *Charisma* as an aura over **other** allies
with `self` dropped from the default relations, negated by Mad Enhancement, by her own Atk Up
(Charisma) and by Skill Seal; *Howl of the War God*'s two magnitudes; *Golden Rule (Beauty)*;
and all four clauses of *Goddess of War*, including *"Divinity Rank is increased from B to A"* —
an **ability's** rank rather than a parameter, which `RankShift` grew an `ability:` branch for and
which her file's notes still described as unbuilt.

**Two fixes.**

- **The conditional floor**, §46.4-C. Measured live with Achilles two panels away and then off the
  board entirely: Master at 40 → **30** while the mode is held, → **10** when it is free.

- **`Outrage Amazon` was frozen at her base Range.** Her sheet gives the Noble Phantasm no reach of
  its own, so it swings at whatever her Range is — and it *"can only be used when Mad Enhancement
  is activated"*, whose clause 4 is *"Range is increased by 1"*. So the one state in which she may
  fire it is the one state in which the authored `range: 2` was wrong. It reads **3** now. The same
  shape as Heracles's Nine Lives (§46.3, "absolute where the sheet is silent"), on a Servant where
  the gate guarantees the disagreement rather than merely allowing it.

  **Found in passing and fixed with it:** Karna's *Mana Burst (Flames)* carried the same frozen
  `range: 2`. His sheet says only *"used when performing a Normal Attack"*, so its reach is his
  Range — which is 2, so the two agreed and the defect was invisible. It is inherited now. His
  *Discernment of the Poor* keeps its absolute number, because that sheet prints *"Range=2"*.

**A harness note for §46.2.** Moving a token by fourteen panels to get a unit out of a compulsion's
radius does nothing: the movement gate refuses it and the token stays put, silently, exactly as it
refuses a Labyrinth exit. The first run of this measurement compared two identical boards and read
as "the floor applies either way". Delete the token, or move it within its MOV.

---

## 46.11 Medea — a narrowing nobody wrote down

Audited 2026-09-16. Thirteen abilities, seven of them Spells, and a Noble Phantasm that rewrites
the relationship graph. Her sheet is the densest yet converted and almost all of it holds — but
the one thing that did not is not hers alone.

**`valence: offensive` on a debuff-chance clause excluded a third of the debuff catalogue.** Item
Construction is *"the chance of inflicting **debuffs** is increased by 50%"* and *"the chance of
being inflicted by debuffs is reduced by 50%"* — unqualified, both directions. It was authored with
`valence: offensive` on the normal-severity tiers, and `chanceContribution` skips any contribution
whose valence does not match the effect's.

`valence` is not the buff/debuff axis. `polarity` is, and the same filter already applies it. What
`valence` records is what an effect **does** — so `Def Dwn`, `Slow`, `Freeze`, `Shock`, `Deafen`,
`Debuff ResDwn`, both Decoys and three more `Def Dwn` rank variants are all `valence: defensive`
**and still debuffs**: eleven of the thirty-five authored, and the group includes the commonest
debuff in the game — four Noble Phantasms in the reference set inflict `Def Dwn`.

Measured on a live board with her aura expanded: `Stun` took the full +50 and `Def Dwn` and `Slow`
took **0**, skipped on *"valence offensive vs defensive"*, in both directions. They take 50 now.

**It reaches Van Gogh too.** The same undocumented narrowing sits on his *Item Construction* (35%)
and his *Existence Outside The Domain* (25%), and all three sheets say plainly *"debuffs"*. Every
other deliberate narrowing in this corpus carries a comment saying why; these carried none, which
is what marked them.

**A third instance of "absolute where the sheet is silent" (§46.3).** *Rain of Light* is *"Range+1
for the Combat Process"* — the exact phrasing §46.4-F fixed on two of Anastasia's — and was
authored as an absolute 4. Her Range is 3 and 3+1 agreed with it, so the freeze was invisible. It
is `rangeBonus: 1` now. Her *Teachings of Circe* and *Rule Breaker* keep their absolute numbers,
because those sheets print *"Range=3"* and *"Range=1"*.

**What held**, and several of these are the clauses most likely not to: Item Construction's
non-stacking resolves across the whole group by rank, so a C-rank instance cannot win one severity
tier and lose another; *High-Speed Divine Words* carries no `category: spell` of its own, so
resetting *"all of Medea's Spells"* does not reset the resetter; the Dragon Tooth Warriors' *"enemy
Units cannot Attack Medea or her Master"* is a `TargetabilityModifier` projected onto the summoner
from the warrior, with a past `TargetingModifier` confusion recorded in its own comment; their
cooldown is priced per warrior conjured; *Trofa*'s *"50% chance against a Noble Phantasm"* is a
`chanceWhen` on the effect and is read by `chanceFor` in the attack path; and *Atlas*'s two −25%
reductions are two modifiers, so they stack as the sheet says they do.

---

### 46.11.1 The live press — 94 of 94 Clauses (#193, 2026-10-10)

**All 94 Clauses were Pressed or Observed on a live board**, on the VPS copy of `fgt2026`, after 21 readings were
ruled on 2026-10-10. The September audit had traced her sheet and found almost all of it correct on paper. The board
found eleven defects, and nine reach other Servants (§46.4-IZ to JH).

**Why she finds what she finds.** She is the only Servant who becomes a Master, and every reader of "Master" had
been written for the `master` actor: the Contract, the Command Spells, the ZON, the tax and the freeing on defeat all
skipped her. Her Item Construction is an aura on herself, which a bare snapshot cannot carry, so her passive never
reached her own Spells. And her summons and her two reaction Spells were the first to exercise a picker, a summoner's
defeat and a reaction that is not the reaction.

Her own, fixed in content: Rain of Light hits every Unit in its area (reading 12); Argos is `reactionFree`; the
Dragon Tooth Warriors' panels are her owner's pick and they leave with her.

## 46.12 EMIYA — the Servant whose Range moves

Audited 2026-09-16. Seventeen abilities, and Ch. 45 describes him as *"the Servant whose sheet is
written almost entirely in terms of distance"*. Both findings are about distance, and they
compound.

**What held**, including his signature clause: `normalAttack.mode: rangeBanded` with a `from: 3`
band combining `str × 1` and `mag × 0.2` and carrying `ignoresMagicResistance` — his sheet's
*"75+35=110; not affected by Magic Resistance"*, exactly. The statblock, the 7◈ Sustainability, and
every Projection's Silence gate, which is authored per-ability rather than on the documentary
*Projection Magic* passive that names the rule.

**Two findings.**

- **Magecraft never fired on a Projection.** *"Whenever EMIYA uses a Thaumaturgy Spell, apply Range
  Up"*, with the sheet's own note that *"'Projection' Skills and NP are treated as Thaumaturgy
  Spells"*. The handler read `ofCategory: thaumaturgy` and the five Projections carry
  `category: projection` — which is the right key for them, because *Projection Magic*'s Silence
  gate and *Tracing*'s cooldown reduction both name that group. It is `[thaumaturgy, projection]`
  now; `ofCategory` has always been a list. On `thaumaturgy` alone the buff fired for three Spells
  and never for the five Projections, which is most of what he does.

- **Caladbolg II and Hrunting froze the Range they are stated relative to.** *"Range+2 for the
  Combat Process"* and *"Range+3"* were authored as absolute 6 and 7 — his written 4 with the
  addition already performed. Every previous instance of this shape (§46.3) was invisible because
  the frozen number happened to equal the unit's Range; **his is not**, because he is the one
  Servant in the corpus whose Range genuinely moves, and it moves by the very buff the first
  finding had switched off.

  **Measured live**: at Range 4 both read 6 and 7 correctly; with Range Up in force his Range read
  **5** and they still read 6 and 7, where the sheet grants 7 and 8. They read 7 and 8 now.
  Hrunting's `minRange: 2` was right throughout — *"cannot be used on a Unit directly next to
  EMIYA"* is an absolute floor beside a relative reach, and the two fields say so separately.

**One reading left open.** *Overedge* is authored `range: 3`, taken from *"the effects of 'Kanshou
& Bakuya' extend to Normal Attacks at a Range of 3 or lower"*. But that sentence conditions where
**K&B's effects** apply, not where Overedge may be aimed — and Overedge is *"2 Normal Attacks"*,
whose reach is his Range. Left as authored, because the two readings differ by one panel and the
sentence genuinely supports both; worth putting to the game's author.

**Coverage.** The statblock, the range bands, every anchor, Magecraft, Projection Magic and the
Silence gates were traced and pressed. *Rho Aias*, *Unlimited Blade Works*, *Trace, On* with its
AC/BC branches, *Eye of the Mind (True)*'s B→EX swap and the *Projection: Unlimited Blade Works*
copy spell were read but not individually re-pressed; Ch. 45 records them as verified live when he
was authored, and this pass did not contradict that.

**Audited again against the Character Sheet's Clauses in §46.30** (#208, rulings of 2026-10-14, built 2026-10-15). That
audit found Trace, On, Unlimited Blade Works, Reinforcement, Range Up (Hawkeye), Rho Aias and both Circuits built
against the wrong reading, and the Circuits not working at all: the "AC/BC branches" Ch. 45 records as verified here
named a field by its slug and had never fired.

---

## 46.14 Semiramis — the Servant who is two Servants

**All twelve of her documents were pressed on a live board.** She found **eleven** general defects,
more than the rest of the roster put together, and only two of them were hers: the rest were the
engine standing underneath her.

**Why she finds so much.** Almost every clause she owns is the *only* instance of its mechanism in
the corpus — the only `summonVariant`, the only `channel`, the only `itemCost`, the only
`trappedAtActivation`, the only `fixedArea` anchored to a platform centre, the only
`alsoGrantsResource`, the only `singleInjuryRoll`. A mechanism with one user is a mechanism whose
bugs have never been reported.

### 46.14.1 What held

| Clause | Measured |
|---|---|
| **Item Construction** | `1d4` → **4**, granted as one `[Semiramis' Poison]` stack of quantity 4, and HGoB Construction **+6** — the *same* roll, plus Ch. 45's adjacency bonus, because the war Region is Greece and Greece is next to the Middle East. Cooldown 6 ticks |
| **Arrogant King's Poison** | Gate and spend both honoured: 4 → **1**, exactly 3. `Def Dwn` lands at **magnitude 30, npMagnitude 40, expiry 38** against a tick of 35 — precisely 1◈. Cooldown **11** ticks = `4◈-⅓◈` |
| **Summoning: Bašmu**, clause 1 | The off-platform branch selected: cooldown **2◈**, not the on-platform 4◈. BA(MAG) 250, the sheet's **1.25×** at stage 3, and Poison inflicted (stage 11 → 12) |
| **Hanging Gardens**, activation | Channel of 9 ticks, Master billed **only on success** (250 → 150), platform built at her panel at elevation 20 with Semiramis aboard and carrying `hgob-owner-buff` |
| **Aerial Garden of Vanity** | BA(MAG) 250 → crit → **2×** at stage 3 → 528, −50% combined, −30, **234** and an Injury Roll. Cooldown 2◈ |
| **Dragon Wing Warriors** | `1d6+4` → **8** separate Combat Processes, 50 Fixed STR each, the pipeline bypassed entirely (neither the −40% nor the −30 applies), **400** total — and exactly **one** Injury Roll, deferred by seven siblings and performed by the eighth against the sum |
| **Sikera Ušum**, structure | The `dsc` branch chosen (Throne Room, 3◈, sealed) over the 5×5-follows-her branch; anchored to the platform's computed centre `{4,4}` rather than to where she stood; expiry exactly 9 ticks; cost 53 at B+ against a Low Rank Master; cooldown 0 at use, because it is `countFrom: deactivation` |
| **Sikera Ušum**, the seal | `trappedUnitIds` holds **Semiramis alone**. `canPassThrough` allows her every panel inside the 5×5 and refuses her every panel outside it — while Heracles, who walked in *after* activation, is refused nothing. A membership snapshot, not a standing wall, which is what the sheet says |

The stage-4 bucket deserves its own line. Bašmu's card showed `Def Dwn +30%` **three times**, from
three separate applications of Arrogant King's Poison, combining additively with Mad Enhancement's
−40% and a Home Base's −10% to a net **+40% → ×1.40**. Three instances of one debuff stacking, and
an attacker's buff and a defender's Def Up settling in the same additive pass.

### 46.14.1b The rest of her kit

| Clause | Measured |
|---|---|
| **Double Summon** | `npRegen` and an **unremovable** `construction`, both expiring at exactly 1◈; the `dscBuff` clause correctly **withheld** from a Servant already `dsc`. Cooldown 12 ticks. Both resolve: her NP cooldown fell **10 → 8** at the next Turn end (one tick plus npRegen's), and Construction gained a 1d6 |
| **Double Summon: Caster** | The range bands resolved live, not read off a projection: **Range 1 → `BA(STR)` 50**, **Range 3 → `BA(MAG)` 200**. Range 3 panels / 1 target, and `servantClasses` is `["caster", "assassin"]` |
| **Presence Concealment** | Clause 1 refused an adjacent, in-range attacker by name — *"Semiramis is concealed — it cannot be targeted directly"*. Clause 4 landed as `Atk Up presenceConcealment +100%` in the stage-4 bucket. Clause 5 deactivated it at the end of the Combat Process she attacked in. Clause 8's `unremovable` is on the instance. Its cooldown is `countFrom: deactivation` and behaved like it: **0 while active, 3 the moment it ended** |
| **Territory Creation** | Both passives, after §46.4-AD. Offence: `flatDamage Territory Creation` at stage 7 — **5d8 in her ground Home Base**, **6d20 aboard the Gardens**, the branch chosen by `self:onPlatform:`. Defence: `damageNegation Territory Creation −30`, a 3d10+10 for an ally in their own Home Base |
| **Scales of the Sacred Fish** | Offered on the reaction ladder at the right window; `scalesShield` for exactly 2◈; cooldown 9 ticks. After §46.4-AE the pool fills **0 → 200** on cast and **absorbs**: a 207-damage hit left her Health down only 7 while the pool went **200 → 0** |
| **Summoning: Bašmu**, clause 2 | The on-platform branch: a **Bašmu** summoned on the panel **directly next to her**, faction-1, cooldown **4◈** against clause 1's 2◈. *"Counts as her Attack for the Turn"* — `acted` and `attacked` both set — and her own Health untouched, because the summon branch overrides damage to a fixed 0. A second cast is refused: `noAliveSummon` |
| **Sikera Ušum**, rules a and c | Rule a, after §46.4-AF: her Range-1 `BA(STR)` attack from inside the Throne Room inflicts `poison`. Rule c: Poison stage climbs at **every** Turn end inside the area — 1→2→3→4→5 across three different factions' Turns — dealing exactly **20** at stage 1 (§A.12's curve). The control is the proof: moved outside the 5×5, it **stops dead** — 0 damage and the stage frozen for three Turn-ends |
| **Sikera Ušum**, rule d | Pressed with real content on both ends, after §46.4-AG: Hassan of Serenity, *"Immune to Poison and Deadly Poison"*, standing in the Throne Room. Poison landed **3 of 14** (21%) where the sheet predicts 25%, and **0 of 14** before the fix |
| **Divinity** | `Divinity +30` at stage 7 of every card she threw |

### 46.14.2 What she cost the engine

Two of her eleven were her own (§46.4-X's double cooldown, §46.4-Y's unprojected variant). The other
nine were general:

- **§46.4-Z**, the channelled Noble Phantasm — the fourth member of *the two use paths do not do
  the same thing*, plus a half nothing had suggested: the declaration interrupting the channel it
  had just begun.
- **§46.4-AA**, the content sync reverting a summon variant's overrides on every world load.
- **§46.4-AB**, a scheduler claim that could freeze a match permanently — found only because her
  channel needed nine Turns to tick and they would not tick.
- **§46.4-AC**, every field's `actedTurnEnd` interior event, dead for want of the right board.
- **§46.4-AD**, `stage: flat` with no reader — every Territory Creation in the game multiplying
  where its sheet says add, worth up to +120% instead of +120 at rank EX.
- **§46.4-AE**, `refreshShield` on one use path only, so a Shield (200) granted by a Skill absorbed
  nothing.
- **§46.4-AF** and **§46.4-AG**, two subjects built without the board and asked board questions.

**Three of the nine are one shape**, and it is the shape to watch: §46.4-AC, §46.4-AF and §46.4-AG
are all a board question asked of something that is not a board — a rebuilt board that had forgotten
the Turn, and two `unitSnapshot` subjects with no `fields` and no `suppressions`. Each answered
"no" instead of refusing, which is why none of them ever surfaced as an error. §46.4-V, from
Achilles, is the same shape a chapter earlier.

### 46.14.3 Everything pressed

The list this section used to hold is empty. What closed it:

| Clause | Measured |
|---|---|
| **PC clause 2** | Her AGI **D** against Heracles's **A+** refuses nothing — the sheet's own escape. Against a defender at **E** the card offers *Do nothing, Evade* and neither **Block** nor **Counter**. The evade half reads `Presence Concealment C+ **+3**` on the roll card, from the rank table rather than the hardcoded 4 |
| **PC clause 3** | Both halves, each with a control. Targeting: concealed, she lands a Normal Attack on a guarded enemy Master; the same attack unconcealed is refused — *"protected by an adjacent Servant and cannot be targeted"*. Movement: `canPassThrough` a protected panel is **true** concealed and **false** not |
| **PC clause 6** | Two Discover attempts per move at **35%**, which is what Ch. 05 says C+ gives. Second move: *"Discovered. Master of Berserker of Faction 2 found **Caster** (rolled 11 vs 35%)"* — concealment deactivated, and she is named by her **public** name, so a position reveal leaks no identity |
| **PC clause 7** | *Arrogant King's Poison* (enemy-targeting, no damage) refused with reason `presenceConcealment`; *Double Summon* and *Item Construction* (self) allowed; *Summoning: Bašmu* stopped by a **different** gate, which is the *"does not include Attack Skills and Spells that deal damage"* carve-out working |
| **Sikera Ušum's cooldown** | **0** for all nine ticks the Throne Room stood, then **19** (`6◈+⅓◈`) the instant it closed. `countFrom: deactivation`, exactly |
| **HGoB as a second Home Base** | A four-case truth table: aboard at row 7 (outside her ground base) **true**; the same unit on the ground there **false**; on the ground inside her zone **true**; an **enemy** aboard **false** |
| **Construction, all six sources** | 1+2 from a fresh Greece war: **25** = start **10** (adjacent, not the Middle East's 25) plus **15**, which is 3×5 — a *product*, since a 2d6 sum cannot exceed 12. 3: **+7** at a Round boundary (`1d4+2` plus adjacency). 4: **+6** (§46.14.1b). 5: **+4** for a non-Spell Skill. 6: Gather — Semiramis **7**, her Master **6** |
| **Destruction and rebuild** | Construction **88 → 0**, `zonExempt` **true → false**, Sustainability **30 → 24** (the +2◈ reversed), the platform actor gone and `hgob-owner-buff` stripped |

Pressing them cost three more engine defects: §46.4-AK, and — from Construction source 3 refusing to
fire — **§46.4-AL**, the one that mattered most.

**That question is now answered.** Presence Concealment clause 6 says *"an enemy **Servant's**
Range (or Detect)"* while Ch. 05 quotes the source's general rule as *"an enemy **Unit's**"*,
and the engine had followed the general one — so a Master rolled too, 58% per move against a sheet
offering 35%. The author has settled it in favour of the Skill's wording, and added a cap with it:
**three attempts per faction per Turn** against one concealed Unit. §46.4-AN.

**And Bašmu is 3×3.** Its size had never been authored, so it defaulted to a single panel — which
is not decoration for this summon: *"when it Moves to any occupied panels, all Units occupying said
panels are knocked back by 1 panel until the space is free for Bašmu to stand on"* has to clear nine
panels rather than one, and the Attack-denial clause's reach is measured from whatever it occupies.
Verified on a live board: the token places 3×3.

### 46.14.4 A note on the board this was pressed on

`masterProtection` was **off** on the test board, which is why PC clause 3 first appeared to do
nothing — the rule it exempts her from was not running for anybody. It was switched on to press the
clause and switched back afterwards. A clause that exempts you from an optional rule cannot be
tested while the rule is off, and the refusal looks identical to a working exemption.

### 46.14.5 The re-audit, 2026-09-18 — a question nobody asked

Re-audited under the Clause scheme against the 104-Clause list her tracker issue carries. The first
finding is not a rule that computes the wrong answer; it is a **correct rule that nothing ever
asked**.

**`checkSightings` had one call site — a movement hook — so nobody was ever *first seen* on the
opening board.** `unitFirstSeen` is the event half of Detect, and Familiar: Doves is the **only**
consumer of it in the whole corpus: *"Whenever Semiramis sees a Unit for the first time, the 'Dove'
effect is applied to it"*, which is what then lets her track that Unit through Fog of War.

Everything under it was right. `rules/identity.mjs#newlySeenBy` answers correctly and has unit tests
that say so. The `dove` effect exists and applies. `RevealPosition` reads it. The passive is
authored, and `fireEvent` reaches it. What was missing is that `engine/vision.mjs#checkSightings`
was called from `engine/movement-hooks.mjs` and **nowhere else** — so two Units deployed in sight of
one another were never first-seen by anybody until somebody walked.

Measured live: Semiramis stood adjacent to an enemy Servant for **five Rounds**, attacked him
**twice**, and had Dove'd nobody. Driving `checkSightings` by hand on that same board applied the
Dove to both Units her Detect reached, immediately — so the machinery was whole and idle.

Fixed by asking the question at the other moment a Unit can newly be seen: `commitWar` now runs the
check after `deployTokens`. Guarded by `test/unit/vision-callsites.test.mjs`, which reads the source
for the call sites rather than the behaviour — **a unit test of `newlySeenBy` cannot catch this**,
because it answered correctly every time it was asked and the defect was that nothing asked. Red
against the old code.

This is §46.3's *"an event with no firer"* with one letter changed: the firer existed and was
reachable from exactly one of the several places that owe it.

**Kept to her case chapter rather than §46.4** because Familiar: Doves is the only thing in the
corpus that consumes the event, so no second Servant inherits the fix. The *shape* generalises and
is worth carrying to the next audit: an event with a single call site is worth checking against the
list of moments it claims to describe.

### 46.14.6 The garden that never seated its owner — **fixed 2026-09-18**

> *"When HGoB is activated, place the HGoB token on the panel where Semiramis was standing; **and she
> is Moved to the middle panel of HGoB**, and all allied Units of your choice are transported to any
> panel within the HGoB."*

She was not moved. She stayed on the panel the token was anchored to — for a top-left-anchored
footprint, its **corner**, which is the one panel guaranteed to be on the rim and outside the Throne
Room. Measured twice before the fix: activated at (0,0) she was at (0,0); at (5,5), still (5,5).

**It made her own Noble Phantasm unreachable.** `SIK.2` is *"can only be used within the 'Throne
Room'"*, the middle 5×5, gated by a `withinPlatformCentre` requirement. Seated on the rim she was
never in it, and the action bar said so: *"Sikera Ušum: Arrogant King's Alcohol — Must be on its
Platform's centre."*

**The arithmetic was never wrong.** `seatRiders` computed the middle correctly and always had. It
then looked the rider's token up through `getActiveTokens()`, which reads the canvas **placeable**
layer — and it runs immediately after a 9×9 token has been created and every rider reassigned to a
new Scene Level, so the layer is mid-redraw and answers `[]` for a Unit whose token plainly exists.
A falsy-`token` guard then skipped the owner **in silence**.

Three separate things had to be true for this to survive: the lookup read the wrong collection, the
guard was silent, and the failure looked exactly like a Servant who had simply not moved.

The fix reads `canvas.scene.tokens`, the document collection, which does not depend on anything being
drawn — the same reason §46.2 tells an auditor to move a token through its document rather than its
placeable. `seatRiders` now warns on both failure paths, and the seating **decision** is extracted as
the pure `seatingPlan`, so where each rider goes can be asserted without a canvas at all
(`test/unit/hgob-seating.test.mjs`). Verified live: activated from (3,3), the platform's centre is
(7,7) and she now stands on (7,7); the action bar offers Sikera Ušum with no refusal.

**The comment above that call already said all of this.** It read *"Neither half happened… Found
live: activated at (11,11), she was still at (11,11) afterwards"* — describing a repair that had been
written and had never reached the board. A fix for this project's dominant defect shape, exhibiting
this project's dominant defect shape.

### 46.14.7 The riders the garden was never asked for — **fixed 2026-09-18**

The other half of the sentence §46.14.6 repaired.

> *"When HGoB is activated, place the HGoB token on the panel where Semiramis was standing; and she
> is Moved to the middle panel of HGoB, **and all allied Units of your choice are transported to any
> panel within the HGoB**."*

`activateHangingGardens` has taken an `allyIds` option since it was written. `seatingPlan` seats
those allies, gives each one the panel the caller chose, and falls back to the free panel nearest the
middle when it chose none. All of it correct, all of it tested.

**Its one caller passed nothing.** `onChannelComplete` — the channel finishing, which is the only way
the garden ever goes up — called `activateHangingGardens(actorId)`, so `allyIds` defaulted to `[]`
every time. Semiramis always boarded alone.

Measured live: the activation's confirmation dialog reads **"1 target(s) · 1 panel(s)"** and the only
name in it is hers, and after activation her Master was still standing on the ground at (0,1) — under
a garden that had just taken her out of his ZON.

The activation now asks. Eligible is everyone allied and on the board and not already aboard
something: the sheet puts no reach on the clause, and a flying fortress that cannot carry your
Faction is not the thing the sheet describes. The question goes to the **Servant's owner** through
`engine/ask.mjs#askOwner`, not to whoever is arbitrating — a GM-run activation must not put a
player's choice in the GM's hands — and the answer is filtered against what was offered, because it
crosses a socket from a client the GM does not control. Declining is an answer: a dismissed dialog
leaves her boarding alone, which is the old behaviour, now reached by choosing it.

`askOwner` was a private function in `engine/attack.mjs` with a copy in `apps/copy-dialog.mjs`. The
third caller is what moved it to `engine/ask.mjs`; attack.mjs imports it now and the copy-dialog's
own — which routes from a unit id on layer 4 — is left with a comment saying where the shared one is.

**The panel each ally lands on is now offered** (#68). After the riders are chosen, the Servant's owner
is asked, one ally at a time, for a panel of the footprint that will open where she stands -- less the
middle, which is hers, and less what an earlier ally took, the Throne Room listed first
(`engine/hgob.mjs#chooseRiderPanels`, `riderPanelOptions`). Declining leaves that ally to
`seatingPlan`'s nearest free panel, which used to be the only answer.

---

## 46.15 Quetzalcoatl — the Servant who rides her own Noble Phantasm

**All 113 of her Clauses were Pressed or Observed on a live board** (#65, 2026-09-30 to 2026-10-01): 60
`Pressed (interface)`, 16 `Pressed (engine)`, 1 `Pressed (projection)`, 2 `Pressed`, 1 `Observed (interface)`
and 33 `Observed`. They span three Units — Quetzalcoatl, the Quetzalcoatlus she summons and rides, and the
Piedra Del Sol, a Structure — and the audit put **57 entries into §46.4 (CQ to EU)**, so this chapter is the
case for her and the register is where the findings live.

**Why she finds so much.** Her kit leans on mechanisms that have one user each. The Quetzalcoatlus is the
only mount that replaces a *Move* (`replacesRiderAction`; the Golden Hind replaces only a Normal Attack), and
Xiuhcoatl is the only ability with an `aftermath`. Piedra Del Sol is the only `supersedes` in the corpus,
and Magic Resistance's Instakill and Death exemption is the only `attackPredicate`. Her three Spells are
the only sheet that says *"Cannot be used as a Counter"*. Each is a mechanism with one user, which is
§46.14's reason too, and a mechanism with one user has never had a bug report.

**How this audit was built differently.** The Clause list was written by hand, line by line, from the
Character Sheet, after a generated list of 56 was found wrong in five ways (#65; 42e212d). The paper
trace ran first: seven agents, then a second pass that tried to refute each claimed defect against the code.
*"None was refuted. Two were merged into others."* It filed #113 to #162, fifty issues. The live
presses found the rest: #160 and #161 on the first board, and #163 to #175 once the lane fixes were in.

### 46.15.1 What held

| Clause | Measured |
|---|---|
| **Statblock** (SB) | Header *RIDER · LAWFUL GOOD · CENTRAL AMERICA, SOUTH AMERICA*; Health 1250/1250, Agility 19/19, Luck 20/20; STR B, END B, AGI B+, MAG EX, LUC A+; BA(STR) 125, BA(MAG) 250, MOV 7, RANGE 2, TARGETS 1, DETECT 2 (derived), Sustainability 2◈. END B's table gives 1250, STR B 125, MAG EX 250, no override. The setup rolls ran in `servantSetupPlan` at `commitWar`, not by hand: Agility 17 + 1d2 (rolled 2), Luck 17 + 1d4 (rolled 3). *Kukulkan* is not carried; the True Name is display only |
| **Magic Resistance**, passive 1 | Nemo (MAG A): base BA(MAG) 200, crit ×1.10 → 218.7, Divinity +50 → 268.7, ZON −24 → 244.7, stage 11 *"negated: MR A ≥ attack A × 0.00"* → **0**. Medea (MAG A+), same defender, same board: BA(MAG) +210, Attack− 5d10 = 27 → 183, *"−50% MAG (MR A < attack A+) × 0.50"* → 91.5, clamped **91**; Health 1250 → 1159. `MR.np`: EMIYA's Caladbolg (NP Rank A, MAG B) negated, 700 → 0; Hrunting (*"not affected by MR"*) bypassed, 700 stays |
| **Magic Resistance** and **Divine Core**, passive 2 | Her `applicationChances`: incoming normal **25** (MR), incoming Instakill and Death **25** (MR, predicated `not attack:component:str` and `not attack:ignoresMagicResistance`), incoming normal **50** (Divine Core). `applyEffect` dry runs, roll 99: Burn from a MAG NP *"rolled 99 vs 25%"* (100 − 25 − 50); Burn from a STR Skill also 25%; Instakill and Death from a MAG NP **75%**, from a STR NP or an ignores-MR NP **100%**; Erase **100%**. Divine Core's 50 does not reach Instakill or Death (Appendix A: normal only) |
| **Goddess's Divine Core**, passive 1 | +120 at stage 7: Normal Attack on Medea, BA(STR) 125, Attack+ 5d10 = 22 → 147, Atk Up ×1.30 → 191.1, Divinity +120 → **311.1**. Its Divinity: her options carry `target:skill:divinity` and `target:skillRank:divinity:gte:EX` (and A…E), so Vasavi Shakti's predicates see her |
| **Charisma of the Sun** | Atk Up (30, NP 15) and S.Crit Up 25 on her and her Master at Chebyshev 1, expiries 4 and 2 against tick 1 (1◈ and ⅓◈); Medea at 18 got nothing. Sol on her, expiry 4, and a 5x5 `sunlight` Region following her. Cooldown 12 = 4◈. Spent on her own attack at stage 4 (*"Atk Up atkUp +30% ×1.30"*), and +15% on the NP: 944 → **1085.6**. Round 2 (Night): `phaseAt (10,0)` day inside the 5x5, `phaseAt (10,5)` night outside |
| **Good God's Wisdom** | The choose dialog read *"3 target(s) · 25 panel(s)"*: Quetzalcoatlus, her Master, Quetzalcoatl; the enemy *NOT TARGETED "this ability targets ally or self"*. Her Master: Guts magnitude 10, Atk Up 40 (NP 30), both expiry 21 (tick 18 + 3), gone at tick 22. Cooldown **11** = 4◈−⅓◈ |
| **Lucha Libre** | Crit Up 60, Crit DmUp 50, expiry 3 against tick 2 (⅓◈ = 1 tick). Cooldown 12 = 4◈. Xiuhcoatl's cooldown 21 → **18** |
| **Xiuhcoatl** | Her Master −60 (Rank A). Stage 1 *"BA(STR) × 1 +125 · BA(MAG) × 0.5 +125 = 250"* at tick 79, and *"+95 · +110 = 205"* at tick 39 with Burn's −30 on each. *"4× damage"* 236 → 944, NP Seal expiry 42 (1◈), Burn expiry 45 (2◈); +15% → 1085.6; Piedra Del Sol *"+180"* → 1265.6, Nemo defeated. Against Ozymandias (MR B): stage 11 *"bypassed"*, 4× → 1132, Divine Core +120 → 1252, Block −25% → **939**. The splash: BA(MAG) ×1, whole Fire, MR applied; W1 card 334, her Master 2000 → 1540 including the −60. Cooldown 21 = 7◈. Refused while aboard (*"Its conditions are not met right now."*), usable on the ground |
| **Winged Serpent** | A 2x2 mount on its own Level, she on that Level at elevation 20 (*"+20 panels"*), her adjacent Master placed **on** the deck at (12,13). Her Master −60 (321 → 261). Upkeep −25 per 1◈ (3 ticks), at the ends of ticks 10, 16, 19, 22, 25, 28, 31, 34, 49, 52 and 55, and none at the ends of 7, 8 and 9. At tick 12 the Fields row read *"cannot be ended yet — it opens in ⅓◈"*. Cooldown **21** (7◈) after an owner end, a defeat and a forced end |
| **The mount** | Health 1000, Agility 16, MOV 7, Range 2/1, BA(STR) 150, 2x2. It drove across Nemo's panel and stood over Medea's; she was not targetable aboard (*"aboard a platform that cannot be attacked into"*). Medea's Rain of Light (3x3, MAG A+): mount **656**, no stage 15 entry; she **123** (stage 11 493 → 246.5, stage 15 *"platformAoe ×0.50"* → 123.25); her Master not targeted, 261 → 261, effects `[]` |
| **The three Spells** | BA(MAG) 250 ×2 + Divine Core 120: Tlahuitequiliztli **568** (Medea 439 → 0), Ehecatle **664**, Tlaelquiyahuitl **680**, `{kind damageSpell, component mag}` with the elements lightning, wind and water. Shock expiry 36 = 30 + 6 (Agility 7 → 4), Slow expiry 33 = 27 + 6 (MOV 6 → 3, Agility 10 → 7), Sap expiry 78 (1◈). Cooldown 6 (2◈) on all three at once, the others reading *"Cooldown 2◈ (6 turns)"*; her Turn Record and the mount's `attacked: true` |
| **Piedra Del Sol** | Her Master −100 (406 → 306). The stone a `structure` token, field `quetz-piedra-del-sol`, `fixedArea` square 7 (rows 11–17, cols 5–11). Upkeep −50 per 1◈ (281 → 231, 306 → 256). Ward ×0.50 outside the area: Barrel Bombing card **28** (150 fixed, Crit +37 → 187, ward ×0.50 → 93.5, ZON −36 → 57.5, stage 15 ×0.50 → 28.75). W1 at the end of its own Turn: 971 → **921** and a Burn `{expiry null, unremovable true}`; her Master, inside on the stone's panel, took nothing |
| **Riding** | MOV 7 → 13, back to 7 at the Turn's end, ticks 43–44; cooldown 9 (3◈). Move 1, Attack, Move 12 accepted; the same second Move at 13 refused *"13 panels; 12 remain of MOV 13"*. After a 1-panel Move the overlay offered 12 panels, not 13; the ride ended the Turn (*"Move — Riding Attack ends this unit's turn"*, a drag of 2 refused, *"0 remain of MOV 13"*). 5 panels through W1 for **229**, W1 921 → 692; her Master carried at the same offset |

### 46.15.2 What she cost the engine

**Hers.** Four fixes went in with no issue of their own, all local to her and tagged #65: the Quetzalcoatlus is
2x2, not 1x1 (634bdb3, ruling 16); Winged Serpent seats her adjacent Master on the mount and only her own
Master boards it freely, where he had been left standing beside it on nothing and then needed a natural 12
(92ee47f); Xiuhcoatl no longer freezes her statblock Range into its anchor (c6e5be8); and Piedra Del Sol's
+180 and −50% hold wherever she stands while the stone exists, where the content scoped both to the 7x7
(a8f6340, ruling 5). The three Spells' `kind: spell` is hers in the YAML and general in the reader
(§46.4-EG).

**The sixteen rulings of 2026-10-01**, each settled by the user, and what each changed:

| # | Ruling | What it changed |
|---|---|---|
| 1 | The Spells use her BA(MAG) 250, ×2 | As authored |
| 2 | Xiuhcoatl's splash is affected by Magic Resistance; only the hit on the DU is exempt | Content: `ignoresMagicResistance` deleted from the aftermath; §46.4-DN |
| 3 | Magic Resistance compares an NP by the NP's own Rank | The resolution was right; the preview was not, §46.4-DB |
| 4 | Piedra Del Sol's +180 replaces Divine Core's +120 | On a live board both counted (+300), §46.4-DD |
| 5 | "On the field" means on the board | Content: the two interior rules became `fieldActive` passives (a8f6340) |
| 6 | "Categorized as 'Burning'" is a label | §46.4-DW |
| 7 | The Quetzalcoatlus shares one Luck pool with her | §46.4-EJ, §46.4-EP |
| 8 | A forced deactivation is not held off by the 2◈ lock | Held: a forced end never calls `deactivationVerdict`; §46.4-DS kept it so |
| 9 | Winged Serpent's 7◈ Cooldown starts from any end of the mount | Held; Pressed after a voluntary end, a defeat and a forced end |
| 10 | She and the Quetzalcoatlus share one Move and one Attack per Turn | §46.4-DU |
| 11 | The Spells' 3x3 hits enemies only | Content (275f5d8) |
| 12 | When the mount falls, its riders drop to the ground | §46.4-DQ, §46.4-DR |
| 13 | Crit Up, S.Crit Up and Crit DmUp do not affect Noble Phantasms | §46.4-DI |
| 14 | Riding Attack hits enemies only | As the engine does |
| 15 | A [Fortress] NP is one tagged Fortress | §46.4-EA |
| 16 | The Quetzalcoatlus is 2x2 panels | Content (634bdb3), not printed on the sheet |

**What was general** (§46.4-CQ to §46.4-EU, issues #113 to #175 except #168, which §46.4-CP records, and the
splash riders, filed under #65). Of the 63 issues, **61 are closed**, each with the fix looked at on a board. Eighteen of them were pressed live on 2026-10-04, two of those from a Player client (#130, #144). The rest were ruled and built (#170, #174, #175) or duplicated (#164). **One is fixed in code and not yet pressed**: #157, which needs a field with an incoming `ApplicationChance` on the board, and the only one authored is Pale Rider's Doomsday Come. **One waits for a ruling**: #134. #132 was ruled and built on 2026-10-06 (§46.4-HZ to IB). By family:

- **Riding**, nine entries: CQ (#113, no interface path), CR (#114, the gates), CS (#115, the Master),
  CT (#116, the free toggle), CU (#117, Double Move by name), CV (#118, the stale landing), CW (#119, No Buff),
  CX (#120, Drake's `"@cooldown"`), CZ (#122, the text).
- **Platforms and the rider and mount pair**, twelve: DP (#138), DQ (#139), DR (#140), DS (#141, #150),
  DT (#142, #148), DU (#143), EJ (#162), EL (#164), EO (#167, #171), EP (#169), EQ (#170), EU (#175).
- **Fields and terrain**, nine: DV (#145), DW (#146), DX (#147), DY (#149), DZ (#151), EA (#152), EB (#153),
  EC (#154), EI (#161).
- **Effects, resistance, crit and revival**, nine: DA (#123), DB (#124), DC (#125), DD (#126), DE (#127),
  DF (#128), DI (#131), DJ (#132), ER (#172).
- **Use gates and targeting**, seven: DG (#129), DK (#133), ED (#155), EE (#156), EF (#157, #158), EG (#159),
  EH (#160).
- **One Noble Phantasm resolving**, three: DM (#135), DN (#136, #137), DO (the splash riders, found live).
- **Plumbing**, eight: CY (#121), DH (#130, #144), DL (#134), EK (#163), EM (#165), EN (#166), ES (#173),
  ET (#174).

**Shapes worth carrying to the next audit.**

- **A rule one sheet states, applied to every Servant.** §46.4-ER: `resolveRevival` subtracted the overkill from
  every source, *"generalised to every source because every source in the corpus had it until now"*, and only
  God Hand's sheet says it. §46.4-DQ is the same shape: the Hanging Gardens' destruction ladder ran on every
  platform. Both are the opposite of a Silent Drop, a rule that fires too widely, and neither failed a test.
- **The same attack built in several places.** §46.4-DB (the preview against the resolution), §46.4-EO (the
  preview and the Range, *"a third builder of the attack"*) and §46.4-DM (the card, the preview and the NP
  ranking all reading the damage block the same wrong way, so they agreed).
- **A timing key whose only reader was the Mode toggle.** §46.4-EH (`ownTurn`), §46.4-DS (`deactivation.window`)
  and §46.4-EE (`ownTurn` read as documentary) are one shape: an authored window that gates Modes and nothing
  else.
- **A value dropped at a Hop of its own.** §46.4-DD (`contentId` missing from the contribution record, which
  `#103`'s test had passed in by hand), §46.4-DF (`@magnitude` never substituted into `restore`) and §46.4-EG (a
  free `kind` string).
- **A board question asked of a snapshot.** §46.4-EF is §46.4-AF and §46.4-AG at two more call sites.
- **A defeated Unit is still on the board.** §46.4-CP, and its sibling §46.4-EB.

### 46.15.3 Everything pressed

Evidence level and tick for each of the 113 Clauses, as #65 records them.

| Family | Clause · evidence level · tick |
|---|---|
| **SB** | SB · Pressed (interface) · 0 |
| **Riding** (13) | RI.p1, RI.p1.cap · Pressed (interface) · 4. RI.p2 · **Observed (interface)** · 61. RI.p2.stop, RI.p2.left, RI.combo · Pressed (interface) · 43. RI.p3, RI.p3.one · Pressed (interface) · 1. RI.when · Pressed (interface) · 43, refused off-Turn at 40. RI.a · Pressed (interface) · 43–44. RI.notbuff · Pressed (engine) · 72. RI.notbuff.block · Pressed (interface) · 72. RI.cd · Pressed (interface) · 43 |
| **Magic Resistance** (8) | MR.p1, MR.p1.over · Observed · 3. MR.np, MR.p2, MR.death, MR.death.x, MR.erase, MR.str · Pressed (engine) · 40 |
| **Divine Core** (3) | GDC.p1 · Observed · 4 and 39. GDC.p2, GDC.div · Pressed (engine) · 40 |
| **Charisma of the Sun** (6) | CS.when · Pressed (interface) · 1, refused off-Turn at 12. CS.1 · Observed · 4. CS.1.np · Observed · 39. CS.2, CS.cd · Pressed (interface) · 1. CS.3 · Observed · 70 |
| **Good God's Wisdom** (6) | GGW.when, GGW.scope, GGW.2, GGW.2.np, GGW.cd · Pressed (interface) · 18, refused off-Turn at 12. GGW.1 · Observed · 49 |
| **Lucha Libre** (5) | LL.when · Pressed (interface) · 12, refused off-Turn after #160. LL.1, LL.2, LL.cd · Pressed (interface) · 2. LL.3 · Pressed (interface) · 39 |
| **Xiuhcoatl** (12) | XI.hdr, XI.ba, XI.du, XI.fire · Observed · 39. XI.mr · Observed · 79. XI.splash · Observed · 39 and 69. XI.splash.miss · Observed · 69 and 79. XI.splash.seal · Observed · 69. XI.ride · Pressed (interface) · 7 and 39. XI.fort, XI.fort.end · Observed · 69. XI.cd · Pressed (interface) · 39 |
| **Winged Serpent** (15) | WS.hdr · Pressed (interface) · 7, 13 and 46. WS.summon, WS.seat, WS.deact · Pressed (interface) · 13. WS.master · Pressed (interface) · 13, a distant Master stays at 46. WS.board · Pressed (interface) · 51, enemies refused by the engine. WS.move · Pressed (interface) · 18. WS.atk · Observed · 21. WS.spells · Pressed (interface) · 1 and 7. WS.upkeep · Observed · 10, 16, 19, 22, 25, 28, 31, 34, 49, 52 and 55. WS.upkeep.x · Pressed (engine) · 64. WS.force · Observed · 56. WS.deact.edge · Pressed (interface) · 78. WS.lock · Pressed (interface) · 12, ruling 8 by the engine. WS.cd · Pressed · 13, 37 and 56 (ruling 9) |
| **The mount** (9) | QZ.SB · Pressed (projection) · 13. QZ.luck · Pressed (engine) · 72. QZ.obst · Pressed (interface) · 21. QZ.occupy · Pressed (interface) · 18. QZ.untgt · Pressed (interface) · 12 and 19. QZ.untgt.m · Pressed (interface) · 19. QZ.aoe, QZ.aoe.m · Observed · 16 and 37. QZ.aoe.m.fx · Observed · 37 |
| **The three Spells** (15) | TH.gate, EH.gate, TQ.gate · Pressed (interface) · 1 and 7. TH.1 · Observed · 18 and 30. EH.1 · Observed · 25 and 75. TQ.1 · Observed · 27. TH.atk, TH.atk.qz · Pressed (interface) · 18. EH.atk, EH.atk.qz · Pressed (interface) · 25. TQ.atk, TQ.atk.qz · Pressed (interface) · 27. TH.ctr, EH.ctr, TQ.ctr · Pressed (engine) · 30 |
| **Shared by the Spells** (3) | QSP.cd · Pressed (interface) · 18 and 25. QSP.lock · Pressed (interface) · 18. QSP.pds · Pressed (interface) · 33 |
| **Piedra Del Sol** (16) | PDS.hdr · Pressed (interface) · 33 and 58. PDS.place · Pressed (interface) · 58; from the deck it splits, #170. PDS.1 · Observed · 39 and 61. PDS.1.def · Observed · 37. PDS.2, PDS.2.perm · Observed · 60. PDS.2.exit · Observed · 64, an unruled reading. PDS.burning · Pressed (interface) · 33 and 58. PDS.out · Pressed (interface) · 36. PDS.upkeep · Observed · 36 and 61. PDS.upkeep.x, PDS.force · Pressed (engine) · 64. PDS.force.any · Observed · 64. PDS.deact · Pressed (interface) · 39. PDS.deact.edge · Pressed (interface) · 83. PDS.cd · Pressed · 39 and 64 |
| **The Structure** (1) | PS.share · Pressed (interface) · 58 |

`XI.fort` and `XI.fort.end` needed a [Fortress] Noble Phantasm on the board, and were reached once Ozymandias's
Ramesseum Tentyris was (§46.15.4). `CS.3` was Observed twice, as a
projection at tick 3 (the Night Round, `phaseAt` day inside her 5x5 and night outside) and as a *spend* at tick
70, which needed a clause that reads the phase.

### 46.15.4 A note on the board this was pressed on

The board is *"Quetzalcoatl Audit — Neutral"*, built by `commitWar`: neutral Region, 21x21,
`greatHolyGrailWar`, 3 Turns per Round. Faction 1 is Quetzalcoatl at (0,0) and her Master at (0,1); Faction 2 is
Medea (18,0), her Master (18,1), Nemo (18,2) and his Master (18,3). Everything below is **staging**, and
none of it is a measurement:

- **`npGateRound` was set 6 → 2** as a world setting before `commitWar`, so the Noble Phantasms could be cast
  early, and restored to 6 at tick 72.
- **The GM displaced tokens** with `displaceToken` so the enemy stood in range: Medea (18,0) → (13,0) and Nemo
  (18,2) → (13,2) at Chebyshev 3 from her at (10,0), then Nemo to (12,1), because a Normal Attack's Range uses
  `inAttackRange` and not Chebyshev (*"out of Range (3)"*). Viewing the mount's Scene Level, for her bar
  while she is aboard, is done through the scene level control, as §46.2 says.
- **Cooldowns were staged to 0** whenever the Clause under test was not the cooldown: Winged Serpent 21 → 0 at
  tick 13 to re-summon at the new 2x2 size, and again at ticks 46 and 72; the three Spells, 6 → 0 at tick 27 to
  cast a second Spell without waiting 2◈, and 3 → 0 at ticks 30, 33 and 75; Good God's Wisdom 8 → 0 at tick
  39; Piedra Del Sol at ticks 58 and 82; Xiuhcoatl at tick 79; Riding's, for `RI.notbuff.block`.
- **Health was staged** to reach a threshold or to survive one. Nemo back to 1250 after each Spell (339, 570
  and 566 → 1250). Her Master to his maximum 406 at tick 33 *"to afford Piedra Del Sol and its tolls"*. At tick
  39 his Health max went 406 → 2000 and its value to 2000, because her ZON (2) equals the splash radius (2), so
  Xiuhcoatl's splash always catches him. Her own Health 958 → 60 at tick 40
  to set up the `GGW.1` revival. The mount 1000 → 50 at tick 49, her Master 406 → 40 at tick 51 for `WS.force`,
  and 256 → 45 at tick 64 for `PDS.force.any`.
- **Ozymandias was imported** from `fgt.servants` at tick 65 (actor `tuSn2P3C6SKEVnYJ`), faction 2, with
  `masterId` of Nemo's Master, whose Servant was defeated, and contracted; his Agility and Luck were set to
  15/15 by hand, because an import skips the setup roll. His Ramesseum Tentyris is the [Fortress] Noble Phantasm
  that `XI.fort` and `XI.fort.end` needed (ruling 15), and his Pharaoh of the Hot Sands has the Day-only clauses
  that the spend of `CS.3` needed.
- **W1**, a Berserker test dummy (actor `TMZfs3UckBESEsvU`, faction 2, Health 1500) at (11,3), was the second
  enemy in her splash and the enemy a ride could hit. A staged dummy has no Master: at a boundary it was
  defeated with cause `sustainabilityExhausted`, with no skull, which is why `RI.p2` was not Observed at tick
  43 and was redone at tick 61 after W1 was given a `masterId`.
- **Restored after a probe**: the Defeated effect and a probe Guts instance after `GGW.1` at tick 40 (Health back
  to 958); her Master's Defeated effect at ticks 43, 69 and 79 (§46.4-ET); a staged No Buff effect document
  after `RI.notbuff.block`.

**What the board cost to read.** The stone token (sort 100) sits on top of hers (sort 0): a click selects the
stone, which has no actions, and Tab and the turn panel do not reach her either. A GM-only obstacle, worked
around by selecting her through `token.control()` and raising her sort. The canvas went blank when a viewed Level
was deleted (§46.4-EL) and stayed on the targeting layer after a picker (§46.4-EM). Passing ticks 47 and 48 with `nextTurn`
lost Faction 1's Turn at tick 48. Her Master's Health rose 240 → 340 and 315 → 406 across Round boundaries with
no log entry, which a `preUpdateActor` stack traced to the Faction 1 Home Base heal (+100): not a defect, but the
same heal that later hid the Quetzalcoatlus's forced end (§46.4-EU).

**Seen and not filed.** The reaction card listed each Command Spell twice at tick 3, and *"Teleport Servant"*
twice on the mount's at tick 19. A 25% roll that succeeded on her at tick 37 (Barrel Bombing's Burn) shows only
*"applied"* on the card. While she was aboard at tick 7, Attack and Riding Attack read *"already attacked this
turn"* and the three Spells, which count as her Attack, showed no refusal. Riding's slot tooltip says nothing
about turn ownership beforehand, where a Skill's reads *"Only during your Turn."* None was run to ground.

**Fixes landed during the audit**, code only, and the world was reloaded after each group: e13bcaf, 6be6e2e,
b3c9c07, 2839e40, 969513f, 5928575 and 418cc2e, with the suite at 296 files and 6140 tests green; then df01ee7
(#169) and ed92fbb (#173), with 298 files and 6154 tests green and lint clean.

### 46.15.5 The readings, ruled

These came up while pressing: each was the sheet being silent, or the engine choosing a reading nobody had ruled
on. The user ruled them on 2026-10-02 (#65, rulings 17–28), and each was built and pressed live one at a time
(W1–W8):

| Reading | Ruling | Built | Pressed live |
|---|---|---|---|
| `PDS.2.exit`, the Burn on leaving | an ordinary Burn, 2◈ from leaving and removable; re-entry makes it permanent again (17) | febfa67 | ticks 91–96 |
| Riding Attack's "straight line" | the eight grid lines stay the default; a GM world setting, `ridingAttackLines`, allows rows and columns only (18) | b653037 | tick 106 |
| The deactivation window | an End outside the owner's Turn, the GM's slot included, is queued for that Turn's end; Achilles's duel, which states no window, is his own Turn only (19) | ffa1611 | ticks 111–112 |
| #170, which Level owns a deck-cast area | the stone, its field and its Burning label all go on the ground (20) | 4e40251 | ticks 100–103 |
| #174, Overpower on her own Master | any Servant's Attack on a Master flips, hers included, and the card shows the flip (21) | 8706fef, 4d088a5 | ticks 106–108 |
| Xiuhcoatl's reach and splash | the user's change: Range+2, a splash 2 panels around the target's footprint, the [Fortress] measured from the target (22) | 34b0603 | ticks 84–85 |
| #175, first half: the Round-end order | the Home Base heal runs before the forced-end threshold, as built (23) | nothing to build | — |
| #175, second half: Home Base and Levels | left open, #177 (24) | — | — |
| A defeated Unit's panel | a body leaves the board at the end of the next Turn, token removed and actor kept; until then it is passed through and not stopped on (25) | cec0ce2, 9c1c561 | ticks 108–110 |
| Double Move and Riding's +6 aboard | both carry to the mount she drives: 7 + 6 = 13, split around the Attack (26, 27) | c3aa869 | tick 103 |

Pressing them found three more, fixed or filed. A Master the Overpower flip defeated keeps his Health, and the
card then offered him a Counter (`counterAvailable` read Health only; 4d088a5). A drag across a Turn could not
find the body's clock, because no defeat recorded its tick (`defeatedAt`, cec0ce2). Ending a platform while the
GM viewed its Level left the canvas on no scene (#176, open).

Two entries in §46.4 still wait on the author: §46.4-DJ (does No Buff prevent S.Crit Up?) and §46.4-DL (does
*"Day Round"* mean the Round or the panel?).

## 46.16 Pale Rider — the Servant who cannot be hurt and is never alone

**All 115 of his Clauses were Pressed or Observed on a live board** (#180, 2026-10-02 to 2026-10-04). The five Anti-World Clauses were pressed with a test
Servant built for them (#183): **Test Heracles (Anti-World)**, Heracles's statblock carrying one Noble
Phantasm, Nine Lives: Shooting the Hundred Heads at [Anti-World] and Range 3 (`test-anti-world-heracles`).
Three more were ruled not Clauses on him (reading 11): Magic Resistance's damage half can change nothing on a
Unit every hit negates to 0. The Clauses span five Units: Pale Rider and the four Kagome Spirits his Noble
Phantasm summons. His Doomsday Come carries the rules of three other abilities.

**Why he finds so much.** Almost nothing he does is an Attack. He has no Health, no Normal Attack and no
reactions; his damage is a field's Health loss; his Noble Phantasm is a prison that summons allies who chase
one enemy each. Each of those is a path the attack-shaped engine walks rarely, and several had never run:
a null Health reaching the defeat chain (§46.4-EY), a passive field outliving a content change (§46.4-EW),
a banished Unit, and a Drag that is neither an Attack nor a Skill.

### 46.16.1 What he cost the engine

His own, fixed and tested:

| Commit | Finding |
|---|---|
| 3148804, 21a4dfc, 719d063 | The Drag could not be aimed from the interface (the `fieldEdge` picker, and its own isolation) |
| bb3991b | A Kagome Spirit could appear outside Doomsday Come, where isolation forbade its Attack |
| 8ab7455 | "Cannot Evade, Block, or Counter" left Block and Evade on the rung; he Evaded |
| 64f63f9 | His sheet offered a Normal Attack the bar hides |
| bdcf190 | The Drag ran field contact twice: two Spirits for one dragged Master |
| 275fc27 | A banished Kagome Spirit stayed on the board: it held its panel, guarded and could be targeted |
| 2a96617 | An Item he could not hold was refused outright; ruled (reading 12), it is left on the floor |
| b27ba0e | A pickup asked about the panel the token had just left, so nothing was picked up |
| b459d0e | The aiming session dropped an NP's scale, so no Anti-World NP could be aimed across the boundary |
| 3816593 | The area closed after the first of an NP's Processes, taking later defenders out of its halving |

What was general is §46.4-EV to §46.4-FE, issues #181 and #182 among them.

### 46.16.2 The readings, ruled 2026-10-04

| Question | Ruling |
|---|---|
| Triggers 1 and 3 on his Turn | Two triggers: an enemy that Acts inside on his Turn is charged twice |
| Famine's 3×3 | Must contain its enemy, and hits every enemy in it |
| The Drag | An action Doomsday Come grants, neither an Attack nor a Skill: no budget slot, he has Acted, no ZON or NP Seal, only general Evade bonuses |
| Charm | The charmer's ally and its own side's enemy, for every rule; its own Turn is the charmer's; its Master's Command Spells still reach it |
| A guarded Master (#181) | The rulebook's three cases, for every targeted Attack, with `guardsOf` |
| Records (#182) | A card per field per Turn end, rider rolls in the attack card, a Round-end card, a log entry for each |
| The Anti-World Clauses (#183) | Pressed with a test Servant built for them |
| Magic Resistance's damage half (reading 11) | Not Clauses on him: no outcome can change |
| Breaking Doomsday Come (reading 7) | Every Unit inside at the declaration takes the NP at −50%, its user excepted, each in its own Combat Process with the riders; no cover; the area closes after the last Process |
| An Item he cannot hold (reading 12) | Left on the giver's panel, or his own with no giver; a ground Item stays; moving onto a panel takes every Item there, whole |

### 46.16.3 A note on the board

One board, `Pale Rider Audit — Neutral`, ran 35 ticks. Doomsday Come was cast three times; its cooldown,
his Master's Health and three defeated or out-of-place Units were staged to do it, and each staging is in
#180's record. The chance Clauses before §46.4-FB were read from their outcomes; after it, from the card.

## 46.17 Achilles — the Servant whose sheet turns on a stance

**All 120 of his Clauses were Pressed or Observed on a live board** (#184, 2026-10-04 to 2026-10-05). The
last readings were ruled on 2026-10-05: his shove walks his whole path and a Unit with somebody behind it
steps aside and is hit (14, 15); the *"both directions"* note was set aside for every character for now, which
took `TT.both` and `TT.large` off his list and made Bellerophon one line too (16). Ruled first, in one
grilling: facing's cones (3 front, 2 sides, 3 back, for every rule), directional Evade, the duel's default end
and who it encloses, the stance across a Turn, Double Move's two sources, and Akhilleus Kosmos's trigger.

**Why he finds so much.** Every clause is gated on Mounted or Dismounted, and the stance changes mid-Turn at a
moment nothing had ever offered. His Noble Phantasms are a ride, a prison and a barrier, each a path the
attack-shaped engine walks rarely: a ride re-asked its gates after moving, a duel let Units walk in and
Command Spells cross, and a spent barrier kept its passive. Two Silent Drops sat under Battle Continuation's
second revive.

### 46.17.1 What he cost the engine

| Commit | Finding |
|---|---|
| e0a2cd5 | The rulings built: cones, directional Evade, the duel's push-out and default end, the Dismount offer, the Mounted record, Double Move's sources, the barrier's floor, the shove as plain damage, the half-Health watermark (§46.4-FF to FJ) |
| 1ae12e2 | Overpower after a complete negation; an expended ability's passives; an NP on an empty ride was free (§46.4-FK to FM) |
| 8b30a1a | A ride re-asked its gates after moving; a before-damage self-buff paid by the first declared; Divinity tiers by ordinal; no `attack:kind:ridingAttack` (§46.4-FN to FQ) |
| 50ec58d | Field entry never asked; Command Spells across a seal; the Heel's Luck and roll; a negated effect's contributions (§46.4-FR to FU) |
| ccbde19 | The toll's options had no Turn record; "Stage undefined" (§46.4-FV, FW) |
| 18664e6 | The shove walks his whole path, one panel a step (§46.4-FX) |

### 46.17.2 What was staged

A precondition the board could not reach in time was staged and named in its evidence line: his Agility
lowered to see Troias restore it, Medusa's Divinity set to D for Andreias's middle tier, No Buff and the two
Seals laid on him, a foreign buff and debuffs for the duel to negate, Heracles's revivals spent to end it, the
barrier re-armed to press the shove, and Masters moved into ZON. Clauses no Unit on the board could reach were
pressed through the real projection instead (Magic Resistance against a Rank C attack, the three-Parameters
refusal) and say so.

## 46.18 Jack the Ripper — the Servant who hides in her own weather

**All 87 of her Clauses were Pressed or Observed on a live board** (#185, 2026-10-05). The readings were
ruled in one grilling the same day: *"Human"* is Civilians and Masters (1); she strikes first and the
attacker's Attack follows unless she defeated them (2); the Mist Poisons enemy Masters only (3) and may be any
25 panels within 4 of her, unconnected allowed (4); MOV halved rounds down to a minimum of 1 (5); she sees
every Unit inside her Mist, on the canvas and for every Detect rule (6); Information Erasure's passive is a
table rule, filed as #186 (7); Maria is Rank D by Method 1 and B+ by Method 2 (8); the Female bonus doubles
the whole hit (9); Method 1 has Range 2 (10); inside the Mist both Dodge and Atk Up last 1◈ (11); and Day or
Night is read at the panel of the Unit a rule originates from, for every rule (12 to 14, §46.4-DL).

**Why she finds so much.** Her kit is three systems the attack-shaped engine walks rarely: a Unit nobody may
choose, a field that kills and charges, and a strike that jumps the queue. Concealment met the area that
catches one Unit and a visibility pass that never ran. The Mist met kill credit nobody read, a toll that
outlived her and a reshape offered to the dead. Maria met a preflight that could not see its target and an
Instakill that left a body standing.

### 46.18.1 What she cost the engine

| Commit | Finding |
|---|---|
| 8a41e92 | The rulings built: her sight inside the Mist (`sees`), and phase by origin for the pre-emption's Luck Check (§46.4-DL) |
| 3766302 | The pre-emption's miss check; the resumed attack's budget; the coin for an area that catches her alone (§46.4-FY to GA) |
| 7067055 | A credited field kill credits its owner; the visibility pass on conceal and reveal (§46.4-GB, GC) |
| 5e54249 | The preflight's aimed Unit; requirement refusals in words; an after-damage Instakill defeats (§46.4-GD to GF) |
| 455ef16 | No toll and no reshape for a Mist her defeat closes (§46.4-GG, GH) |

Three more, none of them hers alone, were fixed after: a card when a field closes, the attack card's riders
and their rolls, and a healing Skill's card (§46.4-GI to GK).

### 46.18.2 What was staged

Named in each evidence line: Presence Concealment's cooldown and her Turn record reset to conceal her again
the same Turn; the faction's attack budget reset to re-cast for the coin's other face; her Master moved into
ZON and his Health raised; Medusa's Master set to Rank B for the High Rank exemption; EMIYA imported inside
the Mist for the Instinct exemption; two Civilians placed for effect 1; her contract set to Free for the
Sustainability gain, then restored; a Mist's activation tick moved so its toll fell on the Turn she died; and
Jack revived once to be defeated again. Her sight into the Mist from outside is Pressed through the engine
(`sees`, with a differential); a non-GM canvas was not opened.

### 46.18.3 Two last readings

Ruled 2026-10-05 after the press. A Mist kill pays her a Civilian's bounty, 100 Health and 1 Agility, as any
Servant's kill does (`bounty: true`, reading 13): live, 719 → 819 Health and 13 → 14 Agility. Eye of the Mind
counts as Instinct as a family, so Heracles's (False) lifts the Mist while its buffs stand (reading 14): live,
his MOV 4/8 inside the Mist became 8/8 once he used it.

## 46.19 Francis Drake — the Servant who fights from her ship

**All 88 of her Clauses were Pressed or Observed on a live board** (#187, 2026-10-05). Twelve readings were
ruled in September's design (`docs/superpowers/specs/2026-09-13-drake-design.md`); seven more in one
grilling on 2026-10-05, and an eighth after the press: *"QAR"* is the Golden Hind (1); a Crit from the ship's Attack is hers (2); Luck is one
pool (3); an Attack is ranged at Range 2 or more, a world setting a GM may raise (4); the 50 Health toll is a
1◈ period from the activation, the Turn of use not counted, replacing R6 (5); Golden Wild Hunt turns a
quarter in the preview (6); a scatter keeps #140's rule (7); and the ship's Attack meets Magic Resistance at the Noble Phantasm's A+ (8). The forced close is tested when the toll
falls due, and the token decay stays at the Round's end.

**Why she finds so much.** Almost every Clause of hers runs from a second level. The ship is a platform that
is also a Noble Phantasm, raised on the Skill path and attacked through on the attack path; her Skills aim
from its deck through a conditional anchor; and its protections are a dozen axes of `crossLevel`. Each of
those had a reader that had only ever been asked from the ground.

### 46.19.1 What she cost the engine

| Commit | Finding |
|---|---|
| 774aec7 | The rulings built: ranged by setting, the toll by period, the turnable broadside, the mount's Crit heard by its driver |
| f4e23ea | A click on an illegal Unit; Magic Resistance's row as a percent (§46.4-GL, GM) |
| 68a5aac | The raise's NP cost; a deep token's panels; a chance roll filed off its clause (§46.4-GN to GP) |
| 5c6629c | Aiming from the deck: the conditional's options, the ship by content id, the bow, the ship's immunity (§46.4-GQ to GT) |
| d8029ae | The aiming session's snapshot; the preview's content Base Attack; the hull ranged-only (§46.4-GU to GW) |
| bda2106 | A platform's end card; Skill refusals in words (§46.4-GX, GY) |

The last reading, what MAG Rank the ship's Attack carries for Magic Resistance, was ruled after the press:
the Noble Phantasm's A+ (§46.4-GZ).

### 46.19.2 What was staged

Named in each evidence line: opening positions; Medea's MAG lowered to D for the negation; No Buff laid on
Drake; cooldowns, Turn records and the attack budget reset to press a Clause again the same Turn; her
Master's Health raised for costs and lowered to 50 for the forced close; Galleon Tokens set to 0; Karna's
Master moved into reach of Beyond the Uncharted; capacity lowered to 3 for one boarding; Heracles, EMIYA and
Medea revived or moved to reach the ship; NP Seal laid on Drake as an Attack's rider would land it.
Magic Resistance's chance clauses, the cross-level rules and the buff-removal selector were pressed through
the live board's engine, each with its differential.

## 46.20 Medusa — the Servant who builds a Noble Phantasm

**All 88 of her Clauses were Pressed or Observed on a live board** (#188, 2026-10-06). Fourteen readings were
ruled on 2026-10-05: who takes a Civilian's heal, and how the drain divides, is her player's choice (1, 2);
Petrify lasts until cured (3); a Unit other than a Civilian blocks the gaze (4); facing is the front cone (5);
her side always sees her marks, others from 3 panels (6); only an enemy Master breaks one (7); the Mechanical
halving halves the Health lost (8); a Civilian dies the moment the Fort activates over it or it enters (9);
Blood Temple's *"instead"* replaces only the immediate cut (10); Bellerophon hits everyone on its line (11);
the Eyes force a roll past Dodge (12); one Monstrous Strength boosts every hit of a ride (13); and once active,
only her defeat ends the Fort (14). Four Clauses were added in the grilling: the summon tiers of the Eyes and
the Fort, a Civilian walking in, and Monstrous Strength on a ride.

**Why she finds what she finds.** Her Noble Phantasm is not cast: it is four Structures placed over four
Turns, and then a field that takes from one side and pays the other. Structures had been targeted, never broken;
and a field had taken, never shown what it paid. Her Skills are a check, a cooldown and a window, and each had
reported less than it did.

### 46.20.1 What she cost the engine

| Commit | Finding |
|---|---|
| e62c155 | The rulings built: the heal choice and the split, per-viewer marks, Bellerophon's reach, the ride's one pick, the Civilian's death on entry |
| 6fadd45 | Only her defeat ends the Fort; its corners cannot be targeted |
| fda14b5 | Structures under attack; a Skill card's check and cooldown; worded refusals (§46.4-HA to HG) |
| 072eda8 | A field's card lists what it pays; a contact pass posts one (§46.4-HH, HI) |
| 45f4c1a | The Eyes reach Civilians; the first Round forbids the Mark (§46.4-HJ, HK) |

Two more readings were ruled on 2026-10-06 and built: the Eyes reach Civilians, who always fail their check
(§46.4-HJ); and the first Round forbids every action that counts as an Attack but the Mark, which was ruled again to
be allowed (§46.4-HK).

### 46.20.2 What was staged

Named in each evidence line: opening positions and every move into reach or out of a guard's; Agility set to
1 or 20 to force a tier's branch; cooldowns, Turn records and the attack budget reset to press a Clause again
the same Turn, the four corners among them; Health lowered to show a heal and raised to survive Bellerophon;
No Buff laid on Medusa; her Master defeated to make her Free and revived after; a Civilian's MOV raised to 3 to
walk it in; Medusa revived after the Fort's end to place a fresh mark. Magic Resistance's chance clauses, the
"if NP" halves, the ZON and the buff-removal selector were pressed through the live board's engine, each with
its differential.

## 46.21 Ozymandias — the Servant whose Noble Phantasm is a place

**All 115 of his Clauses were Pressed or Observed on a live board** (#189, 2026-10-06). Twenty readings were
ruled on 2026-10-06. He has no Passenger Seat (1). Against Dark, Mesektet is 4× × 2 + 100 and his Normal
Attack doubles on its own, the ×2 its own factor at stage 3 (2, 3, 17, 18). His Master keeps some Health after
paying (4). Divine Protection's 10% revives the Sphinxes only (5). Revived, he keeps the Complex (6). God's
Curse reaches inside only, and binds every Servant there, his allies too, Divinity B or higher excepted (7, 8).
The 3000 counts what enemies deal to his side inside in one Round (9). Pyramid Drop needs the Complex, which
ends first (10). The Bulb's 2×2 hits everyone in it but him (11). A Sphinx's Luck is its own copy (13). The
Sphinx of Abu el-Hol is a passive Noble Phantasm item (14). And from a Sphinx's *"Move/Attack once"* came a
general rule: **without Double Move, a Unit may Move then Attack, or Attack then Move, never Move–Attack–Move**
(12, 15, 16; `rules/budget.mjs#mayMoveAfterAttack`, stamped as `movedBeforeAttack`).

**Why he finds what he finds.** His second Noble Phantasm is a field that holds summons, curses everyone else
inside, revives, and ends four different ways, one of them by a third Noble Phantasm. Fields had been opened
and closed; they had not taken Units with them, given them back, or been ended by an attack mid-declaration.
His Skills reach allies' clocks, which a caster-side phase had never been asked to do.

### 46.21.1 What he cost the engine

| Commit | Finding |
|---|---|
| 78c2378 | The rulings built, and Move–Attack–Move for every Unit |
| 80bcc7e | The Dark doubling at stage 3 (`normalAttack.conditionalMultipliers`) |
| 7ea3a9d | An ally's cooldown cut lands on the ally; a landed chance shows its roll (§46.4-HL, HM) |
| 3e7d470 | A killed Civilian gets no Process; a straight reach from a field's edge (§46.4-HN, HO) |
| 2299fa0 | A component-only band re-sources the swing; "with no MAG Rank" (§46.4-HP, HQ) |
| 4b75b56 | God's Curse spares what is only Categorized as a Noble Phantasm (§46.4-HR) |
| e37d983 | A revival posts a card (§46.4-HS) |
| 07c81c1 | The Sphinxes come back with what their tokens held (§46.4-HT) |
| 1f87bd0 | A spent field ends before the Processes; a refusal ends once; the Element row (§46.4-HU to HW) |

Two readings were ruled after the press, both as built: a Unit with no MAG Rank is never "up to B" for Magic
Resistance (§46.4-HX), and the Complex breaks on two Noble Phantasms in a Round, from outside and within
together (§46.4-HY). Pyramid Drop's "ends first" means the Sphinxes vanish before it lands and Divine Protection
no longer covers his allies from it.

### 46.21.2 What was staged

Named in each evidence line: opening positions and every move into reach, the Sphinxes among them; cooldowns,
Turn records and the attack budget reset to press a Clause again the same Turn; his Master's Health set to 183
to pay for the Complex and the Drop, and defeated to press its delayed end; Ramesseum Tentyris' `expended`
cleared to raise it again after each ending; a Kingprotea's MAG raised to A; the Sphinx Queen wounded to 600;
the Round's damage window set to 2950 to cross 3000 with one swing; Karna's Mana Burst cooldown cleared. Magic
Resistance's chance clauses, his Sustainability inside the Complex and the Debuff rolls were pressed through
the live board's engine, each with its differential.

## 46.22 Penthesilea — the Servant a Greek Male decides

**All 74 of her Clauses were Pressed or Observed on a live board** (#190, 2026-10-06). Ten readings were ruled on
2026-10-06: a Greek Male is a Servant, for Hatred and for Atk Up (GreekMale) (1); she goes for the nearest, the
player picking between two at one distance (2); under Hatred she only Moves and Attacks, Outrage Amazon on him
being an Attack (3); she Moves towards him with all her MOV and may not end her Turn short (10). Built as they
stood: Hatred switches Mad Enhancement on during its lock (4); Mad Enhancement's Command Spell holds it off for 1◈
beside a Greek Male (5); an idle Turn costs her Master nothing (6); an Atk Up (Charisma) she already holds keeps
working under Mad Enhancement (7); Goddess of War lowers her own Evade rolls (8); Def Down lands only when the hit
deals damage (9). Three more were ruled after the press: Hatred cannot switch Mad Enhancement on while her Master is at 30 or less (11); the floor holds inside the 2◈ lockout too (12); the forced deactivation holds at any moment (13).

**Why she finds what she finds.** Hatred of Achilles is positional and compels, so it asks the board at every
move and every Turn's end; and nothing on the live board had ever asked. Her sheet also prices a Skill in a
Command Spell spent in her own Turn, which no control could spend.

### 46.22.1 What she cost the engine

| Commit | Finding |
|---|---|
| ffedd17 | The rulings built; the Grand Order setting read (§46.4-IM) |
| d2725d1 | A moved token invalidates once its move has settled (§46.4-IC) |
| 64828b9 | The End Turn gate and the drag gate see Hatred; a one-panel drag measured from its origin (§46.4-ID, IE) |
| 7ac7e39 | A Turn end's Health change posts a card (§46.4-IF) |
| 0f32e05 | A Normal-Attack-only rider is not filed on an NP (§46.4-IG) |
| 0fe8bc7 | A rolled modifier's die is on the card (§46.4-IH) |
| 0349eb7 | An own-Turn Command Spell from the Master's bar; suspension of a passive, and its lapse (§46.4-II to IK) |
| 4c1ccab | A contracted Servant serves its new Master's side (§46.4-IL) |
| b3cccd8 | Readings 11 to 13: the forced deactivation at any moment, over Hatred; the floor inside the lockout (§46.4-IN to IP) |

The three readings the press raised were ruled and built after it (§46.4-IN to IP).

### 46.22.2 What was staged

Named in each evidence line: opening positions, and Achilles, Heracles and Karna placed into or out of reach;
Heracles made her ally for the ally half and the Grand Order setting switched on for it; her Master's Health set to
40, 60 or 183 to pay, to floor or to be defeated; Karna's Turn record, budget and Brahmastra cooldown reset to strike
her again, his Master's Health restored to pay; her own cooldowns and Turn record reset; Mad Enhancement switched
off or on directly for the passives' differentials; No Buff, Skill Seal and Atk Up (STR) laid on her and removed;
Conquest's sparing switched off for clause 5; her Health restored after Karna's NPs defeated her once. Charisma's
passive, Mad Enhancement's MAG halving and its immunity to buff removal, Golden Rule's Debuff Immune, Goddess of
War on an NP and the ally half of Hatred were pressed through the live board's engine, each with its differential.

## 46.23 Nemo — the Servant who takes his allies under

**All 105 of his Clauses were Pressed or Observed on a live board** (#191, 2026-10-10), on the VPS copy of
`fgt2026`. Thirteen readings were ruled before the press on 2026-10-10, and a fourteenth after it: a dice
count and a flat value roll no ±5d10, and the ZON penalty comes off once (§46.4-IY). Live, six 6s dealt 150
with one Injury Roll, 100 outside the ZON; Barrel Bombing dealt 150, 100 outside it.

**Why he finds what he finds.** Zero Sail is the only pocket dimension in the game, and almost nothing about it
had ever run: its exit was a hook nobody heard, its terrain tag and its restriction had no reader, nobody aboard
was stamped as aboard, and the Home Base check read a board key that does not exist. The dimension had been
designed and unit-tested in its pure half and never driven.

### 46.23.1 What he cost the engine

| Finding | Where |
|---|---|
| The Storm Border never surfaced: `fgtDimensionExitOffer` had no listener. A Resurface control, a stored plan, the boundary carrying it out, a forced exit with a warning and a fallback | `engine/dimension.mjs`, `rules/actions.mjs`, `apps/hud/action-bar.mjs`, `net/operations.mjs` |
| Surfacing never switched Zero Sail off or started its 5◈ | `engine/dimension.mjs#endZeroSail` |
| No ally ever entered (no chooser); every enemy rolled unasked; Civilians counted as enemies | `enterDimension`, `manifestFor` |
| The inside had no edge; entrants kept their panels | `interiorOf`, `entryPlacement`, `canStopOn`, `io.move` |
| Nothing kept a Unit inside from targeting or being targeted from outside (#178) | `rules/platforms.mjs#crossLevelLegal` |
| `terrainTags`, `restrictions` and the aboard-stamp were unread for a dimension | `rules/terrain.mjs`, `rules/snapshot.mjs#annotatePlatforms` |
| The landing check read `board.homeBases`; the board has `zones`, whose side is `faction` | `placementIsLegal` |
| The Luck Check on his death ran before Guts, Erased an empty list, and showed no die | `engine/attack.mjs#resolveDimensionalDefeat` |
| Zero Sail could be clicked off inside | `nemo-zero-sail.yml`, `deactivation.byOwner: false` |
| Quickfire's Evade override offered Lucky Evasion; its roll log never reached the card; a Counter never withheld its refund | `combat-process.mjs`, `engine/attack.mjs` |
| Triton's Conch dealt every ring band 0 and rolled ring 0's chance | `attack.bandOf`, `declaredChance` |
| General: §46.4-IQ to IY | |

### 46.23.2 What was staged

Named in each evidence line: opening positions and every placement into and out of reach; Waterside painted
under Nemo; Heracles given the Large attribute for Great Ram; Slow, Guts and No Buff laid on Units; dice forced
through `CONFIG.Dice.randomUniform` for a Crit, the Slow rider, Karna's 18+ entry and both Luck Checks; cooldowns
and Turn records reset to press again after a fix; Nemo's Health set to 30 or 10 to be killed, and his defeat
undone between the pass and fail sessions; the dimension's `activatedAt` moved forward to keep it submerged. Every
movement Clause was driven through `TokenDocument#move`, the drag's own call: CDP drags move no token on the VPS's
headless Chrome. The Counter that withholds Quickfire's refund could not be answered inside its timer over CDP;
that Clause was found by reading and fixed, and stands at `Pressed (engine)`.

## 46.24 Raikou — the Servant who is five

**All 128 of her Clauses were Pressed or Observed on a live board** (#195, 2026-10-11), on the VPS copy of
`fgt2026`, after 18 readings were ruled on 2026-10-10. The board found sixteen engine defects, all of which reach
other Servants (§46.4-JI to JX), and four in her own content. One more is open (§46.4-JY).

**Why she finds what she finds.** Her kit hangs on time and on herself. Tenmōkaikai is a mode with an upkeep paid
at Turn ends that are not hers, a limit read at one moment, a cooldown that starts at its end, four summons that
leave with it and a guard around her. Dohatsu Tenshou is five Processes under two rule sets. Every one of those
exercised a reader that had only ever seen the simple case.

### 46.24.1 What she cost the engine

| Finding | Where |
|---|---|
| A signed span threw in the Damage Step | `raikou-buff.yml`, `content-ticks.test.mjs`, `attack.mjs#fireDamageDealt` |
| An expiring effect skipped its in-Turn handler | `scheduler.mjs#fireEvent` |
| Instances read the top block; a Counter per instance | `attack.mjs#damageBlockFor`, `counterAvailable` |
| Copies' MOV from the derived stat; they never left; the last was not the last | `summoning.mjs#inherit`, `leavesWithMode`, `snapshot.mjs#annotateLastOfSummonGroup` |
| The NP's element unauthored and then unseen by the preview | `raikou-tenmokaikai.yml`, `attack.mjs#withGrantedElement` |
| Lightning resistance on the whole total | `raikou-mana-burst-lightning.yml`, `elements.mjs#DamageModifier` |
| Upkeep on the wrong Turn ends; the limit read at any moment; no cooldown; no card | `raikou-tenmokaikai.yml`, `rules/modes.mjs#forcedOffNow`, `scheduler-hooks.mjs#onModeEnded`, `turn-report.mjs` |
| The slot greyed while on; a queued End not cancellable | `action-bar.mjs#endVerdict`, `queued-ends.mjs#cancelEnd` |
| Mana Burst on a ride (taken back by #206 §46.4-MC); on a Counter without its Dodge | `action-bar.mjs#rideFrom`, `attack.mjs#siblingMessages` |
| A resisted rider read "hit" | `applier.mjs`, `attack.mjs#fireDamageDealt` |
| General: §46.4-JI to JX | |

Her own, fixed in content: Dohatsu Tenshou hits every Unit in its 3x3 (reading 16); Genji is one effects phase with
values that follow Mad Enhancement live (reading 3); Crit Up and Crit DmUp (Martial) carry both figures; the
`Raikou` buff files under `flatDamage`.

### 46.24.2 What was staged

Named in each evidence line: positions; her Master's Health raised or lowered between presses; Mad Enhancement
switched off or suspended through `suspendedUntil` to reach the calm half; cooldowns and Turn records reset to press
again after a fix; Medusa, Mannanán, Heracles and Raikou revived between presses; the copies' last three brought
down by a damage write before Usui; and the two prompt timeouts raised to 300 s while a Counter was driven over CDP,
then restored to 45 and 60. Her defeat for TK.defeat came from Medusa's Normal Attack: a damage write had defeated
her without `unitDefeated`, which is not a press. Several `nextTurn` calls were repeated by the helper reading a
stale log; see the open Surprise on Round boundaries.

## 46.25 Mannanán mac Lir — the Servant who answers

**All 128 of her Clauses were Pressed or Observed on a live board** (#197, 2026-10-11), on the VPS copy of
`fgt2026`, after 15 readings were ruled the same day. The board found eight engine defects that reach other Servants
(§46.4-JZ to KG) and four in her own content.

**Why she finds what she finds.** Almost everything she does happens on somebody else's Turn: a counter on being
attacked or debuffed, a cancel at another Unit's declaration, a revival at her own defeat, tokens at Turn ends that
are not hers. Each of those is a door the engine opens on her behalf, and each door had skipped something the
ordinary door does.

### 46.25.1 What she cost the engine

| Finding | Where |
|---|---|
| `until <event>` never ended | `domain/tick.mjs`, `effect-applier.mjs`, `scheduler.mjs#fireEvent` |
| A counter per Process | `attack.mjs#flushAutoCounters`, `auto-counter.mjs#takePending` |
| The reaction timeout threw | `rules/await-policy.mjs` |
| The counter on her bar | `rules/windows.mjs`, `ability-use.mjs#classifyUse` |
| Counters and cancels not Acts | `attack.mjs#flushAutoCounters`, `#resolveNPCancellation` |
| A resisted Instakill read "inflicted" | `attack.mjs#resolveNPCancellation` |
| Holder Mode revived twice | `mannanan-gods-holder-possession.yml` |
| Tradition Carrier extended "this turn" | `effect-applier.mjs` (reading 5) |
| A ride's hit measured from its end | `attack.mjs#attackFacts` (Q3) |

Her own, fixed in content: the spend's Crit Up ends with the Combat Phase (reading 3); Holder Mode revives with no
offer (reading 15); the reflect is computed against its user for a single-target Noble Phantasm too (reading 13).

**The press's three questions, ruled 2026-10-12.** Q1: a Stun that lands with the hit stops the counter it provoked,
as `flushAutoCounters` already did. Q2: the counter's c and d come from performing it, a and b from its hit. c is
now `when: afterProcess`; pressed with Raikou Dodging, her NP cooldown fell 21 → 20 and her tokens rose 3 → 4, and
neither Def Dwn (C) nor S.Crit Up landed. Q3: every hit of a ride is at Range 1; pressed with Medea struck one panel
into a four-panel ride, the card read *"BA(STR) × 1 +150, BA(MAG) × 0.3 +75"*, the Range 1–2 band.

### 46.25.2 What was staged

Named in each evidence line: positions; the `fragarach` effect staged for the counter presses once Enbarr itself was
pressed; tokens, cooldowns, Health and Turn records reset between presses; her Master moved back into her ZON and
healed; Shock, Stun, Burn, Bleed and Crit Dwn cleared after Dohatsu Tenshou; Holder Mode switched off to press Toole
Fragarach and Possession; EMIYA moved to Faction 2 as Toole's target; defeated Masters and EMIYA stood back up;
Medea given `outsider` for one preview. Round 4's Faction 2 Turn passed unused once, by the helper reading the
mislabelled turn log.

## 46.26 Kingprotea — the Servant who grows

**All 102 of her Clauses were Pressed or Observed on a live board** (#198, 2026-10-12), on the PC copy of `fgt2026`,
neutral Region, after 15 readings were ruled on 2026-10-11 and built (31aae3c). The board found seven defects that
reach other Servants (§46.4-KH to KO), two left open (KP, KQ), and one in her own content.

**Why she finds what she finds.** She is the only Unit whose footprint changes, and the only Servant whose Noble
Phantasm is an area that can hold several targets at every size. A footprint that grows asks a question at a Turn's
end and moves other Units; an area hit by three Processes at once exposed every rule that had assumed its Processes
arrive one after another.

### 46.26.1 What she cost the engine

| Finding | Where |
|---|---|
| Airavata from a grown footprint; two placements a side at 2x2 and 4x4 | `targeting/shapes.mjs#edgeOffsets`, `resolve.mjs#edgeShifts` |
| A shove along one line, pinned to the nearest free panel | `rules/movement.mjs#clearFootprintPlan`, `Knockback { direction: arrival }` |
| Growth from a corner her owner picks | `engine/token-footprint.mjs#growthPlacement` |
| A stock's worth on the stock | `rulesOncePerBearer`, `effects/proliferation-stock.yml` |
| Mad Enhancement's ZON stacks | `class-skills/mad-enhancement.yml` |
| General: §46.4-KH to KO | |

Her own, fixed in content: NP DmUp (GAO)'s exception is read off the use of Monstrous Strength as well, so a use with
no stocks still spares the charge (reading 12).

**Readings, as built.** One Huge Scale gives nine stocks, not ten: the first comes once a full ⅓◈ has passed and an
effect does not act on the Turn it ends. Huge Scale's Passives 2 and 3 stay on the Skill, so suspending it takes the
NP reduction and the removal resistance and leaves her size; a Skill Seal reaches no passive at all.

### 46.26.2 What was staged

Named in each evidence line: debuffs laid on her for the cleanse; NP, Monstrous Strength, Earth Mother's Wail,
Self-Suggestion and Infantile Regression cooldowns reset to press again; targets healed and stood back up; her
attacked flag and her faction's attack pool cleared; stocks applied through the live effect flow (to reach ten, to
reach 4x4, three for Infantile Regression's ⅓◈); GAO set to 2 or 3; Medea, Kiritsugu, Van Gogh, Karna and Heracles
moved into reach; Karna given `outsider` and Van Gogh's struck for one press each; Medea moved to Faction 1 with her
Territory Creation at EX for the tie; Kiritsugu given Suppression; her Master moved into her ZON, set to 40 for the
forced deactivation, healed to 100 and Mad Enhancement switched on directly for clause 5. Her walks past the first
panels were driven by `TokenDocument#move` from Player1's client: the extension's drags moved her part of the way.

## 46.27 Hassan of Serenity — the Servant whose poison waits

**All 73 of her Clauses were Pressed or Observed on a live board** (#199, 2026-10-12), on the PC copy of `fgt2026`,
scene *Serenity Audit*, after 16 readings were ruled the same day. Readings 10 and 11 changed built content
(b2a2d74). The board found five defects that reach other Servants (§46.4-KR to KU, KW), and the build one more (KV).

**Why she finds what she finds.** Her sheet is about information: who can see her, who may answer her, and a debt
that comes due later. Every hidden path she opens is a path that runs on somebody else's client or at somebody else's
moment: an aura applied for her by the scheduler, a reveal driven from a document hook, a Round's end read after the
Round has moved on.

### 46.27.1 What she cost the engine

| Finding | Where |
|---|---|
| Secret Poison banks its ticks and explodes at the reveal (reading 10) | `I.bankSecret`, `io.bankSecret`, `concealment.mjs#discloseSecretPoison` |
| Zabaniya's riders ignore Magic Resistance (reading 11) | `ignoresResistanceFrom: [magicResistance]` on the rider phase |
| General: §46.4-KR to KW | |

**Readings, as built.** The bank is keyed by inflicter and signed. It lands as one hit of Poison damage with no
breakdown, so the applier's `defeatIfLethal` runs and revivals answer: Heracles fell to 200 banked and Battle
Continuation stood him up; at 2560 he fell for good. Her own Master stood in her aura and died to her reveal, which
reading 9 allows. A victim defeated first leaves a card saying its Poison is gone. The bank row on the sheet is the
GM's alone.

### 46.27.2 What was staged

Named in each evidence line: Presence Concealment, Shapeshift, Danse Macabre and Zabaniya cooldowns reset to press
again; Presence Concealment's expiry moved to 12 to hold the second bank, and the instance laid directly twice for the
AoE coin; Medea's attack budget and attacked flag cleared for each cast; Serenity's Health restored before each cast;
units displaced into place, Drake out of the aura and back; Pois Heal laid on Achilles; Drake and Medea cleansed and
Asterios defeated by engine damage; Nine Lives set to 4; two Poison probes on Heracles; Heracles's Master's Round flag
written once to check §46.4-KU. Her walks were driven by `TokenDocument#move` from Player1's client.

## 46.28 Scáthach — the Servant built from other Servants' parts

**All 112 of her Clauses were Pressed or Observed** (#204, 2026-10-14), on the PC copy of `fgt2026`, scene *Scáthach
Audit*, after 19 readings were ruled the same day. Nine readings changed built content: 5, 8, 9, 11, 12, 15, 16, 18
and 19. The board found nine defects that reach other Servants (§46.4-KX to LG) and four open questions (LH to LK),
ruled the same day with Medea's Spells and Gate against a Command Spell; building those found LL to LO.

**Why she finds what she finds.** Half her kit is somebody else's: two Skills copied off the field, a Rune table of
sixteen rows, a Noble Phantasm whose targets roll the save. Every borrowed part arrives through a path built for the
owner, and each of those paths asked something only the owner could answer.

### 46.28.1 What she cost the engine

| Finding | Where |
|---|---|
| An unstated NP figure is the full figure (reading 5) | `rules/snapshot.mjs#resolveRuleValues` |
| The copy pick falls due at the war's start or her summon; no Turn ends until it is made (reading 8) | `system.copyPick`, `engine/copy.mjs#markCopyPicksDue`, `rules/budget.mjs#copyPicksOwed` |
| Copies from Servants only, frozen to the field the pick fell due on (readings 8, 9) | `rules/copy.mjs#copyCandidates`, `engine/copy.mjs#offerCopies` |
| The named families refuse a copy (reading 11) | `copyable: { reason: named }` on Mana Burst, `physical` on the Mystic Eyes |
| Alpi pays once per Attack (reading 12) | the `attackLanded` event, `attack.mjs#fireAttackLanded` |
| Gate of Skye only its Luck Check avoids (reading 15) | `damage.unavoidable` |
| MAG ranks by letter (reading 16) | `gateOfSkyeSaveModifier` banded |
| A failed shove is no Cover (reading 18) | `damage.noCover`, the `uncovered` record |
| Any Wisdom slot cooling blocks the Gate (reading 19) | a second `abilityOffCooldown` on the `wisdomOfDunScaith` set |
| Only a Master's own Servants guard it (LH) | `rules/relations.mjs#guardsOf` |
| `damageStepEnd` fires on a hit, 0 included (LI) | `attack.mjs`, through `ridersFire` |
| Round 1 greys every Attack slot (LJ) | `engine/budget.mjs#affordable` |
| A card lists resource changes (LK) | `skill-use.mjs#resourceLine`, `postCard` on the attack path |
| A Spell is not a Skill to copy | `rules/costs.mjs#isSpellAbility`, `canCopy` |
| Escape and Teleport Servant land, and beat Gate of Skye (LL) | `rules/command-spells.mjs#teleportLandings`, `interruptsOf` |
| No free escape rung (LM) | `combat-process.mjs` `s23_acceptOrEscape` |
| A Command Spell serves its own live Servant, on its own attack (LN) | `engine/command-spells.mjs#processOffers` |
| Reaction abilities answer the reaction rung only (LO) | `combat-process.mjs#pendingPrompt` |
| General: §46.4-KX to LO | |

### 46.28.2 What was staged

Named in each evidence line: tokens displaced into place, and two Masters moved into their Servants' ZON; her Agility
set to 12 before Ár; the Rune's cooldown cleared between casts for the sixteen rows; the Wisdom slots', Gáe Bolg's,
Ár's and Úr's cooldowns cleared to press again; her PRS set to 0 for the unpaid Ár and Úr; her Master's Health
restored for Gáe Bolg's cost; Medea's Stun and a Burn removed from her. The Rune rows were cast through `useSkill` as
her; each row 8 was picked on Player1's screen. Gáe Bolg's miss and Guts branches, and the failed shove, are pressed in
the test world (`scathach-gate-arena.test.mjs`).

## 46.29 Karna — the Servant bound to a rival

**All 118 of his Clauses were Pressed or Observed** (#206, 2026-10-14), on the PC copy of `fgt2026`, scene *Karna
Audit*, after 11 readings were ruled the same day. Seven changed built content: 2, 3, 4, 5, 6, 9 and 11. The board found
twelve defects that reach other Servants (§46.4-LP to MA), and two rulings after it that reach others (MB, MC). Reading 10, the MAG share alone
meeting Magic Resistance, was already built; two tests pin it.

**Why he finds what he finds.** Nearly every clause of his is a switch on another: an Activation that changes three
abilities and loses a fourth, a Riding Active that unlocks three passives, an opening choice, a rival. Each switch is a
second reader of a rule the first reader already answered.

### 46.29.1 What he cost the engine

| Finding | Where |
|---|---|
| Fated Rivals binds his Attacks to Arjuna within his current Range; an area must catch him; a Command Spell frees Karna 1◈ only while bound (reading 2) | Compulsion `within: range`, `attacksOnly`, `restrictsOnly`, `areaMustInclude`, `suspendWhileBound`; `rules/compulsion.mjs#compulsionNarrowing`, `rules/command-spells.mjs#suspendableSkills` |
| The opening choice: at the war's start or his summon, free, no Turn ends without it (reading 3) | `openingChoice`, `engine/opening-choice.mjs`, `rules/budget.mjs#openingChoicesOwed`, `OPERATIONS.askOpeningChoice` |
| Uncrowned Arms switches at the start of any Combat Phase he is in (reading 4) | the `defendingPhaseStart` window |
| Mana Burst is his Normal Attack powered up (reading 5) | `countsAsNormalAttack` |
| An element's Total Damage cut at stage 15, on its share (reading 6) | `elementTotalDefUp` |
| NP Seal stops the Activation, Skill Seal does not (reading 9) | `countsForNPSeal` |
| Riding's Active gates its passives (LQ) | `class-riding-unlocks` |
| General: §46.4-LP to MC | |

**Changed for others.** Raikou's Riding is `class-riding-unlocks` (her sheet prints Karna's sentence, LQ). Anastasia's
swimsuit cut and Soaked are the same `elementTotalDefUp`, their wording being Karna's (reading 6). All three kept,
ruled 2026-10-14. Raikou's Mana Burst no longer rides, and with the Dioscuri's counts as a Normal Attack (MC). Every
Aim attack is unevadable (MB).

### 46.29.2 What was staged

Named in each evidence line: cooldowns cleared to press again (Brahmastra, Brahmastra Kundala, Vasavi Shakti, Mana
Burst, End of Charity, Flash); his Turn record and Faction 1's Attack pool reset between attacks; his Master's Health
restored for the Noble Phantasms' costs; Skill Seal, NP Seal and No Buff put on him; the Divine attribute on
Scáthach; Achilles brought onto the board for Faction 2 as a Divinity C target, then Divine with his Divinity taken off,
then as the stand-in Arjuna by his content id, each put back after; Kavacha and Kundala restored for one Turn. Debuff
ResDwn's +50 was read by a probe that wrote nothing.

## 46.30 EMIYA — the Servant whose clauses name each other

**143 Clauses, audited as #208** (2026-10-14, 24 readings ruled the same day), built as #210 to #216 on 2026-10-15,
then pressed on the PC world the same day: all 143 Pressed or Observed, seven more findings (§46.4-MN to MT), all fixed. Its four open items were ruled on 2026-10-16 (§46.4-NJ, NK). The copy Spell, *Projection: Unlimited Blade Works*, is out of the audit (reading 1): an experimental piece, not to
be built. Readings 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 18, 19, 22 and 23 changed built content or engine; reading
15 was built and is pinned (a Dodge, and a rolled Evade, each cut Eye of the Mind's Cooldown); 6, 16, 17, 20, 21 and 24
were built as ruled and nothing here touched them.

**Why he finds what he finds.** Almost every clause of his is a sentence about another clause: Magecraft listens for a
*category* that Trace, On carried by accident, Atk Up (Trace) listens for the same category and extends itself, the
Circuits take their cue from an NP that "deals damage" and are removed by the buff that Trace, On applies, and
Reinforcement is a Spell whose timing nobody read twice. The categories and the events he names are each a second
reader of a rule the first reader answered one way. The Circuits are the clearest case: asked for in three sentences with
three lifetimes, built as one document, they had never fired at all (they named a field by its slug), would have crashed
the first Damage Step they were held for, and would have deleted themselves on the first NP.

### 46.30.1 What he cost the engine

| Finding | Where |
|---|---|
| Trace, On is a plain Skill: no `category`, so Silence does not stop it and neither Magecraft nor Atk Up (Trace)'s extension hears it; the first use is ⅓◈ and a second adds exactly ⅓◈ (readings 2, 3) | `abilities/emiya-trace-on.yml` (`category`, `isSpell`, `negatedBy` and the Silence requirement removed) |
| Unlimited Blade Works is not a Projection: Tracing cannot pick it, opening it extends nothing and gives no Range Up; Silence stops the Aria gain alone (readings 4, 23) | `abilities/emiya-unlimited-blade-works.yml` (`category`, `negatedBy` and the Silence requirement removed; the Aria handler keeps its own `not self:effect:silence`) |
| A close Normal Attack uses Kanshou & Bakuya, so Range Up and Atk Up (Trace)'s extension follow (reading 5) | the `AbilityUsed` rule action, `engine/scheduler.mjs`; the subject travels through `engine/applier.mjs#fireWriteEvent` into `fireEvent`'s `ctx.subject` |
| Overedge's two swings are Normal Attacks, each with its own Kanshou & Bakuya use; one Overedge is three uses of Projection NPs, three Atk Up (Trace) extensions and three Range Up refreshes — a consequence of readings 5 and 7, pinned in `emiya-208-arena.test.mjs` (readings 5, 7) | `countsAsNormalAttack` on `abilities/emiya-overedge.yml`; its grant rule's `AbilityUsed` |
| "An NP that deals damage" counts what is only categorized as one: Overedge yes, a plain close swing no (readings 11, 22) | `attack:isNP`, `rules/options.mjs` from `isNPAttack`; `categorizedAsNP` stamped by `engine/attack.mjs#buildAttackSpec`; facet in `rules/facets.mjs`; both Circuits' charge clause asks it |
| The Circuits fire on any Normal Attack inside the Marble, hit or miss, at the end of its Combat Process; BC's +50 needs a hit (reading 10). They had **never** fired at all: both named the field `unlimitedBladeWorks`, the slug, and a field's id is its content id | `combatProcessEnd` heard by the attacker with the attack's options and `attack:performed` (`engine/attack.mjs#raiseCombatProcessEnd`, `rules/options.mjs`); `self:inField:emiya-unlimited-blade-works` in `effects/activated-circuits.yml`, `blazing-circuits.yml`; `test/unit/in-field-names.test.mjs` |
| Each circuit is three documents: the persistent first clause, the one-shot "next NP that deals damage" (`acNextNp`, `bcNextNp`, `uses: 1`), and the Overdrive for the rest of the Round (`acOverdrive`, `bcOverdrive`). The next NP is *used*, not landed: an Evaded NP counts (decided 2026-10-15). AC and BC survive their own one-shot, which an authored `uses: 1` on the circuit itself would have spent with it | `effects/ac-next-np.yml`, `bc-next-np.yml`, `ac-overdrive.yml`, `bc-overdrive.yml`; Trace, On's `choose` options carry the pieces as phases |
| The cut and the +20% start with the next Attack, not the NP that opened them: a marker (`circuitsPending`, until the Combat Phase ends) keeps Overedge's second swing and an area NP's other Processes out (reading 12; BC mirrored, decided 2026-10-15). Firings of `combatProcessEnd` queue per attacker, or Overedge's two swings paid the one-shot twice | `effects/circuits-pending.yml`; `engine/attack.mjs#fireCombatProcessEnd` |
| "For the rest of the Round" is `until roundEnd`, from an event handler's `ApplyEffect` (reading 12). The circuits had authored `duration: "thisRound"`, which `parseTick` throws on: the first damaging NP they were held for would have crashed the Damage Step | `engine/scheduler.mjs` (`ApplyEffect` stamps `duration` for an `until`), `engine/applier.mjs#entryOfIntent`; `content-ticks.test.mjs` reads `duration` too |
| Atk Up (Trace) going, by any route, removes every piece (reading 13; ruled 2026-10-15: Cure and strip too, not only running out) | `engine/applier.mjs#resolveRemovals`; `scheduler.expireEffects` flags its removals `onRemoveRan`; `effects/atk-up-trace.yml` `onRemove` lists all seven |
| Reinforcement is used at the start of any Combat Phase he is in, attacking or attacked, and not any time in his Turn; its +30% ends with that Combat Phase (readings 8, 9). The window-only half is general: an ability whose windows exclude `ownTurn` was pressable from the sheet at any time | `abilities/emiya-reinforcement.yml` (`[combatPhaseStart, defendingPhaseStart]`, `until combatPhaseEnd`); `rules/windows.mjs#usedOnlyAtWindows`, `rules/costs.mjs` `windowOnly`, `atWindow` from `useSkill`, `resolveAttack`, the NP cancellation; `lang` `FGT.Ability.Refused.windowOnly` |
| Rho Aias protects against that one Noble Phantasm: the barrier stands until its Combat Phase ends, and the Phase takes it from the 3x3 recipients the NP never named (reading 19). Gáe Bolg Alternative is a thrown weapon, so Rho Aias holds at 1 against it, and no other NP is (reading 18) | `abilities/emiya-rho-aias.yml` (`until combatPhaseEnd`), `engine/attack.mjs#barriersOfThisPhase`; `damage.thrownWeapon` on `abilities/scathach-gae-bolg-alternative.yml` |
| Range Up (Hawkeye) is its own effect: it adds to another Range Up (Kiritsugu's Familiars) and reapplying it extends only itself (reading 14). A second cast in the same Turn used to change nothing: a handler's `ApplyEffect` restamped the clock from now over the flow's extension | `effects/range-up-hawkeye.yml`, `abilities/emiya-magecraft.yml`; `engine/effect-applier.mjs#mergeEmitted` (`extendsFrom`), `engine/landing.mjs` |
| Any successful Evade cuts Eye of the Mind's shared Cooldown by ⅓◈, Dodge included, on both Ranks' mirrored clocks (reading 15, as built; pinned with a Dodge from the Skill itself and with a rolled Evade) | `engine/attack.mjs#autoEvadeFrom` / `fireEvadeSucceeded`; `emiya-208-arena.test.mjs` |
| General: §46.4-MD to MM, and from the live press MN to MT | |

**Changed for others.** Every Servant with a window-only ability: Trofa, Eye of the Mind (True) and (False), Rho Aias, the
three Monstrous Strengths, Runner Comet, Watermelon, Akhilleus Kosmos, Uncrowned Arms Mastership, Kiritsugu's shot,
Scales of the Sacred Fish and Fragarach are no longer sheet buttons (§46.4-MK). Shock's *"current Agility +1"* is paid by a Cure
too (§46.4-MF). Scathach's Gáe Bolg Alternative is a thrown weapon (reading 18). Kiritsugu's Familiars and EMIYA's Magecraft no
longer share a Range Up.

### 46.30.2 What was staged, and what stays open

**The live press** (scene *EMIYA Audit*, 2026-10-15): every Clause by Player1's buttons or Observed with a differential,
the log in #208. Staged and named there: forced moves, cooldowns, Health and Aria set by hand. Open from it: does Activated
Circuits cut the Cooldown of the NP whose swing triggered it (Overedge 6 → 4)? Rho Aias's floor against Gáe Bolg
Alternative is held by the arena test alone, because both live Gáe Bolgs Instakilled first.

**The build** and its tests ran in the test world (`FOUNDRY_PATH` copy). Named in each test: Heracles as the foe, `w.dice.every(50)` (or 99 where an
Instakill must not land); EMIYA's Luck maximum raised to 20 or 30 so a gain shows; Hrunting's Cooldown set to 21 to read
a cut; Unlimited Blade Works as a static region whose field id is the Noble Phantasm's content id and whose panels are
the 7x7 a real one stores; an `atkUp` of 900% on Scáthach and Anastasia for the size of an NP against Rho Aias's 1400;
the Round's end fired through `fireEvent("roundEnd")` and the applier, not the clock.

Open, for the lead:

- **Rho Aias and an NP's riders: ruled 2026-10-16** (§46.4-NJ). It protects from the whole NP: held, the riders on a
  covered Unit are dropped; broken, they land after the damage; kept back, they shape nothing. Gáe Bolg Alternative is
  stopped whole. Not Gate of Skye's Death: only its Luck Check saves. Rho Aias is never offered against an NP with no damage.
- **"Categorized as NP" for every NP rule: ruled 2026-10-16** (§46.4-NK). `attack:kind:np` carries it; `attack:isNP` is
  retired.
- **Overedge's own swings cut Overedge's Cooldown: ruled 2026-10-16**, as built (OE.cd, 6 → 4 live).
- **RA.thrown live** waits for the next press: under the new ruling Gáe Bolg's damage branch always runs behind the barrier.
- **One Overedge is three uses of Projection NPs**: three Atk Up (Trace) extensions and three Range Up (Hawkeye)
  refreshes, its own and one per swing. A consequence of readings 5 and 7, pinned in the arena test. Worth a look on the
  live board.
- **A missed NP counts for the Circuits** ("uses an NP that deals damage" read as use, not hit; decided 2026-10-15), and a
  Cure or a strip of Atk Up (Trace) takes AC and BC with it.
- **A manual delete from the sheet** (`effect.delete()`, GM only) is not an intent and runs no `onRemove`, so a GM who
  removes Atk Up (Trace) by hand leaves the Circuits.
- **An `until combatPhaseEnd` buff whose Phase never opens.** Reinforcement is cast at the start of a Phase, and a
  declaration refused after the window leaves its N.Atk Up with no end (Mannanán's Tradition Carrier is the same).

## 46.31 The Dioscuri — the Servant who is two

**115 Clauses, all 115 Pressed or Observed** (#209, live 2026-10-15, PC world `fgt2026`). 11 readings were ruled 2026-10-14 and six tickets
built them (#218 to #223, 2026-10-15). Seven changed built content: 1, 2, 3, 6, 8, 9 and 10. Three were already built
and are pinned by tests: 4 (Mana Burst on a Counter), 5 (an effect on both twins counted twice) and 11 (a Counter
answers the declarer). Reading 7 (the leash of 2) is as built. The board found five defects that reach other Servants
(§46.4-MU to MY), and #223's ruling reaches every Servant who inflicts Def Dwn (A) or (C).

**Why they find what they find.** Two Servants who are one: every rule that asks "which Servant?" has two answers, and
each reader had picked one. A slot was drawn by class and a class belongs to one of them; a Cooldown was cut on the
copy that was asked; a Range was measured from whoever declared. Each was a reader that did not know the other twin.

### 46.31.1 What they cost the engine

| Finding | Where |
|---|---|
| Pollux is a Saber, Castor stays an Avenger; the pair's slot is Saber; both read Saber to an enemy before the reveal (readings 1, 8, 9) | `servants/{pollux,castor}.yml` (`servantClasses`, `classContainer`), `rules/war-setup.mjs#catalogueEntryOf` and `candidatesFor` (the companion is never drawn alone), `engine/summon.mjs#servantCatalogue` |
| War setup gave the second twin no faction, no Contract and no token (§46.4-MW) | `engine/war-setup.mjs#seatPartners`, `deployTokens` |
| One Cooldown clock: a use starts it on both copies, a cut by either twin reaches both, the per-Turn tick runs at one rate (reading 2) | `engine/cooldown.mjs#sharedCooldownIntents` and `twinsOf`; `scheduler.mjs#CooldownDelta`, `#advanceCooldowns`; `skill-use.mjs#cooldownChanges`; `command-spells.mjs#effectIntents` |
| A cut on the attack path prints a line for each copy that moved | `attack.mjs` (the `cooldown` rider), `skill-use.mjs#cooldownLine` |
| Mana Burst's own cut and Shvibzik's were rule elements in an `applyEffects` phase and landed nowhere (§46.4-MU) | `abilities/{dioscuri-mana-burst-castor,anastasia-summer-shvibzik}.yml` (now `cooldown` phases), `tools/lib/content.mjs` (the build refuses the shape; `PHASE_ACTIONS_STILL_DROPPED`) |
| Self-Replenishment set the NP clock to 0 instead of cutting 2 Turns (§46.4-MX) | `scheduler.mjs#CooldownDelta` reads a table's `amount` and `direction` |
| Mad Enhancement's +55% is halved on Mana Burst, which sums BA(MAG) while counting as STR: **25**, not the ticket's 27.5, because the template floors a halved figure to a multiple of 5 for every bearer (reading 3) | `damage/pipeline.mjs#stage1Base` (derives `attack:usesBase:<component>`), `facets.mjs` (`usesBase`), `class-skills/mad-enhancement.yml` |
| Mana Burst is a Counter, as Raikou's is (reading 4): already built, now pinned | `rules/counter.mjs#answersACounter`, `rules/costs.mjs` (`isCounter` lifts the own-Turn window); `test/helpers/process.mjs#playProcess` |
| The joint NP counts an effect on both twins twice: two Divine Cores are +160 (reading 5): already built, now pinned | `damage/pipeline.mjs#activeMods` (concatenation, Ch. 41 Q12) |
| The joint NP is in Range when either twin is within 2 of the target (reading 6) | `targeting/resolve.mjs#resolveAnchor`, `#partnerPanelsOf`; `alsoFrom: partner` on `dioscuri-tyndaridae.yml`; the build refuses it elsewhere (`tools/lib/content.mjs`) |
| The Crit Chance the joint NP rolls against is both twins', by NP figure only (reading 10) | `checks.mjs#critChance` (`alsoFrom`), `damage/pipeline.mjs#modifierSourceUnits` (the one reader of which Units join), `attack.mjs` |
| A Counter against the joint NP answers the twin who declared it (reading 11): already built, now pinned, with the Range interaction of reading 6 | `attack.mjs#counterAvailable` and `#runCounter` (both read `state.attackerId`); `alsoCountsAsAttackFor` touches the budget alone |
| Def Dwn (A)'s Luck −1 and (C)'s Agility −1 are for damage received from an *Attack*: a field's, a toll's and a cost's never raised `damageTaken`, a Knockback's measured damage did (#223, §46.4-MV) | `attack.mjs#buildAttackSpec` (`plainDamage`), `rules/options.mjs` and `rules/facets.mjs` (`attack:plainDamage`), `effects/def-dwn-{a,c}.yml` |
| General: §46.4-MU to MY, and from the live press MZ to NI | |

**What changed for others.** Anastasia's Shvibzik turns her NP clock now (§46.4-MU). Every Servant who inflicts Def Dwn (A) or
(C) — Anastasia's Snegleta, Van Gogh's Het Gele Huis and The Yellow House, Mannanán's Fragarach Counter — no longer
drains Luck or Agility from a Knockback's measured damage (§46.4-MV). Mad Enhancement's halving reads the base an attack adds
up, which changes no attack of its other five bearers.

**The ticket said 27.5; the engine gives 25.** Mad Enhancement's +55% halved on Mana Burst is 27.5, and the shared
template floors a halved figure to a multiple of 5 (`magnitudeRoundTo: 5`, Kingprotea's 85 is 40 on her sheet). One
rounding for every bearer was decided on 2026-10-15, and a test names it.

**`classContainer` is seeded-then-owned** (`content/authored-fields.mjs`): a pair already in a world keeps "avenger" until it
is re-summoned or edited. `servantClasses` is pack-owned and updates. A fresh pair comes from war setup, which writes the slot.

### 46.31.2 What was staged

The live press (scene *Dioscuri Audit*): both twins Player1's, on one Master of Saber, against Heracles, Medea, Drake and
Scáthach. Staged and named in #209's log: cooldowns cleared to press a Skill twice, forced moves to open a riding lane and to
put an attacker in reach, an Attack reset (`fgtStageReset`), the Master's Health set to reach Mad Enhancement's limit, and a
damage or defeat intent to fell the Master in one blow and to replay the Sustainability sweep. Ten findings, §46.4-MZ to NI.

### 46.31.3 Left open

- **An Evaded Mana Burst pays nothing.** Its NP cut (Castor's) and its Evade (Pollux's) ride `afterDamage`, so a Mana Burst
  the defender Evades cuts no clock and grants no Evade. Not ruled; left as built.
- **`No Crit` and `G.Crit` stay the declarer's.** The joint NP combines both twins' Crit Chance and Crit Damage modifiers
  (reading 10), not the flags that short-circuit them. Not ruled.
- **Jabberwock's Alice Eater** (§46.4-MU) needs a phase kind that moves a summon's expiry; **NP Degen** (§46.4-MY) never adds its Turn.
- **`chosenCooldowns`** (EMIYA's Tracing) is the one cooldown cut not mirrored to a twin; nobody in a group has a chosen
  cooldown, so it is left unbuilt rather than built untested.
- **A wizard-built pair was looked at live** (2026-10-15): `commitWar` seated both twins with one side, one Contract and two
  tokens (§46.4-MW). `commitWar` still has no test of its own.

## 46.32 Hundred-Faced Hassan — the Servant who is a hundred

**82 Clauses: 81 Pressed or Observed, one not applicable** (#226, live 2026-10-16, PC world `fgt2026`, scene
*Hassan Audit*). 29 readings were ruled 2026-10-16, and nothing of him existed before them: no Servant file, no
abilities, and no engine for a Servant made of many Units drawn from a pool. He is now built and pressed end to end,
from the war's setup to a count of 0. `PC.7` (an Active Skill aimed at an enemy) has no Skill on his sheet to press.

**Why he finds what he finds.** One Servant, many actors: every rule that counts Servants, grants per Servant, or
names one has to choose between the hundred and the body. The Conquest granted per body, the card named no body, and
the count had to live where no body could take it with it when it fell.

### 46.32.1 What he cost the engine

| Finding | Where |
|---|---|
| The legion: the count on the Master (`legions`), bodies `Hassan N` built from the first body as summoned, the reserve as the count less the field, numbers never reused (readings 2, 5, 18, 27) | `engine/legion.mjs`, `rules/linked-group.mjs#annotateLegions`, `engine/board.mjs#legionPoolsOf`, `data/actor/{master,servant}.mjs` |
| War setup: 1 to 10 bodies in the Home Base, the Master's pick; his own Agility and Luck rolls moved by ±3 in the wizard (readings 3, 25) | `engine/legion.mjs#startLegion`, `engine/war-setup.mjs#commitWar`, `apps/setup-wizard.mjs`, `engine/summon.mjs#adjustSummonLine` |
| A Round's deploy from Round 2: free panels, the Master's half in a Great Holy Grail War (cut between the two Home Bases), within 2 of the base in any other; at most ten on the field (readings 4, 22, 23) | `rules/linked-group.mjs#deployPanels`, `engine/legion.mjs#offerLegionDeploys`, `scheduler-hooks.mjs#beginRoundSequence` |
| A body's defeat is −1 and leaves the board; only the last is the Servant's, for the Grail too; none on the field with a reserve is alive off the board; Sustainability ends the hundred (readings 1, 17, 20 to 22) | `io.defeat`, `engine/legion.mjs#survivesBody`, `#bodyFell`, `#exhaustLegion` |
| Shared clocks except PC and Battle Retreat (`ownCooldowns`); NP Regen ticks the shared clock by the strongest body; clocks held while no body stands (reading 9) | `engine/cooldown.mjs#twinsOf`, `scheduler.mjs#sharedClockOf`, `engine/legion.mjs#sharedClock` |
| Zabaniya: gated on more than 10 remaining (`legionAbove`); 4d6 bodies paid at the Phase's end, reserve first, then field bodies the player picks, removed and not defeated; 0 defeats him (readings 2, 19, 20) | `rules/items.mjs`, `engine/attack.mjs#payLegionPriceOf`, `engine/legion.mjs#payLegionPrice` |
| Battle Retreat leaves the Attack: a targeted Attack is cancelled for every Process, an AoE goes on without him; a `move` phase, the heal, the strip (readings 12, 24) | `combat-process.mjs` (`withdrawn`), `attack.mjs#withdrawFromAttack`, `skill-use.mjs` (`move`) |
| Librarian's and Expert's Passive 2 reach other bodies (`sameLegion`), the first by the player's pick (reading 13) | `targeting/resolve.mjs`, `skill-use.mjs#phaseTargets` |
| Expert's restores ride their buff's die (`restores`); a failed 70% Dodge lands the ⅓◈ one (`otherwise`) (reading 11) | `engine/landing.mjs`, `rules/effect-flow.mjs` (`ENTRY_KEYS`) |
| Expert's Passive 1: the `RollAdjustment` grant `checkPlan` returned and nothing read, now a ±3 prompt after a roll outside a Combat Process (readings 10, 25) | `engine/roll-adjust.mjs`, `apps/prompt.mjs` (`adjustRoll`) |
| Skill Seal ends his Presence Concealment at once, its clock starting then (`endsOnSkillSeal`, reading 16) | `engine/concealment.mjs`, `rules/concealment.mjs` (`sealed`) |
| A body's public name is its class and number, "Assassin 3" | `rules/identity.mjs#publicNameOf` |
| Every concealed Unit passes occupied panels and a guarded Master but never stops on another Unit (reading 28, all Presence Concealment); Huge Scale still does | `rules/movement.mjs#canStopOn` (`STOPS_ON_OCCUPIED`) |
| Zabaniya keeps the attacker's narrowing: the confirm dialog may spare his own bodies, as any area may spare anyone (reading 29) | `rules/targeting/resolve.mjs` step 9b, unchanged |
| General: §46.4-NL to NP | |

### 46.32.2 What was staged

The war was built through the wizard (four bodies, Luck +3 and Agility −1 on the setup rolls) on an old 21×21 scene
the saved draft named, whose two stale fields were deleted. Staged and named in #226's log: forced moves to put
enemies in reach; a Skill Seal, an NP Regen 2, an Atk Up and lost Health, Agility and Luck to give a press its
differential; cooldowns cleared to press again; the count set to 10, 14, 4, 11 and 50 to reach the gate, a price
from the field, an empty field, a count of 0 and a fresh deploy; the GM's dice fixed for three prices and one failed
Expert; and the war type switched to a Holy Grail War for the deploy within 2. The Master fell to an Overpower and
was restored, with Medea's conquest undone.

### 46.32.3 Left open

- **Expert's Passive 1 met no roll in play** outside a Combat Process besides the setup rolls; the field Evade, the
  forest escape and a drag's Evade carry it.
- **Escape on a panel pick also opens Foundry's main menu.**
- **A revived body keeps its number** (reading 27): built, unpressed; the war had no revival for a body.

## 46.33 Arturia — the Servant who lends herself

**119 Clauses: 113 Pressed or Observed live, 6 pressed in the engine** (#230, live 2026-10-16, PC world `fgt2026`,
scene *Arturia Audit*). 28 readings were ruled 2026-10-16 (three after the press) and nothing of her existed before them. She is built from the
pieces other sheets already use, widened where hers needed more: Penthesilea's Charisma family, Medea's Trofa, Nemo's
bypass, Tommy Thumb's Round Table filter, Quetzalcoatl's S.Crit Up aura, Raikou's modes, the Vorpal Blade's
suppression.

**Why she finds what she finds.** Arturia lends: Radiant lends Instinct, Avalon lends itself to a Master and on to
another, Knight of Utopia lends Atk Up to the allies beside her. Every lend is a second reader of a rule, and every
second reader disagreed with the first somewhere: the bar with the switch, the preview with the resolution, the
selection filter with the predicate grammar, content sync with the moved Item.

### 46.33.1 What she cost the engine

| Finding | Where |
|---|---|
| Four facets: `attack:tag:`, `attack:madeWith:`, `self:effectStacks:<id>:gte:<n>`, `self:bond`/`bondWithin` | `rules/options.mjs` |
| Magic Resistance variants for an attack tag (Anti-Dragon, reading 21) | `rules/damage/pipeline.mjs` stage 11, `class-skills/magic-resistance-weakness.yml` |
| A mode switched at any time, once per Turn; a `setMode` lockout on Skill and attack paths (readings 10, 11) | `rules/modes.mjs`, `engine/skill-use.mjs#modeIntent` |
| A held magnitude scaled at read time (Invisible Air halving Crit Dwn) | `rules/snapshot.mjs#readTimeScaled` |
| A use over its Cooldown at a price (Mana Burst in the ZON, reading 2) | `rules/costs.mjs` (`cooldownOverride`), `apps/hud/present.mjs` |
| `attackPerformed` with Units hit; cuts per Unit (Utopia, Excalibur, readings 5, 7) | `engine/attack.mjs#fireAttackPerformed`, `CooldownDelta.times` |
| A flat bonus on a chance (Excalibur's passive, reading 12) | `FlatDamage.chance`, `roll-log.mjs#modifierDiceRecords` |
| An aura that lends an ability (Radiant, reading 8); a passive automatic Evade rolled when Attacked | `rules/auras.mjs`, `attack.mjs#instinctOf` |
| Terrain penalties apart from benefits (Vivian's Blessing, reading 20) | `rules/terrain.mjs#isPenalty` |
| A turnable `orientedRect`, both placements of an even block (Excalibur, reading 13) | `rules/targeting/resolve.mjs#edgeShifts` |
| An Item worn by nobody: `worksWhenHeld`, `grants`, a bond; moved whole with its rite (readings 14 to 19, 22) | `rules/bonds.mjs`, `io.moveItem`, `transferItem` phase, `itemRite` |
| Survival floors that cap the damage; no Overpower; a ward the holder's owner spends (reading 19) | `attack.mjs#survivalFloor`, `relationships.mjs#overpowerCheck`, `landing.mjs#offerWard` |
| An Item carries the clocks of what it grants (`grantClocks`, readings 26 to 28) | `engine/io.mjs#moveItem`, `#syncItemGrants` |
| A reaction's targeting branched on the attack it answers (Avalon against an AoE, reading 15) | `rules/ability-use.mjs#reactionPlacement` |
| An Item on a summon die (reading 14) | `summon.mjs`, `setup-rolls.mjs#summonItemsGranted` |
| General: §46.4-NQ to OF, and JY closed | |

### 46.33.2 What was staged

The war was built through the wizard against five Servants. Staged and named in #230's log: forced moves to put
enemies in reach, keep a guard out of range, or line Jack up for a ride; the Round's NP clocks and the Primordial
Rune's cleared; Crit Dwn, Radiant, Skill Seal, Dmg Boost (Utopia) and three counts created on her; the attribute
`dark` on Medusa, Heracles and Jack; an Anti-Dragon tag on Scáthach's Úr; a Waterside painted under her and Karna;
her Master's Health set to 30; the GM's dice fixed for Instinct, the Excalibur passive and Mana Burst's Counter. The
packs were rebuilt three times mid-war (Foundry closed), each time the content changed.

### 46.33.3 Left open

- ~~A passed Avalon's Cooldown starts fresh~~: ruled after the press (readings 26 to 28), the 6◈ is the Item's,
  apart from her Method 1's, and runs wherever it is; built (`grantClocks`) and pressed.
- **A Master holds no AGI Rank**, so Invisible Air reads him as "not higher" and gives the +2.
- **A Damage Step's automatic heals print no line** (Avalon's 20%, the Home Base's 100): the log has them, the chat
  does not.
- **DRC.3.mb is engine-pressed only**: DRC lives to the Round's end and her next Mana Burst is in the next Round.

## 46.34 Proto Gil — the Servant who acts later

**103 Clauses: 68 Pressed or Observed live, 35 pressed in the engine** (#232, live 2026-10-16, PC world `fgt2026`,
scene *Proto Gil Audit*). 22 readings ruled 2026-10-16 against the sheet as edited that day; nothing of him existed
before them. Built from the pieces other sheets use: Ozymandias's statblock and Ramesseum costs, Penthesilea's
Charisma, Drake's Golden Rule, Arturia's Radiant Road, EMIYA's rank range, Nursery Rhyme's 3x3, Scáthach's die
table, Karna's Vasavi Shakti ladder, Medea's Atlas chances, Pyramid Drop's `zone`.

**Why he finds what he finds.** Gilgamesh acts at a distance from his own act: a strike that lands seven Rounds'
worth of Turns later, a second Attack that follows the first, a Divinity bonus that arrives after every modifier.
Every one of them is a path the engine had walked only once, at once, and the press found what the second walk
missed: the gate and the price disagreeing about a cost, a miss the declaration could not close, a clock with no line.

### 46.34.1 What he cost the engine

| Finding | Where |
|---|---|
| A fixed flat bonus, past every modifier and the Injury snapshot (reading 16) | `FlatDamage.fixed`, `rules/damage/pipeline.mjs` stage 16, `flags.fixedExtra` |
| Passing Units without stopping on them, the Master's area still closed (reading 9) | `GRANTS.passesThroughUnits`, `rules/movement.mjs#canPassThrough` |
| An additional Normal Attack, an optional Move beside the DU, a forced Block (readings 1 to 3, 24) | `FollowUpAttack`, `engine/follow-up.mjs`, `placement.forbidReactions` |
| A die table on the attack path; an entry's own `stacking`; No Buff with charges (reading 5) | `attack.mjs#rollTableAgainst`, `effect-flow.mjs#ENTRY_KEYS`, `effect-applier.mjs` |
| Seven debuffs from Appendix A, healing received at one door (readings 18, 20) | `effects/*-dwn.yml`, `HealingReceived`, `applier.mjs#resolveHealing` |
| An immunity bypass behind a predicate, resistance kept (Enkidu) | entry `bypassesImmunity`, `landing.mjs`, `effect-applier.mjs` |
| Drowning: heal block, its own miss with a Cooldown refund, on Skills too (reading 19) | `effects/drowning.yml`, `rules/miss.mjs#PLAIN_MISS`, `attack.mjs#refundPlainMiss`, `skill-use.mjs#rollSkillFailure` |
| Cannot Act, Evade and Block included (reading 10) | `effects/cannot-act.yml`, `budget.mjs` PREVENT_ALL |
| A scheduled strike: a mark, an absolute fire tick, a landing through `resolveAttack`, a cancel (readings 11, 12, 22) | `engine/schedule.mjs`, `schedule` on the ability, `fgt.scheduledStrikes` |
| A Crit cut with a fallback onto that strike (reading 14) | `self:npOnCooldown`, `ScheduleDelta`, `scheduleDelta` intent |
| Who an area spares: the own Master by contract, a named Unit and its allies (readings 21, 23) | `selection.excludeOwnMaster`, `selection.spares` |
| Terrain painted after the Combat Phase | `zone` with `when: afterPhase`, `attack.mjs#paintAfterPhase` |
| General: §46.4-OG to OJ | |

### 46.34.2 What was staged

The war was built through the wizard: Proto Gil and Medusa against Karna, Medea, Jack and Heracles. Staged and named
in #232's log: positions; NP Cooldowns set (9, 5, 0) for Treasury, Golden Rule and its fallback; the GM's dice fixed
for an Evade, three crits and Bab-ilu's three 10s; Debuff Immune on Heracles; a Noah and a Levitating stand-in (copies
of Medea; both left the board before Enki landed, having no Master); his Master's Health at 57 and back; Skill Seal
and NP Seal on him for a moment; a strike record owned by a defeated Unit for the cancel; a heal of 100 on Karna.

### 46.34.3 Left open

- **The targeting preview names a concealed Servant's True Name** to the attacker's player (*"Jack the Ripper 190 –
  325"* under cards reading Assassin): older than him, not fixed here.
- **An attacker's card shows "N effect(s) applied" for a debuff he landed**, by `cardFor`'s rule that only the
  defender reads names: as designed, noted because Bab-ilu's 20 rows are a reason to revisit it.
- **The 13x13 spares were pressed at the activation's targeting**, not at the landing: the stand-ins were gone by then.

## 46.35 Arjuna — the Servant who is Karna's mirror

**74 Clauses: 66 Pressed or Observed live, 8 pressed in the engine** (#234, live 2026-10-17, PC world `fgt2026`,
scene *Arjuna Audit*). 18 readings ruled 2026-10-16. Nearly all of him is Karna's: Fated Rivals, Magic Resistance C,
Mana Burst (Flames), Flash of the Sun God for Roar of the Flame God, Brahmastra's Aim and Kundala's combined base for
Agni Gandiva; with Kiritsugu's Independent Action A, Proto Gil's Fixed Divine Damage, EMIYA's Evade−, Van Gogh's Area
CritUp, Raikou's counted buff, Karna's Divinity count on Enkidu's chance ladder.

**Why he finds what he finds.** Built almost wholly from others' pieces, he pressed those pieces again from a new
side: a buff granting an element by condition found that no condition on a granted property was ever read; a Regen
of 15 found that every Regen was 10; a Command Spell spent on his own Skill found the card naming him.

### 46.35.1 What he cost the engine

| Finding | Where |
|---|---|
| The Range wall: an area *"within Range"* keeps only panels in Range (readings 13, 16–18) | `rules/targeting/resolve.mjs#withinAnchorRange`, the one `panels` list |
| Magic Resistance halved (reading 10) | damage block `magicResistanceFactor`, pipeline stage 11 |
| Regen's own percent (reading 6) | `effects/regen.yml`, `defaultMagnitude`, `snapshot.mjs#instanceMagnitude` |
| A conditional granted element (reading 15) | `engine/attack.mjs#conditionalGrants` |
| Range Up (Clairvoyance), Area CritUp (Awarded), Agni (readings 5, 7, 8) | `effects/range-up-clairvoyance.yml`, `area-crit-up-awarded.yml`, `agni.yml` |
| Fated Rivals' second half, Karna's live since #206 | `abilities/arjuna-fated-rivals.yml` |
| General: §46.4-OK to OP | |

### 46.35.2 What was staged

The war through `commitWar` from the GM (the wizard's draft shape): Arjuna and Medusa against Karna, Medea, Proto Gil
and Asterios. Positions by forced moves; his Luck at 15; Agni Gandiva's clock at 0 twice (to read the slot) and
restored; a Range Up (Clairvoyance) before the second Clairvoyance; Def Up 50 on Medusa so the ally Pashupata caught
lived. Asterios fell to Pashupata's Death on a natural 10.

### 46.35.3 Left open

- **The targeting preview and the refusal banner name True Names** (*"Asterios cannot be targeted: the attacker is
  compelled to attack another unit"*, *"Medea 640 – 820"*): older than him (§46.34.3); a sweep of every remaining
  `actor.name` reader (`dimension.mjs`'s offers among them) is owed.
- **Agni Gandiva's Burn landed only in the engine**: live, Karna is Burn-immune and was the one Magic Resistance
  target in reach.
- **"An ability it depends on is still cooling."** names no ability; Agni Gandiva's slot could say Mana Burst (Flames).

## 46.36 Van Gogh — the Servant whose debuff is her fuel

**84 Clauses: 84 Pressed or Observed** (#239, live 2026-10-17, PC world `fgt2026`, scene *Van
Gogh Audit*). Built 2026-09-14 (design `docs/superpowers/specs/2026-09-14-van-gogh-design.md`, rulings R1 to R10), audited
here: 9 readings ruled 2026-10-17, reading 3 twice (its first premise was retracted, §46.4-OZ). Her pieces are
others' or became others': Medea's Item Construction aura, the table's Divinity, Scáthach's mutual
`abilityOffCooldown`, Appendix A's Regen, Terror and Def Dwn (C), and her own `curseStageChanged`, `transfer` phase,
`DamageFloor`, `countTargets` and `NegateOpponentSource`, which Arjuna's Area CritUp and Alter Ego already reuse.

**Why she finds what she finds.** Her kit runs on handlers: a buff that eats a stage on an Attack, a passive that pays
on a stage change, a Skill that moves Curse between Units, a debuff that drains on a hit. Every one of them was an
outcome no card said, and three of their numbers were wrong where only a live tick shows them.

### 46.36.1 What she cost the engine

| Finding | Where |
|---|---|
| #202: a handler's landings, stages, clocks and stats on the card that raised them; a row says whose it is | `engine/applier.mjs#applyIntents` (`lines`, `sink`), `attack.mjs#applyWithLines`, `skill-use.mjs` (per phase), `scheduler-hooks.mjs`, `rules/card-visibility.mjs#effectsFor` |
| 'Gogh' buff on a successful Attack, once per Attack; a Crit when any Unit it landed on was critted (reading 2) | `effects/gogh.yml` on `attackLanded`, `attack.mjs#fireAttackLanded` (`attack:crit`) |
| Shadow of Longing on herself (reading 4); the pull reaches Civilians (7), lands with no roll (6b) | `abilities/gogh-shadow-of-longing.yml`, `rules/effect-flow.mjs#transferEffect` |
| General: §46.4-OQ to OZ | |

### 46.36.2 What was staged

The war through `commitWar` (Van Gogh and Medea against Asterios, Karna and Proto Gil, no Region); Curse stages on Medea,
Karna, a Civilian token and her; NP clocks set to read cuts; Asterios's Mad Enhancement switched for the differential;
Karna given Outsider, then Existence Outside the Domain, on the board copy for `EO.3`; her Health to 60 for the floor;
Terror on Karna and Proto Gil after the fix; Medea moved for Item Construction's two readings; dice staged high on the GM
page for an ordinary hit. Her Master fell to The Yellow House's own Curse and its Health cost, which is her sheet.

### 46.36.3 Left open

- **Curse ticks at every Turn's end** (Appendix A's *"every ⅓◈"* with three Turns a Round); `curse.yml`'s own
  description says *"the affected unit's turn"*. Not hers to rule; the two disagree. *Closed 2026-10-28:* every ⅓◈
  from the Turn it lands, so every second Turn at eight a Round; the description now says so (Appendix A).
- **"An ability it depends on is still cooling."** still names no ability (§46.35.3).
- **A Curse tick at the floor prints "takes 0"**; harmless, worded as what it took.

## 46.37 Master content — the rules a Master's life governs

**110 Clauses** (#241, live 2026-10-17, PC world `fgt2026`): the Master Essences, the Magic Crest, and the Contract and
Sustainability rules. Masters were out of #112's roster; this is their audit. Clausified from `docs/Master Essences.md`,
the Normal Master sheets and *Normal Great Holy Grail War*, and Ch. 32, 33 and Appendix B for the Advanced Contract text.
17 readings ruled 2026-10-17; one ruled again live (§46.4-PF). Spec
`docs/superpowers/specs/2026-10-17-master-content-clauses.md`.

**Built to be reused.** An Essence is an Item and a copy, not a new kind of thing: its passive half is rule elements the
engine already reads (`MaxDelta`, `DamageModifier`, `ApplicationChance`, `CritModifier`, and one new, `NpGateShift`);
its one use is a command in the Command Spell's own vocabulary, offered and spent by the same path. The copy follows
the Contract by one hook, so every way a Contract changes reaches it without being named.

### 46.37.1 What the Masters cost the engine

| Finding | Where |
|---|---|
| The Essence draft, the copy, the one use (readings 1 to 13) | `rules/master-essence.mjs`, `engine/master-essence.mjs`, `rules/command-spells.mjs#essenceCommand`, `apps/setup-wizard.mjs` |
| Every Master carries the Normal sheet's Magic Crest, a Spell (13, 14) | `masters/master-advanced.yml`, `abilities/normal-magic-crest.yml` |
| Increases of one Total Damage add (11) | `combat-process.mjs#damageFactorOf`, `percent` on Damage Up and Noble Phantasm Max |
| General: §46.4-PA to PQ | |

### 46.37.2 What was pressed, and how

Two wars through the wizard. A Great Holy Grail War, Advanced, with fourteen Essences: the limits refused and accepted
on the Confirm tab, a custom war's own limits, the `+` on a High Rank row; Player1 spent Divine Banquet from a Master's
bar and Heaven's Feel on Pollux's Noble Phantasm card (*"Total Damage x3"*), contracted a Free Scáthach, spent Kill
Humans and a Full Heal to empty a Master, and cast two Magic Crests. Then a small Normal war: the Normal Masters' rolls
and ZON, a Free Archer's NP (a) at −2◈, the tax of 20 at a Turn's end, the ban at 20, and a Free Saber gone after its NP.
Masters' deaths were staged through the defeat intent, NP clocks and Rounds set to read the cuts and gates; the world's
`npGateRound` is 2, so the gates read 1 and 2. Then the 47 Clauses first shown by tests alone, each pressed or observed
live: every Essence swapped onto a Master and read on its Servant, the one-use NP and Cooldown Essences spent on cards
and bars (*"Total Damage x3.5"* with Noble Phantasm Max), the Contract rolls and Conquests, the tax, the ban at 25 and
Grand Order (§46.4-PN), a Free Servant with no clock paying in Health. Evidence per Clause on #241.

### 46.37.3 Left open

- **The targeting preview says "Legal" for an attack the multi-Servant ban refuses**; the refusal comes at the
  declaration. The preview is a reader of the same rule.
- **"Interrupt with a Command Spell?"** heads the card's buttons, an Essence's among them.
- **The live Master of Caster of Faction 1** carried a current Health over its maximum after §46.4-PH; the board caps it.
- **The declaration window opens before every boostable attack.** Damage Up is offered on any Normal Attack of a
  Servant whose Master has a Command Spell, so at the default `commandSpellTimeout` of 45 the window asks once per such
  attack, until Continue. `fgt2026` was at 0, which opened none; it is back at 45.

## 46.38 Kiritsugu — the Servant who answers for others

**99 Clauses** (#243, live 2026-10-17, PC world `fgt2026`, scenes *Kiritsugu Audit* and *Kiritsugu Audit II*), all
`Pressed` or `Observed`: the statblock, Presence Concealment A+ and Independent Action A, Magecraft and three
Thaumaturgy Spells, Affection of the Holy Grail, Scapegoat, Lethal Gunfire Suppression and its Suppression buff, and
two Noble Phantasms. Built 2026-09-12 and never audited. 19 readings ruled by grilling 2026-10-17; nine differed from
the build. Spec `docs/superpowers/specs/2026-10-17-kiritsugu-clauses.md`.

**Built to be reused.** His class skills are the shared refs; Reinforcement is EMIYA's Spell at 40% and now his
window and length too (reading 1); his Spells' cap is the category's. What he added is generic: a reaction its user
aims (`timing.aimedAt: chosen`), a use granted at another's moment (`anyMoment`), a rider gated on hurt
(`requiresDamage`), a free reaction that re-offers what it opened, an attacking reaction that lands first and is
offered once, and a rung with only "Do nothing" left that asks nobody.

### 46.38.1 What he cost the engine

| Finding | Where |
|---|---|
| Reinforcement at any Combat Phase he is in, for that Phase (reading 1) | `abilities/kiritsugu-reinforcement.yml` |
| Scapegoat on himself, on any ally at the rung, free (readings 4, 5, 19) | `kiritsugu-scapegoat.yml`, `attack.mjs#chooseReactionTarget`, `skill-use.mjs#legalSkillTargets` |
| The shot on the same Attack, once, first (readings 6, 7, 8) | `attack.mjs#newlyOffered`, `loseAttackOfFallen`, `combat-process.mjs#pendingPrompt` |
| The free Spell at the trigger's moment (reading 9) | `skill-use.mjs#useSkill({anyMoment})`, `costs.mjs` |
| Invuln against an NP, halved by Penetration (reading 11) | `damage/pipeline.mjs` stage 16 |
| Mystery Bisection's Instakill on hurt, its mark on hit (readings 15, 16) | `kiritsugu-mystery-bisection.yml`, `requiresDamage` |
| His Region: Japan and the Far East | `servants/kiritsugu.yml` |
| General: §46.4-PR to QD | |

### 46.38.2 What was pressed, and how

A Great Holy Grail War, Advanced, Kiritsugu beside Medea and Arturia against Achilles, Karna and Heracles. The first
board found two content defects (§46.4-PY, PZ) and a missing Region, so the war was built again from the rebuilt pack.
Player1 pressed every Skill from the bar and every reaction on its card: Scapegoat at Medea's rung, picked from
*"Caster, Assassin, Saber"*, the rung kept open and Return Fire offered on that Attack; the free Spell (Penetration,
then Familiars) on Faction 2's Turn; Reinforcement at the shot's Combat Phase; a Master at 30 Health shot dead with
*"falls before its Attack lands. The Attack is lost."* Chronos Rose put every NP of Karna's at 1◈; Mystery Bisection
halved Karna's Base Attack through Debuff Immune and Res Up, killed him at 60%, and on Heracles under a Dmg Cut of
2000 dealt 0, rolled no Instakill and still marked. Concealed, he was refused as a target, struck Heracles for
+100% and +50%, took Heads twice and Tails once under Medea's Rain of Light, and stood between Karna and its Master.
Skill Seal, Silence, Invuln, the Decoy and Debuff Immune were staged; cooldowns, the faction's Attack budget and a
Master's Health were reset between presses. Evidence per Clause on #243.

### 46.38.3 Left open

- **A Discover that fails says nothing**, by rule (GM-only rolls). PC.6 is pressed on the spent attempt; the
  discovered branch was pressed on Serenity (#199).
- **While the shot's own Process waits on a Counter or Command Spell window, the rung it answers stays open** and can
  be answered, by a player or its timeout, before the shot's damage lands. Reading 7 held where the shot resolved at
  once (the Master at 30 Health); the order is not enforced while the shot waits.

## 46.39 Nursery Rhyme — the Servant who rewinds the board

**118 Clauses** (#247, live 2026-10-17, PC world `fgt2026`, scene *Nursery Audit*), all `Pressed` or `Observed`: the
statblock, Territory Creation, Self-Modification, Shapeshift, Tommy Thumb's Secret Picture Book, Meanwhile…, three
Spells, the White Queen's Enigma, Trump Soldiers, the Jabberwock and Alice Eater, the Vorpal Blade, the Nameless
Forest, A Tale for Somebody's Sake and the Queen's Glass Game. Built 2026-09-16 and never audited. 18 readings ruled by
grilling 2026-10-17; 15 Clauses differed from the build. Spec `docs/superpowers/specs/2026-10-17-nursery-rhyme-clauses.md`.

**Built to be reused.** Her pieces are the shared ones: the Trump Soldier's guard on the Jabberwock, Kingprotea's
arrival push, Bašmu's occupancy, the Tale as the Normal NPs' area. What she added is generic: an Item that works once
held, a Base Attack modifier an NP ignores, a Normal Attack component an Item sets, a landing that pays its `onApply`
each time, an action rule in a Skill phase, and a card line for an Item taken or refused, an Item spent, a rule
removed, an escape, a death die and a rewind.

### 46.39.1 What she cost the engine

| Finding | Where |
|---|---|
| The Tale hits every Unit in its 3x3 but her (reading 1) | `abilities/nursery-a-tale-for-somebodys-sake.yml` |
| Enigma's Def Dwn (MAG) only when damage was dealt (reading 2) | `effects/enigma.yml`, `attack:dealtDamage` |
| Disable and every effect that prevents Acting: no attack, Block, Evade or Counter (readings 4, 17, 18) | `rules/snapshot.mjs#forbiddenReactions` |
| The Glass Game keeps the forest's losses; effect 1 on its clock, without her (readings 6, 7, 8; D1) | `engine/glass-game.mjs`, `state-history.mjs` |
| The Jabberwock's push, guard, death and return (readings 10, 11; D2) | `summons/jabberwock.yml`, `io.mjs#rememberDeparture` |
| The Blade: BA(STR) +50 but for an NP, STR Normal Attacks, held is equipped, Servants and Masters only (readings 12–14; D4) | `abilities/vorpal-blade.yml`, `rules/items.mjs` |
| Her Region: England (D5) | `servants/nursery-rhyme.yml` |
| A summon's document is its token's actor | `engine/board.mjs#unitActor`, 43 engine files |
| History reaches a rewind, and writes back what the sheet stores | `scheduler-hooks.mjs`, `rules/history.mjs`, `io.mjs#rewind` |
| General: §46.4-QE to RF | |

### 46.39.2 What was pressed, and how

A Great Holy Grail War, Advanced, Nursery beside Van Gogh against Arturia, Heracles and a defeated Drake. Player1
pressed every Skill and Noble Phantasm from the bar and every reaction on its card; the Jabberwock's and the Trump
Soldiers' moves and the Blade's pickups were Player1's own token moves, the drive tool's mouse drags onto an occupied
panel not registering. Faction 2's escapes were pressed on the GM's bar on its Turn. The Round's end, the Turn's end,
the death die and both Glass Game effects were observed at real boundaries, thirty-six Turns of them; the Glass Game
clock and one death die were staged to their edge. A natural death die killed Master of Berserker at 4 Tokens, which
left Heracles Masterless and emptied the ring, and the clock reset. Arturia's Excalibur defeated Nursery for effect 2.
Silence, Skill Seal, NP Seal, Def Dwn (MAG), a Demonic attribute, a second Territory Creation and fresh Blades were
staged; cooldowns, budgets and a Master's Health were reset between presses. Evidence per Clause on #247.

### 46.39.3 Left open

- **An attack card hides from the attacker the debuffs it landed** (*"1 effect(s) applied"* on her own Frenzied March
  Hare and Normal Attack), where a Skill card names them to the caster (`card-visibility.mjs#effectsFor` against
  `#skillEffectsFor`). Ch. 38 policy, left as built.
- **The forest's Round-end card names the effect, not the losses** (*"Saber: Nameless Forest"*); the marker's
  description carries them.
- **The Forest Escape button stays lit after the Turn's attempt**; pressing it says why (*"This unit has already
  attempted the escape this Turn."*), as Jump does.
- **The test world links every token**: the `unitActor` sweep is held by a source guard, not by behaviour (Ch. 44).

## 46.40 Katō Danzō — the Servant who feigns her defeat

**135 Clauses** (#249, built and pressed live 2026-10-18, PC world `fgt2026`, scene *Danzō Build*): 134 `Pressed` or
`Observed`, PC.7 unit-tested. The statblock, Presence Concealment A, Synthetic Limbs, Tobikatō, Harisenbon,
Funshindan, Fubatsu, Kawarimi, Kirihanasu, Subversive Activities, Dongyū's two methods, the Presence Concealment C+ it
grants, and Yuugao. Nothing of hers existed. 40 readings ruled by grilling 2026-10-17/18, a 41st after the presses. Spec
`docs/superpowers/specs/2026-10-17-kato-danzo-clauses.md`.

**Built to be reused.** Every new mechanic is a key, an element or a grant, never her id: an `otherwise` that fires
on any landing that failed, `params` an effect instance carries, a counted Invuln, a Command Spell cost, a damage
source read from the target, Evade by Luck only, a position swap that rebinds a Process, a fatal-hit window, a hit
taken instead of received, and the six grants of a Feigned Defeat (`CONTEXT.md`).

### 46.40.1 What she cost the engine

| Finding | Where |
|---|---|
| Slow whenever Disable does not land, an Immunity's block included (reading 11) | `engine/landing.mjs`, `otherwiseOn` |
| An Attack Skill's 50% concealment break, held or broken (readings 7–9) | `engine/attack.mjs#payAbilityPrice` |
| PC ends with a declaration's last Process, not its first (PC.5) | `attack.mjs#endConcealmentAfterAttack` |
| Invuln "3 times": a charge per hit it touches (reading 40) | `rules/damage/pipeline.mjs`, `attack.mjs` |
| PC granted at C+, its numbers on the instance (readings 2–5) | `rules/concealment.mjs#concealmentProfile` |
| Yuugao: a Command Spell, the DU's current Health, Luck-only Evade (readings 22–24) | `rules/costs.mjs`, `damage/pipeline.mjs#stage1Base` |
| Kawarimi: two Units trade places, the Process rebound, an area's two Processes traded (readings 12–14, 32, 36, 38) | `rules/swap.mjs`, `attack.mjs#swapIntoAttack` |
| A public card for every defeat (reading 33) | `engine/defeat-card.mjs` |
| Kirihanasu: a Feigned Defeat, the ghost and its reveal (readings 15–19, 25–31, 34, 35, 39) | `engine/feigned-defeat.mjs`, `rules/untouchable.mjs` |
| Kawarimi into her own Attack: PC.5 leaves a PC that Attack landed (reading 41) | `attack.mjs#endConcealmentAfterAttack` |
| General: §46.4-RG to RQ | |

### 46.40.2 What was pressed, and how

Danzō, Player1's, with Jack and Medea beside her, against Asterios, Medea, Scáthach and Kingprotea, Masters on the
board. Player1 pressed every Skill and Noble Phantasm through the socket the bar uses, every reaction on its card,
the fatal-hit offer, the escape Move's pick and the reveal's step-off pick on the canvas, and her Moves as her own
token moves. The enemy's Attacks were the GM's, Player2 being offline; Faction 2's Rain of Light was pressed on its
own Turn. Granted PCs and her own ran out at real Turn boundaries. Cooldowns, budgets, Health and a revived Medea
were staged between presses; a Master was moved within Range for PC.3. Evidence per Clause on #249.

### 46.40.3 Left open

- **A rung answered again after the GM's client reloads deals its damage again.** A Process stores its state when its
  run ends, after the damage write (Surprise `2026-10-18-reanswered-rung-dealt-damage-twice`). Not hers.
- **Seen in tests only:** PC.7's enemy pick refused, a large-footprint swap, an area trade, a successful Lucky
  Evasion against Yuugao, and a non-owning teammate's view of the ghost. `fgt2026` has no second faction-1 user.

## 46.41 Yan Qing — the Servant who wears another's face

**75 Clauses** (#253, built 2026-10-19 on `claude/yan-qing-build`). The statblock, Presence Concealment C, Zhōng Guó
Quán Fǎ, Yan Qing Fist, Ruffian, Espionage, Doppelganger, Skillful Star and Shí Miàn Mái Fú. Nothing of his existed.
15 readings ruled by grilling 2026-10-19 (the 15th, an enemy's look while concealed, after the presses). Spec `docs/superpowers/specs/2026-10-19-yan-qing-clauses.md`.

**Built to be reused.** Every new mechanic is a key, an option or a phase, never his id: the alignment options any
Dmg Up reads (Lanceturia and Zhang Jue will), `@turnsPerRound` in a handler's predicate, `attack:dealtDamage` at a
Process's end, a chosen-amount Agility spend at the attacker's Damage Step, a Rank raised by a buff that
`concealmentProfile` reads live, an S.Crit Up that leaves its holder out, three keys on any dice table, and a mode
that picks a look, locks its owner's other abilities and pays on its end by how it ended.

### 46.41.1 What he cost the engine

| Finding | Where |
|---|---|
| *"Units with the 'Lawful' Alignment"*: `target:order:`, `target:morality:` (reading 1) | `rules/options.mjs`, `rules/facets.mjs` |
| *"2 Turns if ◈ is greater than 4"*, and only after a Normal Attack that hurt (reading 3) | `engine/scheduler.mjs` (`@turnsPerRound`), `combat-process.mjs#damageDealtIn` |
| Ruffian: X Agility at the Damage Step, no cap, not on an Evade or an NP (reading 2) | `engine/optional-costs.mjs`, `attack.mjs` |
| Espionage: PC C read at A while the buff stands, C's cooldown kept (reading 4) | `rules/elements.mjs#rankWithShifts`, `rules/concealment.mjs` |
| Skillful Star: S.Crit Up except himself (reading 8) | `effects/s-crit-up-others.yml` |
| The NP's dice: a duplicate rerolled, a 4 that applies all three, a row on himself (reading 9) | `rules/roll-table.mjs#rollFaces`, `#entriesFor` |
| Doppelganger: the Disguise, per viewer and on every card (readings 5, 10–12) | `rules/disguise.mjs`, `apps/canvas/token.mjs`, `engine/public-identity.mjs` |
| Doppelganger: the lock, the switch at any time, the rewards on a manual end, the blow that breaks it (readings 6, 7, 13, 14) | `rules/costs.mjs` (`abilityLocked`), `rules/modes.mjs`, `scheduler-hooks.mjs#onModeEnded`, `engine/disguise.mjs` |
| General: §46.4-RR, RS | |

### 46.41.2 What was pressed, and how

**75 Clauses: 65 `Pressed`, 10 `Observed`, none left to tests.** Yan Qing, Player1's, with Medea beside him, against Arturia,
Asterios and EMIYA with their Masters, on *Yan Qing Build*; Player2 played the other side from its own client, so
the Disguise was seen from an enemy's screen (his token drawn as the copy, the tracker and every card naming the
copy) and from his owner's (the truth). Player1 pressed every Skill, the NP and each Attack through the socket the
bar uses, the Doppelganger switch from the bar with its look picked on the canvas, the Ruffian dialog, and his
moves as token drags. ZG's 2-Turn cut was pressed in a second War at ◈ 8 (*Yan Qing ◈8*). Cooldowns, a Master's
panel for ZON, Medea's Health (so she outlived the NP), a Bašmu for the size check, and the dice (Arturia's Instinct, a
duplicate d4, the concealment coin's Tails) were staged between presses: a case the board did not produce by chance
was staged and pressed, never left to a test. Evidence per Clause on #253.

**Four defects the presses found, all fixed** (each a Surprise of 2026-10-19):

| What the press showed | Fixed in |
|---|---|
| Ruffian's prompt printed its label's raw `{total}` | `engine/optional-costs.mjs#labelWith` |
| Switching Doppelganger on never opened a targeting session, so the use was refused "Choose a target" | `rules/ability-use.mjs#needsTargeting` |
| Concealed, the aiming session called an enemy "Legal" and the use refused it (PC.7) | `rules/concealment.mjs#veiledSpec`, `targeting/resolve.mjs` |
| (Before the presses) `relations: [any]` passed validation and targeted nobody | §46.4-RR |

### 46.41.3 Left open

- **The dice card names the DU.** "Shí Miàn Mái Fú — Berserker rolls 2, 4.": the attack path's table card was written
  for Bab-ilu, where each DU rolls. For his NP, he rolls. The rows land right.
- **His Master's death handed him to the killer's side** (the Conquest rule, #190): Excalibur's Tails press also
  defeated the Master of Assassin, and Master of Saber claimed him. As ruled; the NP presses moved to the ◈ 8 War.

## 46.42 Heracles — the Servant who dies twelve times

**71 Clauses** (#256, audited 2026-10-19), the second audit of the first Servant this chapter ever audited: built since
§46.4-A, C and J, never held against his sheet Clause by Clause. Eight readings ruled by grilling 2026-10-19; reading
5 overturned the recommendation. Spec `docs/superpowers/specs/2026-10-19-heracles-clauses.md`.

### 46.42.1 What he cost the engine

| Finding | Where |
|---|---|
| "That Attack" is told apart wherever the board can: a Mana Burst, a Riding Attack and a Counter each their own record (reading 5) | `rules/revival.mjs#attackIdentity`, `#identityOfProcess` |
| A recorded Attack's Instakill leaves him at 1, as its damage does (reading 6) | `engine/landing.mjs#landEffect` |
| After the Command Spell's 1◈ his rage is on again by itself (reading 2) | §46.4-RY |
| Nine Lives carries its whole name, *Shooting the Hundred Heads* | `abilities/heracles-nine-lives.yml` |
| General: §46.4-RT to RZ | |

### 46.42.2 What was pressed, and how

**71 Clauses: all `Pressed` or `Observed`, none left to tests.** Heracles, Player1's, against Arturia, Scáthach and Karna
on *Heracles Audit* (Expert, ◈ 3); Player2 played Blue from its own client. Player1 pressed his Skills and NP from his
bar and his reactions on the cards, his Master's Command Spells from the Master's bar; Player2 pressed every Attack on
him. Every revival was reached by a real Attack (or a Burn tick) into a Heracles staged low: Undying, a staged Guts,
Battle Continuation, then God Hand's cascade, its record, its Instakill floor, and its eleventh use falling short.
The differentials for Mad Enhancement were read twice, under it and through the Command Spell's 1◈ without it.
Staged and named on #256: Health, cooldowns, God Hand's ledger and count, Turn records between Attacks, token
positions (his Master moved out of a ride's way, Heracles away from his Master), dice for Gáe Bolg's Instakill, No
Buff, and Conquest's sparing off for clause 5.

**Eight defects the presses found, all fixed** (each a Surprise of 2026-10-19): §46.4-RT to RZ, and the recorded
Instakill that spent a God Hand use.

### 46.42.3 Left open

- **The revival card sits above the Burn line that caused it** at a Round's end: both are said, in the wrong order.
- **Every revival card names its source**, God Hand's included, on a card every player reads, as the system names
  every ability; closed information covers the Unit's name, not its abilities'.

## 46.43 Anastasia (Summer) — the Servant who was a Caster by mistake

**90 Clauses** (#258, audited 2026-10-20) on *Anastasia & Viy*, her sheet's name. Built 2026-09-16 and never held
against her sheet Clause by Clause. Eleven readings ruled by grilling 2026-10-20; reading 1 was a reading not offered:
she is an **Archer**, the summer form of the Caster on *Copia de Anastasia.md*, and reading 9 renamed her *Anastasia
(Summer)*, ids `anastasia-summer-*`. A twelfth, from the presses, ruled Rule Breaker right and Conquest wrong (§46.4-SL). Spec
`docs/superpowers/specs/2026-10-20-anastasia-clauses.md`.

### 46.43.1 What she cost the engine

| Finding | Where |
|---|---|
| An Archer from Russia alone, renamed; no Caster power (readings 1, 2, 9) | `servants/anastasia-summer.yml`, §46.4-SA |
| Crit Up (Viy) asks what an attack adds up, read by the crit coin too (reading 3) | `damage/pipeline.mjs#usesBaseOptions`, §46.4-SB |
| Soaked rolls its own 25% on an Ice Attack that carries no Freeze; `attack:inflicts:` (reading 4) | `effects/soaked.yml`, `damage/riders.mjs#inflictedEffectIds`, §46.4-SC |
| An effect an event inflicts may name the other party as its source (`inflictedBy: victim`) | `engine/scheduler.mjs#ApplyEffect` |
| Her own Blind lands unrolled (reading 6) | `abilities/anastasia-summer-watermelon.yml` |
| Fae Contract is one Rank-keyed skill, the Caster's A ready (reading 10) | `abilities/fae-contract.yml`, `domain/tables.mjs` |
| General: §46.4-SA to SL | |

### 46.43.2 What was pressed, and how

**90 Clauses: all `Pressed` or `Observed`, none left to tests** (six `Pressed (engine)`). Anastasia, Player1's, beside
Asterios, against Nemo, Karna and Medea on *Anastasia Audit* (Intermediate, ◈ 3), built through `commitWar` from the
rebuilt pack; Player2 played Blue from its own client. Player1 pressed her Skills, Noble Phantasms, Normal Attacks and
Counter from her bar and her reactions on the cards; Player2 pressed every Attack on her, the Contract window and Rule
Breaker, and the Normal Attack that killed her Master for Conquest. Three Rounds ran Day, Night, Day for Soaked's
drying. Staged and named on #258: Turn records between Attacks,
cooldowns, token positions, Luck, fixed dice on all three pages, Blind on her, Soaked and Freeze on Asterios, Def Up and
Invuln on Medea, BuffRemoval ResUp on her, her Master's Command Spells at 0 for Unbound, two Servants revived.

**Ten defects the presses and their tests found, all fixed** (each a Surprise of 2026-10-20): §46.4-SB to SL.

### 46.43.3 Left open

- **Effect documents are named by their ids** (`soaked`, `atkUp`), so a damage breakdown reads *"soaked (Total
  fire)"*. System-wide, older than this audit.

## 46.44 Gilles de Rais (Saber) — the Servant whose madness the War decides

**152 Clauses** (#260, audited 2026-10-20) on *Gilles de Rais*, the Saber form of the Caster on *Copia de Gilles.md*,
named by the user. Built new: nothing of his was in `packs/_source`. Sixteen readings ruled by grilling 2026-10-20,
among them reading 3: his sheet prints a **Revised** Mad Enhancement, and Cú Chulainn's and Sasaki's print Revised
Divinity and Presence Concealment, so the War chooses: **Classic**, **Revised** (the default) or **As printed**, one War
Rule each, fixed once the War starts. Spec `docs/superpowers/specs/2026-10-20-gilles-saber-clauses.md`.

### 46.44.1 What he cost the engine

| Finding | Where |
|---|---|
| Three War Rules pick each skill's text; a War that predates them reads *As printed* (reading 3) | `domain/revisions.mjs`, `engine/war.mjs#itemRevision`, `#revisionRules` |
| Revised Skill Seal ends PC and ME at once; his own *"cannot be negated"* is `unsealable` (readings 3d, 3j) | `engine/seal-ends.mjs` |
| Revised Divinity is Fixed Divine, added after every modifier | `damage/pipeline.mjs#fixedNow`, `FlatDamage.fixedUnder` |
| Revised clause 5: no 2◈, a Turn of decay at every Turn's end | `rules/relationships.mjs#onMasterDefeated`, `scheduler.mjs#checkRemovals` |
| Mad Enhancement switched only by Prelati's die, which climbs 15% a use (reading 2) | `rules/modes.mjs` (`cannotActivate`), `rules/phase-chance.mjs` |
| His Alignment is Neutral Evil while it is Active (reading 4) | `elements.mjs#AlignmentOverride`, `derived.mjs` stage 2c |
| Jeanne d'Arc by True Name; allies by distance and Attribute (readings 6, 7) | `rules/named-units.mjs`, `options.mjs`, `facets.mjs` |
| Overcharge scales one non-damaging NP's magnitudes (reading 8) | `effects/overcharge.yml`, `landing.mjs#outgoingScaleOf` |
| The Spellbook allows the Spells on its own terms (reading 11) | `items.mjs` `abilityAllows` |
| Horrors split on a die, not on Light or an Attack against Dark (reading 12) | `scheduler.mjs#Split`, `summoning.mjs#splitSummon` |
| Dmg Boost (Gilles) reaches his summons (reading 13) | `rules/auras.mjs`, role `summon` |
| A Spell that counts as his Attack answers a Counter | `rules/counter.mjs#answersACounter` |
| General: §46.4-TA to TJ | |

### 46.44.2 What was pressed, and how

**152 Clauses: all `Pressed` or `Observed`, none left to tests** (nine `Pressed (engine)`). Two Wars. *Gilles Audit*
(Revised, Intermediate, ◈ 3): Gilles, Drake and Test Jeanne d'Arc for Player1 against Heracles, Jack, Anastasia
(Summer), Karna and Arturia for Player2, five Rounds. *Gilles Audit B* (Classic): a fresh Gilles, Test Jeanne and
Hundred-Faced Hassan against Arjuna, Anastasia (Summer) and Heracles, for Mad Enhancement off, Saint War Order and the
Classic picks. *As printed* was pressed in the Anastasia Audit War, which predates the rules: an Arjuna added from the
compendium beside its Karna. Player1 pressed his Skills, Spells, NP and Counters from his bar and his reactions on the
cards; Player2 every Attack on him, his Horrors and his Master. Staged and named on #260: Turn records, cooldowns,
Health, token positions, fixed dice, a Skill Seal on Hassan and Jack, Test Jeanne's True Name as *Jeanne d'Arc
(Alter)* (the one fact HM.m4 and TR.p.alter read), a Conquest undone, his Master revived.

**Ten defects the presses and their tests found, all fixed** (each a Surprise of 2026-10-20): §46.4-TA to TJ.

### 46.44.3 Left open

- **The action bar stays stale after another Unit moves** a gate of its own (a Master into ZON): reselect the token.
  Not his; a Surprise of 2026-10-20.
- **Effect documents are still named by their ids**: the damage card now prints names, the token's effect list does not.
- **A fixed summon count prints a degenerate roll**: *"1 summoned (1 → 1; 1 → 1)"*.

## 46.45 Gilles de Rais (Caster) — the Servant who becomes the GM's

**154 Clauses** (#323, audited 2026-10-22) on *Copia de Gilles.md*. Thirty-five readings ruled by grilling 2026-10-22,
among them 11f (*everything the sheet does not name goes away* in his form), 11h (inside a Storm Border he cannot
transform at all) and 12 (the Gigantic Horror is the GM's: its own side, the GM's slot, the nearest Unit). Spec
`docs/superpowers/specs/2026-10-22-gilles-caster-clauses.md`.

### 46.45.1 What he cost the engine

| Finding | Where |
|---|---|
| A held object aimed at instead of its holder, on its own rung (readings 1 to 5) | `weakPoint.kind: object`, `combat-process.mjs` `objectResolve`, `engine/held-object.mjs` |
| Substitution: summons in his place, the Process rebound (readings 6, 7) | `engine/substitution.mjs`, `attack.mjs#rebindDefender` |
| A one-way form: keeps, pools, overrides, the GM's control (11, 12) | `rules/form.mjs`, `engine/transform.mjs`, `rules/control.mjs#gmControlled` |
| A revival on a die, its miss running `otherwise` (readings 9, 10) | `rules/revival.mjs`, `scheduler.mjs#resolveDefeat`, `SummonAround` |
| A form's Range that grows with no Unit in reach (19) | `engine/form-range.mjs` |
| True Names learned into a player's Notebook (14, 15) | `engine/true-name.mjs`, `engine/notebook.mjs` |
| General: §46.4-UA to UN | |

### 46.45.2 What was pressed, and how

War *Gilles Audit B*, Rounds 23 to 28. Gilles for Player1 (Player1 pressed his Skills, Spells, NP, reactions,
Substitution, Luck Check, Command Spell and the transformation from his bar and the cards) against the Test Use Bench
(the GM's foe, Ruler), with Test Jeanne, Medea, Nursery Rhyme, three Van Goghs, Nemo and Hassan placed for single
Clauses. The Gigantic Horror was the GM's: its Attacks, Evil Gaze and summons were the GM's presses. Staged: Turn
records, cooldowns, Health, Agility, token positions, the foe's AGI, the Spellbook's mark, his form undone twice to
reach its other two doors, the GM's dice forced to 1 for the two 10% that land, and his live items patched with the
two content fixes a pack rebuild will carry (Foundry was running). **Fourteen defects found, all fixed:** §46.4-UA to
UN. The press log goes on #323.

### 46.45.3 Left open

- **Two readings ruled after the pass, 2026-10-23:** inside a Storm Border his fall rolls no die and the Elder Horrors
  still come, inside it (pressed: §46.4-UN); the ZON penalty applies to his form, as built.
- **The Horrors' split exemptions** (HO.split.light, HO.split.vs, EH.split, its .light and .vs) were pressed in #260 on
  the same `horror` and `elder-horror` summons; here one split was pressed again after UC.
- **Drake and Kiritsugu state no `servantClasses`**: no `class:` option, no ZON class base, the general NP gate.
- **The packs need a rebuild** with Foundry closed for UA and UG's content to reach the world.
- **A dice negation's formula is not under "Rolls"** on the card, only its value (every Territory Creation).
- **The compulsion's refusal line reads** *"Foreigner is the attacker is compelled to attack another unit"*.


## 46.46 Chiron — the Servant who teaches

**87 Clauses** (#326, audited 2026-10-23) on *Copia de Chiron.md*. Fifteen readings ruled by grilling 2026-10-23,
among them 6 (his copy takes no Class Skill and no Spell, as Scáthach's), 10 and 11 (teaching: one at a time, one Skill
per learner, both controllers agree, both Cannot Act, an enemy's hit cancels) and 13 (the posthumous Antares Snipe).
Spec `docs/superpowers/specs/2026-10-23-chiron-clauses.md`. First of the leverage ranking the user picked.

### 46.46.1 What he cost the engine

| Finding | Where |
|---|---|
| A form takes an Attribute away (ruling 3) | `StatDelta` `remove`, `snapshot.mjs#attributesOf` |
| A copy grant's own terms: three slots, its Rank, its name (rulings 6, 7) | `copyGrant`, `copy.mjs#copyGrantSpec`, `copy-dialog.mjs#title` |
| Teaching a copy (rulings 8 to 11) | `engine/teaching.mjs`, the `teach` phase, `system.teaching`, `taughtBy` |
| An Attack's own bonus to a weak point (ruling 12) | `weakPointAimBonus`, `rules/weak-point.mjs` `aimed` |
| A posthumous strike held to Night (ruling 13) | `afterDefeat`, `schedule.mjs#schedulePosthumous`, `clearBodies` `heldBodies` |
| A removal selector on valence (ruling 15) | `rules/removal.mjs#selectorMatches` |
| Build checks: a phase kind, a selector key, a Servant's Class | `tools/lib/content.mjs` |
| Lines: a handler's clock cut mid-ladder; rows said before the Damage Step | `attack.mjs#applyOnCard`, `effectsBeforeDamage` |

### 46.46.2 What was pressed, and how

War *Gilles Audit B*, Rounds 31 to 40. Chiron for Player1, his Master beside him, EMIYA for Player1 as the allied
learner, Achilles and the Test Use Bench for the GM. Player1 pressed his copy pick, the form, the Carry Master Move,
Clairvoyance, Consecration, a copied Skill, both teachings, Eye of the Mind at its window, his Normal Attacks and Antares
Snipe from his bar and the cards; the GM curated the copy list, agreed to the enemy's teaching and drove Achilles.
Staged: positions by forced Moves, Achilles's Def Up and Atk Up, Chiron's Health at 1 and at 30, Antares's clock and
Turn record for a second shot, the War's timeouts, its Divinity revision (As printed, for the Fixed Divine card) and the
GM's dice twice. Every Clause ended Pressed or Observed: the log is on #326. **Seven defects found, all fixed** (each a
Surprise of 2026-10-23): the copy grant's Scáthach constants and its dialog's title, an unknown phase kind built clean,
two mid-ladder handlers' clock lines and the Damage Step's replacing of earlier rows, the `aimed` clause's missing
string, and `sheet-kin` reading 13 built Servants as unbuilt.

### 46.46.3 Left open

- **A Round's first faction once kept the last Round's attack pool** (Rounds 34 and 37, *"Servant attacks exhausted
  (2/2)"*). A probe at the next three boundaries saw `budget.reset` run for the right faction each time; the two misses
  came while the press drove `nextTurn` faster than a boundary settles. Unconfirmed as a defect; worth a probe in play.

## 46.47 U-Olga Marie (President) — the first Beast

Built from `char_orig_sheets/by-class/Beast/President.md` (#328), 117 Clauses and 17 readings ruled before the build
(`docs/superpowers/specs/2026-10-23-u-olga-marie-clauses.md`). Her Class is the folder's; the Pretender sheet's
U-Olga Marie is another Servant.

### 46.47.1 What she cost the engine

- **The Beast Class's own gaps**: a Grand Order War draws and seats no Beast, and an Extra slot keeps a Servant's
  own Class, so a seated Beast reads "Beast" with its icon instead of "Extra" (Ch. 31).
- **Attributes a Servant withholds** from the closure (Ch. 06): she is neither Hominidae nor Non-Hominidae.
- **A revival gated on its killer, restoring Agility and Luck** (Defender of Humanity, Ch. 10).
- **Several Attacks a Turn and a bar on allied Servants** (Unparalleled, Ch. 19).
- **An Attack with no effect**, by its Base Attack and distance, at step 1.5 (Gravity Manipulation, Ch. 21), and
  ring auras that cut MOV with a floor.
- **Invuln as a family**, one instance spent first (Invuln (Gyakkou), Ch. 15).
- **A Noble Phantasm that rides a Normal Attack** on a die, with a follow-up hit whose reactions the first bound
  (Four Elements, Ch. 21).
- **A debuff with a price when it fails** (Planet Olga Marie, Ch. 15), Agility Loss, E.Atk Up and Dmg Up (Standard).
- **A clock Reset to full, a gate on the NPs, a Passive on its own clock**, and a percent of a stat (Ch. 17).

### 46.47.2 What was pressed, and how

Rounds 40–44 on *Gilles Audit B*, Player1 driving her bar and cards, the GM the enemies. Every Clause was Pressed
or Observed; the log is on #328. Six defects surfaced and were fixed: a nullified Attack's card read "Missed",
Gyakkou's effects reached no card, Invuln (Gyakkou) was never counted, Unparalleled's held-back effect said nothing,
a DU that "cannot React" was still offered a reaction ability, and a seated Extra lost its Class (found before).
Her defeat by a Threat to Humanity was staged through `resolveDefeat`: the only built one, Van Gogh, swings MAG,
which her Magic Resistance A negates.

### 46.47.3 Left open

- **Max Health** was put to the user: the sheet prints 2500, END EX's table 2000. Ruled 2000 (ruling 18).
- **The "cannot React" fix** is tested and was not pressed again live.

## 46.48 Vlad III (Lancer) — Wallachia, Kazıklı Bey, Dracula

Built from `char_orig_sheets/by-class/Lancer/Vlad III (Lancer).md` (#330), 93 Clauses and 29 readings ruled
(`docs/superpowers/specs/2026-10-23-vlad-lancer-clauses.md`); three of them (10 corrected, 27–29) were put to the
user mid-build when the build or the board contradicted a pick. The sheet's Lancer/Berserker coin flip waits on
Vlad III (Berserker).

### 46.48.1 What he cost the engine

- **A field its player places at summon** (Wallachia, Ch. 28, Ch. 31): `placement: chosen`, an opening choice that
  asks for a centre panel among `chosenCentres`; `outlivesOwner`; `otherHomeBase` clipping; the first field drawn for
  players, and since 2026-10-24 every field is (Ch. 28).
- **A field over another field's panels** (`sameAs`), ticking at the end of every Turn its owner Acts (`ownerActed`)
  and at the Round's end (`roundEnd`, newly dispatched).
- **Damage that is no Attack, through the defender's half of the pipeline** (`attack.mjs#standaloneDamage`, Ch. 22):
  a `strike` phase and a field's `Damage` with a one-sided bypass; `invulnNegates` for a sheet that says an Invuln
  stops it.
- **The end of a Combat Process as a window** (`processEnd`, Ch. 21), an Attack **cancelled by its defender** then a
  Counter offer, and a Counter **closed** by the AU's own use; `freeAtWindow` (Ch. 17).
- **An effect that resists its own removal** (`removalResist`, Ch. 15), and Kazıklı stacks as one counted debuff.
- **A whole ZON waived** (`Suppress zon`, ruling 29), where Ramesseum waives the penalty alone.
- **A `defeat` phase** on the caster's `master`, run **after the costs** (`afterCosts`); a Servant that kills its own
  Master conquers nobody.
- **The nearest Units, a tie drawn at random** (`compulsion.mjs#nearestUnits`, the Gigantic Horror's too), a Normal
  Attack of **several targets** (`maxTargets`), and a compulsion that makes allies and Civilians legal targets.
- **`unitFelled`**, a hit that took a Unit to 0 whether or not it was revived; `damageDealt` now says
  `attack:dealtDamage`.

### 46.48.2 What was pressed, and how

Rounds 45–59 on *Gilles Audit B*, over two sessions, Player1 driving his bar, sheet, windows and prompts, the GM the
enemies. 90 of 93 Clauses Pressed or Observed; the log is on #330. The second session staged what the board had
never produced: an enemy Master guarded beside him (LD.zoc), Def Up and Invuln on the Units his Kazıklı Bey struck
(KA.ignoredef, KB.pierce), and a Home Base one row nearer Wallachia (WL.clip). A Free Vlad cannot pay a B Noble
Phantasm, 12 Turns against a 6-Turn clock, so those presses staged his Sustainability.

Twelve defects surfaced and were fixed, each a Surprise: fields drawn for the GM only; Wallachia's ZON read as
Ramesseum's; a Round-end field card titled "end of the Turn"; Conquest of the Master he killed; a Command Spell paid
by a dead Master; a compulsion banner printed as JSON; Targets 2 with no reader; a kill heal missed on a revived
kill; `damageDealt` paying on a 0; a Civilian his compulsion named but his Attack could not reach; the Civilian heal
paid twice; and no card saying any heal a handler paid on an attack or a kill, every Servant's (`applier.mjs#healLines`,
Ch. 37). On 2026-10-23 the debug Chrome and then Foundry closed on their own; the next session's Foundry stayed up.

### 46.48.3 Left open

- ~~**SM.\*** wait on Vlad III (Berserker)~~: closed by #333 ruling 1, the seat decides the form (46.49).
- ~~Every other field drawn for the GM only~~: the user ruled every field drawn for players (2026-10-24); built
  (`fields.mjs#fieldVisibility`) and seen live on Player1's board.

## 46.49 Vlad III (Berserker) — Dracula by name, and the seat that decides the form

Built from `char_orig_sheets/by-class/Berserker/Vlad III (Berserker).md` (#333), 77 Clauses and 11 readings ruled
(`docs/superpowers/specs/2026-10-24-vlad-berserker-clauses.md`). The coin flip both Vlad sheets open on is ruled away:
seats are drawn by Class, so a Lancer seat draws the Lancer and a Berserker seat the Berserker, and the Lancer's
`SM.*` close with his.

### 46.49.1 What he cost the engine

- **An `effectDuration` phase** (Ch. 17): set or extend named held effects, a line for each clock moved.
- **A phase `chance` with `modifiers`** (Ch. 17) and **an anchor's `rangeWhen`** (Ch. 20): Bloodsucking's 80% and Range
  2 under Mad Enhancement. The build refuses an unknown `chance` key and a malformed `rangeWhen`.
- **A live doubling as content**: each Shapeshift buff carries its figure again on `self:effect:dracula`; Dracula
  listens to `phaseChanged` and removes itself at dawn, the first effect to listen.
- **Guts (Fearsome)**, a Guts of its own id at priority 250.

### 46.49.2 What was pressed, and how

Rounds 1–6 on *Vlad Berserker Audit*, a War built in the setup wizard with both Vlads, Player1 driving his bar, sheet,
window and End Turn. All 77 Clauses Pressed or Observed; the log is in the Clause file. BC.np was read off the live
board's engine, not a card: no enemy left on the board had a damaging Noble Phantasm. Nursery Rhyme's Glass Game
rewound four Units at Round 4; she was taken off and her Nameless Forest's losses restored by hand.

Three defects surfaced and were fixed, each a Surprise: Dracula's dawn removal said on no card; a boundary's Agility
said on no card (Lancer's Night heal too); and `modesLocked`, written at a Master's death and read by no switch, so a
Free Berserker could turn Mad Enhancement off.

### 46.49.3 Ruled after the press (2026-10-24)

- **A mode its player switches is a card**: *"Berserker activates Mad Enhancement."*, by the Unit's public name
  (`sheet.mjs#sayModeSwitch`); a priced entry keeps its use's own card. Its first post spoke as Player1's character,
  a Surprise.
- **A revival held back says why** (`rules/revival.mjs#heldRevivals`, a `revivalHeld` log entry posted as a revival
  card): *"Battle Continuation cannot bring Berserker back: its Cooldown has 6 Turn(s) left."* and *"…: Health has not
  been restored above 50% since its last revival."* Both pressed live, BC.cd and BC.half apart.

## 46.50 Arturia (Lancer) — Ranged, Melee and Special, and a Noble Phantasm cast with a Mana Burst

Built from `char_orig_sheets/by-class/Lancer/Lanceturia.md` (#336), 100 Clauses and 17 readings ruled
(`docs/superpowers/specs/2026-10-24-lanceturia-clauses.md`). Ruling 8 made an Attack's delivery universal first, its own
PR (#281, PR #335): the stated `{R}`, `{M}`, `{S}` and `N.Atk Type` win over the measured Range.

### 46.50.1 What she cost the engine

- **An NP cast with the Attack it rides** (Ch. 17, Ch. 21): window `ridesAttack`, an `AttackRider` with `cast`,
  cast through `useSkill` at the declaration with `freeAtWindow`. Invisible Air's Usage 1 rides her Mana Burst;
  Lanceturia (Alter), Fionn and EMIYA's Broken Phantasm read "used together with" too.
- **A fixed figure divided among the Units hit** (Ch. 22): `base.dividedAmong: targets` over `attack.targetCount`,
  rounded down. Strike Air, both Lanceturias.
- **A cooldown count step that shortens the clock** (Ch. 17, `direction: down`): Rhongomyniad's ⅓◈ off per
  criterion met.
- **NP DmUp (Round)** and **Dmg Up (Chaotic)** (Appendix A).
- Rhongomyniad is the first Servant on the Count module's `criteria` (#283, #319), built for Arthur and Gray too.

### 46.50.2 What was pressed, and how

Rounds 7–9 on *Vlad Berserker Audit*, summoned with a Master of her own, Player1 driving her sheet and requests. 99 of
100 Clauses Pressed or Observed; the log is in the Clause file; RH.go is not built. The audit first merged at 81, the
shared Magic Resistance, Riding's Passives, Vivian's Blessing and Charisma's Skill Seal left as "pressed before"; the
user asked why, and the 18 were staged and pressed on the same board (a Surprise).

Three defects were fixed, each a Surprise: an exclusion refused on the attack path named its partner by content id;
a charge spent by an NP whose Phase closed after the charge was gained (`attack:heldAtDeclaration`, Overcharge too);
and a `useSkill` request for a toggle that announced a switch it never made (`useSkill` writes the switch now).

## 46.51 Cú Chulainn (Lancer) — an Evade asked of the attack, and a curse that ends with its inflicter

Audit #339, `docs/superpowers/specs/2026-10-25-cu-chulainn-clauses.md`: 112 Clauses, 38 rulings in five grill rounds.
Ath nGabla, a duel across several Combat Phases, is deferred by the user (2026-10-26); its 16 Clauses and rulings 7,
8 and 16–22 stay on file.

### 46.51.1 What he cost the engine

- **A magnitude from missing Health** (Ch. 39): the `healthMissing` Count, whole percent, `each: 10` over `base: 20`.
  Atk Up (Redbranch) is stamped at use.
- **An automatic Evade asked of the attack** (Ch. 13): `AutoSucceed` carries a deferred predicate; `checkPlan` grants
  it only with the attack's options. The new `attack:cone` option (Ch. 11) is the declaration's stamp. Protection from
  Arrows is offered, never forced.
- **Disengage, a ranked template** (Ch. 17, Ch. 21): `withdrawsWhenDefending` at `defendingPhaseStart`, a `removeEffect`
  `pick`, the bearer's figures passed beside the ref. Hector, Siegfried, Darius III and Cú (Caster) print it.
- **Rune Magic's second pick** (Ch. 13): `rollTable` `thenChoose`.
- **An effect that ends with its inflicter** (Ch. 14): `endsWithInflicter`, removed at the defeat write from every
  holder in the world, the defeated too.
- **An ability's own Luck Check rolls on every difficulty** (Ch. 13, Ch. 29; rulings 34, 38): Gate of Skye too.

### 46.51.2 What was pressed, and how

In War `FwdFxnFteJ3xFCax` on its own scene, *Cú Chulainn Audit*, beside the match being played, Player1 driving his bar,
reactions and dialogs. 75 Clauses Pressed or Observed; 12 are the Magic Resistance, Divinity and Battle Continuation
templates seen on other Servants and not yet pressed on him; 8 are unit-tested only; PA.np is built and not seen. Four
defects were found live, each a Surprise: Prevention offered to a Unit Instakill had emptied, Curse (Bolg) left on a
defeated holder, Curse (Bolg)'s tick read as the holder's Turn (it is every Turn, as Curse), and ruling 28 written
without the War Rule's Intermediate default.

## 46.52 Siegfried (Saber) — an armour read off the attack's Rank, and a back that wounds the maximum

Audit #341, `docs/superpowers/specs/2026-10-26-siegfried-clauses.md`. 84 Clauses, 11 rulings in two grill rounds. His
kin did most of the work: Riding is Gilles's, Golden Rule and Disengage the shared templates, Balmung Excalibur's frame,
Dragon Slayer Scáthach's God Slayer with another Attribute. BA(STR) is 135 by the table, not the printed 185 (§46.6).

### 46.52.1 What he cost the engine

- **A Total cut read off the attack's Rank** (Ch. 10, Ch. 22): `AttackRankTier`, Andreias Amarantos's sibling at stage
  15. A non-NP Attack is read by its attacker's Parameter for the damage type (ruling 2), an NP by its own Rank. A
  nullified hit loses its Fixed damage (`negatedWhole`, ruling 4) and keeps its riders (ruling 11).
- **Every reduction bypassed from the defender's side** (Ch. 22): `Defenceless`, the Heel's `ignoresDefensiveBuffs`
  asked of the bearer. Invuln is now one of the reductions it bypasses, for the Heel too (ruling 6).
- **A Max Health wound** (Ch. 10): `WoundsMaxHealth`, written at `applyDamage` after the damage and before a revival.
- **Anti-Dragon, one reader** (Ch. 11): `antiAttributesOf`. `DamageModifier` now says its direction, and an attack's
  own stage-3 row counts. Arturia's weakness read a tag no attack carried.
- **A lengthened Golden Rule** (Ch. 10): `CooldownCutOverride`, Rheingold's 1◈; Monte's ⅓◈ waits on Edmond Dantès.
- **A Count of Anti-Dragon effects** (Ch. 39): `antiAttributeEffects`, and the entry key `countedOnly`.
- **NP Seal on a passive NP** (ruling 8): his Armor and Achilles's Andreias Amarantos both.

### 46.52.2 What was pressed, and how

In War `NZCYYuJvGQAANjhR` on its own scene, *Siegfried Audit*, built through the wizard beside the match being played,
Player1 driving his bar, sheet, reactions and dialogs, over three sessions the same day. All 84 Clauses Pressed or
Observed live. Staged by the GM and named here: the clocks of Dragon Slayer, Nine Lives and Balmung reset, Masters
healed to pay their NPs, and Siegfried restored three times (a forgotten staged Dmg Up (Dragon) that let Nine Lives
through, his Sustainability run out as a Free Servant, Balmung's last hit) with his Master once, for RD.ps.ra.

No rule defect was found live. Three card lines were fixed from the presses: the Max Health wound names the Armor
(*"Health max 522 → 414 (Armor of Fafnir: Blood Armor of the Evil Dragon)"*); a landing that changed nothing reads
*"not applied"*, never the engine's `noop`; and a `target: self` row on an attack card is its user's, so his player
read *"NP Regen (Balmung): not applied, nothing to count"* where it had read *"1 effect(s) applied"*.

## 46.53 Rama (Saber) — abilities a summon roll grants, and a lethal Attack cancelled

Audit #347, `docs/superpowers/specs/2026-10-28-rama-clauses.md`. 156 Clauses, 23 readings in four grill rounds and one
after the presses. His kin did most of the work: Magic Resistance is Arturia's, Riding Raikou's, Divinity the Revised
text, Charisma Arturia's and Proto Gil's, Brahmastra's multiplier Balmung's. BA(STR) is 150 by the table, not the
printed 200 (§46.6).

### 46.53.1 What he cost the engine

- **A summon roll that grants Abilities** (Ch. 31): `summonGrants`, a coin, dice, a double rolled again and a 6 the
  player's pick (`rules/summon-grants.mjs`); an owed pick is asked at the War's start too (`opening-choice.mjs`).
- **A Normal Attack made in a method a passive grants** (Ch. 17): `normalAttackMethod`, once per Round, a Counter
  included (reading 18), its damage-dealt figure on the attack (`dealtModifiers`).
- **A Skill a passive requires** (Ch. 17): `hasSkill` with the Skill's `name` on the refusal.
- **Guts that revives with a flat figure** (Appendix A): `gutsHealth`, `restore.amount`.
- **A die that breaks an NP for the game** (Ch. 10): `Expend`, its die on the card.
- **A lethal Attack cancelled on a chance per counter, once a game** (Ch. 10, Ch. 21): `CancelsLethalAttack`, and its
  `summon` brings Sita beside him, contracted to his Master (§46.54).

### 46.53.2 What was pressed, and how

In War `At2JWRQAbMeTxd4Z` on the scene *Rama Audit*, built through the wizard beside the match being played, Player1
driving. 153 Clauses on 2026-10-28; the last three, CS.sita, CS.contract and CS.panel, the same day under Sita's audit.
Staged by the GM and named in the list: dice, clocks, an attack budget, Martial Blessing or Skill Seal, his Master and
contract restored after a Conquest, Masters set on his free panels. Four defects were found live and fixed: the War's
start asked no owed pick; the `hasSkill` refusal named nothing; a handler's note read "not applied"; Sudarshana aimed
at one Unit where it picks two.

## 46.54 Sita (Archer) — a counted Debuff Immune, and a Normal Attack that grows with its buffs

Audit #348, `docs/superpowers/specs/2026-10-28-sita-clauses.md`. 80 Clauses, 15 readings in two grill rounds. Her kin:
Magic Resistance A, Independent Action D by its tables, Goddess's Divine Core Kingprotea's and Quetzalcoatl's at C,
Curse of Separation Rama's Dream of Reunion with a Regen, Haradhanu Janaka's cleanse Self-Suggestion's.

### 46.54.1 What she cost the engine

- **A counted Debuff Immune** (Ch. 15): a charge spent only on a debuff it nullified; a missed die spends none, a
  sure one spends one (rulings 6, 14, 15).
- **A share of BA(MAG) on the Normal Attack, and the Magic Resistance it meets** (Ch. 10): `NormalAttackShare`, 20%
  and 20% more per Janaka, the DU's Magic Resistance at that share (rulings 2, 3, 13).
- **A buff whose new instance resets its siblings** (Ch. 15): `resetsSiblings`, said on the card.
- **Burn Immune** (Appendix A).
- **A Servant summoned onto the board mid-War** (Ch. 31, Ch. 19): `summonServantBeside`, contracted to the Unit's
  Master, idle in the Turn it arrives (`arrivedTick`).
- **A self phase that comes on a miss** (Ch. 21): `alsoOnMiss` (ruling 8).

### 46.54.2 What was pressed, and how

The Sita Rama's Curse of Separation summoned into War `At2JWRQAbMeTxd4Z`, Player1 driving her bar, reactions and
panel picks. All 80 Clauses Pressed or Observed live. Staged by the GM: dice, a Janaka clock, cooldowns set to 0,
debuffs placed, Masters moved and given Health or Agility, an attack budget reset. Five defects were found live and
fixed: a boundary heal's card counted it unscaled; a cleanse held an Unremovable effect in silence; an Evaded NP
skipped its self phase; an immunity was named by its id; a far-panel arrival said "beside". A staged Curse ticked at
every side's Turn end: right with three Turns a Round, and fixed for longer Rounds after the merge (every ⅓◈ from the
Turn it lands, `docs/surprises/2026-10-28-curse-ticks-every-turn-end.md`).

## 46.55 Karl de Große (Ruler) — a fortress, a war machine, and a Notebook page on first sight

Audit #351, `docs/superpowers/specs/2026-10-28-karl-clauses.md`. 169 Clauses, 35 readings in two grill rounds. His kin:
Magic Resistance EX by its tables, Charisma B, the Hanging Gardens' deck for Carolus Patricius, the Quetzalcoatlus's
mount and Fafnir's acted-or-not toll for the Auctoritas, Dragon Wing Warriors' shape for Karl Cannons, Raikou's
instances for Usage 1. The user ruled a Christian Attribute on nine Servants rather than a list on Holy King.

### 46.55.1 What he cost the engine

- **True Name Discernment and God's Resolution as Ruler class templates** (Ch. 30, Ch. 15): a Notebook page learned
  on first sight, a Luck Check first for a Servant that hides; a chance raised per NP the DU holds (`chanceBonus`);
  a bypass of only what names Stun (`ignoresNamedDefences`).
- **An aura that grants an effect** (Ch. 10, Ch. 12): Ceremonial Reformation held by every ally while he stands.
- **A platform's isolation, entry, escape, passengers, life and ends** (Ch. 27): `aoeOnly`, `aoeCatchesAll`,
  `endsOnNpScale`; `boarding.requires`, `escape`, `lockAboard: [enemy]`; `passengerRules`; `lifespan` with a paid
  extension; `endsWhenDefeated`, `endsWhenOwnerUses`; a toll by whether it Acted; a summon placed centred, one that
  carries the ground, one that replaces the owner's other deck; a platform that pushes the ground clear.
- **Abilities over owned platforms** (Ch. 17, Ch. 20, Ch. 11): `platformActive`, `platformInactive`,
  `self:ownsPlatform:`, Range from an owned deck's edge, `ignoresOutbound`, `groundOnly`, a damage source on an owned
  platform, a scaled NP price, `PushBack` on hit.

### 46.55.2 What was pressed, and how

War `nj8Dl9NuByuH8HYL` on "Karl Audit" (28×28): Karl and Medea against Arturia, Asterios, Hassan and Arjuna, Player1
driving Karl's bar, reactions and prompts. All 169 Clauses Pressed or Observed live. Staged by the GM: the NP gate
opened, cooldowns set to 0 to raise the Carolus and the CPA again, Health set (Karl at 200, his Master at 10), Units
moved, Stun Resist, Skill Seal and NP Seal placed, Karl revived twice. Nine defects were found live and fixed: a
Stunned Unit could try the escape; a first sight fired twice; tolls, entries and the extension said nothing by name;
a refusal named nothing; Usage 2 over the Carolus left Karl and his Master off the CPA; the CPA's push never heard
Karl's swing; a felled CPA blamed its owner; the payment that felled Karl left the Carolus standing; his Master's fall
freed him and the Carolus forgot the Master.

## 46.56 Kazuradrop (Alter Ego) — a Unit held off the board, a Skill taken, a Class taken

**#385, 166 Clauses, 2026-11-04.** Clause list and readings: `docs/superpowers/specs/2026-11-04-kazuradrop-clauses.md`.

Three new mechanisms, each generic:

- **Bug Space** (`rules/bug-space.mjs`, `engine/bug-space.mjs`). `system.heldIn` is the one fact: `snapshotBoard` leaves the Unit off the board, as it does a banished Kagome Spirit, so every sweep passes it by and its clocks stop. `FGTEffect#isSuppressed` answers its Effects. An expiry is an absolute Tick, so the release pushes each on by the Ticks held. A sweeping NP puts them back for its own Processes (`heldStruck`), with no reaction.
- **A Stolen Skill** (`rules/skill-theft.mjs`, `engine/stolen-skills.mjs`). The owner's Item stays, marked `stolenBy`, and `rules/summon-grants.mjs#grantHeld`, the door every reader of a Unit's abilities passes, says it is not theirs. The thief holds a clone with the running clock. A discard writes the clock back.
- **A Class taken** (`classTaken`, read by `rules/form.mjs#formSheet`). Every reader of a Class passes that door, so the NP gate, ZON and a Contract read it too.

Also new: the `allyDamageStep` window, `rules/unit-groups.mjs` for what a sheet names by members (`target:group:`), and `whenCountZero` on a phase.

**#387 landed first:** an ability's public tag (Ch. 30). Pressing her found what the first pass missed: a stored card held the GM's real names, and a Cooldown row read a name in one chain, so the guard now reads that shape too.

**Staged:** BB by True Name, for no BB is built, the Moon Cell and Debuff ChDwn. **The last presses, of Clauses first closed from their files, found four defects:** a refused use from inside Bug Space emptied it first, with no line, and the offer never asked the gate; a removal's line was a bare effect name; pressing Atomicros Form while in it took 7 Tokens and every stolen Skill for nothing; and the sheet's refusals dropped every placeholder they did not list. **Follow-ups:** Effects named for their Skill and areas a sheet names (#387), and what a chance card may print (#386). Asked what a stored card was, I read one: it was the GM's whole view, not a name for a frame, and it is now a stranger's (#388).

## 46.57 Avicebron (Caster) — Golems that count a fifth, a pool that builds, and a Golem that grows

**#394, 139 Clauses, 2026-11-08.** Clause list and readings: `docs/superpowers/specs/2026-11-07-avicebron-clauses.md`.

Built on kin first: Karl's Carolus Patricius Auctoritas for GKM, Bridal Chest's counters for its growth, Medea's
Dragon Tooth Warriors for the summon, the Bašmu's guard, Semiramis's Construction and Gather. New, each generic:

- **The budget counts in sixtieths** (Ch. 19, #291). It counted in halves, so a 0.2 Golem cost nothing, and a Unit
  that acts once per Turn was never charged at all: the act-once branch returned free before any pool was read. A
  summon states its own `unitWeight`.
- **Gather is the pool owner's `gather`** (`rules/gather.mjs`, #298), read by the bar's offer and the press alike. It
  was written in code for Semiramis alone.
- **`finalDefeat`**, heard once the revival chain has left a Unit down, fired at the one door every defeat passes
  (`engine/io.mjs#fireFinalDefeat`, Appendix E). `unitDefeated`'s handlers run before the revival query.
- **A summon cap on the field, placement within Range, a grant per so many created, and a felled tally on the
  summoner** (Ch. 31); **a platform raised beside its owner** (`adjacentAnchor`, Ch. 27); **an attacker's cut on its
  own Total** (`totalDealt`, stage 15); **a selection and a count of one's own summons** (`ownSummons`).

**Found building, each fixed:** an event's `ApplyEffect` dropped its charges and its stacking at `entryOfIntent`, so
Fig Tree's *"Invuln ... for 3 times"* landed with none; a Normal Attack's `relations` was read from a variant only,
never the sheet, and the platform model had no `summonVariant` (both Silent Drops the validator named). A
`VariantOverride`'s predicate cannot read its holder's own counters at collection, so GKM's 3x3 rides a permanent
effect its fifth Round applies.

**Pressed live, all 139** (2026-11-08, the Gilgamesh Audit board): 75 Pressed as Player1, 16 Pressed (engine) for
boundaries, defeats and revivals, and 48 Observed. Found live, each fixed and pressed again:

- **Gather:**
  - Gather wrote the War from the player's client. It now runs on the GM.
  - A full pool still offered Gather. The bar now greys a slot its gate blocks.
- **Cards** (pools, the Round's start, dice, names):
  - A Round's end and start now say the pools their handlers moved.
  - Territory Creation's dice are on the card.
  - The Turn card names an NP by its public tag.
  - A shared Luck reads its owner's pool.
- **GKM, held at collection:** two predicates that can only be asked later are `defer`.
- **GKM as a platform:**
  - Dragging the platform bills its rider.
  - Its aura measures footprint to footprint and re-syncs on a move.
  - A mount's Normal Attack aims with the mount's shape.
  - A grant sync that a teardown raced runs once more.
- **`finalDefeat` on a platform:**
  - It now runs on the Unit and the board as they stood when it fell. Its actor is deleted before the rule runs,
    and the canvas loses the rider mid-teardown, so Construction stayed at 50.
  - That board drops the Units that left with the fall.
  - Its lines go on a card, *"As a Unit falls"*.
- **Fig Tree:**
  - *Once* is a `whenValue` gate on each action. A predicate on a `self:resource:` option no reader builds was
    never false, and a second fall gave it all again.
  - Its heal is said once.

Ruled after: he may not *Jump Off* GKM's deck (reading 30). GKM authors `lockAboard: [owner]`, Golden Hind's key,
which the Jump's gate (`canUnboard`) already reads; his Move drives GKM, so the Jump was the one way off.
