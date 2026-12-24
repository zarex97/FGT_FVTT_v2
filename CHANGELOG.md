# Changelog

All notable changes to the F/GT Foundry VTT system — its specification and its code — are
recorded here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html), interpreted as follows:

| Bump | Means |
|---|---|
| **MAJOR** | A change that invalidates work already built against the previous version. |
| **MINOR** | New chapters, new subsystems, new content — additive. |
| **PATCH** | Corrections, clarifications, typos. Nothing an implementer would have to redo. |

Two categories deserve their own headings and get them:

- **`Corrected`** — we had it *wrong*, not merely incomplete. Every entry names the superseded
  reading, so that anyone who read the old text can recognise what they absorbed.
- **`Answered`** — an open question in [Chapter 41](docs/41-open-questions.md) was resolved by
  the game's author. These are the highest-confidence changes in the document.

Chapter numbers refer to files in [`docs/`](docs/00-index.md).

### Two version lines

Before any code existed, this file tracked the **specification**: `0.1.0`, `0.2.0` and `0.2.1`
below are documentation versions, and they are labelled as such.

From **`0.1.0` onward** the numbered releases are **system releases** — the version in
`system.json` and the tag Foundry installs from. The two lines are separate and the numbers
coincide by accident; the headings say which is which.

---

## [Unreleased]

### Foundry 14.371 (2026-12-24)

#### Changed

- **The system is verified on Foundry 14.371.** The whole suite runs against that build, and one War set up by
  the wizard was played on it from two browsers: Move, Attack, Block, Counter, End Turn and the Round boundary.
  `tools/lib/foundry.mjs` takes a copy with `common/` at its root (Foundry's Node release) as well as under
  `app/`, looks first in `../grail-tactics/upstream`, and reads the build from `release` in its `package.json`.
  Ch. 44.

### Round boundaries (2026-10-01)

#### Fixed

- **A Round boundary logged the wrong Rounds and began the first Turn for the wrong faction.**
  `combatRound` fires before Foundry writes the new Round, and `onRoundChange` read `combat.round`
  after an `await`, so the log read `roundEnd 15` / `roundStart 16` when the Combat went 14 to 15,
  and every Round-end clause saw a Round one too high. Meanwhile `onTurnChange` took the incoming
  faction from the order before `rollTurnOrder` wrote the new one, so `budget.reset` and
  `beginTurn` ran for a faction that did not hold the Turn. The Round boundary is now one ordered
  sequence inside `onTurnChange` -- end Turn, end Round (the old number), roll, begin Round (the new
  number), begin Turn for `combat.combatant` after the re-sort -- and `onRoundChange` only records
  the Rounds from `updateData`. Ch. 25. (#173)

### Revival and the killing blow's excess (2026-10-01)

#### Corrected

- **Overkill was subtracted from what every revival source restores; only God Hand's text says so.**
  `resolveRevival` carried the excess of the Attack that defeated the bearer into every source,
  generalising Heracles's *"the excess damage is reduced from his newly restored Health, and so
  on"*. Guts 10 on a 1,250-Health Servant restored 125 less whatever killed her, and an overkill of
  167 left her dead (seen live). Only a `cascading` source carries the excess now; Guts, Undying,
  Battle Continuation, Divine Protection and Holder Mode restore their stated amount.
  `ignoresOverkill`, which Mannanán alone authored, is retired. Ch. 10, Ch. 46 §46.6. (#172)

### Seven rules that were right and unreachable, found auditing Semiramis (2026-09-18)

#### Fixed

- **Nobody was ever *first seen* on the opening board.** `unitFirstSeen` is the event half of Detect
  and Semiramis' Familiar: Doves is the corpus' only consumer of it, so *"whenever Semiramis sees a
  Unit for the first time, the 'Dove' effect is applied to it"* is what lets her track a Unit through
  Fog of War. Every part of it was correct except that `checkSightings` had **one call site, a
  movement hook** — so two Units deployed in sight of each other were never first-seen until
  somebody walked. Measured live: she stood adjacent to an enemy Servant for five Rounds, attacked
  him twice, and had Dove'd nobody. `commitWar` now asks after deploying. Ch. 46 §46.14.5.

- **Every predicate-gated ability was displayed as permanently unusable.** A `kind: "predicate"`
  requirement refuses when no evaluator is supplied — deliberately, because *"a gate nobody can
  answer is not an open gate"* — and only the two **execution** call sites ever supplied one. The
  action bar and the actor sheet did not, so **ten abilities across five Servants**, among them
  Karna's Vasavi Shakti and four of Quetzalcoatl's, were greyed out and captioned *"Its conditions
  are not met right now"* whether or not they were. The bar also passed a bare `unitSnapshot` where
  it already held the board-derived unit, so `self:inHomeBase` and `self:onPlatform` were never
  emitted to a predicate either. Ch. 46 §46.4-AX.

- **A refused Attack reached the console and nobody else.** `rules/budget.mjs#canConsume` refused
  correctly and `engine/attack.mjs` turned the verdict into a thrown `Error` that was logged and
  swallowed — while the action bar left Attack **enabled** and the targeting session it opened
  reported **`✓ Legal`**. Confirming did nothing at all. `budget.affordable`'s own docstring had
  always said the bar should call it; nothing did. Both the bar and the throw site now carry
  `canConsume`'s own sentence. It was hiding a second rule too: *"this unit has attacked and cannot
  move again"* was equally invisible. Ch. 46 §46.4-AW.

- **The Hanging Gardens never seated its owner.** *"She is Moved to the middle panel of HGoB"* did
  not happen: she stayed on the footprint's corner, outside the Throne Room, which made **Sikera
  Ušum's DSC branch unreachable for the Servant whose Noble Phantasm it is**. The arithmetic was
  always right; `seatRiders` looked the rider's token up through `getActiveTokens()`, which reads the
  canvas **placeable** layer — mid-redraw at exactly that moment — and a silent falsy-`token` guard
  then skipped her. It reads the scene's document collection now, warns on both failure paths, and
  the seating decision is extracted as the pure `seatingPlan`. Ch. 46 §46.14.6.

- **Gather could be repeated without limit, so HGoB Construction was unbounded.** `poolFor` bills
  Gather to the **move** pool but `canConsume`'s guard tested the action by **name**, so Gather was a
  Move for costing and not a Move for refusing; `alreadyCounted` then made every later non-attack
  action free. Four Gathers in one Turn took Construction **10 → 30**, against a Noble Phantasm gated
  at 100 that the sheet spends six sources and many Rounds reaching. Now two rules, written
  separately: **Gather is once per Turn** on its own flag, and the strict reading of *"Gather counts
  as your Move"* in both directions. Ch. 46 §46.4-BA.

- **An Attack made outside its owner's Turn cost the owner's Attack.** The rule is *"every Noble
  Phantasm consumes the attack budget if it is used on its owner's own Turn, and none does
  otherwise"*, and the exception existed nowhere — `countsAsAttack` answers from the ability alone.
  Since a faction's budget is cleared at the **start** of its own Turn, a Servant who attacked a Turn
  ago met an exhausted pool when raising a *shield* on the enemy's. Derived from the acting faction
  now, not from a flag on the content: Rho Aias still costs EMIYA his Attack on his own Turn.
  Ch. 46 §46.4-AZ.

- **An attack-shaped ability was billed to a pool that does not exist.** `engine/skill-use.mjs` passed
  the ability **kind** `"normal"` where an **action** was wanted; `poolFor` does not know it, answered
  `null`, and a null pool is *"costs nothing"*. Two abilities in the corpus were free to use, one of
  them a Noble Phantasm. `budgetActionFor` moves beside the vocabulary it translates into, and the
  engine warns on an action outside it. Ch. 46 §46.4-AY.

All seven are guarded by tests at the seam that could have caught them, and all seven are red against
the old code. The recurring shape: in each case the rule computed the right answer every time it was
asked, and the defect was that nothing asked — or that nobody was told, or that the question was put
in a vocabulary the answerer did not speak.

### The roster audit becomes twenty-six grabbable tickets (2026-09-18)

#### Added

- **Twenty-six audit issues**, one per remaining authored Servant plus one for the linked pair,
  every one a sub-issue of the programme's map and carrying its Clause list at `Untouched`. The
  bodies are generated from the Character Sheets rather than transcribed, so re-running the
  extractor reproduces them.

- **`tools/lib/clause-names.json`** — the names for the one ref the extractor cannot derive: a rule
  stated on an Ability's opening line. **31 across the programme's scope**, in a small vocabulary
  (`lock`, `dur`, `scope`, `geom`, `gate`, `buffs`). A file rather than a value typed once into an
  issue, because a ref is how a finding cites a Clause — §46.4-AT cites `ME.lock` — so renaming one
  after findings exist breaks the citation. With it the extractor's Asterios output *is* issue #41's
  list, ref for ref.

#### Corrected

- **The roster's size was estimated at 600–900 Clauses and is 1,321.** Counted, not guessed. The
  per-Servant range is 29 (Heracles) to 114 (Semiramis) against a guess of twenty-six to a hundred,
  which puts **Asterios' 30 near the floor rather than the middle** — so costing the programme at
  the tracer bullet's rate understates it by roughly half. The map issue's Further Notes are
  corrected, naming the reading they replace.

- **An audit issue's progress counter counted the wrong thing.** The acceptance list was a task
  list, so eight of its boxes joined the Clause count and a Servant with every Clause proven would
  have read as 29 of 37. The map's own decision requires that counter to count what the closing bar
  measures; the acceptance list is now plain bullets. The twenty-six issues were rewritten before
  any of them was worked.

#### Fixed

- **Two kinds of non-Clause were being emitted as Clauses.** The fragment that introduces a numbered
  list and states nothing — *"Applies the following effects on Achilles-"*, *"Has several
  effects-"*, *"All damage received is reduced as follows-"* — and a Skill's epithet stated as its
  own sentence, like Achilles' *"Heroism's Eternal Man."* and *"Runner Comet."*. Six checkboxes that
  no auditor could ever have pressed, across the corpus.

### An audit method written from what one cost, and a tool for its bulk (2026-09-18)

#### Added

- **Ch. 46 §46.1 gains the per-Servant procedure**, written from the Asterios re-audit rather than
  from an idea of what an audit ought to look like. Ten steps in the order they actually run, and
  the order is not decoration: the three cheap steps come first because they catch the errors that
  would otherwise invalidate every measurement taken after them. It is runnable by someone who has
  not read the conversation that produced it.

- **The world an audit is run on**, stated once instead of scattered through the hazards: built with
  `commitWar`, never hand-built; the Servant imported fresh from the compiled pack and never reused
  from a previous session; packs rebuilt only when that Servant's content changed, and only with the
  Foundry **application** fully closed rather than merely the world shut down; one GM connection; a
  neutral Region unless the Clause is about a Region; and the setup rolls applied by hand, because a
  pack-fresh Servant dropped into a running match arrives at Agility 0 and Luck 0 and every Clause
  touching either then reads as a defect.

- **How a passive's differential is staged**, which `Observed` required and nothing explained. Four
  shapes, each with the Asterios measurement behind it: a Clause carried by a mode (toggle it — 167
  against 100), a Clause with no switch (remove what it depends on, not the Clause), a Clause gated
  on a die you cannot force (stage the chance and say so in the record), and a Clause that states a
  refusal (an absence is evidence only next to the presence). And the rule the whole thing turns on:
  **read the value, then spend it** — Asterios' MOV read 10 inside his Labyrinth for a full audit
  while the movement gate still refused the walk.

- **What an audit costs**, measured: 30 Clauses, 5 Abilities, 12 rule elements, 2 boards, 7 defects
  of which 6 were general, one hour lost to a dialog `ui.windows` cannot see. The two figures worth
  carrying forward are the six-of-seven general ratio — an audit is a way of auditing the engine —
  and that the expensive Clauses are the ones with no control of their own.

- **Six measurement hazards from the Asterios re-audit** (§46.2), all of them about *reading* a
  measurement rather than taking one: a resist roll that wins and looks like a targeting bug, a stat
  read instead of spent, half of an "and vice versa", an effect that fires and charges nobody,
  evidence that is an absence, and a ladder that allows one attempt per Turn.

- **`tools/extract-clauses.mjs`** — turns a Character Sheet into the Clause task list an audit issue
  needs, which is the programme's mechanical bulk at six to nine hundred Clauses across twenty-six
  Servants. Built after the first audit rather than before it, so the line it emits is one that has
  been used. It is loud rather than tidy: anything the grammar cannot place is still emitted *and*
  reported with its line number, because a short list that looked complete would manufacture the
  silent omission an audit exists to catch, twenty-six times over. The linked pair's shared
  Clauses — the maximum separation, either's defeat killing both, the shared Cooldown — are emitted
  apart from either twin's, since they belong to neither. Run against Asterios it reproduces the
  thirty Clauses his audit was run against, and that is the test that keeps it honest.

  A code review of the first version found seven defects in it, every one of them a way the tool
  could lose or mis-file a Clause, and all seven are fixed and guarded by tests: an Ability header
  ending in parentheses read as a rank variant, which filed five Clauses of Proto Gil's Magic
  Resistance under the Ability above it **with no warning**; warnings quoting refs that renaming had
  since made wrong, across nine sheets; the two sheets that spell the footer *Held Items* rather than
  *Items held*, whose footers became phantom Clauses; a Cooldown taken to the end of its line,
  swallowing two of Quetzalcoatl's exclusivity rules and one of Karna's notes; refs that collided
  across the four Units on Ozymandias' sheet; redundant lettering at a rank-variant boundary; and an
  ambiguous Servant name resolved by directory order rather than refused. Finding them is the same
  exercise the tool exists to support, run on the tool.

### The roster audit resets to zero, and gets a vocabulary (2026-09-17)

#### Removed

- **Ch. 46's roster-status table (§46.7) and its inverse ledger of what was not tested (§46.13).**
  They recorded the same fact and disagreed about it: the table marked three Servants *complete* that
  the ledger's own closing analysis said were not finished. Both are deleted rather than reconciled,
  and every Servant is reset to `Untouched` — including the two that were genuinely finished. The
  section numbers are left as gaps, because renumbering would orphan the 253 code comments that cite
  the surviving sections by letter.

  Reported progress therefore drops from eight Servants audited to none. That number is smaller and
  true.

- **Appendix D's two per-Servant proof claims.** They asserted a narrower predicate — *all resolve end
  to end* — on two of twenty-nine Servants, silently. The appendix now says what it means: it records
  what was **authored**, not what has been **proved**.

#### Added

- **The five evidence levels** in Ch. 46 §46.1 — `Pressed (interface)`, `Pressed (engine)`,
  `Observed`, `Traced`, `Untouched`. `Observed` is new and is for passive Clauses, which are the
  ordinary case at 228 markers against 134 active; it requires a **differential** — the value with the
  Clause in force and the value without — because a passive has no moment and a single reading is a
  number, not a rule. An Ability with both a passive and an active part carries two records.

- **[ADR 0004](docs/adr/0004-a-player-initiated-clause-needs-an-interface-press.md)** — a Clause a
  player initiates needs an interface press; one the scheduler fires does not. The two levels are kept
  apart because *"we drove it from the console"* and *"a player can do this"* are different claims, and
  scripted clicking has cost fifteen attempts for a single landed attack.

- **[ADR 0005](docs/adr/0005-the-roster-status-is-the-tracker-not-a-table.md)** — why the status
  records were deleted while the findings register stays.

- **`Character Sheet` and `Clause` in `CONTEXT.md`.** The authored source document a Unit is
  designed in, and the atom an audit counts. Bare "sheet" is now avoided in prose: the Foundry
  interface already owns *actor sheet*, and Ch. 46 used the word in both senses four lines apart.

### A conformance check for the world model (2026-09-17)

#### Added

- **`tools/check-world.mjs`** (`npm run check:world`), which runs the same probe against
  `test/helpers/world.mjs` and against a live world over CDP and reports where they disagree. It
  works at all because the harness installs **globals**: a probe is a script against
  `game.actors.get(id)`, and the identical text runs in both. Local only, like `check:smoke`.

  Two probes are expected to **diverge**, and asserting that they still diverge *in the documented
  way* is most of the point — a deliberate difference is one comment away from becoming an accidental
  one. The undeclared-write throw is one. The other the check found on its first run: Foundry
  validates a `SetField`'s **elements** and the model only coerces the collection, so a `SetField`
  of `DocumentIdField` keeps a non-id where Foundry drops it. Harmless for what io writes today —
  every id it writes came off a document — and now written down rather than waiting to matter.

- **`tools/lib/cdp.mjs`**, the DevTools shell `fgt-eval.mjs` already had. Two copies of a WebSocket
  handshake is two places to get the `return`-detection wrong.

### io.mjs is executed by the test suite, and the first thing it found (2026-09-17)

#### Added

- **`test/helpers/world.mjs`** — a world faithful enough to run `module/engine/io.mjs` against.
  `withWorld({actors, tokens, combat, settings}, fn)` installs a modelled `game`/`canvas`/`foundry`,
  builds documents from the **real** DataModels, runs the real prepare chain — restore, the type's own
  `prepareBaseData`, then `contributionsOf` + `applyStatDeltas` + `writeDerived` — and restores every
  global in a `finally`. **An undeclared write throws**, where Foundry silently discards it: less
  faithful, and the only version worth having, since that is the defect `actor-fields.test.mjs` exists
  to chase and could only chase by reading io as text. `SetField` coerces Array→Set, because
  `io.mjs:535` calls that shape *"the defect that has cost this project more than any other"*.
  Everything unmodelled throws rather than returning `undefined`. Known divergences are listed in its
  header.

- **Twenty tests across `io-records` and `io-defeat`**, the first that have ever executed `io.mjs`.
  The record writers now assert in CI what had to be checked by hand in a browser, one commit at a
  time, because there was no other way to make the assertion.

#### Fixed

- **`Hooks.callAll("fgtGrailMaterialized")` had never fired.** `countTowardsGrail` read
  `!combat.system?.grailMaterialized` on the line *after* the `await combat.update()` that set it, so
  the guard was `next.materialized && false` on every defeat. A document's `system` is current the
  moment `update()` resolves — measured live rather than assumed. The flag is now read before the
  write. Found by the harness on its **second test**, which is the whole argument for building it.

### The write choke point was a quarter of the writes (2026-09-17)

#### Corrected

- **Ch. 02 claimed *"no code anywhere in the system calls `actor.update()` directly"*, and
  `applier.mjs` called itself *"the only place in the system that writes documents"*.** Neither was
  ever counted. The real number is **192 write sites across 41 files**, of which `io.mjs` is about a
  quarter. The chapter now states the rule that actually holds — `io.mjs` is the choke point for
  **unit state**, the things the intent vocabulary names — and tabulates what the other three quarters
  are: chat card flags, the lifecycle of Scene-embedded documents, the Combat document, migrations, a
  person editing through a sheet, and eleven files of honest debt.

  The cost of the broad version was not inaccuracy. An architecture review read it, reasoned from it,
  and designed a refactor on the premise that a seam under `io.mjs` would capture the system's writes;
  it would have captured a quarter. **A stated invariant is load-bearing whether or not it is true.**

#### Added

- **`tools/check-writes.mjs`**, in `npm run lint`. It gates the **file** rather than the line — a file
  already permitted to create its own Regions may create one more; a file that has never written a
  document and starts is the thing worth a conversation. Every exception carries a category and a
  reason, because an allowlist without the sentence beside it records only that something was there
  first. An exception that stops being needed fails the build too, so the list shrinks instead of
  ossifying — the same discipline `check-layers.mjs` applies.

### A gate that could not see the field it gates on (2026-09-17)

#### Fixed

- **The `oncePerRound` and `sameRoundExclusive` gates had never refused anything, at any window.**
  `offeredReactions` and `offerNPCancellation` hand-built their filter subjects as
  `{items, effects, turnState}` — each discarding a snapshot computed on the line immediately above —
  and neither passed `roundState` at all, so `abilitiesAtWindow`'s `usedThisRound` read `[]`. Both also
  carried a **raw** turn record, so staleness never applied and a spent ability list went on
  suppressing a reaction Turns after the Turn that spent it. `offerAttackerWindow` was fixed when this
  shape was first found; these two were not. Both use `windowSubject(snapshot, items)` now.

  Measured live with a once-per-Round ability at `whenAttacked`: the hand-built subject offered it
  before its use, after its use, and two Rounds later — three identical answers, because it could not
  see the record that decides. `windowSubject` offers, refuses, then offers again.
  **A gate that cannot see the field it gates on does not fail; it permits.**

#### Added

- **A lint forbidding `system.turnState` / `system.roundState` outside the writers.** Reading the
  record off a document gets the raw stored object with the stale-by-reading rule *not* applied. Five
  sites did it; four restated the comparison and agreed, and the fifth restated it differently — which
  was the half of #32 that survived the commit closing #32. Reading `snapshot.turnState` is untouched
  and is what nearly everything does; `engine/board.mjs#turnRecordOf` is the way in for a caller
  holding an actor. It failed the build for two call sites when written, which is why it lands with the
  commit that fixes them rather than with an exemption for them.

- **A drift guard holding `engine/attack.mjs` against the hand-built subject shape**, read as text in
  the house style — these call sites need a world to run, so nothing else can reach them.

### One answer to how far a Unit can still move (2026-09-17)

#### Fixed

- **A Slowed Unit was credited with twice the movement it had, in three places.** `remainingMovement`
  goes through `effectiveMov`, which halves MOV under Slow and then applies the terrain delta. Three
  other implementations subtracted `movedPanels` from a raw `mov`. `rules/platforms.mjs` carried one
  with a comment noting that importing `rules/movement.mjs` would close an import cycle — true of that
  file, and reproduced at two sites where nothing of the kind was true. Measured live: a Slowed Servant
  with MOV 4 who had walked 2 had nothing left, and `jumpVerdict` returned `{ok: true}`; on a MOV 8
  Servant the landing set was 56 panels where the planner allowed 12. `jumpVerdict` and `jumpLandings`
  take the allowance as a parameter now. **Where a module cannot reach the authority, accept the value
  rather than restating the arithmetic.**

- **`@self.remainingMov` subtracted a stale walk and ignored Slow.** Troias Tragōidia is
  *"remaining MOV divided by 2"*, so both errors landed in an authored damage figure. The facade's own
  comment said the number must *"mean the same thing to a magnitude as it does to the movement
  planner"* while the line under it did neither; it calls the planner now. Measured live: MOV 5, walked
  2 reads 3, and the same record three Ticks stale reads 5 rather than 3.

- **The `extras.self` override never worked.** `engine/attack.mjs` documents at its call site that
  `@self.remainingMov` "is OVERRIDDEN here rather than read off the document, because the ride has
  already written its movement" — but the computed key sat *below* the `extras.self` spread and won
  every time, so a rider phase read the pre-ride allowance. It is a fallback now, which is also how
  terrain reaches the facade: `effectiveMov` reads `terrainEffects.movDelta`, written during
  `snapshotBoard`, so only a caller holding a board can supply it.

#### Removed

- **`rules/budget.mjs#movementRemaining`**, a fourth implementation with no caller anywhere in
  `module/` — reached only by its own test, which is the shape that makes a wrong duplicate survive.

### Three readers, two vestigial resets and a dead flag (2026-09-17)

#### Fixed

- **The Master sheet's multi-Servant-tax badge was permanently `0`.** It read
  `turnState.servantsActed`, a field no schema declares and nothing writes, so the one warning a Master
  gets about the Ch. 32 tax never appeared. It now shows the same weighted count the tax itself charges
  — weighted, because *"each one counts as 0.5 Units"* means both Dioscuri Acting is one Servant having
  Acted — selected by `masterId`, which is how `scheduler.mjs` gathers the Servants it bills. That
  weighted sum was written out twice in `rules/relationships.mjs`; it is `actedWeight` once now.

#### Removed

- **`turnState.mayMoveAgain`**, which had three writers and no readers since Riding was written. The
  movement hook recomputed it after every move, the Riding Attack path cleared it, the turn boundary
  blanked it, and Riding's second segment was decided the whole time by `GRANTS.doubleMove` and
  `hasRiding` in `rules/movement.mjs`. **A per-Turn flag with writers and no readers reads as a working
  feature** — the mirror of the reader-with-no-writer trap in [Ch. 44](docs/44-testing.md), and neither
  the schema nor the projection can tell you which you have.

- **`clearTurnState`**, which wrote a blank record to every actor of the incoming faction once per turn
  for no read-side effect — the schema said as much itself — while creating a real hazard: a board
  re-derived after the clear saw `acted: false` on every unit and killed every `actedTurnEnd` field
  dispatch. **`resetTurnState`**, which logged an entry per unit naming an operation that reset nothing
  even before that. Advancing `system.globalTurn` is the whole reset. Measured live: three Units spent
  a Turn, the clock advanced by one with no clearing write, all three read blank, and the stored
  documents still held the spent values — put the clock back and they read spent again.

#### Changed

- **Three readers that spelled the staleness comparison out themselves** now go through the record:
  `engine/items.mjs`, `engine/skill-use.mjs` and `rules/modes.mjs`. The first two share a new
  `turnRecordOf`/`roundRecordOf` in `engine/board.mjs` — the one place outside `io.mjs` that takes a
  stored record off a document, so the document-to-projection step happens once instead of at each
  caller. They all agreed with each other; `io.recordUse` was the one that did not, and that is the
  point.

### The stale-by-reading rule becomes a module (2026-09-17)

#### Changed

- **The Turn Record and the Round Record are declared in `domain/stamped-record.mjs`**, which owns the
  rule they obey rather than leaving it a convention each reader and writer applied by hand. A record
  is declared as its field defaults and nothing else, so the blank record *is* the declaration — it
  used to be a hand-written literal beside a hand-written projection, and a field added to one and not
  the other was written to the document and invisible to every rule that read a snapshot.
  `reshapedField` shipped that way (`mayReshape` kept saying yes to a Servant who had already redrawn
  Jack's Mist) and so did `abilitiesUsed` (`oncePerTurn` refused nothing). `turnStateAt`, `turnWrite`,
  `roundStateAt` and `roundWrite` keep their names and signatures and are now bindings onto it.
  Behaviour is unchanged, in the suite and measured live.

- **The Foundry schema is held against the spec by a drift test**, not generated from it
  ([ADR 0003](docs/adr/0003-the-record-schema-is-guarded-not-generated.md)). A `SchemaField` carries
  validation and the prose on why each field exists — Karna's Kavacha, Jack's Mist, the Nameless
  Forest's escape — and a spec table would lose both. Two text-scraping guards would also go blind to
  a programmatically built schema. The ADR names the condition that would flip the decision: a third
  consumer of the field list.

- **`CONTEXT.md` gains `Turn Record` and `Round Record`.** They had no name in the glossary, which is
  part of how the rule stayed a convention.

### #32 reached one writer of three (2026-09-17)

#### Fixed

- **`recordUse` re-stamped the turn record while writing two fields of fourteen.** The stale-by-reading
  rule says a record stamped with an earlier tick reads as blank; [#32](https://github.com/zarex97/FGT_FVTT_v2/issues/32)
  built `turnWrite` so the write side could not disagree with it, applied it to `markTurn`, and closed.
  `recordUse` is a separate writer fifteen lines below in the same file and went on stamping the tick
  beside `abilitiesUsed` alone — so **every ability use in the game** revived every other field of a
  stale record. Measured live at tick 6 against a record stamped tick 3: `itemTransfers` 1, `movedPanels`
  5, `acted`, `namelessForestAttempts` 1 and `reshapedField` all came back, on a Turn where the Unit had
  done none of it. Now rebuilt through `turnWrite`; measured again, all five read blank and the same
  ability use in a live Turn still preserves the record.

- **The round record had no stale-aware writer at all.** `markRoundState` was literally
  `{round: now, ...patch}` — the pre-#32 shape, one scale up — and `roundState`'s two writers patch
  disjoint halves of it, so the revival ran both ways. `markRoundState` sets `combatInBaseThisRound` and
  revived a stale `abilitiesUsed`, so Ch. 32's Caladbolg II/Hrunting exclusion refused a shot never taken
  this Round; `recordUse` sets `abilitiesUsed` and revived a stale `combatInBaseThisRound`, so Ch. 29's
  E1 regeneration was withheld from a Unit that had not fought. `roundWrite` now sits beside `turnWrite`
  and both writers go through it. Measured live in both directions.

**A stale-by-reading record needs a stale-aware writer at every writer.** Closing the issue is not the
same as reaching them; a fix to one function in a file of writers is a fix to one writer
([Ch. 18](docs/18-items.md), [Ch. 45](docs/45-case-studies.md)).

### Twenty more catalogue readers, and a terrain type that did nothing (2026-09-16)

#### Added

- **Twenty effect definitions**, the second group of Appendix A rows whose engine reader outlived
  its document: the scoped immunity family (`nvDebuffImmune`, `vDebuffImmune`, `menDebuffImmune`,
  `offDebuffImmune`, `defDebuffImmune`), `noBuff`, the NP-cooldown trio (`npLock`, `npDegen`,
  `npLag`), the three element-to-heal conversions (`poisHeal`, `cursHeal`, `flamHeal`),
  `luckBoost` / `luckLoss`, five action denials (`stop`, `crystalfreeze`, `immobilize`, `seal`,
  `webbed`) and `dragonblight`. See [App. A §A.21](docs/A-effect-catalogue.md).

#### Fixed

- **Magnetic terrain did nothing at all.** `rules/terrain.mjs` has emitted its `Immobilize`
  descriptor since the terrain system was built — the 25% chance, the `Mechanical` override and
  the debuff-resistance bypass all correct — and `immobilize` had no effect document, so the
  application found no definition. The first case in this appendix where a missing document
  silently disabled a **shipped feature** rather than only a catalogue row
  ([Ch. 42 §Magnetic](docs/42-terrain.md)).

- **`Dragonblight` clause 2 had no reader**, only clause 1. *"Cannot inflict volatile debuffs"* is
  now an outgoing `ApplicationChance` of −100 scoped by `volatility`, so a volatile debuff
  authored later is covered by saying what it is.

`Immobilize` and `Seal` deliberately omit `preventsAction`: that flag routes an effect through
`PREVENT_ALL`, which takes every action, and both rows are partial — Immobilize spares the Attack,
Seal spares the Spell. The tests assert the **permitted** action as well as the refused ones,
because a denial test that checks only refusals passes just as happily when an effect denies too
much.

`Levitating` was deliberately **not** authored: §A.17.2 calls it an attribute, and
`rules/platforms.mjs` and `rules/terrain.mjs` both read it off `unit.attributes`. An effect with
that id would be a second, divergent answer to one question.

### Eleven catalogue readers that no document could reach (2026-09-16)

#### Added

- **Eleven effect definitions** — `substitution`, `endure`, `accel`, `overCrit`, `gCrit`,
  `noCrit`, `ward`, `defCrk`, `critResUp`, `critResDwn`, `blockUp` — closing a group of
  Appendix A rows that shared one defect: **the behaviour was already implemented and no Unit
  could be given the effect that triggers it.** Stage 0's halt, stage 16's Health clamp, stage 2's
  four-term crit sum, stage 4's `ward` bucket, `critChance`'s two short-circuits, stage 14's
  `blockUp` sum and `canCounter`'s Accel flag were all live, exercised by their neighbours, and
  unreachable, because each tests for an effect **by id** and each id belonged to nothing.

  Six carry `rules: []`, which is the finished state: the pipeline recognises them by id, and a
  rule element beside that would be a second and weaker implementation of a halt that exists.
  See [App. A §A.21](docs/A-effect-catalogue.md).

#### Fixed

- **`Accel` closed only the Counter rung**, so a defender could still Block and Evade an attack
  the catalogue says cannot be Reacted to at all. `canCounter` has taken an `attackerHasAccel`
  flag since the Counter rung was written and `engine/attack.mjs` has always passed it; the other
  two rungs had nothing. Nothing noticed because no content could apply `accel` — authoring its
  document is what first put a Unit on the near side of the gap. The refusal now joins
  `forbiddenReactions`, assembled once at declaration beside concealment's refusals, the AGI
  comparison and an attack's own `unblockable`, because a rung closed in two places is a rung that
  can be reopened in one ([Ch. 27](docs/27-reaction-protocol.md)).

- **`npValue: "@magnitude"` resolved to nothing**, in six content files. `resolveRuleValues`
  substitutes the instance tokens **by field** — `value` against `"@magnitude"`, `npValue` against
  `"@npMagnitude"` — so the line reached the executor as a literal string, resolved against a ref
  tree publishing no `magnitude`, and was dropped. The resulting behaviour is the pipeline default
  (absent `npValue` uses `value`), which is *exactly* what each author wanted, which is why five
  shipped files carried the dead line unnoticed. `atk-up-demonic`, `atk-up-magus`, `atk-up-ms`,
  `def-dwn-a`, `def-dwn-c` and `ward` now state it by **omission**, and
  `tools/lib/content.mjs` refuses the dead spelling in either direction
  ([Ch. 37 §37.4](docs/37-content-pipeline.md)).

- **Three disagreeing tallies** in Appendix A — a header claiming 70 authored, §A.20 claiming 34,
  and 126 files on disk. The count is now stated once, in the header, and read off the directory.

### The coverage ledger — what six audits did not test (2026-09-16)

#### Added

- **[Ch. 46 §46.13](docs/46-roster-re-audit.md)**, the honest record of this audit's reach. §46.1
  says an audit is finished when every clause has been *seen working on a board*; by that standard
  none of the six Servants is finished, and reporting only the findings would read as a clean bill
  of health for everything the pass did not touch.

  Three levels, used per clause: **pressed** (exercised live and read off the sheet, card or log),
  **traced** (followed from sheet text to rule element to reader, and no further) and
  **untouched**. Recorded per Servant, then for the fixes that were never pressed at all —
  §46.4-C for four of its six bearers, §46.4-F's Anastasia and §46.11's Van Gogh were each repaired
  without that Servant ever being placed on a board — then for the subsystems no part of this audit
  exercised: every Command Spell, the Counter rung, Injury Rolls, Block, Evade and Luck Checks,
  Master actions, contracting, terrain, the Grail, platforms, summons, the budget, and war setup,
  since every board here was hand-built.

  The rate it exists to defend: six Servants, fourteen defects, **eight of them not the audited
  Servant's own**, and three that survived a complete paper trace — God Hand's ledger, the
  Labyrinth's escape ladder and Item Construction's valence were each traced to a reader that
  existed and looked right. Pressing finds what tracing does not, and most of the clauses listed
  have only been traced.


### EMIYA — the Servant whose Range moves, and two clauses that did not move with it (2026-09-16)

Sixth pass of the roster re-audit ([Ch. 46](docs/46-roster-re-audit.md) §46.12). Both findings are
about distance, and they compound.

#### Corrected

- **Magecraft never fired on a Projection.** *"Whenever EMIYA uses a Thaumaturgy Spell, apply Range
  Up"*, with the sheet's own note that *"'Projection' Skills and NP are treated as Thaumaturgy
  Spells"*. The handler read `ofCategory: thaumaturgy`; the five Projections carry
  `category: projection`, which is the right key for them because *Projection Magic*'s Silence gate
  and *Tracing*'s cooldown reduction both name that group. It is `[thaumaturgy, projection]` now.
  On `thaumaturgy` alone his Range Up fired for three Spells and never for the five Projections,
  which is most of what he does.

- **Caladbolg II and Hrunting froze the Range they are stated relative to.** *"Range+2 for the
  Combat Process"* and *"Range+3"* were authored as absolute 6 and 7 — his written 4 with the
  addition already performed. Every previous instance of this shape was invisible because the
  frozen number equalled the unit's Range; his is not, because he is the one Servant whose Range
  genuinely moves, by the very buff the first finding had switched off. **Measured live**: with
  Range Up in force his Range read 5 while the two Noble Phantasms still read 6 and 7, where the
  sheet grants 7 and 8. Hrunting's `minRange: 2` was right throughout — an absolute floor beside a
  relative reach, and the two fields say so separately.

This is the sixth instance of "absolute where the sheet is silent" across five Servants, and it is
now recorded in Ch. 46 §46.3 as the most common defect the audit has found.


### Medea, and a narrowing that also cost Van Gogh two skills (2026-09-16)

Fifth pass of the roster re-audit ([Ch. 46](docs/46-roster-re-audit.md) §46.11).

#### Corrected

- **`valence: offensive` on a debuff-chance clause excluded eleven of the thirty-five authored
  debuffs.** Medea's Item Construction is *"the chance of inflicting **debuffs** is increased by
  50%"*, unqualified — and `valence` is not the buff/debuff axis. `polarity` is, and
  `chanceContribution` already applies it; `valence` records what an effect *does*, so `Def Dwn`,
  `Slow`, `Freeze`, `Shock`, `Deafen`, `Debuff ResDwn`, both Decoys and three `Def Dwn` rank
  variants are `valence: defensive` **and still debuffs**. Measured live: `Stun` took +50 while
  `Def Dwn` — the commonest debuff in the game, inflicted by four Noble Phantasms in the reference
  set — took nothing, in both directions.

  The same undocumented narrowing sat on **Van Gogh's Item Construction** (35%) and his **Existence
  Outside The Domain** (25%); all three sheets say plainly *"debuffs"*. Every other deliberate
  narrowing in this corpus carries a comment saying why, and these carried none.

- **`Rain of Light` was frozen at an absolute reach.** *"Range+1 for the Combat Process"* is the
  `rangeBonus` idiom — the exact phrasing §46.4-F fixed on two of Anastasia's Noble Phantasms — and
  it was authored as 4. Her Range is 3 and 3+1 agreed with it, so the freeze was invisible. Her
  *Teachings of Circe* and *Rule Breaker* keep their absolute numbers, because those sheets print
  *"Range=3"* and *"Range=1"*.

#### Verified

Item Construction's non-stacking resolves across the whole group by rank; *High-Speed Divine Words*
carries no `category: spell` of its own, so resetting all of Medea's Spells does not reset the
resetter; the Dragon Tooth Warriors' adjacency protection is a `TargetabilityModifier` projected
onto their summoner, and their cooldown is priced per warrior conjured; *Trofa*'s 50%-against-a-NP
is a `chanceWhen` read by the attack path; and *Atlas*'s two −25% reductions stack.


### One connection runs a turn boundary, not one user (2026-09-16)

#### Corrected

- **Two browser tabs on one Gamemaster each ran the whole scheduler sequence**, so every scheduled
  effect ticked twice: drains, periodics, cooldown advances, expiries. `game.users.activeGM` elects
  one GM *user* and `isSelf` is true for every connection that user holds, and
  `game.users.filter(u => u.active)` shows **one** either way — Foundry tracks activity per user and
  not per connection, which is exactly what kept it hidden. It was found only because it turned Mad
  Enhancement's stated 20-per-Turn Master drain into a measured 40, and that was briefly reported as
  a rules defect against Heracles before the second writer was traced to a socket update arriving
  from the other tab (Ch. 46 §46.4-D).

  Closed with a claim rather than a lock. Foundry hands a system no server-side compare-and-set and
  both connections wake from the *same* broadcast, so a plain "has this been run?" check is read by
  both before either writes. Each writes a random token to `MatchData.scheduleClaim`, the server
  serialises the two updates, and after a short settle exactly one connection still sees its own
  token — last write wins, and winning *is* the election. The per-user election stays as the cheap
  first half, and the claim is taken before the board is built so a losing connection does no work.

  **Measured live with two tabs open on one Gamemaster**, different socket ids and one active user:
  the drain reads 20 on four consecutive Turns, where the same rig measured 40 before.


### Penthesilea, and the last shape of Mad Enhancement's clause 1 (2026-09-16)

Fourth pass of the roster re-audit ([Ch. 46](docs/46-roster-re-audit.md) §46.10). Hers is the sheet
that prints clause 1 **in full** — the forced deactivation *and* a floor, with the floor conditional
— so her audit is what closes §46.4-C for all six bearers.

#### Added

- **`self:modeHeld:<slug>`** — *switched on AND unable to be switched off*, which is neither of the
  two questions `self:skill:` and `self:skillActive:` answer. `rules/modes.mjs#heldOn` builds it
  from the two refusals `canToggleMode` already gives, so a third reading of "held" cannot drift
  from them. It excludes `toggleLock` (which says *not yet*, and every bearer carries it) and
  `cannotDeactivate` (which says *never*, and belongs to Heracles, whose floor has no condition).

  `rollOptionsFor` gained a `withoutModeHeld` flag to break a real cycle, not a theoretical one:
  `heldOn` asks `forcedOn`, which tests a `ForceMode`'s condition against a fresh option set, which
  arrives back at `heldOn`. Measured: `RangeError: Maximum call stack size exceeded` for any unit
  with a `ForceMode` rule on a mode that is on — Raikou, every Turn her Master stands beside her.

- **`floorPredicate` on a `StatDelta`.** The floor's *value* is resolved at collection, where the
  owning ability's rank still exists; its *condition* is gated at dispatch, where the board does.
  `annotateCompulsions` does not run until every unit exists, which is strictly after contributions
  are collected — so a predicate evaluated at collection asks a question whose answer is always no.
  Measured with the first spelling: Achilles two panels away, the mode forced on, the option
  correctly emitted, and her Master still went 40 → 10. `ctx.bearer` now travels with every
  dispatch, because an action's subject may be somebody else while its conditions are about the
  Unit that owns the clause.

#### Corrected

- **§46.4-C is closed in full.** All six Mad Enhancement bearers now carry exactly the clause 1
  their own sheet prints. Measured live: Heracles floors at 20 either way; Asterios, Castor and
  Kingprotea have no floor either way; **Penthesilea and Raikou floor at 30 while the mode is held
  and not at all when it is free** — 40 → 30 with a Greek Male two panels from her, 40 → 10 with
  none on the board.

- **`Outrage Amazon` was frozen at Penthesilea's base Range.** Her sheet gives the Noble Phantasm no
  reach of its own, and it *"can only be used when Mad Enhancement is activated"* — whose clause 4
  is *"Range is increased by 1"*. The one state in which she may fire it is the one state in which
  the authored `range: 2` was wrong. It reads **3** now.

- **Karna's `Mana Burst (Flames)` carried the same frozen number**, found while fixing hers. His
  sheet says only *"used when performing a Normal Attack"*, so its reach is his Range — which is 2,
  so the two agreed and the defect was invisible. His `Discernment of the Poor` keeps its absolute
  number, because that sheet prints *"Range=2"*.

- **Penthesilea's file described `Goddess of War`'s Divinity rank shift as unbuilt.** It is built —
  `RankShift` grew an `ability:` branch for it — and hers is still the only sheet that needs one.


### Karna re-audited: the armour's upkeep was hung on the wrong scale (2026-09-16)

Third pass of the roster re-audit ([Ch. 46](docs/46-roster-re-audit.md) §46.9). Thirteen abilities
and four Noble Phantasms — the most of the original twelve, and the Servant Ch. 45 names beside
Asterios as having been "fully authored" while nine of his abilities did not exist. One defect.

#### Corrected

- **`Kavacha and Kundala` charged its Master on the wrong boundary.** The sheet is *"20 Health at
  the end of every Turn that Karna is **involved in a Combat Phase**"*; it was authored on
  `actedTurnEnd`, which fires for a unit that **Acted**. Being attacked is involvement and is not
  acting — a defender who answers nothing has done nothing — so the upkeep skipped every Turn Karna
  only defended, which is most of them for a Servant whose entire design is to be attacked.

  `turnState` recorded `acted`, `moved` and `attacked` and none of the three is the question, so
  the clause had nothing to gate on. It is now `turnState.inCombatPhase`, stamped by
  `engine/attack.mjs` on the same set `combatPhaseEnd` already fires for — attacker, defender, and
  every sibling Process's defender — with a matching `involvedTurnEnd` boundary event.

  `docs/E-event-reference.md` draws this exact distinction and cites Karna as the reason
  `combatProcessEnd` exists separately from `combatPhaseEnd`; his *other* upkeep, Vasavi Shakti's
  per-**Process** charge, was correct all along. **Measured live**: attacked and did not act,
  250 → **230** (was 250 → 250); acted with no Combat Phase, **250** untouched; both, billed
  **once**.

#### Added

- **`fgt.involvedTurnEnd`** and **`turnState.inCombatPhase`**. Attacking is itself involvement, so
  the two turn-end passes do not double-bill a Unit that acted and fought.

#### Verified, and recorded because these are the clauses most likely to be wrong

- Vasavi Shakti's *"Base Attack (STR) is increased by 25, STR Rank is increased from B to A"* lands
  on **150 and rank A**. The sheet states one change twice and the code applies it once.
- Brahmastra's fork: **2×** against a defender who beats him on any Parameter, **4×** against one
  who beats him on none, with exactly one branch matching either way.
- Magic Resistance's Instakill/Death carve-out reaches those two severities only, and **Erase is
  completely unaffected** — it carries its own severity and neither chance rule matches it.
- Mana Burst's *"Burn at 50% instead of 25%"* is a predicate on the 25% passive, not a second roll.

#### Not a defect

- A stated *"all damage received reduced by 90%"* let 184 through from a Mad Enhancement attacker.
  Stage 4 puts `atkUp +60` and `defUp −90` in the same additive bucket — −30% → ×0.70 — which is
  Ch. 13 §13.4's composition rule and the arithmetic `mad-enhancement.yml` defends explicitly.


### Asterios closed out: a sealed boundary, an honest preview, an honest label (2026-09-16)

The three findings the Asterios audit left open ([Ch. 46](docs/46-roster-re-audit.md) §46.4-I,
§46.8).

#### Corrected

- **A field's isolation sealed attacks and not effects.** Clause 10 of Chaos Labyrinthos is *"Units
  outside the Labyrinth cannot Attack **or apply any effects** to Units within the Labyrinth **and
  vice versa**"*. `isolationBlocks` implements the Attack half and has exactly one caller — the
  targeting legality filter — and an aura reaches its recipient *without ever being targeted*, so
  it asked nobody's permission. `outsideCanApplyEffectsInside` was authored and read by nothing;
  the outward key was not authored at all. Medea's Territory Creation is `scope: "field"`,
  explicitly unbounded, so it reached inside a Labyrinth from anywhere on the board — through a
  wall the same field refuses every attack. `isolationBlocksEffect` is the reader, `collectAuras`
  asks it, and the two questions stay separate keys because a field may seal one and not the other.
  **Measured live**: across the boundary blocks, same-side does not, and no aura reaches the trapped
  unit.

- **The preview promised damage a non-damaging Noble Phantasm does not deal.** Opening the
  Labyrinth previewed *"192 – 264"* and dealt 0. `dealsNoDamage` lived in `engine/attack.mjs`,
  where the preview — layer 2 — could not reach it, so the preview fell through to the caster's
  Normal Attack the way the resolver itself used to. The predicate moved to
  `rules/ability-use.mjs` beside `classifyAbility`: one definition, two readers. The confirmation
  dialog now shows the target with no damage figure at all.

- **An ability whose only moment is a timing window read as a passive.** `classifyAbility` has
  answered `kind: "windowed"` since Monstrous Strength needed it, and the ability card had no
  branch for that kind — so every non-clickable ability fell through to *"Passive — always in
  effect"*. For *"(Active) Used at the start of a Damage Step when performing an Attack"* with a 3◈
  Cooldown that is wrong in the direction that matters: a player told the skill is already working
  never goes looking for the prompt, and never learns a Cooldown is spent when they answer it. The
  card now names the window — **"Active — offered at: Start of the Damage Step"**.


### The Labyrinth has a way out, and Max Health is derived (2026-09-16)

#### Answered

- **Max Health is derived from END and the table beats the sheet**, as Base Attack's does. Raised
  by the Asterios audit — his sheet prints 1500 where END A++ derives 1700 — and settled by the
  game's author. Four sheets disagree with the table and every one disagrees *downward*: Asterios,
  Castor and Pollux print 1500 against 1700, Penthesilea 1250 against 1350, so honouring the
  authored figure played three of the sturdiest Servants in the game two hundred Health short. The
  rule is `domain/health.mjs#maxHealthFor`, pure and injected the way `baseAttackFor` is; the
  authored number survives only where there is no parameter to derive from, which is summons and
  platforms. `undamageable` is answered first and is a different question — `null` is *cannot be
  damaged*, not *has not been given a number*. Ch. 06 §6.1. **Measured live**: Asterios imports at
  1700/1700.

#### Corrected

- **A bounded field's escape ladder was offered by nobody.** `escapeAttempt` implemented all of
  Ch. 43 §43.4 — base chance, +5% per failure, border contact, remaining movement, relocation on
  failure, and clause 9's veteran rule — and its only callers were its own twelve unit tests.
  `rules/movement.mjs` asked `membershipVerdict` for an exit and read `rollRequired` as a stop,
  which is the conflation `bounded-fields.mjs` warns against in its own words: *"Conflating the two
  would turn the Labyrinth from a puzzle into a wall."* It was a wall — Chaos Labyrinthos trapped
  every enemy permanently, and clauses 5 and 9 could never happen.

  Three seams close it. **`canAttemptEscape`** is split out of `escapeAttempt` so the interface can
  *offer* the ladder without first resolving it — the only entry point needed a die, and nothing in
  the interface had a reason to roll one, which is precisely why it had no caller. An **`escape`
  action** carries the press, billing no ActionKind because the Move it belongs to is already paid
  for, and it is offered even when the gate refuses so the button can say `notAtBorder`. And
  **`field.state.mayExit`** is the transient pass a success buys, honoured by `membershipVerdict`:
  without it a won roll would be refused by the very gate it beat. That pass is spent by being
  outside and is deliberately *not* the veteran mark, which grants a better roll on re-entry rather
  than free passage.

  **Measured live, end to end**: 20% rolled 12 → failed and relocated inside, *"Next attempt:
  25%"*; 25% rolled 14 → failed; 30% rolled 12 → failed; 35% rolled 7 → **escaped**; the token then
  moved out with no refusal, the pass cleared on the next entry sweep, and a re-entry gate answered
  `{ok: true, chance: 100, automatic: true, reason: "veteran"}`.


### Asterios re-audited; the Mad Enhancement template stops over-granting (2026-09-16)

Second pass of the roster re-audit ([Ch. 46](docs/46-roster-re-audit.md)).

#### Corrected

- **The Mad Enhancement template gave all six bearers all of clause 1, and the six sheets print it
  three different ways.** Heracles has a Master-health floor and no forced deactivation; Asterios,
  Castor and Kingprotea have the forced deactivation and no floor; Penthesilea and Raikou have
  both. Three Servants therefore carried a floor their sheets do not grant, worth 10 Health on the
  Turn their Master crosses the threshold. Clause 1 is now parameterized — `drainFloor` and
  `forcedDeactivation`, both **required**, because a default would hand a new bearer whichever
  shape happened to be commonest and that is the whole finding. **Measured live**: Asterios's
  Master goes 30 → 10 and the mode switches off; Heracles's goes 30 → 20 and it holds.

- **Two of Anastasia's Noble Phantasms stated both `range:` and `rangeBonus:`**, and `anchorRange`
  returns the absolute the moment it is a number — so *"Range+3 for the Combat Process"* reached
  her written 3 rather than 6, with a comment beside it asserting the arithmetic it was not doing,
  and *"Range+1"* reached 3 rather than 4. Both now state the bonus alone.

#### Added

- **`onlyIf` on a template clause.** A shared template is instantiated per bearer and every bearer
  got every clause — right for a table-driven skill like Magic Resistance, wrong for one whose
  *shape* differs between the sheets that carry it. `onlyIf: "@param"` marks a clause only some
  bearers have, and `prune` drops it at **build** time, so the compiled document says what that
  Servant has rather than what the template could have given it. Splitting the file would have
  meant six numbers obliged to stay in step; a `predicate` would be a question about the board,
  and this is a question about whose sheet it is.

- **The validator refuses an anchor carrying both `range` and `rangeBonus`**, the half that stops
  the above recurring, and skips unresolved `@param` placeholders when checking table references
  so a parameterized template validates as authored.

#### Found, not yet fixed — Ch. 46 §46.4

- **A bounded field's escape ladder is offered by nobody.** `escapeAttempt` implements all of
  Ch. 43 §43.4 — base chance, +5% per failure, border contact, remaining MOV, relocation on
  failure, the veteran clause — and **its only callers are its own twelve unit tests**.
  `rules/movement.mjs:364` treats `membershipVerdict`'s `rollRequired` as a refusal, which is the
  conflation `bounded-fields.mjs` warns against in its own words: *"Conflating the two would turn
  the Labyrinth from a puzzle into a wall."* It is a wall. Measured live: an enemy on the inner
  border with 3 MOV, where `escapeAttempt` returns `{ok: true, chance: 20}`, is refused by the
  interface with *"Step 1 passes through a panel this Unit may not enter."* Clauses 5 and 9 of
  Chaos Labyrinthos — about half its printed text — are inert.

- **A field's isolation covers targeting but not effect application.** Clause 10 is *"cannot Attack
  **or apply any effects**"*; `isolationBlocks` is consulted only by the targeting filter, and
  `rules/auras.mjs` never consults it at all, so an aura crosses the boundary in both directions.
  `outsideCanApplyEffectsInside` is authored and read by nobody.

- **The preview promises damage a non-damaging Noble Phantasm will not deal.** Chaos Labyrinthos
  previewed *"192 – 264"* and dealt 0. `dealsNoDamage` is applied in `engine/attack.mjs` and not in
  `rules/preview.mjs`.

- **Monstrous Strength reads "PASSIVE — ALWAYS IN EFFECT"** on the sheet. It is an Active with a 3◈
  Cooldown, correctly offered at the Damage Step window; only the classification is wrong, and in
  the direction where a player never goes looking for the prompt.


### Heracles, re-audited against his sheet — four defects, all found on a live board (2026-09-16)

The first pass of a clause-by-clause re-audit of the reference roster: every paragraph of
`char_orig_sheets/Copia de Heracles.md` traced to a rule element and then to the engine reader
that consumes it, and then pressed in a running world. Eight abilities, thirty-odd clauses, four
of them wrong.

### Added

- **[Chapter 46, The Roster Re-Audit](docs/46-roster-re-audit.md)** — because three of Heracles's
  four defects were **not his**. It holds the two-pass procedure, the measurement hazards that
  corrupt a live reading (two of which produced a finding that had to be retracted), the recurring
  defect *shapes* worth hunting rather than waiting to trip over, the register of findings that
  belong to the whole roster, the per-Servant checklist, and the roster status table. Each audit
  appends to it.

#### Corrected

- **God Hand spent charges it never recorded.** *"Can only be used 11 times"*, against a first
  passive that can spend several of those eleven on one attack — *"the excess damage is reduced
  from his newly restored Health, **and so on**"*. `resolveRevival` has always returned the right
  `chargesUsed` and `rules/revival.mjs`'s own test asserts a three-charge cascade; `spendRevival`
  then threw the number away, calling `I.recordUse(unit.id, source.abilityId, null)` where the
  **effect**-borne branch two lines above it passes `revival.chargesUsed` to `consumeUse`. One
  resolution, one tick of the ledger, however many charges went into it — so God Hand was eleven
  *resolutions* rather than eleven uses. `recordUse` now carries a `count`, and `io.recordUse`
  adds it. The Turn and Round records stay a single entry: they answer *"was this used this
  Turn"*, which has no quantity. **Measured live**: a 256-damage hit into a Heracles at 1 Health
  logged `charges: 3` and moved the sheet from *"used 0 of 11"* to *"used 1 of 11"*; it now reads
  **"used 3 of 11"**.

- **A forced deactivation switched off the one mode that never switches off.** Mad Enhancement's
  clause 1 forcibly deactivates the mode when the Master reaches the drain figure, and
  `class-mad-enhancement.yml` authors that for every bearer. Heracles carries
  `cannotDeactivate: true`, and `rules/modes.mjs:92` has refused a **player's** click on that flag
  since it was written — but every forced path writes through `io.setMode`, which read
  `system.active` and nothing else. So his Master reached the floor at 20, Mad Enhancement went
  off, and nothing brought it back: `reconcileForcedModes` only re-arms a mode held on by a
  compulsion or a `ForceMode` rule, and he is held on by neither. Clauses 2–6 stopped, MOV
  dropped 8 → 6, Range 2 → 1, and **Bravery became pressable** — an ability his sheet says he can
  never use. `io.setMode` now honours the flag. The asymmetry is the one
  `content/authored-fields.mjs` already draws: `cannotDeactivate` says NEVER and `toggleLock`
  says HOW LONG YOU WAIT, so a forcible deactivation still beats the lockout and does not beat
  this; a Command Spell is unaffected, spending itself through `suspendSkill`. **Measured live**:
  three consecutive Turns with the Master parked on the floor, and the mode holds.

- **Nine Lives could not reach as far as Heracles can.** Authored
  `anchor: { kind: targetUnit, range: 1 }` — his **base** Range, transcribed and frozen. His sheet
  gives the Noble Phantasm no reach of its own (*"Base Attack (STR) is used"* and nothing about
  panels), so it swings at whatever his Range is, and Mad Enhancement's clause 4 puts that at 2
  for the whole match. `anchorRange` returns an absolute `range` immediately and only falls
  through to `caster.range` when neither it nor `rangeBonus` is stated — which is the distinction
  that module's own docstring draws. **Measured live**: his sheet read Range 2 and the targeting
  step refused an enemy two panels away with *"HT Foe is out of Range (1)"*. It is now legal.

- **Every Noble Phantasm in the game read as unpayable on its owner's sheet.**
  `present.mjs#abilityCost` read `master?.health?.value ?? 0`, and the Master `context.mjs` hands
  it is the **board's projection** of that unit, where `snapshotUnit` flattens `health` to a bare
  number. So `.value` was `undefined`, the `?? 0` made every Master destitute, and the sheet said
  *"Master cost 40 Health (HT Master has 0) ✗ cannot be paid"* with that Master standing at
  250/250. This is the fourth site in `domain/health.mjs`'s own list and the one that got away:
  `cannotPay` in `rules/costs.mjs` was repaired when that module was written and the presenter
  beside it was missed — so the **gate allowed the press while the sheet denied it**, which is
  worse than either being wrong alone, because the player believes the sheet. Every fixture in
  `sheet-present.test.mjs` used the document shape, which is exactly how the code and the tests
  came to agree with each other and not with the system. It reads through `currentHealth` now.

#### Not a defect, recorded because it was nearly filed as one

- **An authored `baseAttack` is overwritten by the STR/MAG table**, deliberately.
  `domain/base-attack.mjs` quotes the rulebook doing it: *"If you find a value of Base attack that
  differs from this calculation choose the value of this table instead of what is on the
  character sheet."*

#### Found in passing, not yet fixed

- **The shared Mad Enhancement template authors both halves of clause 1 for every bearer**, and
  the six sheets that carry it print **three** different shapes. Heracles has the floor and *no*
  forced deactivation; Asterios, Castor and Kingprotea have the forced deactivation and *no*
  floor; Penthesilea and Raikou have both, with the floor conditional on *"while the Skill does
  not meet the condition to be deactivated"*. `cannotDeactivate` now makes Heracles correct in
  outcome, but Asterios, Castor and Kingprotea still receive a floor their sheets do not grant —
  a 10-Health difference on the Turn their Master crosses the threshold. Belongs with those
  Servants' own audits.

- **`rules/targeting/resolve.mjs` reads `caster.alignment?.moral`** against a schema field named
  `morality`, so `limits.forbidCivilians: "ifGoodAligned"` can never fire. Inert today — no
  content uses it.

- **Anastasia's `ice-block-launcher` and `snegleta` state both `range:` and `rangeBonus:`**, and
  `anchorRange` returns the absolute and discards the bonus. Belongs with her audit.

- **`isScheduler()` elects one GM *user*, not one connection.** `game.users.activeGM?.isSelf` is
  true for **every** tab that user has open, so two windows on one Gamemaster each run the whole
  turn-end sequence and every scheduled effect ticks twice. Found by accident — it produced a
  perfect ×2 on the Mad Enhancement drain that was reported as a rules defect before the second
  writer was traced to a socket update from the other tab. `game.users.filter(u => u.active)`
  will not show it: Foundry tracks activity per user, not per connection.


### Nursery Rhyme, Part 4 of 4 — The Queen's Glass Game (2026-09-16)

**The engine can now remember the past.** Ch. 43 §43.11 opens its design by
saying it could not: *"This is a time rewind over an arbitrary set of units, and
it is by a wide margin the most demanding mechanic in either roster. Nothing
else requires the engine to remember the past."*

**And the corpus has its first `Script`.** Ch. 34 and Ch. 36 both close their
tallies with *"Script elements: zero"*, and Ch. 44 §44.6 budgets four across
~130 abilities; this is the only one built. Every other ability in the corpus is
data because its behaviour is a *composition* of named mechanisms. This one
walks a unit set, resolves a historical index, diffs two states and emits a
heterogeneous batch — and it has exactly one customer.

**The registry the `Script` element has promised since it was written did not
exist.** Nothing read `handler.script`, and nothing could have matched one
anyway: the element pushed a singular `event` where `listensFor` reads `events`.
Closed and name-keyed is the security property — a compendium is data other
people wrote — so an unknown name runs nothing and logs it rather than throwing,
and the lookup refuses names inherited from `Object.prototype`.

**Two rulings the sheet forced.**

- ***"Enters Combat" is a moment this engine does not have*** — no event, no
  flag, no state, and the phrase occurs once in the whole repository, in
  Ch. 43's own quotation of this sheet. It is **defined** as the first Turn end
  at which an enemy stands within her 3-panel ring, derived from the clause's
  next sentence: the **reset** is keyed on that predicate, so the **start** must
  be too. A clock that begins on one condition and resets on another cannot be
  reasoned about.
- **Effect 2 hangs in the tail of `resolveDefeat`, not on `unitDefeated`.** That
  event fires *before* the revival query — *"Handlers first: `unitDefeated` is
  where content that is not a revival hangs"* — so a handler there would spend
  her once-per-game rewind on a death Guts was about to undo. The Dioscuri's
  linked death sits in the same tail for the same reason.

**The gate is the whole performance story**, and it is verified **negatively**:
eleven Units on a board with no Nursery, and `recordTurn` returns `null`. No
snapshots, no diffing, no storage. *"A match without Nursery Rhyme pays
nothing."*

**One defect the live board found.** `requiresHistory` was declared in the
schema and in **both** content allowlists, compiled correctly, and sat on the
item — and `historyWanted` still said no, because the unit snapshot's own
ability projection dropped it. A recorder that never starts means both effects
do nothing at all, silently. **Three** hops, not two, and the guard now names
all four places the field has to appear.

**Verified on a live board.** Twelve Units recorded per turn with their effect
instances and source ids; a rewind restoring Health 300→1000, an NP cooldown
12→0 and removing a buff applied after the target tick — while the Unit stood
**exactly where it was** and its Nameless Forest Tokens stayed at **7**, not
restored; effects whose source had left the board dropped and logged; a Nursery
with a revival available **revived, with the rewind neither fired nor spent**; a
Nursery with nothing left rewinding eight Units six Rounds back to the tick's
exact value, **including herself and staying defeated**; and a second defeat
after a revival giving **nothing**.

### Nursery Rhyme, Part 3 of 4 — Nameless Forest (2026-09-16)

A Noble Phantasm that is **passive, continuous, and kills by accumulation** —
the only ability in either roster that wins by waiting, and the only thing that
can remove a Unit with no attack, no roll to hit and no counter-play beyond a
Luck Check.

**R2 is the clause the whole part is arranged around.** *"(Health and Luck that
are lost from the effects of this NP are not restored.)"* Every other stat
change in this engine is a **contribution** that springs back when its source
leaves; these must not. A `MaxDelta` scaled by the held token count would look
correct, pass a casual test, and silently restore everything the instant a Unit
escaped. Base Attack could not even be a write — `baseAttackFor` recomputes it
on every `prepareDerivedData` — so it goes through a stored penalty the
derivation subtracts, which is the only shape that is both permanent and stable
under recomputation.

**R3 inverts under one careless reading.** A **high** MAG Rank makes escape
**easier**: `resolveCheck` succeeds on `roll + mods <= target`, so a negative
modifier helps. That reads backwards until you notice the Home Base term does
the same thing and that the sheet separately refuses to delete a Unit at home.
Both point one way. The table is tested at all six grades and the direction is
proved against `resolveCheck` rather than asserted.

**Two engine changes, and one defect the live board found:**

- **A rank table may now be indexed by the target's own parameter.** Every table
  in the corpus is read against the OWNING ability's rank; this one is read
  against the affected Unit's MAG, and that Noble Phantasm is Rank C — so
  reading it the usual way returns 0 at every grade and does nothing at all.
- **A permanent stat reduction that survives recomputation**, plus `alsoCurrent`
  clamping a current value to a lowered ceiling without healing a wounded Unit.
- **An action aimed at a SET reached the bearer instead.** `ApplyEffect` has
  read a per-action `target` since Serenity; every other action resolved one
  subject through `subjectOf`, whose vocabulary has no `nearby`. So the token
  grant and all three reductions — aimed at *"all enemy Units within a 2 panel
  area"* — landed on **Nursery**. She poisoned herself once per Round, down to
  475 Max Health and BA 40/190, while the enemy in her ring took nothing.

**Verified on a live board.** One token per Round to an enemy at exactly 2
panels; three tokens producing 925 Health, 7 Luck and BA 120/120 from
1000/10/150; a successful escape (6 vs 20) taking the tokens and the marker and
**restoring none of it**; nine tokens and a rolled 9 producing a defeat and a
rolled 12 producing nothing; the same Unit at home rolling a **1** and surviving,
with the log recording exactly how close that was; and three escapes compounding
to a 70% chance of being caught again.

### Nursery Rhyme, Part 2 of 4 — the summons (2026-09-16)

Two Noble Phantasms that put units on the board, and an Item that exists mostly
to kill one of them. **She summons her own counter**: the `[Vorpal Blade]`
appears on a random panel the first time she calls the Jabberwock, and she and
her Master are the two Units who cannot pick it up.

**Seven engine changes**, three of them fields that already existed and were
read by nobody:

- **`expiresAt`** — on the summon schema since it was written, displayed by the
  actor sheet and read by nothing else. No summon had ever left on a schedule,
  so *"it disappears after 3◈ Turns"*, *"5◈ Turns **after** it disappears"* and
  *Alice Eater*'s *"3◈ **more** Turns"* had nothing to attach to.
- **`equipped`** — on `EquipmentData` since it was written, drawn as a checkbox
  and gating nothing. An Item's rules applied from the moment it was **held**.
  `[Semiramis' Poison]` is the only other Item in the corpus and carries no
  rules at all, so nothing had noticed.
- **`acquisitionTarget`** — the right seam, whose docstring anticipates this
  exact day, but with a signature that could not refuse *this* item to *these*
  units.

And four more found on a live board, after 4,569 tests were green:

- **The summon protection had never once applied, on any summon.** All four
  — three Dragon Tooth Warriors and the Trump Soldier — authored it as
  `TargetingModifier`, which lands in `modifiers` under a key nothing reads. The
  element that works is `TargetabilityModifier`, three letters away.
- **`damageStepEnd` never said who was hit**, so every victim-directed rider on
  it emitted nothing: Bašmu's Poison, and Nursery's own `Enigma` from Part 1,
  whose handler Part 1 confirmed was *collected* and never confirmed *fired*.
- **`fireDamageTaken` read the world actor** while every engine write goes to
  the token's — different documents for an unlinked token, which every summon
  is. The lifesteal fired from a document that had never heard of the Blade.
- **A re-summoned Unit came back brand new.** The remembered-stats record was
  written by two paths and read back by only one, so *"its Stats will be the
  same as when it disappeared"* was inert for every ordinary summoning.

**New content:** two summons, a structure, the Item, and three abilities.
**Also new:** `DurationDelta`, a `SuppressRule` that switches a rule off by name
and permanently, an absolute `RangeDelta` (*"Range is reduced **to** 1 panel"*),
an Underpower waiver, an `ItemDelta` so a sword can break, and `at: randomPanel`
with `once: true` on `createStructure`.

The spec's `replaces`-at-an-`attributeBonus`-stage was **withdrawn**: there is no
such stage, and *"3x **instead of** 50% extra"* is two mutually exclusive
predicates in one bucket. No pipeline change at all.

### Nursery Rhyme, Part 1 of 4 — her core kit (2026-09-16)

A Servant authored in four parts, because her sheet is four different games: a
core kit, two summons and the Item that kills one of them, a Noble Phantasm that
wins by waiting, and a time rewind. This is the first.

Her Note is the axis the whole kit turns on. *"Nursery's Normal Attacks use Base
Attack (STR)"* — **50**, against the **200** her Noble Phantasm swings. `Enigma`
exists to make that feeble swing worth taking, because the `Def Dwn (MAG)` it
plants raises MAG damage taken by 60%.

**Four things were already built, and dead.** Every one of them was found by
reading the code a plan had to argue from, and none would have been caught by a
passing test.

- **Territory Creation's second clause has never reduced a single point of
  damage, for any Servant.** `DamageNegation` does not read `el.roll`, and every
  one of the five files that carry the clause — Medea, Kingprotea, Semiramis
  twice, the generic Caster and the DSC buff — authored the formula that way. Its
  `mode` defaults to `flat`, so `rollNegation` computed `Number(null) || 0` and
  skipped it. And an aura's nested element was routed to `modifiers` by default,
  where the damage pipeline has no key for it and nothing else looks — the third
  entry `ROUTES` has gained for exactly this reason.

- **A cooldown rider on a damaging ability never ran at all.** The attack path's
  rider loop skips every phase kind but `applyEffects`, and `runAfterProcessPhases`
  filters on a `when: afterProcess` that neither clause declares — so Kiritsugu's
  *Chronos Rose*, whose sentence is the same as hers, has never turned anybody's
  clock. Its unit test passed throughout, because it calls `cooldownChanges`
  directly with a victim the caller never supplies.

- **`Disable` could cast Spells.** `rules/budget.mjs`'s own table listed
  attack/skill/np, while Appendix A's row says *"can only use the Move action"*.
  The list is now the complement of Move over the whole action vocabulary.

- **Appendix A's `Enigma` row was wrong about whose attack it reads.** It said
  *"the bearer's **ally**"*, and the row credits Nursery Rhyme by name. Alice
  **is** Nursery — her True Name is "Nursery Rhyme, Alice", and the sheet
  alternates the two labels throughout. Aimed at an ally the buff would improve
  somebody else's kit and do nothing for hers.

**Promoted rather than copied.** Her Territory Creation repeats Medea's word for
word, so it became `class-territory-creation`, parameterized by rank — and the
promotion fixed a second defect on the way past: Medea's file hardcoded `5d20`
and `3d10+20`, which are the **A row** of two tables that have existed indexed
across all six grades since the tables were transcribed. Right for her, wrong at
every rank below. That is the shape `madEnhancementDrain` carried when its floor
was written out as EX's figure.

**Verified on a live board**, every clause of the inventory. The board found two
more defects that 4,491 passing tests did not:

- **`White Queen's Enigma` refused with *"Choose a target."*** A non-damaging
  Spell must declare `countsAsAttack: false`; `isSpell` is one of the three
  things `classifyAbility` treats as attack-shaped, and an attack-shaped ability
  with no `targeting:` falls back to `targetUnit`. The failure the codebase had
  already written down: *"EMIYA took 75 self-damage from casting a buff spell."*
- **The corpus-wide guard added for it found a second**, on a Servant marked
  fully authored and live-verified: Semiramis's `Scales of the Sacred Fish` — a
  shield Spell that spent her Attack for the Turn and opened a Combat Process
  against the ally it shields.

**New content:** `class-territory-creation`, three effects (`Disable`,
`Def Dwn (MAG)`, `Enigma`), four Skills, three Spells, one Noble Phantasm and the
Servant. **New engine:** `rollTable` on a `DamageModifier`, nested aura elements
resolving their rank table at collection time, a `DamageNegation` route, a
cooldown rider split by audience, and `targeting` on a cooldown phase — the first
in the corpus to need one, because *Tommy Thumb's Secret Picture Book* reaches
three different sets in a single use.

### Anastasia & Viy (2026-09-16)

A Servant who blinds herself to hit harder, soaks her enemies so the next Ice
attack freezes them, and whose Normal Attack is two different attacks depending
on how far away she is standing. ~60 clauses, and **five of her mechanisms were
already built** — three of them found while writing the plan rather than the spec.

**Already there, with no writer:**

- **`rangeBanded`** — `rules/normal-attack.mjs` exists for her Note, and was
  written for EMIYA's version of the same sentence.
- **`Freeze` and `Invuln`** — their entire damage behaviour has been in the
  pipeline since it was written, with no document to arrive by.
- **The attacker-imposed evade modifier** — `direction: "imposed"` already merges
  into the defender's plan, for EMIYA's *Clairvoyance*.
- **A negative `ApplicationChance` is a vulnerability** — `base + inflictBonus −
  resist` means −25 raises a chance by 25, additively, which is Soaked's clause (a).
- **`damageTaken` fires at a total of zero**, so Soaked is consumed by a Fire
  attack that Freeze negated. The riskiest planned edit — a carve-out in the
  pipeline's stage-0 halt — turned out to be unnecessary.

**Added**

- `Suppress { scope: "miss" }`, honoured by `missChance`, with its predicate
  evaluated at the check because it asks about the attack's range.
- `chancePerPanel`, a rider chance stated per panel of separation.
- Five effects: `freeze`, `invuln`, `soaked`, `buffRemovalResUp`, `critUpViy`.
  The first two are **not hers** and are live for the whole roster.

**Rulings**

- **Soaked is consumed when Fire breaks Freeze** — one Fire attack strips both
  layers without dealing a point. *(User ruling.)*
- ***"panels between" is the Chebyshev distance, not the gap***, because the
  Dioscuri sheet uses the phrase that way and the leash implements it so. Her
  Instakill caps at 30%, not 25%.
- **Watermelon suppresses Blind's *miss* clause alone.** She keeps the +3 on her
  own Evade rolls, through a window the defender may Counter in.



### The Dioscuri — Castor and Pollux (2026-09-16)

Two tokens that are one Servant, and the acceptance test for `LinkedUnitGroup`.
85 numbered clauses off their sheet: 39 the engine already did, 28 content-only,
18 needing new code.

**Four of the ten mechanisms Ch. 34 §34.11 tallies were already built**, three of
them carrying comments that name the Dioscuri while doing it — `rules/zon.mjs`
quoting their ZON clause verbatim, `rules/items.mjs` saying outright that
`counterpartAdjacent` exists for their Noble Phantasm, and `madEnhancementDefence`
citing **"B− 35→15 (Castor)"** as one of the seven sheets it was verified against.
His entire Mad Enhancement is free because somebody transcribed his numbers into
the rank tables before anyone tried to author him. Two more were settled
elsewhere: §34.10's `kind: choice` is `choose` (EMIYA's *Trace On*), extended
with a `phases:` branch rather than duplicated; and `unit: turns` was never
needed, because `CooldownDelta` splits a ◈ expression from a literal turn count
by field. **Script elements: still zero.**

**Added**

- `LinkedUnitGroup` (Ch. 16 §16.8 / D16.7) — `rules/linked-group.mjs` and nine
  readers: the movement leash, the turn budget and multi-Servant tax by weight,
  shared cooldowns by ability name, the partner as a Base Attack source, the
  union of two modifier bags, linked death, partner-inclusive targeting, the
  `linkedPartner` aura role, and `summonTogether`.
- **Combat Process step 1.5 — the Miss check**, and `Blind` with it. Nothing in
  the engine could make an attack miss: an Evade is the defender answering a
  swing that happened. A miss is terminal and the budget is still spent.
- `Def Dwn (A)`, the mirror of `(C)`; both are inflicted by the joint NP.
- `self:withinOfPartner:N` and `attack:isCounter` predicate facets.
- `tableFactor`, a predicated scale on a rank-table **lookup**.
- A defender-side flat increase at damage stage 7 (`FLAT_TAKEN_KEYS`), for
  Avenger — the only class skill in the corpus that hurts its own bearer.
- Four Avenger-set rank tables, each with **one witness**; Appendix B says so.

**Changed**

- Turn-budget pools store **integer halves**. A pip has three states.
- `consume` and `budget.spend` take an ability, for `alsoCountsAsAttackFor`.
- `canUseAbility` refuses an ability whose `categorizedAs` family is suppressed.

**Found on the live board, and by nothing else**

Two defects that a green suite could not see, both of the shape this project
keeps meeting — a field that is right, authored, and silently dropped:

- **`alsoCountsAsAttackFor` never compiled.** It is in the ability schema and in
  the YAML, and `itemSystem()` did not name it — so the joint Noble Phantasm
  charged half a Servant attack and left Pollux free to swing again. The fifth
  time one of these allowlists has dropped a field; the item vocabulary now
  names it, so the same guard covers both sides.
- **A content sync was unlinking a pair already on the board.** Adding
  `linkedGroup` to the authored keys made the pack own *all* of it, so a rebuild
  overwrote `memberIds` — resolved at summon, when the actor ids first exist —
  with the pack's empty set. Every binding went quiet at once: no leash, no
  linked death, no shared cooldown, no combined NP. `linkedGroup` is now the
  third half-pack, half-world key, beside `cooldown`'s clock and
  `summonVariant`'s coin.

**Rulings**

- **Pollux's BA(STR) is 150, not the 200 her sheet prints** (Ch. 41 Q50). Her
  Mana Burst is 300 and the joint NP 150 — the sheet's 350 and 175 are stale
  arithmetic from the same error. She joins Jack, Kiritsugu, Semiramis and
  Serenity in the deviation list.
- **"each one counts as 0.5 Units" scopes to every rule that counts Units**, so
  both twins Acting is one Servant having Acted and a Master whose only Servant
  is the pair pays no §16.7 tax.
- **Mad Enhancement's adjacency clause halves the table lookup wholesale** —
  drain, floor and deactivation threshold together, because that table is
  deliberately one number read three times.



> **Van Gogh is complete.** Eleven entries, two Noble Phantasms, and a Servant whose own debuff is
> her fuel. **Script count: 0.**
>
> The striking result is how little of her was new. **Five of the eleven mechanisms her own
> chapter says need building already had a reader and no writer**, and two of them named her in
> their own comments: `cs-kill-yourself.yml` has refused a `immuneToKillYourself` attribute nobody
> granted since it was authored, and `transferEffect` keeps an instance's stage *"because Van
> Gogh's Shadow of Longing gathers Curse from everyone nearby"* — written for a Skill that did not
> exist. Two more proposals were rejected in favour of mechanisms already present under other
> names. Ch. 35 §35.11's tally has been rewritten: a reader implementing from the original table
> today builds five things that already exist.
>
> Four things were genuinely new — `applications`, the `curseStageChanged` event, `DamageFloor`,
> and a per-effect `predicate` — and Divinity B+ cost nothing but a `ref:` line.
>
> The live pass found **eight** defects with the unit suite green at 4,196 throughout. **Five were
> in machinery written for her in this same pass**, which inverts every previous live pass in Ch.
> 45, and **four are wrong numbers that look right**. The one worth remembering: `applications: N`
> was authored on two abilities, asserted by two content tests, named in her chapter — and read by
> nothing, so her signature Skill inflicted no Curse at all. Both content tests passed, because
> the content was right. See Ch. 45.

### Previously

> **Francis Drake is complete.** Eight entries, **two Noble Phantasms**, a **token economy**, and
> the fifth platform owner. **Script count: 0.** She is also the first Servant in the set whose
> Base Health, BA(STR) and BA(MAG) are all three the rank tables' own values, with no authorial
> override anywhere — and two of her eight entries cost nothing but a `ref:` line.
>
> Almost nothing about her ship was new: `golden-hind.yml` had existed since Ch. 20 was written,
> and `orientedRect`, conditional anchors, `scope: np`, `summonPlatform`, `supersedes` and
> `replacesRiderAction` were all built with live callers. What was missing was five clauses the
> platform schema could not express — a flat 1d10 boarding roll that ignores the rank relief every
> other platform applies, a toll charged on the **Round** rather than on a tick period, a rider
> locked aboard, NP Seal sinking the ship, and an Injury Roll only against Noble Phantasms.
>
> The last of those needed no new mechanism at all: `rules/injury.mjs` had tested for the
> `injuryOnlyFromNP` attribute since it was written, naming the Golden Hind in its own comment,
> and no content had ever carried it.
>
> The live pass found **eight** defects with the unit suite green at 4,093 throughout, **seven of
> them in shipped machinery**, and the two widest could not have been found by a test. See Ch. 45.

### Corrected

- **Van Gogh is a Foreigner, not a Caster.** She was authored `classContainer: caster` from a kit
  that reads like one — a fixed MAG Normal Attack, Item Construction, a support Noble Phantasm —
  while Appendix D had said *Foreigner* since it was written, inferred from the ability set.
  *Existence Outside The Domain* is a Foreigner class skill, and Ch. 35's own tally calls her Base
  Attack clause "BA(MAG) on a **non-Caster**". The field is presentational, so nothing mechanical
  moved; it drives her class icon and the name every chat card prints her under, which had read
  `Caster` throughout the live pass.
- **Ch. 35 §35.11's tally was written before she was built and the engine grew past it.** It lists
  eleven mechanisms as needing new support. Five already had a reader and no writer, two were
  rejected in favour of mechanisms that already existed (`@count(targets where …)`, turned down by
  name in `semiramis-familiar-doves.yml`, and `blockedBy`, which is not a field on
  `NoblePhantasmData`), and four were genuinely new. The table is rewritten with what each turned
  out to be, and §35.3–§35.10 are corrected clause by clause: the Command Spell immunity, the
  source-scoped floor, the transfer, the `Gogh` buff's conditional chain, the mirrored pair and
  the ally-counting magnitude all became something smaller than proposed.
- **Ch. 35 §35.5 had *Channel Marker Soul* symmetric, and it is not.** The section reads the Skill
  as `abs(@event.stageDelta)` — paying equally on gain and loss. The sheet gates only the
  **removal** half to the `Gogh` buff; the infliction half is ungated. So any Curse from any source
  shortens her NP, while a Cure stripping her Curse pays nothing.
- **Ch. 35 §35.10 missed a mechanism entirely.** De Sterrennacht clause 2 narrows its second Crit
  DmUp to allies carrying the Skill — a question about each recipient, not about the set, and a
  different mechanism from the `countTargets` magnitude three lines below it.
- **Ch. 36 §36.3 described a Servant who no longer exists.** It specified Drake's Noble Phantasm
  damage as four elapsed-time bands reading `@elapsedSince(drake-blazing-golden-rule)` against her
  cooldown tracker. Her sheet was rewritten around a **Galleon Token** economy and no longer asks
  that question; the section is rewritten, and `@elapsedSince` was never built because nothing
  else needs it. Anyone who implemented from that chapter rather than from the sheet built the
  wrong Servant.
- **Ch. 09's T13 named the wrong anchor and the wrong fields.** `orientedRect` takes `short`/`long`
  — the bearing decides which becomes the width — and the entry said `w`/`h`, which is also what
  `vocabulary.mjs` declared, so the ability editor prompted for two fields nothing reads.
- **`engine/fields.mjs` claimed the Golden Hind's upkeep is Drake's own Health.** Her sheet says
  her **Master's**.

### Fixed

- **Seven Servant classes had no lowercase i18n label.** `apps/setup-wizard.mjs` localises
  `FGT.Class.${classContainer}` and the lowercase keys stopped at `berserker`, so everything from
  `ruler` onward rendered as a raw key in the war-setup UI. Latent since the Extra classes entered
  the enum, and `alterEgo` was already hitting it — Kingprotea and Mannanán have carried that
  container since they were authored. The new test walks `SERVANT_CLASSES` rather than naming
  them, and checks each has a class image too.
- **`applications: N` had no reader.** Authored on two of Van Gogh's abilities, asserted by two
  content tests and named in her chapter, while `applyPhaseEffects` applied each effect entry
  exactly once — so *Imaginary Numbers Arts* applied Guts and no Curse at all. Three applications
  rather than one worth three stages because the sheet states a chance beside the count, and a
  chance is rolled per application. The loop re-reads the recipient between applications, or the
  stacking resolves Stage 1 three times.
- **`event` and `setStage` were missing from `INTENT_TYPES`.** Both had a constructor, an `ORDER`
  rank and an applier case — three of the four authorities an intent needs. `applyIntents`
  correctly refuses a batch containing an unknown type, so the Curse, the cooldown phase and the
  usage marking all died behind one missing string. A new guard walks the intent factories rather
  than naming them.
- **An `event` intent reached no handler.** `batch()` files an addressless intent under
  `unitId: null` and the dispatcher handed that null to the board lookup. The cooldown still fell
  3 Turns from the ability's own phase, so a number moved and it looked like it worked; it was
  half the clause. `eventSubject` takes the subject from the payload.
- **A Crit ran both halves of the `gogh` buff.** The two `damageDealt` handlers are evaluated in
  one pass against the same snapshot and did not partition, so a Crit removed three stages and
  granted three Atk Up where the sheet grants two.
- **Gathering more Curse gave Van Gogh less of it.** `mergeStages` summed `effect.stages`, and a
  transferred instance carries `stage` — the depth it had on its previous bearer. Each arrival
  counted as one and that count overwrote the real depths, so Stage 2 and Stage 3 became Stage 2.
  The defect scaled backwards.
- **A `predicate` on an effect entry was inert.** It narrows one entry to a subset of the
  recipients a phase already resolved; every recipient took every entry.
- **One unreadable rank on an aura blanked the whole board.** `Rank.parseOrNull` returns null for
  empty and a dash and throws for anything else; the throw escaped `annotateAuras` and
  `snapshotBoard`, taking every unit with it. A rank a comparison cannot read is now an unranked
  instance. Needs two sources in one `group` to fire, which is why the corpus hid it until Van
  Gogh became the third Item Construction in the game.
- **`@magnitude` nested inside an aura's `elements` was never resolved.** The flat form Charisma
  uses always worked; Area CritUp is the first nested aura to carry one, and it reached every
  correct recipient carrying the literal string `"@magnitude"`.
- **The action bar refused every Noble Phantasm a Master pays for.** `gateContext()` carries the
  Round gate and the clock but no `master`, so `canUseAbility` read the Master's Health as 0 and
  `cannotPay` refused — for every contracted Servant in the game, for the whole match, while the
  *sheet* offered the same ability. It hid because a Free Servant pays nothing, and Free Servants
  are what the test boards carried.
- **Detect could not be modified at all**, in three ways at once: a `StatDelta` whose `add` was a
  number (the field is the attribute-tag list, and the authoring vocabulary called it a number)
  threw out of `contributionsOf` and took the whole board snapshot with it; a delta written to a
  Servant's null `detect` started from zero and discarded the class base; and that same null makes
  `restoreModifiable` skip the field, so nothing reset it — 6, 9, 12, 15, 18 across five
  preparations. Nothing writes it now: `detectRangeOf` sums the deltas onto the base it resolves.
- **A `magnitude` authored beside a nested `effect:` was silently dropped**, so every Riding
  variant's MOV Up was whatever the effect happened to hard-code. `npMagnitude` on the very next
  line had always had the fallback; the asymmetry was the defect.
- **`damage.sources` was never read.** `baseSpecFor` reads `damage.base.sources` and otherwise
  falls through to the caster's declared component. Nemo's Great Ram authors a top-level one and
  works only because it restates the fallback's own value.
- **`fireDamageDealt` passed no rolls**, and both roll gates refuse on a missing die — so any
  rolled or chance-gated action hung on `damageDealt` fired never, and said nothing about it.
- **The `platform` and `self` targeting anchors carried no bearing**, so a directional shape fired
  due north regardless. They now carry `facing`, deliberately a different field from `direction`:
  `shapes.mjs` turns a plain `square` into a forward-projected rect the moment `direction` exists.
- **`setCooldownOnDestruction` accepted only `countFrom: "destroyed"`**, so a platform Noble
  Phantasm counting from *deactivation* never started its clock down three of the four routes off
  the board.

### Added

- **Content:** `drake.yml`, `class-riding-drake.yml`, seven abilities, and the effects `uncharted`
  and `ignoreDef` (Ignore Def **alone** — Kiritsugu's `penetration` is the two-clause version, so
  the set now has three strengths of "gets past defences").
- **Platform vocabulary:** `boarding`, `lockAboard`, `deactivateOn`, `lastUpkeepRound`,
  `upkeep.every: "round"`, `rules/platforms.mjs#upkeepDue`, `#canUnboard`, `#deactivatedBy`.
  `runUpkeep` is now called from the round-end hook as well as turn-end; it had only ever been
  called from turn-end, where a Round toll could not have fired at all.
- **`chance` on OnEvent actions**, with its die gathered by `pendingRolls`. Not `roll`, which
  `ResourceDelta` reads as *the amount* — her 15% authored that way would have granted 1d100
  tokens.
- **`damage.base.sources[].contentId`**, so *"The Golden Hind's Base Attack (MAG) is used"*
  survives the ship not being on the board, with a cache primed at `ready`.
- **`damage.totalModifiers`**, feeding stage 15 through the same `ctx` array Cover uses. Stage 15
  had exactly one producer in the codebase and no authoring channel; abilities now have one.
- **The `resourceEmpty` predicate facet**, emitted only for pools a unit actually has.

For Van Gogh:

- **`curseStageChanged`**, raised from `resolveStacking`'s `stage` branch — the one place a stage
  is *decided* — for every `stacking: stage` definition rather than for Curse alone. Carries
  `stageDelta`, `newStage` and `cause`, because a listener paid per stage needs the size of the
  jump and not the destination. With it: the `event` and `setStage` intents, `eventSubject`, and
  `eventFilter` on a handler — the gate that asks about the **change** where `predicate` asks
  about a unit. Its disjunction is `either` and not `anyOf`, which the predicate grammar already
  owns for option-string membership.
- **`RemoveEffect` with `stages`**, and `removeStages`, which reports what it **actually took** —
  so *"if a stage of Curse was removed"* is answered with arithmetic rather than with a condition,
  and a Crit against Stage 1 takes one and says −1.
- **`DamageFloor`** at stage 16, beside `endure`: Endure with a source on it. Curse takes Van Gogh
  to 1 Health and never further while a Normal Attack kills her normally, and that asymmetry is
  the point of a Servant who runs herself to Stage 9 on purpose. Matched on the packet's own
  `defId`, so no `damage:source:*` predicate scope was needed.
- **`applications: N`** on an effect entry — N applications, N chance rolls, as distinct from
  `stages: N` (one application worth N stages) and `times: N` (one worth N charges).
- **`predicate` on an effect entry**, narrowing one entry to a subset of a phase's recipients.
  Deliberately not `countTargets`, which answers a question about the set.
- **`countTargets`** as a magnitude — computed from the phase's own resolved target list, which is
  the one question `perStack` (effects on the caster) and `countMatching` (the board) cannot ask.
- **The `transfer` phase kind**, so an active Skill can reach the transfer machinery that
  `rules/effect-flow.mjs` has carried since it was written.
- **`NegateOpponentSource`**, which drops a named source from the *opponent's* modifier bag
  whenever its bearer is one of the two parties — one rule stated from both ends.
- **`terror`, `areaCritUp` and the `gogh` buff** (App. A), and `resolveRuleValues`, which resolves
  `@magnitude` inside an aura's nested `elements` as well as at the top of a rule.


> **Nemo is complete.** Eleven abilities, four effect definitions, and the reference set's
> acceptance test for **a pocket dimension** — a level with no ground footprint at all, entered
> on a 1d20, held on a clock, and left at a distance that grows with the time spent inside.
> **Script count: 0.**
>
> Six of his thirteen clauses needed mechanisms that did not exist: a `terrain:` predicate facet
> (`annotateTerrain` had written `u.terrain` since terrain shipped and **nothing had ever read
> it**), the band→pipeline plumbing (stage 6 is *named after* Triton's Conch and had no input),
> a two-sided `bypassModifiers`, a `diceCount` damage formula, a reaction rung that **answers
> differently** rather than being removed, and `ForbidCreating`.
>
> The live pass found **ten** defects with the unit suite green at 3,676 throughout, **six of
> them in shipped machinery** — `CritModifier` silently dropping its `component`, `footprint:
> null` compiling to a 3×3 hull, terrain missing from the collection-time option set, and a flat
> base amount that could only be used by an attack which also discarded both sides of the
> pipeline. See Ch. 45.


> **Quetzalcoatl is complete.** Twelve entries, **three Noble Phantasms**, and the reference set's
> acceptance test for **the field**: almost everything on her sheet is about the panels
> themselves. Ch. 42, 20 and 43 had predicted six of the seven mechanisms she needed and written
> two of them out in full; the seventh — panel sharing — is the one the chapters missed.
> **Script count: 0**, against §D.28's budgeted 0.
>
> **Five rules that were right, collected and never read** were closed on the way, which is the
> defect shape this project keeps finding:
>
> - **Element-scoped modifiers were in no bucket.** `elementAtkUp`, `elementDefUp` and
>   `elementDefDwn` are emitted by six terrain types, and by the damage pipeline's own rule —
>   *"a modifier whose key is not in one is collected onto the unit, carried through the snapshot,
>   and never read"* — every one was inert from the day terrain shipped. `(half)` had nothing to
>   halve until they were live, so `elementFraction` and its readers arrived together.
> - **`terrainConversions` had no caller anywhere.** Fire in a Forest has never made Burning.
> - **`upkeep` was never projected onto a unit snapshot**, so the Hanging Gardens' clause
>   overwriting a Servant's NP Master-Health cost could not match a platform in any world.
> - **`ctx.units[src.unit]`** has resolved named base-attack sources since the pipeline was
>   written, with nothing ever supplying the map. `mount` is its first entry — without it a mount
>   that replaces its rider's attack would swing *her* base attack while reporting *its* reach.
> - **`selectAbilities`' single-ability branch took an embedded Foundry item id**, which no
>   content file can know, so a clause naming one ability by name would compile, validate, match
>   nothing and reduce no cooldown.
>
> And one effect that never existed at all: **`Sap`** has had a periodic entry in
> `engine/scheduler.mjs` since the scheduler was written and no effect document to resolve
> against, so anything in the corpus inflicting it inflicted nothing. Her *Ehecatle* noticed.
>
> **Terrain got its write half.** Ch. 42 shipped complete and read-only: every area in the game had
> to be drawn by hand, and `TerrainBehavior`'s `duration`, `sourceUnitId`, `followsSource` and
> `createdOnTurn` were inert from the day the model was written. `engine/terrain.mjs` creates the
> same Regions the board already reads, keyed on a new `tag` so an effect can erase the ground it
> painted. `followsSource` was declared naming her `Sol` as the case it existed for; this is its
> reader.
>
> **Every forced displacement in the system was being submitted to Foundry as a walk.** This is
> the largest single defect the build turned up and it is not Quetzalcoatl's: knockback, Gather,
> scatter-on-destruction, a platform carrying its passengers, boarding and Scene Level assignment
> all went through the same door. `fgtForced` is *our* option — it makes `movement-hooks.mjs` stand
> aside and means nothing to Foundry. `TokenDocument##inferMovementWaypoints` marks a waypoint
> `action: "displace"` only for `teleport`/`isUndo`/`isPaste`; everything else is a walk, and
> `##preUpdateMovement` hands it to `constrainMovementPath` and then **deletes every movement field
> from the update** on the branch commented *"Movement was constrained and impossible entirely"* —
> with no error, no notification and no rejected promise.
>
> The visible symptom was a token that could be assigned **down** to the ground level and never
> back **up**, so no Servant could board any platform: the three Spells' gate, the AoE tiers and
> `replacesRiderAction` all answered "not aboard". It was diagnosed by reading Foundry's own source
> after a run of experiments produced a confident and wrong explanation about update batching.
>
> `engine/io.mjs#displaceToken` is now the only way to place a token. Two options, two jobs:
> `action: "displace"` decides whether Foundry **accepts** the move, `animate: false` decides
> whether it **commits** it (Foundry holds the document at the origin until an animation nobody is
> watching finishes), and it returns whether the token actually arrived.
>
> §20.8's movement linkage now runs **both ways**: a rider who *drives* takes the mount with her,
> and does not carry her Master twice.
>
> **What is deliberately not demonstrable:** Xiuhcoatl's `[Fortress]` clause is built and
> unit-tested and cannot fire in a real match, because the only `[Fortress]` NP in either roster is
> Ozymandias's *Ramesseum Tentyris* and he is unauthored. It is now the only clause of hers in that
> state — boarding, the three Spells and mount movement were all exercised live once the
> displacement defect was fixed. Said out loud rather than left to look exercised.
>

> **Achilles is complete.** Thirteen entries and **five Noble Phantasms** — three non-damaging and
> two purely passive, both corpus records — every clause exercised in a live world. Ch. 44
> §44.1–44.2 were the design and now carry the build records. **Script count: 0**, against
> §D.23's budgeted 1: Achilles' Heel's six modifiers turned out to be data.
>
> He is the acceptance test for **gating**. Almost nothing on his sheet is a magnitude and almost
> everything is a question of *when* a clause applies, so the spine of the build is a `stance` —
> free to change, but only at the moments his sheet names, and forced back to Dismounted the
> moment his Turn ends. That last rule is what makes Achilles' Heel a threat rather than a
> curiosity: whatever he attacked in, he defends on foot.
>
> **Two of the twelve features it needed were already written and unread** — `AttackerPropertyTier`
> was in `EXECUTORS` with a comment naming him, and so was `WeakPoint`; the table
> `andreiasAmarantosByAttackerDivinity` had been in `domain/tables.mjs` since the tables were
> transcribed. That is the third Servant running whose vocabulary preceded its reader, and the
> first where the element did too.
>
> **Eleven defects surfaced only in the live world**, with the unit suite green for every one. The
> widest: the stance never reached contribution collection, so every clause gated on it was
> unsatisfiable from his own contributions — MOV stayed 7 while Mounted and Riding Attack was
> never granted. The quietest: his duel Noble Phantasm compiled, validated, spent its cooldown and
> opened no field at all, because a `field:` block is only a description until a phase calls it.

### Added

- **Achilles** (`packs/_source/servants/achilles.yml`), the fifteenth Servant: thirteen entries,
  a shared `bravery.yml`, a third Riding variant, `heelWounded`, and `anti-purge.yml`.
- **`stance`** (Ch. 44 §44.1) — a construct distinct from a mode, and the decision holds up in
  code: a mode carries a duration, a cooldown and a toggle lock and may be forced on by a
  compulsion, so building the stance as one would have meant three null fields and still no home
  for *"always Dismounted when it is not his Turn"*. It emits `self:stance:<state>`, which makes
  every "while Mounted" clause one predicate; the `stance` requirement kind is how four of his
  abilities say *"can only be used when Unmounted"*.
- **The weak-point rung** (Ch. 44 §44.2) — `rules/weak-point.mjs` for the chance and one new
  Combat Process state for the resolution. Reached by a **redirect**, because five rungs lead to
  the damage and a declared Heel Attack replaces all of them; carrying no prompt, because the
  attacker was asked at declaration. Both outcomes are terminal, which makes it the only place in
  the game where losing a roll beats never having rolled.
- **`damage.ignoresDefensiveBuffs`** — wider than `Ignore Def` and wider than `Pierce`: stage 4's
  reducing bucket, Magic Resistance, every flat reduction including Battle Continuation's dice,
  and Andreias Amarantos itself. Every bypassed source contributes a visible zero naming itself.
- **`AttackerPropertyTier` gets a reader**, at pipeline stage 15 — a defence whose magnitude is
  the *attacker's* Divinity Rank, with total immunity as the default case.
- **`Knockback`** — how a Unit shoves whoever it walks into. Kingprotea pushes outward from her
  centre; Achilles pushes along his travel and, when the line is full, shoves them aside and hits
  them for a Normal Attack.
- **A Noble Phantasm that IS a Riding Attack** — `ridingAttack.distance` overrides the rider's
  MOV, and two magnitudes are read from the action's own result: `@ride.x` (what was left of his
  movement, captured *before* the ride) and `@hitCount`.
- **`expendsPermanently`** — spent for the rest of the game rather than cooled down. Akhilleus
  Kosmos is the only one, and there is no number of Turns after which it returns.
- **Three duel-field axes** — `BlockLuckChecks`, `SuppressForeignEffects` and
  `field.requiresConsent`, the last being the only consent gate in the game — plus
  `selection.parametersBelow`, the one refusal no predicate could express.
- **`Anti-Purge` as authored content.** It has been in Appendix A §A.2 and read by the damage
  pipeline at stage 0 since the pipeline was written, and nothing had ever applied it.

### Fixed

- **The stance never reached contribution collection.** `rules/snapshot.mjs` builds the
  self-option set field by field and did not carry `stance`/`stanceSpec`. Its own comments already
  record two earlier fields this happened to; this is the third.
- **A Servant could change stance on somebody else's Turn.** The forced default fires at his Turn
  end, which is not the same as forbidding the change.
- **A weak point's Agility clause compared two `undefined`s as zeroes**, awarding its bonus every
  time: the board projection carries `agility` as a number and the unit projection as
  `{value, max}`. The Luck opt-in was missing from the offer for the same reason.
- **The Luck spent on a weak-point attack was never deducted**, though the offer promises it.
- **A timing window ignored the ability's own requirements**, offering Runner Comet while its
  owner was Mounted — the refusal-when-pressed §17.6 forbids, and the argument
  `abilitiesAtWindow` already makes about cooldowns.
- **`restores X Agility` landed nowhere** without `clampToMax`, which is also what routes the
  write to the stat rather than to a §6.10 resource pool of that name. Both of Achilles's
  restores were affected.
- **A Riding Attack that reached nobody skipped the ability's own phases**, so a Noble Phantasm
  spent on an empty line granted its user nothing.
- **A `field:` block with no `createField` phase did nothing, silently.** Achilles's duel
  compiled, validated, spent its 6◈+⅓◈ cooldown and opened no area. `tools/lib/content.mjs` now
  refuses one, exempting the two fields raised elsewhere — Contagion's passive one and Blood Fort
  Andromeda, which is built from its Bloodmarks rather than cast.
- **An unrecognised `field.geometry.kind` computed zero panels**, which made `openField` return
  null. The vocabulary is `fixedArea` / `followsUnit` / `freeform` / `markDefined` / `enclosing`,
  and the validator now checks against it.
- **Every bounded-field failure was reported as "declined"**, so a refused duel and a field that
  could not open read identically — which is what hid both defects above behind a plausible
  message.
- **A Unit that walked onto another pushed nobody.** `occupantAt` returns the FIRST Unit on a
  panel, and a mover standing on its victim is one of them, so the knockback found the mover,
  skipped it, and never saw the Unit underneath. Ordering-dependent, which means Kingprotea's
  cascade was one board ordering away from the same silence; `occupantsAt` returns them all.
- **`class-skills/divinity.yml` was not `categorizedAs: [divinity]`** — the document eleven
  Servants carry — so any rule asking "does this Unit have Divinity" found Kingprotea's *Divine
  Core* and missed the rule it is an exception to. The category vocabulary now has one
  implementation, `rules/items.mjs#categoryRankOf`, which answers the Rank as well as membership.

---

> **Kingprotea is complete.** Twelve abilities, every clause exercised in a live world. Ch. 36
> §36.7 was the design and now records where the build departed from it: **eight proposed
> per-element fields became one**, `perStack`, and the reference set's `Script` count is again
> **zero** — the stack economy §36.8 lists as her requirement turned out to be a field on
> `resolveValue`.
>
> She is the first Unit in the corpus whose **physical size changes mid-match**. Every third
> Proliferation stock grows her a panel, and the growth is derived — the footprint moves with the
> stock count, the token follows it onto the board, her Range rises, her MOV falls, and walking
> into somebody knocks them clear of all nine panels she now stands on.
>
> Building her found **six defects in shipped machinery**, five of which have nothing to do with
> her. The oldest: **Bašmu's knockback had never once fired**, because the direction was measured
> from the mover's own panel to a victim standing on it. The widest: **data preparation was not
> idempotent**, so every derived stat drifted upward — Heracles was standing in the live world at
> MOV 10 over a stored 6.

### Added

- **Kingprotea** (`packs/_source/servants/kingprotea.yml`), the fourteenth Servant: twelve
  abilities, four new effects (`proliferationStock`, `endlessProliferation`, `npDmUpGao`,
  `nvDebuffResUp`), a shared `Alter Ego` class skill, and two independent stack economies on one
  sheet.
- **`perStack` on any element** (Ch. 24 §24.3) — `{effect, each, base}`, composing with `max`.
  Six of her `Huge Scale` clauses are *"for each Proliferation stock, X"* with different nouns,
  so they are six elements sharing one field rather than six readers each counting stocks their
  own way. `each` steps every N (her size, every third), `base` is paid once from the first
  stack (*"35% at one stock, +5% per additional"*), and at zero stacks even the base pays
  nothing.
- **`BuffRemovalResist` and `module/rules/removal.mjs`** (Ch. 11 §11.7). The table has had a
  "blocked by `Buff Removal ResUp`?" column since it was written and nothing read it. Only buffs
  are protected, an `unremovable` effect is skipped before any roll, and the roll is **one per
  `defId`** — ten stocks are ten buffs, and rolling ten times would make her ten times harder to
  strip than her sheet says. `ignoresRemovalProtection` belongs to the *removal*, which is what
  lets `Infantile Regression` dispel through the protection those very stocks granted her.
- **`SizeStep`, a derived footprint, and a token that follows it** (Ch. 04 §4.12).
  `system.footprint` moves with her stock count, and `engine/token-footprint.mjs` pushes it onto
  the prototype and every placed token — a stock arriving or leaving is the only signal, since
  the actor document itself is untouched.
- **`GRANTS.ignoresOccupancy`** and a knockback cascade over a **whole footprint** (Ch. 08 §8.3).
  Bašmu carried occupancy bypass as a field on the creature; hers is a property of a Skill, so
  Skill Seal can take it away. The cascade pushes each occupant away from the mover's centre,
  which is why a Unit under her north-west corner goes north-west.
- **`anyTurnEnd`** (§E). §7.4 names this event and the handler vocabulary had spent the name on
  the owner's Turn. *Endless Proliferation* is the clause that needs the difference: a stock at
  every Turn end for the 3◈+⅓◈ the buff lasts is ten Turns and ten stocks, which is the maximum
  her sheet prints.
- **`ofContentId` on `OnEvent`, and `times: {perStack}` on `ApplyEffect`** (§E.9a). *"Whenever
  Kingprotea uses the Monstrous Strength Skill, apply NP DmUp (GAO) X times, where X = her
  Proliferation stocks"* — an include-list of one, because a category for a set of one is an
  invention; and one application worth X charges, because rolling its chance X times is a
  different sentence.
- **`Heal percentOfBase`, and an `afterEffects` intent rank.** *"Max **and** current Health +20%
  of her ORIGINAL maximum"* cannot both be derived, so the current is paid by the handler that
  grants the stock — ordered after the effect that raises the ceiling it would otherwise clamp
  to.
- **`notOnApplyTurn`, cooldown `scope: skills` with `excludeSelf`, `perStack` cooldown ticks,
  `magnitudeRoundTo`, `maxStacks`, and `overrides` on a scaled rank table** — the small
  vocabulary the rest of her sheet needed, each named where its clause is.

### Fixed

- **Bašmu's knockback had never fired.** `knockbackPanel` took its direction from the mover's
  panel to the victim's — the *same* panel, because a mover walks onto its victim — so
  `cardinalToward` returned `{0, 0}` and it returned `null` every time. A degenerate direction
  now fans out over the four cardinals, nearest free panel first.
- **An un-animated move was read as a change of level.** `isLevelOnlyChange` measured the path
  against `document.x`/`y`, which reports the movement's origin only while it is animating, so a
  move that had already committed looked like a step onto the panel it was already on — and
  `onMove` returned before the budget, the turn state, the platform carry, the sighting check and
  the knockback. It reads `movement.origin` now.
- **A move intent wrote grid offsets into pixel coordinates.** `io.move` did
  `{x: destination.j, y: destination.i}`: every platform passenger and every Gather target landed
  in the scene's top-left corner. All four callers pass panels.
- **A programmatic token write never reached the board.** Foundry v14 counts `x`, `y`, `width`
  and `height` among `MOVEMENT_FIELDS` and holds the document at the movement's origin until the
  animation completes, which for an update nobody is watching never happens. Forced displacement
  and footprint resizes pass `animate: false` — displacement is not a walk (§8.3) — and
  `updateToken` repairs a size that has drifted from its source.
- **Data preparation was not idempotent, and every derived stat drifted upward.**
  `prepareDerivedData` folds stat deltas into `system` in place and reads the field it is about
  to write, so a stat nothing recomputes at base time took the same delta again on every
  preparation: Mad Enhancement's `MOV +2` had Heracles at 10 over a stored 6, and three more
  preparations took him to 14. Max Health was immune only because a Servant's is derived from the
  END table every time. `rules/derived.mjs#restoreModifiable` gives the stored stats the same
  treatment, and Ch. 23 §23.2 now states the rule: a field written by `prepareDerivedData` must
  be restored or recomputed in `prepareBaseData`.
- **The sheet's "why is this number what it is" list printed contributions worth nothing.** Her
  sheet opened on *"health.max 0 — Huge Scale, range.panels 0 — Huge Scale, mov 0 — Huge Scale"*
  under a statline none of them had touched. `rules/derived.mjs` has skipped zero-valued deltas
  since it was written; the sheet does too now.
- **Mad Enhancement `A+` reduced NP damage by 30% where the sheet says 25%.** Read across the
  column, the NP value is the normal value halved and floored to 5 at every rank but `EX`; the
  table carries an `A+` override and `test/unit/tables.test.mjs` asserts the halving everywhere,
  so the next `+` or `−` sheet will confirm it or fail loudly. The same halving is why her
  damage-dealt gloss is *"85%, 40% for MAG"* rather than 42.5.

---

> **Mannanán mac Lir is complete.** Fourteen abilities, every clause exercised in a live world.
> Ch. 33 was written as a design and §33.9 now records where the build departed from it: the
> reference set's **`Script` count is zero** — §33.4 budgeted the one script in the game for
> *Fragarach*, and it turned out to be a ranking function plus two branches of data — and two
> proposed rule elements, `ResourceMax` and `ReplaceAbility`, were not built because vocabulary
> that already exists says the same thing.
>
> Thirteen general features arrived with her, and ten of them were named in the specification and
> implemented by nothing: the attribute implication table (Ch. 02 §2.10, so `spirit` appeared
> nowhere in the corpus and `Pseudo Servant` had no consequence), `Decoy`'s three systems,
> `DurationExtension`, `OptionalCost`, `AutoCounter`/`ForbidReaction`, the four per-attack ladder
> restrictions, `cancelsNP`, four new `RevivalSource` fields, arithmetic in an `@` expression, and
> the `damageTaken` event.
>
> Building her also found three defects in machinery that has nothing to do with her, each listed
> under **Fixed** below, and the first is the worst this project has shipped: **a Unit reduced to
> zero Health came back at maximum.**

### Added

- **Mannanán mac Lir** (`packs/_source/servants/mannanan.yml`), the thirteenth Servant and the
  reference set's acceptance test for reactive mechanics: fourteen abilities, five new effects
  (`fragarach`, `decoy`, `evade`, `defDwnC`, `atkUpMagus`), and a token economy with four
  producers and three consumers.
- **The attribute implication table** (Ch. 02 §2.10), as `module/domain/attributes.mjs`, closed
  for every Unit by the snapshot. `Servant ⇒ Spirit` *unless* Demi- or Pseudo-Servant is what
  makes her `Pseudo Servant` mean something, and `Magus` — *"Masters, Casters, all Units whose
  Normal Attacks use Base Attack (MAG)"* — is derived rather than authored, so her *Atk Up
  (Magus)* is one predicate instead of three.
- **`Decoy`** as a working effect. It sits on the decoy and constrains everybody else, which is
  the inverse of every other debuff, so nothing carried it: the board pass reads it off the
  bearer and writes the compulsion onto the enemies it catches, and
  `rules/movement.mjs#decoyVerdict` refuses a step that increases the distance.
- **`AutoCounter` and `ForbidReaction`.** A Counter performed without being asked, and the rung
  traded away for it. The provocation set is *"Attacked **or** inflicted with a debuff"* — one
  trigger, two firings, and one counter for an exchange that does both.
- **Per-attack restrictions on the reaction ladder** (Ch. 12 §12.8): `damage.unblockable`,
  `damage.evadableOnlyBy`, `damage.evadeModifier`, `damage.noEvadeAfterFail`. An empty
  `evadableOnlyBy` is a permit that admits nobody, which is how *"if any Evade fails, the
  remaining hits cannot be Evaded"* is expressed across the sibling Processes of one declaration.
- **`cancelsNP`** and `module/rules/np-strength.mjs`. An ability that interrupts another Unit's
  Noble Phantasm — the only thing besides a Command Spell that does — and the pure ranking that
  decides *"was it their strongest"* against a synthetic neutral defender, so the answer does not
  depend on who happens to be standing in front of it.
- **`DurationExtension`** (§11.2 step 6) and **`OptionalCost`** (`engine/optional-costs.mjs`).
  The second is the first *offer* in a system where every other price is a cost: holding a
  Fragarach Token is worth 5% crit damage, so spending one for crit chance is a trade the player
  makes rather than a formality the engine performs.
- **Four `RevivalSource` fields** (Ch. 31 §31.2): `optional`, `requires`, `enterMode`/`then`, and
  `ignoresOverkill`. Together they make Holder Mode a fifth kind of revival — chosen rather than
  automatic, gated on a resource, transforming its bearer, and landing at exactly half whatever
  killed her.
- **A mode may have an entry price** (Ch. 15 §15.3). Every mode in the corpus was a free switch,
  so the toggle was a bare write with no gates and no phases; a mode with `phases` now runs them
  on the way **on**. Switching one off still pays nothing.
- **`anchor.rangeBonus`** (Ch. 09), the relative reach an Attack Skill actually states — *"Range+2
  for the Combat Process"* — which an absolute number gets wrong the moment anything moves the
  caster's Range.
- **`heal.toPercentOfMax`** and a `resource` phase's `set:`. *"Restoring her Health **to** 50%"*
  is a destination and *"restores 50%"* is an amount; *"remove all Fragarach Counters"* names a
  resulting number rather than a change.
- **Arithmetic in an `@` expression** — `"5 * @self.resources.fragarachTokens.value"`, the form
  Ch. 24 §24.5 documents and nothing parsed — resolved on both use paths from one helper.
- **`fgt.damageTaken` fires**, on the defender, with the attacker as `ctx.victim`. `Def Dwn (C)`
  is the first content to need it: *"Agility is reduced by 1 when damage is received"* is a
  handler on the bearer, not on whoever hit them.
- **Pool names are derived** (`domain/resources.mjs#resourceLabel`, with a `FGT.Pool.<key>`
  override). The sheet, the action bar and every prompt printed the write path's camelCase, so
  the offer read *"spend 1 fragarachTokens"*.

### Fixed

- **A Unit reduced to zero Health came back at maximum.** Each actor type's `prepareBaseData`
  backfills a Health pool content never filled in, and all three recognised "never filled in" as
  **zero** — which is also what a Unit that has just been killed looks like. So the next data
  preparation refilled it, and every Servant in the game was unkillable by damage unless
  something had happened to persist its `max`. The initial is `null` now and the backfill fires
  only on `null`; `test/unit/health-backfill.test.mjs` guards all three files. Found by killing
  Mannanán, who revived at full Health before her own revival's heal had been written.
  **Migration:** a Unit stored at `{value: 0, max: 0}` that was never given Health now reads as
  defeated. Set its Health on the sheet once.
- **`min: 0` on a choice prompt was ignored.** `ChoiceDialog` enforced an exact count and disabled
  Confirm below it, so four call sites that have passed `min: 0` since they were written — Jack's
  pre-emption, the attacker's timing window, and both of Mannanán's own offers — could only be
  declined by dismissing the window. Confirm warned and refused.
- **The attack path read the document where it should have read the projection.** `baseSpecFor`
  took `attacker.system.normalAttack` and `targetSpecFor` took `attacker.system.range`, so Holder
  Mode's banded Normal Attack bypassed Magic Resistance (from the projection) and then dealt the
  sheet's flat STR (from the document), and her own Normal Attack was refused at two panels while
  every other consumer agreed she reached three. Any Servant carrying a `Range Up` had the same.
- **A rider phase's own `targeting:` was honoured on the Skill path and ignored on the attack
  path**, so *"apply S.Crit Up to all allied Units within a 2 panel area of **Mannanán**"* landed
  on whoever the attack had hit.
- **`FGT.Ability.Refused.modeActive` said the opposite of what it means** — *"Requires a mode that
  is switched off"* on an ability that requires one switched **on**.

> **Medusa is complete.** Eight commits, ten abilities, every clause running in a live world.
> Fourteen general engine features, and nine of them were the pattern this project keeps turning
> up: `ridingAttack`, `passengerSeat`, `expiry: onOwnerDefeat`, `markDefined`, `Structure`,
> `requiresClearPath`, `requiresFacing`, `Petrify` and `coneOf` were all named in the
> specification and implemented by nothing.
>
> Building her also found six defects in shipped machinery, each listed under **Fixed** below and
> none of them hers: `self:free` was unsatisfiable, §16.4's negation clause was inert, a target's
> debuff resistance never applied, a `check` phase on a Skill did nothing, Masters had no turn
> record, and an attack's rider phases ignored `target`.
>
> Two of the specification's own expectations turned out narrower than written, and both are
> corrected where they were claimed (Ch. 44 §44.3): `line` never needed `allowDiagonal`, and
> *"used at the start of a Damage Step"* needed no new event.

### Corrected

- **The attack card's redaction was computed and never rendered.** `cardContext` built a
  `visibility` object and `attack.hbs` referenced it zero times, so every client saw the full
  damage total and every breakdown row of exchanges it had no part in. The card re-renders per
  client now, from the Process and result already on the message, and the template reads the
  redaction: a bystander gets a notice, the involved get the numbers, a defender gets the effects
  by name. Public names are remembered on the message so a card about a deleted unit still reads
  (Ch. 26 §26.7).
- **Five more cards printed true names** — the Command Spell card, the Secret Poison reveal, the
  Discover card, the compulsion card and the Presence Concealment break. A Discover reveals a
  concealed unit's position, not who it is.
- **A Skill card listed every effect to everybody.** A Servant buffing itself announced each buff
  to the table. The card now runs §26.7's `filtered` mode — the first card that actually does:
  content ships with a count, flags carry who may read each row, and the render hook fills the
  list per viewer. The caster's controller and the GM see everything; everyone else sees what
  landed on a unit they control (Ch. 26 §26.7).
- **Chat cards revealed a concealed Servant's true face and name.** The skill card printed
  `actor.img` and `actor.name`, so using a Skill announced both to the whole table; the attack
  card named both combatants outright. A chat message is one document every client reads, like a
  token's texture, so all of them now show the public identity — the class image and the class
  name while the identity is unrevealed. `publicNameOf` also stopped calling a Master "Servant",
  which it did for any unit with no `trueName` (Ch. 04 §4.2).

- **Every character sheet's Health, Agility and Luck bars were pinned to the bottom of the
  screen.** The action bar claimed `.fgt-bar`, a class the actor sheet header had owned since it
  was built, and the action bar's block sets `position: fixed`. The bars were torn out of their
  header and stretched to 1500px, rendering as two empty boxes and a slash. Renamed to
  `.fgt-actionbar`, with a test enforcing one owning partial per class — an invariant that was
  already true everywhere else (Ch. 29 §29.4).

- **Three of the eight action kinds could not be reached by any player.** `mark`, `gather` and
  `ridingAttack` each had a complete engine — budget checks, turn bookkeeping, intents, chat
  output — and **no caller anywhere in the repository**. `placeMark` even detects the finished
  Bloodmark square and opens the field. So Blood Fort Andromeda could not be built, Semiramis's
  Construction could not be fed, and no Servant could perform a Riding Attack. All three are
  offered by the new action bar, and a drift test now fails the build when an `ActionKind` has no
  registry entry and no explicit exemption (Ch. 18 §18.9, Ch. 29 §29.4, Ch. 43, Ch. 32).

- **Every effect whose behaviour is `rules:` did nothing until its actor was touched.** The
  effect registry is filled in the `setup` hook, from a compendium, behind an `await` — and
  Foundry prepares every Actor before that hook runs. Derived data was therefore computed
  against an empty registry, and an effect's modifiers appeared only when something happened to
  re-run preparation. Found on Medusa: Riding's +5 MOV was listed in the sheet's own explainer,
  which reads a render-time snapshot, and absent from her MOV, which did not. Every unit is
  re-prepared once the registries are loaded (Ch. 23 §23.2).
- **Nothing ever recorded the war's Region.** The summon dialog asked for it and the answer
  reached that one summon and nowhere else, so `fgt.region` kept whatever it last held. Harmless
  while the Region's grant was baked into the Servant; fatal once it became a live
  recomputation, which is how the first re-summon after that change produced no bonus at all.
  `commitSummon` records it, and the dialog opens on it (Ch. 19).
- **The sheet printed numbers no rule was using.** The Parameter tile showed the written Rank
  alone and the Combat panel read `system.baseAttack`, while the damage pipeline read the Rank
  the Master's grant and the war Region had moved. Both now show the transition: `B ▸ B+` and
  `125 ▸ 135`, written first and still editable (Ch. 05 §5.6).

- **The war Region's parameter grant was applied twice, and credited to the wrong source.** The
  summon baked it into `system.grantedSteps` alongside the Master's, and `annotateRegionBonus`
  applied it again live on every board — so a Servant fielded in her own Region had every Rank
  moved twice and the Region's ±10 added to Base Attack twice. Because `grantedSteps` had only
  ever held a Master's grant, the sheet's explainer credited all of it to a *"High Rank Master
  grant"*, which a **Free Servant with no Master** was duly told. `grantedSteps` is now the
  Master's alone; the Region is recomputed per projection by `applyRegionBonus`, which refuses to
  fire twice on one unit. The rolled maxima still take both grants, because they are rolled once
  and locked. **A Servant summoned before this change must be re-summoned** — nothing can tell a
  baked Region step from a Master's after the fact (Ch. 05 §5.6, Ch. 45).
- **A Servant summoned with no Master reported itself Contracted.** §16.2 says the contract state
  is *"derived, not stored"* and derives `free` when there is no Master; the stored field
  initialises to `"contracted"` and the summon never wrote it, so a Free Servant showed a
  contract, an empty Master slot and no Sustainability clock. Written at summon and derived in
  the projection, so a compendium drop is right too (Ch. 16 §16.2).
- **Medusa's Riding Active raised her MOV by zero.** The +5 was authored in `activeRules`, which
  `contributionsOf` collects only while a **mode** is switched on — and her Riding has phases, so
  it is a used ability, not a mode. Authored, shipped, tooltipped, and applied by nothing. It now
  lives on the `ridingActive` effect the Active applies, which is in force for exactly as long.
- **A granted step is written as the `+` it is.** §4.5 states the grant as *"a free `+` to one of
  their Servant's Parameters"* and the rank ladder carries it that way — A becomes A+. The tile
  printed `+1 granted`, arithmetic used nowhere else on the sheet. It reads `+ granted` now.

### Added

- **A pending-decisions window (Ch. 27 §27.5).** One place that answers *"what is the game
  waiting for me to do?"* An AoE attack already fans out to one ladder per defender, so
  owning four units and being caught by one Noble Phantasm meant three prompts in a
  scrolling chat log, each with a clock whose default on expiry spends nothing.

  Soonest deadline first; Counter rungs marked, since that is the rung that arms the action
  bar; names public, so a concealed Servant reads as "Lancer" and not "Karna". A row jumps
  to its card and flashes it — it answers nothing itself, because the card carries the
  buttons and their refusal reasons and a second set would be a second place to keep in
  step. It exists only while something is pending, and shows the eight most urgent with a
  count of the rest: a GM sees the whole table's prompts, and a live world reached 178.

- **The Master redirect (Ch. 12 §12.8).** A Counter aimed at a Master whose Servant stands
  within two panels hits the **Servant** instead, and the Master takes nothing even from an
  area that covers it. Specified since the chapter was written and implemented nowhere.

  Distinct from §16.4's general Master protection, which is **one** panel, applies to every
  attack rather than to Counters, refuses rather than retargets, and is deliberately gated so
  an area may still catch a protected Master incidentally — which is what makes Cover work.
  The two rules pull in opposite directions, so the new exclusion is applied unconditionally
  and outside that gate.

  The chapter's *"regardless of range"* decision is narrowed (Q51): the chosen ability's reach
  applies, because a Counter is now a real attack declaration rather than an auto-aimed Normal
  Attack — and the Master is protected either way, since a counterer who cannot reach the
  Servant counters nobody.

- **A Counter is a real attack (Ch. 12 §12.8).** The rung accepts any ability
  `classifyAbility` calls an Attack — a Noble Phantasm, an attack Skill, or the Normal
  Attack — aimed anywhere that catches the unit that attacked you. `beginCounter` had taken
  the attack as a parameter since it was written and **no caller ever passed one**, so the
  default *was* the feature: every Counter in the game was a Normal Attack at exactly one
  target.

  The ability pays its own price and no turn budget. That split is load-bearing rather than
  tidy: for most Noble Phantasms the cooldown is the only cost there is, so a Counter that
  skipped it could answer every attack with an NP forever. `payAbilityPrice` is now separate
  from the budget spend for exactly that reason.

  The choice is made on the token's own action bar, armed automatically — the token is
  selected, the bar opens, and the abilities that could answer glow. Aiming refuses under
  the cursor unless the attacker is caught. `fgt.counterChain` decides whether a bystander
  an area Counter merely caught may answer back; the unit it was *aimed* at never can, in
  either mode, which is what stops two Servants countering each other to death.

  Still missing, and now recorded as such: §12.8's **Master redirect**.

- **Fog of war (Ch. 08 §8.7).** `engine/token-vision.mjs` writes a unit's Detect radius onto its
  token as Foundry vision. Ch. 8.7 had said since it was written that fog is Foundry's, driven by
  `TokenDocument.sight`, and `data/actor/_shared.mjs` states outright that vision range and Detect
  are the same number — `detectRangeOf` computed it, the class table behind it was authored and
  tested, and **nothing ever wrote it to a token**. Every unit therefore stood at Foundry's default
  `sight.enabled: false, range: 0`, and on a scene with token vision on that is a player looking at
  an entirely black canvas with their own Servant invisible in the middle of it. Reported from
  play. Writes `enabled` and `range` only — Foundry derives `basicSight` and `lightPerception`
  itself — and converts panels into the scene's distance units, which is the difference between a
  correct Archer and a quartered one on a 5-foot grid. Synced on token creation, on a sheet edit,
  and on movement, because a Caster sees 5 panels in its own Home Base and 3 outside it. A
  `ready`-time backfill covers tokens already placed.

- **Per-side redaction of the damage breakdown (Ch. 26 §26.7).** Every contribution the damage
  pipeline records now carries the side that produced it, and the attack card shows a viewer their
  own contributors while replacing their opponent's with a count. The arithmetic — stage, delta,
  running total — survives redaction, because a viewer entitled to see the damage is entitled to
  check that it adds up. The side is passed explicitly at all 38 `contribute`/`note` call sites
  rather than inferred from the modifier key; a drift test names the six deliberate exceptions and
  fails on a seventh.

### Changed

- **No Counter may be Countered, by default (Ch. 12 §12.8).** `fgt.counterChain` now ships
  as `strict` rather than `collateral`. Once an exchange reaches a Counter, that Counter is
  its last attack: the unit it was aimed at could never answer it, and now neither can a
  bystander an area Counter merely caught on its way there.

  This is what the chapter's own eligibility pseudocode has said since it was written
  (`if (ctx.isCounter) return false`), and it is the reading a player can hold in their head
  — the ladder in front of them has an end they can see from the first rung. The permissive
  reading is defensible and is implemented in full, depth cap and Master redirect included,
  so it stays as **"A bystander may counter back"** in the settings window for a table that
  wants it. It is off because it turns one attack into a branching tree of them, and the
  branches are not visible at the moment the first Counter is declared.

  `canCounter`'s own default parameter moved with the setting, and only an exact match on
  `"collateral"` opens the bystander case, so a caller that forgets to read the setting
  closes the chain rather than opening it. A source-level test pins the shipped default,
  because a rules change of this size otherwise reads as a one-word diff.

### Fixed

- **The reaction ladder was unusable for players.** Two defects stacked. `fillAttackCard`
  re-renders a card per viewer by assigning `outerHTML`, which **replaced the element every button
  listener had just been bound to** — so Block, Evade, Counter, the Command Spell buttons and the
  breakdown toggle all looked normal and did nothing, silently. Binding is now delegated to the
  message element, which no re-render can detach. Underneath that sat the second: the card called
  `advanceAttack` directly on the clicking player's own client, and advancing a Process writes the
  Combat document, which only a GM owns — *"User Player2 lacks permission to update Combat"*.
  `OPERATIONS.advanceProcess` had been written for exactly this, authorizer and all, and **had no
  caller anywhere**. Both found by playing two clients against each other. A drift test now fails
  on any socket operation nothing requests.

- **`closedInfo` was registered and read by nothing.** The GM setting for closed-information play
  was declared, translated, and documented in Ch. 21's settings table; no code consulted it, so
  turning it on or off changed nothing anywhere. It now governs card redaction, and its default is
  **true**. A drift test fails on any setting nothing reads — it found two more, `activeSkillBudget`
  and `diceFormulas`, both listed as known-inert rather than silently tolerated.

- **The damage breakdown wrapped one character per line.** In the ~270px chat sidebar the running
  total rendered "302.4" as three stacked digits, stage 10's index broke in half, and a
  contributor's note shredded into one word per line. The running total and index no longer wrap,
  and a contributor is a small grid: source and value on one line, note beneath.



- **The item sheet is legible.** It was rendering into Foundry v14's tab-strip column — a
  single-part sheet lands in the first grid track, 44 pixels wide — so an effect's description
  came out one word per line beside 680 pixels of empty space. It spans the full grid now, sizes
  its window to its content, and an effect definition shows its own kind, duration, stacking and
  volatility rather than a rule-element key. Rule elements are GM-only (Ch. 29 §29.5).

- **Every rules term in a description is clickable.** A description naming something this system
  also ships writes it as a marker — `@effect[burn]`, `@ability[scathach-primordial-rune]`,
  `@action[mark]` — and the build resolves it to a real Foundry content link. A Servant's own
  abilities are linked through the Servant at their embedded address, so nothing had to ship
  standalone. 197 mentions were marked across the corpus, and the validator warns on any that is
  missed. **Nothing in this system had ever called `enrichHTML`**, which is the whole reason no
  rules term was clickable despite 195 linkable documents already shipping (Ch. 29 §29.5,
  Ch. 37 §37.8, DX.1–DX.6).
- **The `rules` compendium, declared since `0.1.0` and never populated**, now ships eight pages,
  one per action kind, so `@action[mark]` has somewhere real to land. `master-essences` is the
  second declared-and-empty pack and stays empty until its content is authored.

- **Every requirement kind can now say why it refused.** `abilityState` builds
  `FGT.Ability.Refused.<reason>` from the requirement that failed, and **19 of the 22 kinds had no
  string**, so an unavailable ability told the player `withinPlatformCentre` — on the sheet's
  ability cards as much as on the new bar. All 19 are written, and a drift test fails the build if
  a twenty-third arrives without one.
- **The action bar** replaces the token HUD's F/GT column and the separate turn HUD. One
  persistent panel for the controlled unit: portrait and resources, rows that fill themselves from
  what the unit has and **wrap** instead of overflowing, a per-user pinned row, and the turn panel
  adjacent at the right-hand end. The old column had no upper bound on its contents inside a
  container Foundry sizes for four controls, so Medusa's twelve overflowed it. Slots carry cost,
  cooldown, a ring for a mode that is on or a Noble Phantasm that is built, and the reason they
  are refusing (Ch. 29 §29.4, DA.1–DA.8).

- **The build fails on `activeRules` nothing can switch on.** They are collected only for a mode
  (or read at a window, for a windowed ability); on anything else they are inert and silent. This
  shape has shipped three times — Monstrous Strength, Hatred of Achilles, Medusa's Riding — so it
  is a content error now, and it names the fix: put the lasting change on the effect the ability
  applies (Ch. 37 §37.4, D37.11).

- **Compendium entries carry their artwork.** `assets/` is where images live and the build finds
  them by id: `assets/servants/<id>.*` becomes a unit's `img`, `assets/classes/<class>.*` becomes
  every Servant-of-that-class's `defaultImage`, and the prototype token's texture is set to the
  public one of the two — the class image for a Servant, since it leaves the compendium
  unrevealed and Foundry would otherwise put the true portrait there itself. No YAML edit is
  needed; a file under the right name is enough, and the validator names the path it expected
  for every unit still without one. The release zip ships `assets/` (Ch. 37 §37.3, D37.9).
- **The twelve Servant portraits and all fourteen class images**, verified in the compiled pack.
  The artwork checks run in both directions (D37.10): a unit with no image, and — the miss no
  source file can reveal — an image in `assets/classes/` named for no class this system defines.
  The second found `Class-Shielder-Gold.webp`, inert and bound for the release zip, on the first
  run against real files.
- **A unit can be intrinsically undamageable.** `null` Health has been the convention since
  Ch. 04 and the damage pipeline has halted at stage 0 on it for as long — but nothing could
  ever *reach* that state, because each type's `prepareBaseData` backfills a null Max Health
  from the END-rank table. A Servant whose sheet reads *"Base Health: —"* silently acquired
  1600 and a health bar. The `undamageable` flag makes the backfill stand aside; it is a flag
  rather than a rule element because `prepareBaseData` runs long before any rule is collected.
- **Two grants that take a capability away** — `noNormalAttack` and `noReactions`, the first
  in `GRANTS` that subtract rather than add. Refused where the rule can be named: a bare
  Normal Attack is refused ahead of the budget and cost checks, and the defender's reaction
  rung offers only *nothing* (which also covers an **ally's** Rho Aias, projected at the same
  rung — the reason this is a grant and not an empty ability list).
- **A ZON bonus may name a stat rather than a number.** `ZonBonus fromStat: mov` is the first
  ZON clause in the corpus whose size is not a constant. Read literally, so Riding's own
  +6 MOV Active swells the zone by six for that Turn; §6.9 records the reading rather than
  capping it.
- **`Charm`, `Regen` and `Dmg Cut`** as content, with every clause of their Appendix A entries
  working rather than three of them deferred. Charm removes itself at the end of a Combat
  **Phase** that damaged its bearer (`requiresDamagedThisPhase` — an Evade, a fully-absorbed
  Block, or being the attacker all leave it standing) and declares its immunity to Berserk and
  Confuse, which switches on when either of those is authored.
- **A handler can be conditioned on what a boundary did to its own bearer.** The boundary
  reports; the handler asks whether it happened to *it*. `combatPhaseEnd` now carries the ids
  the phase actually damaged.
- **Passive bounded fields** (Ch. 43) — an area nothing casts and nothing expires, reconciled
  with the board at `ready` and every Turn start. Pale Rider's Contagion is the first: *"the 2
  panel area around Pale Rider **is** the Contagion area."*
- **A field's geometry can read the board.** `whileOwnerHas` measures the same area differently
  while its owner carries an effect; `whileFieldOpen` / `sameAs` borrows another open field's
  panels. Tested in authored order, because *"instead of its usual Range"* is a precedence claim.
- **`HealthLoss`, `chance`, `duration` and `branches` on a field's interior events.** A
  deduction that is explicitly not damage; a probability and a clock that belong to the field
  rather than to the effect; and the same trigger resolving to different numbers **per victim**.
- **`fgt.unitTurnEnd` is dispatched**, scoped to the fields whose owner's faction just ended its
  Turn. It had been listed in Appendix E since that reference was written and raised by nothing.
- **A `followsUnit` field's drawn Region follows its anchor**, using Foundry v14's native
  `attachment.token`. Membership was always computed correctly; the *drawn* area was left where
  it was cast, so what a player could see had been wrong for every field of that kind.
- **A bounded field's size can be rolled.** `shape.radiusRoll` is evaluated once at cast and
  stored as a concrete size — a field that re-rolled on every read would breathe, and membership
  would depend on who asked last. Doomsday Come opens as a 7×7 through a 13×13.
- **A bounded field's isolation can have a hole, and a Noble Phantasm can break the field.**
  `piercedBy` lets an NP of a stated scale or higher across a sealed boundary in both
  directions; `npScaleUsedOn` ends the field at the end of that Combat Process. Doomsday Come
  reads one sentence three ways — the NP crosses, the interior halves it for everyone inside,
  and the area comes down afterwards, in that order, because the damage has to land inside the
  shelter that halves it.
- **`attack:npScale:gte:<tag>`**, a ladder up the Noble Phantasm scale, so *"[Anti-World] or
  higher"* can be written as a predicate. The attack now carries its own `npTags`, for the same
  reason it carries `element` and `pierce`: three rules ask and none can reach the ability.
- **A `fieldEdge` targeting anchor**, measured from the nearest panel of a bounded field rather
  than from the caster — the area may be anchored on somebody else and nowhere near them — and a
  **`dragInto` phase**, an attack in every structural sense except that it deals no damage.
- **A `fieldOpen` ability requirement**, for a clause that exists only while an area does.
- **Three roll-option families for asking about a Unit's own Parameters** —
  `self:highestParameter:<p>` (one per Parameter *tied* for the top, so "affected by all related
  effects" is set membership rather than a tie-break), `self:npAboveAllParameters`, and
  `self:stableDie:d6:<n>` for a Unit with no Parameters at all. The die is a **hash** of the
  Unit's id rather than a stored roll, so "the same effect every time" survives a reload and is
  agreed by every client without anybody persisting it.
- **An interior rule's predicate is split per clause** — the part about the Unit answered where
  the Unit is known, the part about the attack carried to the damage pipeline, and the answered
  part stripped rather than carried. Stripping matters: `self:` in the pipeline's option set means
  the *attacker*, so a carried unit-clause would be re-tested against the wrong Unit.
- **A standing suppression can prevent an action**, not only a held effect. `Suppress scope:
  npSeal` refuses a Noble Phantasm exactly as the effect does — which is what makes Innocent
  World's *"cannot be prevented or removed as long as a Unit is within"* free rather than a
  feature: an interior annotation is present exactly while the Unit stands inside, and there is
  nothing for Dispel to find.
- **Pale Rider**, the fourteenth Servant — eight abilities, four summons and five effects,
  verified clause by clause in a live world (Ch. D §D.26). Almost nothing on his sheet is an
  attack, which is why he took fourteen general engine additions and turned up eleven
  long-standing defects, nine of them in machinery that had shipped, been tested, and never once
  run.
- **`RelationshipProxy` has a reader.** Both Master-protection rules ask `guardsOf`, so a Servant
  may hand the Servant–Master relationship rules to its own bound summons — and stops satisfying
  them itself, which is the clause's own first half.
- **The Kagome Spirits**, and the six general pieces they needed: `inherit` (a summon's stat stated
  relative to its summoner), `normalAttack.shape` (an area Normal Attack — until now every Normal
  Attack in the game hit exactly one panel), `SummonBound` (one summon per enemy, bound to it, with
  the type remembered so a reactivation returns the same Spirit to the same enemy), a pursuit
  constraint, the `fgt.attacked` defender-side declaration event, and `Banish` — the only thing in
  the game that leaves the board and comes back.
- **`attack:vsAttribute:<a>`** — *"an Attack that deals extra damage to Units with the 'Dark'
  Attribute"* is not a property an ability declares but one of the attacker's own damage
  modifiers, read off the predicates they carry.
- **`requiresEffect` and `RemoveEffect` on a bounded field's interior events** — a filter on what
  a Unit is carrying rather than on what it is, and the one action in that table that takes
  something away. Guidance of the Netherworld's marker discharges on contact with Doomsday Come
  and is removed in the same breath.
- **`VulnerabilityAmplifier` can name a polarity** instead of one effect id, for
  *"Total Debuff Damage taken is increased by 50%"* — every debuff at once, which no list of ids
  would keep up with.
- **Paid extension of a bounded field actually runs.** `extensionFor` had been authored on Chaos
  Labyrinthos since Asterios was written and **had no caller**, so every field with an extension
  simply closed on schedule and its whole attrition cycle was decoration. The cost now names who
  pays (`payer`), may state a floor distinct from the price (`minimum` — *"cannot be used if the
  Master's Health is less than 100"* means a Master on 99 is never asked, rather than asked and
  refused), and may carry `sideEffects`, which is what makes Asterios's extension tighten the
  trap rather than merely postpone it.
- **Masters carry a rank that means something.** The letter (`A`–`D`, or blank for Rankless) is
  settable from the Master's sheet for the first time — it was a free-form string with no
  vocabulary and no control anywhere, so the only way to rank a Master was to hand-edit the
  document. `rules/master-rank.mjs` derives the `high｜low｜rankless` tier every rule actually
  asks for, replacing two duplicated copies of that derivation.
- **The setup coin flip keeps the rank it determines.** §14.9's `coinFlip` mode mapped its `1d2`
  straight onto Base Attack (MAG) 125/100 and threw the rank away, so a table that flipped Heads
  got a Master with 125 who was **Rankless** for ZON, Sustainability, the parameter grant and the
  Kill Yourself price. The coin now picks the rank and Base Attack derives from it, so the two
  cannot disagree.
- **The three things High Rank is supposed to grant, wired.** `ZON +1` (stacking onto the derived
  radius, not the stated-ZON floor), `Sustainability +1◈` while the Master lives, and the
  parameter step — which the summon dialog always offered as a *choice* while nothing limited how
  many could be spent.
- **Jack's Mist spares High Rank Masters on contact**, the Advanced Note left unmodelled when she
  was built because nothing carried a Master rank. Contact only: the turn-end Poison still lands.
- **A freeform bounded field can be redrawn on the canvas** — Ch. 43's "mode E", the fifth
  interaction on the targeting layer and the first outside Ch. 09's anchor-and-shape grammar.
  Drag paints, shift-drag erases, `Enter` confirms, `Escape` or right-click cancels, with a live
  panel counter and the leash drawn rather than enforced after the fact. Offered as a HUD button
  during the owner's Turn and as a prompt at the end of any Turn they Act.
- **`upkeep` and `deactivation` on a bounded field**, and a `contact` interior event — the entry
  half of axis 4, which had only Turn boundaries to fire on.


- **Jack the Ripper**, the thirteenth Servant — seven abilities plus Presence Concealment,
  verified in a live world. Ch. D §D.18 has the clause-by-clause table. Nine engine additions,
  of which **four were repairs to machinery that already existed and had never once run**:
  `annotateFields` merged every contribution bucket except `checkModifiers`; `board.startedAtDay`
  had a reader and no writer, so every Round was Day on the odd ones regardless of what the match
  said; a `predicate` requirement naming `target:` was unsatisfiable in every case, because the
  option set was built from the attacker alone; and `SustainabilityGain` put its value on an
  event handler nothing read back, so the one clause in the corpus whose Sustainability *grows*
  had no payer.
- **Reaction pre-emption** (`AttackFirst`) — *"Jack can Attack first instead of the opposing
  Unit."* Deliberately not a Counter: a Counter resolves at the end of the Process it answers,
  after the damage has landed, and this replaces the order. The attacker's declaration is
  deferred onto the pre-empter's own Combat Process and re-entered when it finishes, so "if she
  kills them, their Attack never happens" falls out of re-resolving the targeting. The Round
  phase is a **cost** here rather than a damage modifier: a Luck Check by day, free at night.
- **`freeform` bounded fields** (Ch. 43), with two new axes they needed: `upkeep`, a recurring
  toll that keeps a field open as opposed to a `duration` that closes it on a clock, closing it
  *instead* of charging when the payer cannot pay; and `deactivation`, for a field its owner may
  switch off. Plus a `contact` event — the entry half of axis 4, which had only Turn boundaries
  to fire on — and a `Defeat` action for fields that kill on contact.
- **Ability categories** (`categorizedAs`, `categorizedWhile`), the first rule anywhere keyed on
  a category *asserted at the bottom of a character sheet* rather than on a named ability. Jack's
  Mist exempts anyone holding "the Instinct Skill of Rank B or higher", and her sheet then names
  five other skills that count as Instinct — an open list that has to live on the abilities.
- **A `roundPhase` requirement kind** and `DetectOverride`, plus `factor` and `maximum` on a
  field's interior stat rules: "halved" cannot be a delta, and "reduced to 1 panel" is a ceiling.
- **Artwork rotation is locked on every token.** Facing is `system.facing`, an eight-point
  compass the Combat Process reads; Foundry's own `rotation` is artwork orientation and nothing
  in this system touches it, so an unlocked token only let a player point the picture somewhere
  the rules disagreed with.
- **A facing indicator on the token itself.** The field the rules read appeared nowhere except a
  dropdown, one unit at a time.
- **A field switch on the token HUD**, one per open bounded field its owner may close at will —
  the control Jack's Mist needed, and the only way a `deactivation` spec can be reached.


- **Enemy Master protection is now an optional rule** (`fgt.masterProtection`, default **on**).
  §8.3 clause 4 is the one movement clause that refuses a step onto a panel which looks empty, so
  a table can switch it off; it then stops applying everywhere at once, reachability included.
  The flag travels on the board snapshot under `board.rules`, read as `=== false`, so absence can
  never disable a rule.

- **Cover** (Ch. 16 §16.4 rule 4) — the last of the four Master-protection rules, and the only
  one that spans two Combat Processes: an AoE Noble Phantasm fans out into one Process per
  defender, so the Master's decides and the Servants' are what the decision changes. A failed
  Master Evade sends each Servant within 2 panels *and inside the area* to an Agility Check; one
  success shoves the Master to the nearest free panel outside, and total failure hands the Master
  a stage-15 `×0` plus an effect-rider veto while the Servants split a `×(1 + 1/N)` between them
  and lose the right to Evade. `rules/cover.mjs` is pure and asks `guardsOf`, so Pale Rider's
  Kagome Spirits inherit the duty the other three rules already redirect. Verified live in
  `fgt2026` across all four branches.

- **Riding Attack and Passenger Seat have readers.** Both have been in `GRANTS` since grants
  were written and **no engine read either**. A Riding Attack is a Move that is also an Attack:
  the move resolves first and completely, and the units it ran through are the target list of
  one ordinary fan-out. Passenger Seat rides the movement hook beside the platform carry, and
  displaces the Master by the same delta — *"the same orientation/position prior to the Move"*
  read as the same **relative** position, since otherwise the Master does not move at all.
- **A granted ability may be conditional on an effect.** Medusa's Riding unlocks its two
  passives *through the Active*, unlike Achilles's and Ozymandias's. No new mechanism: a
  `GrantedAbility` element takes a `predicate` like any other, and the Active applies the marker
  it asks for.
- **Bellerophon**, and with it `directions: "all"` on a line shape. Ch. 44 §44.3 reads diagonal
  lines and bidirectional projection as two novelties for the targeting engine; only half was
  true. `geometry.line` has stepped a diagonal correctly since it was written and `DELTA` has
  held all eight compass values — a diagonal line was **expressible and unofferable**, because
  `legalPlacements` returned four directions. `bidirectional: "unlessLargeBoard"` reads the
  board off `bounds`.
- **Blood Fort Andromeda** (Ch. 43) — the only bounded field in the corpus that is **built
  rather than cast**, and the only one with no duration at all. Four `Mark` Actions over four
  Turns place `Structure` actors; the fourth completes a 5×5, 7×7 or 9×9 square and the area
  opens, running until Medusa is defeated. `markDefined`, `Structure` content, and Ch. 43's
  `ownerDefeat` lifecycle all existed as specification with nothing implementing them.
- **A field may drain its victims and pay the total to somebody else** — the first interior
  event that takes from one set of units and gives to another, with the cap that couples them
  (*"cannot exceed the amount of Health drained"*) enforced in the rules layer rather than
  trusted to the content. `halveIf` states *"halved against Mechanical Units"* once for every
  tier instead of doubling the branches.
- **A Structure may name who can break it.** `destroyableBy` is both an opt-in — platforms and
  structures are excluded from targeting unless an ability asks, and *"done by simply Attacking
  it"* is a Normal Attack that asks for nothing — and a refusal for everybody else.
- **Medusa's three Active skills** — Monstrous Strength (at the damage-step window), Monstrous
  Snake Metamorphosis, and Blood Temple, whose *"if Blood Fort Andromeda is Active"* branch is
  a new `self:fieldActive:<id>` option: a field this unit **owns** being open, wherever it is
  standing. `self:inField:` could not answer it — Blood Fort Andromeda excludes Medusa, so she
  is typically outside the very area the clause is about.
- **Medusa's Mystic Eyes of Petrification: Cybele** — the only ability in the game that asks
  where its caster is looking, and the first three-way check ladder. Verified live across all
  six outcomes.
- **A check phase may branch, nest, and change a stat** (Ch. 14, Ch. 15 §15.2). `check:` selects
  the parameter — an Agility Check spends no Luck, where a Luck Check still costs 1 either way;
  `branches:` picks an outcome by what the *target* is, first match wins in authored order; a
  branch may hold another check (*"if Failed, roll again"*); and a branch may carry `statDeltas`
  as well as `effects` (*"reduce the DU's Agility by 2"*). A phase with no `branches` is its own
  branch, so the one check phase that shipped before this — Scáthach's Gate of Skye — resolves
  unchanged.
- **`ignoresResistanceFrom`**, a resistance bypass scoped to one **source** rather than to
  resistance at large. Contributions now carry the stable slug of the skill they came from
  beside its display name.
- **`requiresFacing` and `requiresClearPath`** (Ch. 09 §9.6) — the only two sight rules in the
  game, both per-ability, both opt-in, and both on Medusa's Mystic Eyes alone. D44.8 decided
  against general line of sight and that still stands. `coneOf` had been in
  `domain/geometry.mjs` since it was written with **nothing calling it**; this is its first
  reader. `panelsBetween` is new: `line` projects a direction for a length, and nothing walked
  to a *given* panel.
- **Effect families** (Ch. 11, §A). `Bind` is not an effect anybody applies — Appendix A defines
  it as an umbrella over ten that are — and Medusa's `Dmg Up (Bind)` is the first clause that has
  to ask about the umbrella. Declared on each member rather than as a central list, projected
  once as `effectFamilies`, and emitted as `self:`/`target:effectFamily:<id>`.
- **`Petrify` has a definition.** The damage pipeline has enforced its *">200 damage in one
  attack ⇒ defeat"* rule at stage 16 since it was written, and `budget.mjs` has listed it among
  the effects that stop a unit acting for just as long — both against a definition that did not
  exist, so nothing could ever inflict it. Its *"buffs, debuffs and other effects have no
  effect"* is a projection-level blanket negation rather than a rule element, because rule
  elements are collected **from** the projection.
- **Medusa's statline and her four passive skills** — Riding A+, Magic Resistance B, Divinity
  **E−** and Independent Action C. `E−` is the first sub-E rank in the corpus and needed no new
  content: the `divinity` table is scaled at ±5 a step and already answered 5 there.

- **Base Attack is derived from STR and MAG, and the table beats the sheet** (Ch. 06 §6.7,
  Appendix B §B.1). `domain/base-attack.mjs`, read by `ServantData#prepareBaseData` so a Servant
  dragged straight onto the board is right without being summoned. Four authored figures across
  three sheets disagreed with the author's own table and were being played with: Jack the Ripper
  (85 at STR C → 100), Semiramis (45 at STR E → 50) and Hassan of Serenity (65/100 at STR D
  MAG C → 75/150). The sheets keep the transcribed number — they are faithful records — and
  `validate:content` names each divergence.
- **`ensureSetupRolls`, a safety net for a Servant that never passed through `commitSummon`.**
  Agility and Luck need dice, so unlike Health and Base Attack they are rolled once and stamped
  rather than derived on demand. The ordinary routes were covered; one duplicated, built by a
  macro or imported kept the template's zeroes — and a maximum of 0 is a number no d20 can roll
  under, so that Servant auto-failed every Evade in silence. Idempotent, GM-gated, announced.
- **An item acquisition seam** (Ch. 15 §15.8). The rulebook describes one way to obtain an item
  — being handed one — and "Items held" is blank on all 29 Servant sheets, so this is a seam
  rather than a subsystem: the two writers that can put an item on a unit both ask
  `acquisitionTarget` first, and a drop or a kill reward would inherit the answer. It exists
  because Pale Rider redirects: *"All Items that would be obtained by Pale Rider are instead
  obtained by his Master if he/she is within a 2 panel area"* — two halves, independently
  satisfiable, with the redirect lapsing back to the refusal when no Master is in reach.
- **A content guard that an authored unit key actually reaches the compiled actor.**
  `actorSystem` is an explicit allowlist and a key it does not name is dropped in silence: the
  document builds, the pack builds, the validator passes, the sheet loads, and the clause does
  nothing. That had happened to `itemCost`, `summonVariant` and `rules` before, each found only
  by reading a live value and wondering why it was the default — and the allowlist's own comment
  named the failure mode without preventing it. `unitKeyCoverage` compares the authored keys
  against the compiler's own output, so it covers a field added tomorrow.

### Corrected

- **We reported that every Servant auto-fails every Evade and Luck Check. It was narrower than
  that.** `Agility: XX/XX` on a Servant sheet is not a blank the author forgot; it is a value
  derived at summon, and `rules/setup-rolls.mjs` had been deriving it correctly since it was
  written. A Servant summoned through the dialog or dropped from the compendium has always had
  the right numbers. Only one that reached the world by another route — duplicated, built by a
  macro, imported — kept the zeroes, and only that Servant auto-failed.

### Answered

- **Q50 — Agility, Luck and Base Attack are all derived from parameters.** The author supplied
  the conversion table: Agility and Luck from AGI and LUC with a coin flip and a `1d4`
  respectively (±1 per step), Base Attack from STR and MAG (±10 per step), alongside the Health
  table already implemented. Two things follow, and one of them corrects us.

### Fixed

- **An attack's rider phases ignored `target` and always hit the defender.** A `target: self`
  rider on a Noble Phantasm therefore buffed the enemy it had just damaged. Bellerophon is the
  first to want one (*"Then, applies Crit Up"* — to Medusa), and it is paid **once per Combat
  Phase** rather than once per defender: a 13-panel line through four Units would otherwise
  have granted +120% instead of +30%.
- **Masters had no turn record at all.** `turnState` and `roundState` live in
  `combatantCommon()`, which is Servant-shaped (parameters, Base Attack, normal attack,
  Sustainability) and which `MasterData` does not take — so every `turnState` question asked of
  a Master answered `undefined` and no clause predicated on one could be true. Blood Fort
  Andromeda's middle tier is *"Master … loses 40 Health at the end of every Turn it **Acts**
  within"*, and it could never have fired.
- **A `check` phase on a Skill did nothing and said so only to the console.** `check` was an
  attack-path phase kind, so an Active Skill carrying one fell to `runPhases`'s `default` and
  warned. Medusa's Mystic Eyes is used on an enemy without a Combat Process, which is how it
  surfaced; `runCheckPhase` is now shared by both paths.
- **A target's debuff resistance was universally inert.** `applyEffect` falls back to
  `resistanceOf(target)` when `ctx.resist` is absent — and both callers in `engine/attack.mjs`
  passed an explicit `resist: 0`, which `??` treats as a value. So Magic Resistance's *"chance of
  being inflicted by debuffs is reduced by 20%"* reduced nothing, on either path, and the
  applier's own comment describing the loop as closed was describing an intention. Found because
  Medusa's bypass of that exact resistance would otherwise have had nothing to bypass.
- **§16.4's negation clause was inert: a Stunned Servant still protected its Master.** All four
  Master-protection rules — targeting immunity, counter redirect, zone denial and Cover — read
  `canAct`, and `canAct` answered only `system.canAct`, which nothing but `engine/channel.mjs`
  ever writes. So *"while a Servant is affected by Charm, Confuse, Berserk, Stun, Stop, Petrify,
  Freeze, Sleep, or any other effect that prevents a Servant from Acting, the effects in the
  above paragraphs are negated"* negated nothing. Now read off the effect **definitions** via
  `preventsAction` — the field whose own schema comment says §23.9 *"had to guess from a
  hard-coded list before any effect could say so itself"*.
- **`self:free` could never hold, so the only two clauses that ask it had never fired.**
  `options.mjs` emits it from `unit.contract` and its own comment names Jack the Ripper's
  *"every time Jack kills a Human **when she is a Free Servant**"* as the reason it exists —
  but `snapshot.mjs` built a unit's self-option set without carrying `contract`, so the
  predicate was unsatisfiable and the handler never collected. The same omission hid the
  `self:rank:<parameter>:gte:<grade>` ladder. Found building Medusa's narrower version of
  Jack's clause; it is the same partial fix an adjacent comment already describes one layer out.
- **A granted parameter step was moving Base Attack twice.** `engine/summon.mjs` added ±10 per
  granted step on the reasoning — written into `rules/setup-rolls.mjs`'s own header — that *"the
  sheet's Base Attack already accounts for the parameters it was written with"*. True while the
  sheet was the base; a double count now that the rank picks the row. The adjustment is gone and
  granted steps reach Base Attack the same way innate ones do.
- **Every summon's and platform's stated Agility and Luck were being dropped.** Found by the new
  guard on its first run. Bašmu's sheet says *"Agility: 14 / Luck: 7"* and it compiled to 0 and
  0, as did the four Dragon Tooth Warriors and the Hanging Gardens — so each of them has evaded
  and Luck-Checked against a target no d20 can roll under since it shipped.
- **§16.4 rule 1 was filtering an area's splash, which made rule 4 unreachable.** *"Masters cannot
  be **targeted** for an Attack"* is a rule about picking a target; rule 4 then describes a Master
  who *"gets **caught in** an AoE Noble Phantasm"* with a Servant within those same 2 panels — a
  state the filter removed from existence by dropping every protected Master out of every area.
  Step 8 of `targeting/resolve.mjs` is now gated on the same `isChosen` step 7 uses for
  concealment, whose comment had drawn the line years earlier; aiming an area *at* a protected
  Master is still refused, at the anchor. Found by building Cover, wiring it end to end, watching
  its tests pass, and casting Caladbolg II over a Master and its adjacent Servant in `fgt2026` to
  get a fan-out with no Master in it.
- **Stage 15 of the damage pipeline had no supplier.** `totalDamageModifiers` has been read since
  the pipeline was written — and unit-tested — while every caller left the array empty; Cover is
  the first thing to put anything in it.
- **Writing a flag to a Combat Process's own chat message re-enters `advanceAttack`.**
  `attachAwaitTimeouts` re-arms that message's prompt clock on every `updateChatMessage`, and
  mid-Process the clock re-reads a process flag that has not been written back yet, so the
  timeout answers the rung the caller is still resolving. Cover broadcasts its record to the
  group's *other* messages only — an AoE always has a second defender — and returns early if the
  group already carries one. Found live: a Master shoved twice, (6,4) to (5,3) to (4,2).
- **`ForceTarget` had no reader anywhere.** Decoy's pull, Karna's *Fated Rivals* and a bound
  summon's prey all pushed a `{scope: "targeting", forceTarget}` suppression into a bucket nothing
  consulted, so no compulsion of that shape has ever narrowed a target list.
- **A unit snapshot never carried `suppressions` at all.** They were collected by the executor
  table and projected nowhere, so every `Suppress`, `Decoy` and `WeakPoint` an *ability*
  contributed was invisible to every consumer — only `bypassesMasterProtection`, which reads the
  contributions directly, escaped. A *field's* suppression worked, because the field annotation
  writes that key itself, which is exactly why the gap was invisible.
- **A bounded field's interior rules had never been validated.** The content validator walks an
  ability's rule elements and its phases, and not its `field.interior` — so no field's interior
  has ever been checked for unknown keys, unknown tables or malformed predicates, Jack's Mist and
  Sikera Ušum included.
- **A `DamageModifier` whose `modifierKey` is not one the pipeline reads was silently inert.**
  The buckets are closed sets, so an unrecognised key is collected onto the unit, carried through
  the snapshot, and never consulted — a percentage that authors cleanly and does nothing. The
  pipeline now exports the keys it reads and the validator refuses the rest.
- **A bounded field's interior rule lost its `predicate`.** `annotateFields` ran the executors
  with no `deferred`, so a predicated interior rule became an unconditional one — the opposite of
  the authored intent, and silent. Doomsday Come's anti-Anti-World shelter applied to every attack
  of every scale until this was fixed.
- **An unknown targeting `chooser` threw at resolution instead of failing the build**, unlike the
  anchors and shapes beside it, which the validator had always checked.
- **A bounded field could only belong to a Noble Phantasm.** `field` was declared on
  `NoblePhantasmData` and not on `AbilityData`, because every field in the corpus so far is an
  NP. Contagion is a **Skill**, and Foundry dropped its entire six-axis block on load without a
  word: the Item existed, its `field` read `null`, and nothing opened. A new guard,
  `test/unit/item-schema-coverage.test.mjs`, fails the build when any key content authors is
  missing from the DataModel its document compiles to.
- **Rule Breaker had no Noble Phantasm scale.** `medea-rule-breaker.yml` authored
  `npType: antiUnit` — a key no schema declares and nothing anywhere reads; the field is
  `npTags`. Found by the guard above on its first run. It matters: Ch. 43's vulnerabilities and
  isolation exceptions both compare scale through `npTags`, and an empty tag list clears no
  threshold.
- **Charm transferred no control whatsoever.** `rules/control.mjs` computed the right answers,
  was fully unit-tested, and **had no consumer anywhere in the system** — its only import was
  `fgt.mjs`, which never called it. Two defects sat underneath, either fatal on its own:
  `unit.ownerUserId`, which `controllerOf` reads, was projected by nothing (so every unit
  answered `undefined` and the control map collapsed to the GM); and `charmSource` searched the
  bare-defId `effects` list for an object carrying `source.unitId`, a shape the projection has
  never produced. The module's own tests were written against that same invented shape, which is
  why a green suite hid an inert feature. A charmed unit now moves to its charmer's Turn, spends
  the charmer's action budget, leaves its owner's controllable-unit list and joins the charmer's
  — while its own `factionId` stays put, so the token keeps its colour.
- **An effect's event handler never knew when its own effect ended.** Ch. 11 §11.9 — *"does not
  fire on the turn it ends"* — was enforced for `periodic:` effects and for nothing else,
  because the pseudo-ability an effect contributes passed `defId` and `uses` and not `expiry`.
  Regen, whose three intervals are a handler rather than a periodic, would have paid out one
  extra tick on its way off the unit; so would every effect written that way after it.
- **An `OnEvent` authored as `events:` listened for nothing, silently.** The field is `event`
  and it may hold an array. No content had ever needed a multi-event handler, so nothing caught
  it until Regen — which shipped, in the same session, subscribed to `undefined`. The validator
  now refuses an `OnEvent` that names no event, and says so by name when it finds an `events:`.
- **A flat `DamageNegation` reduced nothing.** `mode: "flat"` has been the executor's own
  default since the element was written, and `engine/attack.mjs#rollNegation` opened with
  `if (n.mode !== "dice") continue` — so a flat negation authored cleanly, collected cleanly
  into the `damageNegation` bucket, and was then skipped in silence. It stayed invisible
  because every negation in the corpus is dice-mode (Battle Continuation, both Territory
  Creations); Pale Rider's Dmg Cut is the first flat one and would have done nothing at all.
  Flat entries now contribute their resolved value with no roll. A negation can also carry a
  charge count for the first time (`uses`/`consumesUse`, the same three fields `AutoSucceed`
  already carried), spent only when the negation stage had damage to reduce.
- **A bounded field stored the bounding rectangle of its panels, not the panels.**
  `fields.mjs#shapeOf` built the Region as one rectangle while `boundedFieldsOf` reads the panels
  back *off* the Region — so the stored set was discarded on every board read and replaced by its
  own bounding box. Invisible while every field in the corpus was a square, where the two agree;
  it fills in the notch the moment anything is painted as an L. Fields now store a grid shape,
  which `target-region.mjs` has always used for transient targeting areas.
- **The once-per-Turn repaint gate never closed.** `rules/snapshot.mjs#turnStateAt` copies a fixed
  key list, so `reshapedField` was written to the document and invisible to every rule reading a
  snapshot.
- **Shift-drag never erased.** A PIXI 7 federated pointer event sets `data` to *itself* and
  `originalEvent` to the federated event it came from — not the DOM event — so
  `data.originalEvent.shiftKey` was `undefined` and every stroke read as paint.
- **A field's interior EVENTS ignored their own exemptions.** `isExempt` was wired into
  `interiorModifiers` alone, so a clause could author an exemption, compile it, and fire anyway.
- **`Rank.parseOrNull` throws rather than returning null** for what it cannot parse, so a Master
  whose rank was junk crashed the Noble Phantasm cost instead of being priced. `tierOf` reads
  unparseable as Rankless, and the schema's `choices` stops it arising.


- **The token HUD's facing control was unusable.** A `<select>` inside Foundry's fixed 35px
  `.control-icon`, measured live at **25px wide with 16px of that spent on padding** — nine
  pixels of content box for "South-west", and a native dropdown arrow is wider than that. It
  rendered as an empty grey sliver: the current facing could not be read and neither could any
  option. The write path was fine; nothing about it was visible. Replaced by one arrow rotated
  to the heading, left-click clockwise and right-click anticlockwise.


- **A placed token followed neither its actor's portrait nor its declared footprint.** Two
  independent defects reported from play and confirmed live before anything changed; Ch. 04 §4.2
  and Ch. 20 §20.3 carry the full accounts.

  - **Only a Servant's token followed its image.** The sync ran under
    `if (actor.type !== "servant") return`, so a Master, Summon, Civilian, Structure or Platform
    whose portrait changed kept its old texture with no way to shift it short of deleting the
    token — the Hanging Gardens sat on the board as a mystery man while its sheet showed its own
    art. Only a Servant has an identity to *conceal*, so the concealment branch stays
    Servant-only and the sync itself now covers every unit type. `defaultImage` is inert on
    anything but an unrevealed Servant, matching what the sheet actually displays.
  - **The sweep covered only the scene currently open**, under a comment claiming the opposite:
    `Actor#getActiveTokens()` passes `scenes: canvas.scene`. A token on any other scene kept its
    old texture indefinitely.
  - **One deleted token stopped the whole pass.** `getDependentTokens()` reads an
    `IterableWeakSet` a deleted token stays in until collection; `await token.update()` on a
    ghost throws, and a single sequential loop meant the real token behind it was never reached.
    Foundry's own `getActiveTokens` carries that liveness guard, which is why losing it went
    unnoticed. `engine/token-sync.mjs#placedTokensOf` now owns both corrections.
  - **A 9×9 platform placed a 1×1 token.** `system.footprint` and `TokenDocument#width`/`#height`
    are the same fact in two places and nothing joined them, so `prototypeToken` compiled at
    Foundry's default: the Hanging Gardens showed as one cell in the compendium and dropped onto
    a scene as one cell. Not cosmetic — `snapshot.mjs#gridFootprint` reads occupancy off the
    **token** while `platforms.mjs#isUnderPlatform` reads the footprint, so the board saw a
    one-panel obstacle sheltering 81 panels. Only `engine/hgob.mjs` escaped, sizing its token by
    hand, which is why an HGoB *raised in play* was 9×9 and one *dragged from the compendium* was
    not. Fixed at build time (`tools/lib/content.mjs`) and at runtime
    (`engine/token-footprint.mjs`, covering prototypes that predate the fix).
  - **The runtime resize needed `fgtForced`, and said nothing without it.** `width` and `height`
    are Foundry v14 `MOVEMENT_FIELDS`, so a resize routes through the movement pipeline and
    `onPreMove` refused it — arriving at `preUpdateToken` as a bare `{_id}`, with no throw and no
    rejection. The third silent-failure-by-movement-field here after `level` and `elevation`.

- **The Hanging Gardens could not fly, could not carry anybody, and left a Scene Level behind
  every time it was raised.** Seven defects, found by driving it on a live board; §20.2 has the
  full account.

  - **The platform's own token was never assigned to its level.**
    `activateHangingGardens` creates the token and *then* calls `activatePlatform`, which moved
    only the initial passengers. So the Gardens flew at elevation 0 on the ground, where it
    collided with every unit on the board and `passengersOf` counted all **21** of them as
    passengers — moving it would have dragged the entire match sideways.
  - **…and it could not have been, because our own movement hook refused it.** Foundry counts
    `elevation` and `level` among `TokenDocument.MOVEMENT_FIELDS`, so a level assignment reaches
    `preMoveToken` as a movement with no horizontal step and `validatePath` rejected it:
    *"Step 1 is not an orthogonal move."* **This broke boarding by the same route.**
  - **`fgtForced` had never worked.** Foundry calls the hook as
    `Hooks.call("preMoveToken", document, move, options)` — the options are the **third**
    argument, and `move` carries none. Our two-parameter hook read `movement.options.fgtForced`,
    so every forced displacement in the system was re-validated as a voluntary move.
  - **Elevation bands overlapped the ground.** `bottom = levelCount × 10` assumes a 10-tall
    ground; Foundry's default Level is `{bottom: 0, top: 20}`, so the first platform landed
    *inside* it — and `inferLevelFromElevation` prefers a strictly-interior level to a
    bottom-edge one, pulling every passenger back down. Bands now start at the highest existing
    `top`.
  - **Nothing swept a level whose platform was gone.** `teardown` runs only from
    `destroyPlatform`, so a hand-deleted platform stranded its level and the next activation
    stacked another. Measured at **three** orphaned "Hanging Gardens" levels on one scene — what
    a GM sees as four sub-scenes. A GM should see exactly one level per active platform, plus
    the ground.
  - **`occupantAt` ignored the level**, comparing `i` and `j` only, so every unit in a scene
    shared one 2D grid whatever its elevation and a flying platform was blocked by the ground.
    §20.2 lists "separate occupancy" as the first thing a Scene Level buys; it was the one thing
    it did not.
  - **§20.8's movement linkage had never carried a passenger.** `carryPassengers` computed its
    delta as `platform.panel − movement.origin`, and at `moveToken` the document still reports
    the origin — so the delta was always `{0, 0}` and it returned before moving anybody. It now
    uses the operation's own `origin` and `destination`, neither of which depends on document
    propagation.

  Measured live after the fixes: two levels (0–20 and 20–30, non-overlapping), the platform on
  its own level at elevation 20 with its owner aboard, one passenger instead of 21, free movement
  across ground-occupied panels, and a two-passenger formation carried two panels with both
  relative offsets preserved.

- **…and you could not click anything near it either.** A platform is a **9×9 token**, and
  `Token#hitArea` is the token's whole shape, so its hit area covers eighty other panels.
  `PlaceablesLayer` sorts by `elevation → sort → zIndex → insertion order` and PIXI picks the
  topmost, so clicking a Servant standing *on* the Gardens selected the Gardens, and so did
  clicking one standing *under* it. Two causes, two fixes:

  - **A passenger** shares the platform's elevation, so the tie fell to `sort` — both were `0`,
    and insertion order gave it to the platform. Platforms now take `sort: -1000`, which is the
    field Foundry uses in the other direction (`_onDropActorData` drops new tokens at
    `getMaxSort() + 1`). A platform is scenery you stand on; it belongs at the bottom of its own
    elevation.
  - **A unit below** is genuinely lower, so no `sort` can help. `FGTToken#isInteractable` adds
    the clause levels imply and Foundry never applied to interaction: **only the level you are
    viewing accepts clicks.** Foundry already scopes vision and fog that way
    (`_isVisionSource`, `_isFogExplorationSource`) and badges off-level tokens; it just never
    scoped picking. Overriding the getter rather than assigning `eventMode` from a hook is what
    makes it survive — `_refreshState` re-reads it on every refresh.

  Single-level scenes are unaffected. Measured live: viewing the ground, a unit under the 9×9
  platform resolves to that unit; viewing the garden, a passenger sharing the platform's centre
  panel resolves to the passenger.

- **The overlay layer wedged itself permanently after any canvas redraw**, throwing
  `Cannot read properties of null (reading 'off')` on every `hoverToken`, `controlToken` and
  `fgt.invalidate` — and silently drawing nothing.

  `OverlayLayer#refresh` destroys its text badges by hand (`Graphics.clear()` does not remove
  Text). The badges are children of the layer, and `_tearDown` did not clear `#labels` — so after
  a level switch or any `canvas.draw()` the array held Text objects Foundry had already destroyed
  with the rest of the layer's children. `PIXI.Text#destroy` nulls `_style` and then reads
  `_style.off(...)` on a second call.

  The throw happened **before** `this.#labels = []`, so the stale array was never cleared and
  every later refresh threw again — a one-off turned permanent. `_tearDown` now clears the list
  (the root cause), and `refresh` replaces it *before* destroying anything and skips a label that
  reports `destroyed`, so a single bad element can no longer prevent the bookkeeping that would
  have recovered from it. Verified from a cold load: zero errors across a battery of hovers,
  selection, five invalidation targets and a level switch, with the badges still rendering.

- **Orphan level sweep now scatters stranded passengers first.** It skipped an occupied orphan,
  which meant it could never clean up the case it exists for — the riders are exactly why the
  level outlived the platform. Measured: a second "Hanging Gardens" level accumulated on the very
  next activation.

- **Asterios and Karna are finished.** Both were already on the "authored" list. Asterios had all
  five abilities and **six of their clauses had no reader**; Karna had four of thirteen, and the
  four included neither of the two that define him. All eighteen abilities now resolve end to end
  in a live world, verified individually.

  **Asterios — six clauses that were authored, validated, compiled, loaded and unreachable:**

  - *Monstrous Strength* shipped as `activeRules` on an ability that is not a mode, so nothing
    could ever switch it on. It needed **the attacker's own timing window**, which did not exist —
    every window in the system described a moment inside somebody *else's* Combat Process.
    `abilitiesAtWindow` + `offerAttackerWindow` add `damageStep` and `combatPhaseStart`; the
    chosen ability's rules are folded into that one attack, because the sheet says *"that Attack"*.
    Measured: 406 accepted, 201 declined, cooldown untouched when declined.
  - *Chaos Labyrinthos* declared six field axes and carried **no `createField` phase**, so the
    Labyrinth was never opened; its anchor was `{kind: selfCentred}`, which `resolveAnchor`
    **throws** on; its cooldown was a bare `8◈` where the sheet says *"after the NP ends"*; and its
    activation debuffs were aimed at `[enemy, ally, self]`, so he debuffed his own team and himself
    every cast.
  - `regionSizeOverride: {greece: 11}` had no reader anywhere. `regionSizedShape` is its first.

  **Karna — six clauses that could not be written at all**, each closed with something general:
  `target:paramVsSelf:` (Brahmastra's 4×/2× fork), `attack:element:` (his Fire resistance),
  §E's **`combatProcessEnd`** (Vasavi Shakti's per-Process upkeep), `unlessUsedThisTurn` (Note 2),
  `target:contentId:` (Fated Rivals, backing §36.1's own DECISION), and `oncePerRound` (the only
  limit on Uncrowned Arms Mastership, which has no cooldown).

  **Vasavi Shakti is two documents**, not §36.1's proposed `modes:` schema: an `isNP` document
  cannot be free, and `canUseAbility` would have gated a free activation behind 75 Master Health
  the sheet says it does not cost.

- **Four new content-validator checks**, each added because something had already gone wrong
  silently: targeting **anchors and shapes** (an unknown anchor throws, so the ability cannot be
  used at all); requirement **kinds and selector fields** (an unknown kind refuses, which is loud —
  a misnamed field on a known kind **passes**, which is not); rank tables named inside an event
  action; and `applyEffects` phase entries classified as the effect specs they are.

### Fixed

- **Every cooldown in the game.** `cooldownFor` gated its branch lookup on `if (cd.branches)`.
  `branches` is an `ArrayField`, so the DataModel turns the `null` the compiler writes for an
  ordinary string cooldown into `[]` — and `[]` is truthy. Every ability whose cooldown is a plain
  tick expression entered the branch path, matched nothing, and got no clock. Measured live:
  **49 of 49 abilities** across six authored Servants were infinitely reusable. It arrived with
  `cooldown.branches` itself, so every Servant verified before that was verified correctly and had
  been wrong since.

- **`board.warRegion` was permanently `null` in every world.** It reads `combat.system.region`, a
  field declared on `MatchData` that **nothing has ever written** — no setup flow, no sheet, no
  API — while the Region a GM picks lives in the `fgt.region` setting, read only by
  `engine/summon.mjs`. §5.6's Region Parameter grant, the Hanging Gardens' Construction multiplier
  and Asterios's Greece clause were all inert. `currentBoard` falls back to the setting.

- **Non-damaging Noble Phantasms dealt their caster's Normal Attack.** Every NP resolves through
  `resolveAttack` and the Combat Process always runs its damage stage, so an NP with no `damage:`
  block fell through to the Normal Attack fallback. Five were affected; Chaos Labyrinthos measured
  at **203** damage from an ability whose description opens with "(Non-damaging)". An ability that
  declares phases and no `damage` phase now deals none.

- **`RankShift`'s parameter branch dropped `to:`.** *"STR Rank is increased from B to A"* would
  have made Karna `B+`; Kiritsugu's `E → EX` would have made him `E+`. The ability branch honoured
  `to:` and the parameter branch never did.

- **`negatedBy` was read only on the use path**, so it refused the button and left the ability's
  rules contributing underneath. EMIYA carries it on eight abilities, one of them `isPassive` and
  therefore never used at all; Medea's *"cannot be used **and its effects are negated**"* had only
  its first half built.

- **Mad Enhancement contributed three wrong numbers**, all reaching Penthesilea too: the
  `[normal, vsNP]` table pair collapsed to its first half, so NP damage was reduced by 40% instead
  of 20% at B; *"halved for Base Attack (MAG)"* was not implemented at all; and the drain floor and
  forced-deactivation threshold were both the literal `30`, `madEnhancementDrain`'s **EX** value,
  at every rank.

- **Mad Enhancement's Sustainability clause read a field nothing writes.** `onMasterDefeated`
  tested `servant.modes`, which no snapshot, applier or schema has ever produced.

- **The damage pipeline lost a point to binary floating point.** A 90% reduction is
  `1 + (-90)/100 = 0.09999999999999998`, so 1000 damage floored to 99. `Ward` also dropped
  `npValue`, so a type resistance could not state an NP figure.

### Corrected

- **Ch. 13 §13.5's stage-5 DECISION is superseded.** Contributing `min(str, mag)` to the additive
  bucket and the difference to stage 5 gets the STR case wrong whenever anything else is in the
  bucket, because stages 4 and 5 compose multiplicatively while §13.4's rule is additive. Mad
  Enhancement B against 100% Def Up is ×0.60 by the rulebook's own worked form and ×0.39 by the
  split. A **predicated pair in the bucket** is exact, and only became possible when deferred
  predicates arrived. Stage 5 keeps a real user in Monstrous Strength, which names one component
  and gives no magnitude for the other.

- **Ch. 15 §15.3's `modifyAttack` phase was never built and is not needed.** The `damage:` block
  already expresses everything `BaseAttackOverride`, `IgnoreMagicResistance`, `ElementTag` and
  `OnHit` were invented for. A Skill "used when performing a Normal Attack" *is* the attack:
  `isAttackSkill: true`, one button, one Combat Process.

- **Two unit-test fixtures described shapes no document has**, and each hid one of the two worst
  findings above. Stated as a rule because it landed twice in one pass: *a fixture is only evidence
  if it is the shape the caller actually gets.*

- **Known simplification, recorded rather than faked:** Karna's *Mana Burst (Flames)* declares
  `Fire Damage (half)` and the "(half)" is not modelled — `ctx.attack.element` is a single value
  and every reader of it is all-or-nothing. It is the only clause on either sheet that is not
  exact.

- **Hassan of Serenity is built** — all seven abilities resolve end to end in a live world,
  verified individually. The eighth Servant, the first Assassin, and the one whose sheet is
  written almost entirely in terms of **information**.

  **Presence Concealment did nothing at all before this.** Eight clauses touching targeting, the
  reaction ladder, the damage pipeline, movement legality, Master protection and what a player may
  press — and every one of those readers already existed. `system.concealed` was projected by the
  snapshot, consulted by four subsystems, **written by no code and declared by no schema**, so all
  four asked a question whose answer was always `false`. The state rides the `presenceConcealment`
  effect now, which is also what clause 8 asks for (*"neither a buff or a debuff, and are
  Unremovable"*).

  New engine:

  - **`rules/concealment.mjs` and `engine/concealment.mjs`** — the eight clauses as answerable
    questions, and the one function the six deactivation paths converge on. Each owes the same
    three debts: the cooldown that starts at deactivation, the announcement, and the Secret Poison
    that becomes visible.
  - **`cooldown.countFrom: deactivation`** — a declared schema field with no reader. Without it
    the 2◈ cooldown runs *underneath* the Skill's own 2◈ duration.
  - **The `damageDealt` event**, with the victim reachable as `ctx.victim`, plus **`target:
    victim | nearby`** on the `ApplyEffect` action and a desugaring for the **`effect:`
    shorthand**. All three were needed by every on-hit rider in Appendix A, and none existed:
    `Bleed Atk` and `Queen's Poison` were inert twice over — nothing raised the event, and the
    shorthand compiled to an empty action list.
  - **The poison family**: `Poison` (staged, 20 × 2^(N−1)), `Deadly Poison` (a multiplier on
    somebody else's periodic tick, which no rule element can express), `Macabre`, `Skill Seal`,
    `Death ChUp`. `scheduler.PERIODICS` had carried Poison's formula since it was written with no
    document to key on.
  - **`stages: N`** — one application worth N stages, for *"inflicts Stage 3 Poison"*, and a
    batch-level merge so two riders staging the same effect in one breath produce one instance at
    stage 2 rather than two at stage 1.
  - **Secret Poison** — `visibility` and `attributionHidden` on the instance finally written and
    read, plus `system.hiddenDamage` as the tally the sheet promises to reveal. Follows **Q47**:
    the Health comes off on schedule and only the cause is deferred.
  - **`state.forbiddenReactions` is honoured**, in the card and at the transition. It had been
    written by the Command Spell retarget since Command Spells shipped and read by nothing, so
    §27.9's own rule was inert.
  - **`Suppress { scope: masterProtection }`**, for the reader `resolve.mjs` has consulted since
    Master protection was written with nothing ever setting it.
  - **A cooldown `increase` direction**, `scope: np` on a cooldown phase, and ◈ expressions in
    cooldown changes — Shapeshift's *"increase its NP Cooldown by 1◈ Turns"* was the one cooldown
    operation the system could not perform.
  - **`attack:crit`** as a roll option, and the crit flag put on the damage **result** rather than
    only on the chat card.
  - **`usableWhileConcealed` and `concealmentBreakChance`** on the ability, for clause 7's
    "unless stated" and what stating it costs.

- **EMIYA is finished** — all seventeen abilities resolve end to end in a live world, verified
  individually. The seventh Servant, the first Archer, and the one whose sheet is written almost
  entirely in terms of **distance**, which nothing in the engine emitted.

  New engine, in rough order of how much of his kit depends on it:

  - **`attack:range:*` roll options**, as a ladder in both directions (`gte`/`lte`), because a
    predicate can only test set membership. An unknown distance emits nothing rather than 0.
  - **`normalAttack.mode: rangeBanded`**, one of three declared choices in the actor schema since
    it was written, with nothing implementing it. Three things move together at the band edge —
    the sources, what the attack counts *as*, and whether Magic Resistance sees it.
  - **`attackFacts`**, one builder for the attack context. Four call sites each rebuilt it and
    each dropped a different subset, so `component`, `pierce` and `ignoresMagicResistance` were
    never set — three fields the damage pipeline reads by name.
  - **Barriers** (`engine/shield.mjs`): a second Health pool in front of a defender, shared by
    several bearers, charging its owner for what it absorbs.
  - **Bounded field creation** (`engine/fields.mjs`). Everything in Ch. 43 had a reader and none
    of it had ever run, because nothing created a field.
  - **Three events that had never fired**: `attackDeclared`, `evadeSucceeded`, `combatPhaseEnd`,
    plus `abilityUsed` with an `ofCategory` filter.
  - **`sameRoundExclusive`, `timesUsed`/`maxUses`, `lastUsedTick`, `healthWatermarks`** — three
    scales of "already used" beyond the Turn, and the history that `healthRestoredSince` needs.
  - **`replaces`** on an effect definition: mutual exclusion that resolves by replacement rather
    than by refusal, which is the only way to say "cannot hold both" and "may swap" at once.
  - **Phase kinds** `choose` and `createField`, phase-level `targeting`, `afterFirstUse`, and a
    cooldown phase that offers the player a shape.
  - **`Rank#stepGrade`**, `negatedWhile`, `casterOutsideArea`, `minRange` on a unit anchor, and
    `masterHealthByNPRank`.

- **Heracles is finished** — he shipped with four of his eight abilities, and the four that were
  missing were the four Ch. 31 was written about: *Indomitable*, *Bravery*, *Eye of the Mind
  (False)* and *God Hand: Twelve Labors*.

  **Revival is now a priority-ordered query** (`rules/revival.mjs`, `RevivalSource`) rather than
  "whichever handler heals first". His sheet states the order — *"Undying > normal Guts > Battle
  Continuation > God Hand"* — and with one source the old behaviour is indistinguishable from
  correct, while with four it burns a God Hand charge with `Undying` sitting unused.

  God Hand needed two things nothing else does: a **cascading** revival that can spend several of
  its eleven charges against one very large attack, and a **ledger of attack identities** — a
  `SetField`, which is the line §6.10 draws while naming this exact ability — whose members can
  never take him below 1 Health again.

  Battle Continuation's second condition is enforced for the first time. It shipped as
  `requiresHealthAbove` against a field no code wrote, which §45.1 named rather than faking;
  `system.healthWatermarks` is the history it was waiting for.

### Fixed

- **An ability that stated its Base Attack was computed from the other one.** `damage.component`
  was read by `componentOf` — which answers the Magic Resistance question and feeds
  `attack:component:` — and ignored by the **base spec**, which fell through to the Servant's own
  Normal Attack component. So every Noble Phantasm in the corpus that names a Base Attack without
  spelling out a `base:` block used the wrong one: Serenity's *Zabaniya* multiplied BA(STR) 65
  where her sheet says BA(MAG) 100, and EMIYA's *Hrunting* and *Caladbolg II*, Medea's *Aero* and
  *Rain of Light*, and three of Scáthach's four did the same. Abilities with an explicit `base:`
  block — Karna, Penthesilea, Heracles's *Nine Lives* — were unaffected.
- **An effect with no stated duration expired before it ticked once.** `resolveTicks(null)` is 0,
  which is right for *"this turn"* and disastrous for *"unstated"*: the expiry landed on the
  current tick and the instance was swept by the very next boundary. Poison, which Appendix A gives
  no duration because it runs until cured, was applied, staged to 1, and removed at the end of the
  same Round having dealt nothing. An unstated duration now means permanent.
- **`io.createEffects` dropped `visibility` and `attributionHidden`.** Both have been on the
  instance schema since `0.2.0`; the writer named ten of twelve fields, so an effect could be
  constructed hidden by a correct pipeline and was created public every time.
- **A retargeted defender could still Block and Evade.** `state.forbiddenReactions` was written by
  the Command Spell retarget and read by nothing, so §27.9's own rule was inert.
- **`Debuff ChUp` improved the chance of applying a buff.** An outgoing `ApplicationChance` now
  applies only to debuffs unless it names one effect outright — which is what every clause of that
  shape in the corpus says. Serenity's *Silent Dance* was raising her own self-buffs to 110%.
- **Independent Action granted a flat 2 panels of ZON at every Rank.** The class skill carried a
  literal where a rank table belongs; right for EMIYA's B, wrong for Serenity's A, which her sheet
  states as 3.
- **The Presence Concealment Evade bonus was hardcoded to 4.** Right for A+ by accident, wrong for
  every other Rank the corpus uses; it reads `presenceConcealmentEvade` now.
- **The Block/Counter refusal compared Agility pools, not AGI Ranks.** Two Servants of identical
  Rank disagree about the spendable resource constantly, so a concealed attacker who had paid for
  a few Evades became blockable mid-match with nothing on screen to explain it.
- **Every effect applied by an event handler bypassed the effect pipeline.** `io.createEffects` is
  a bare create, and the scheduler's `ApplyEffect` action emitted a bare intent — so immunity,
  exclusivity, the chance roll and the stacking rule were all skipped for every `OnEvent` rider in
  the game. Resolved intents are now marked and `applyIntents` runs the rest through the pipeline.
- **`OnEvent` dropped a deferred predicate**, so a handler gated on the attack fired
  unconditionally.
- **`CheckModifier` and `TableOverride` could not be conditional on the attack** at all.
- **`resolveAttack` recorded no ability use**, so `oncePerTurn`, `sameTurnExclusive` and the rest
  were enforced for Skills and ignored by Noble Phantasms and Attack Skills.
- **A non-damaging Noble Phantasm lost every phase that was not an effect** — it could not spend a
  Resource, open a field, conjure a squad or ask a question, while charging its Master in full.
- **`ResourceDelta` wrote to a bare pool name** rather than a path, so the write was dropped.
- **`resourceAtLeast` never read a §6.10 pool** — the mechanism it exists for.
- **Interior rules of a bounded field all went into `modifiers`**, where a stat-shaped one does
  nothing; and the field's **owner was not its own relation**, so every `relations: [self]` interior
  clause in the reference set matched nobody.
- **Three shipped effects were written against roll options nothing emits** — `N.Atk Up`,
  `Bleed Atk` and `NP Seal`. `isEmittableOption` now holds the content against the vocabulary.
- **`Independent Action` had no content file**, so the contract rule that looks it up by slug had
  never found one.
- **A revival heal applied before the damage that caused it**, so a revived Unit ended the
  exchange at 0 Health, alive, having spent a charge for nothing.
- **A revival source borne by an effect was never consumed**, which makes a one-use `Guts` buff
  permanent.
- **`unitRevived` had never fired**, so Heracles's *Indomitable* — the only clause that listens —
  could not pay out.
- **Nine Lives' cooldown was `7◈` where the sheet prints `7◈+⅓◈`.**

- **Medea is finished** — all thirteen abilities resolve end to end in a live world. The last
  four needed: **reaction-window abilities** offered at the react rung (`rules/reactions.mjs`),
  **rank-comparison roll options** (`target:rank:mag:gte:B`, `self:skillRank:...:gte:B`), **per
  effect `chanceModifiers`** that stack, **multi-element auras** resolved by group and rank rather
  than by element value, and **`scope: field`** auras with a `requiresRecipient` condition — which
  Territory Creation needs, because "allied Units who are in *their* Home Base" cannot be a
  predicate evaluated against the source.
- **Dragon Tooth Warriors and Rule Breaker.** The `summon` phase (two nested rolls, placement on
  free panels only, a cooldown scaled by the first roll) and the `cutContract` phase, which reads
  the ladder's outcome because a successful Evade keeps the Contract. Both verified in a live
  world: 1d6 → 5 Warriors of mixed types with a 10-turn cooldown, and a Contract cut with the
  loser's three Command Spells stripped and three granted to the winner, namespaced.
- **The character sheet scrolls.** The scroll is on the part root so ApplicationV2 restores the
  position across re-renders, and §29.3's Master block became a partial rather than a second part
  so there is one scroll container instead of two.
- **Medea**, the fifth Servant and the first Caster — thirteen abilities, seven of them Spells.
  Verified end to end in a live world: Golden Fleece (30% of maximum Health, +3 Agility),
  Keraino, Argos, Teachings of Circe (cleanse by polarity, 10% heal, NP Cooldown Regen),
  High-Speed Divine Words (resets all seven Spell cooldowns by **category**, not by name), and
  Trofa correctly refused by `sameTurnExclusive` after Keraino.
- **Engine features her sheet required**: effect `severity` (Appendix A's Instakill/Death ladder,
  which chance modifiers filter on), the outgoing `inflictBonus` reader, `sameTurnExclusive`,
  `negatedBy`, an ability `category`, cooldown changes by category, `removeEffect` by polarity
  selector, `heal` by percent of maximum, `resource` with `clampToMax`, and the `self:inHomeBase`
  roll option.
- **`tools/fgt-eval.mjs`** — evaluate an expression inside the running Foundry tab over CDP.
  The document-touching layers have no unit tests because they need a live world, and every bug
  reported from the table so far has been in one of them.
- Three effects (`movUp`, `stun`, `npCooldownRegen`) and three Dragon Tooth Warrior statblocks,
  in a new `packs/_source/summons/` directory.

- **Part II of Ch. 45 is complete** — all eight resolution-system chapters (13–20).
- **Cost supersession (§15.4).** `resolveCosts` resolves a whole set of pending costs against
  each other *before any is charged*, because supersession is a relation between costs and one
  paid before its supersessor is known has already been paid wrongly. Karna's NP cost overwrites
  the 20 Health his Master loses when he Acts; the Hanging Gardens upkeep overwrites the NP cost
  in the other direction. Both are authored data (`additionalCosts`, `upkeep`), not named in
  code. A cycle collapses to one survivor rather than none — none would make a Noble Phantasm
  free.
- **Contracting (§16.2)**, with its dialog. The enemy-clearance check excludes the target, which
  is itself an adjacent enemy — a naive reading refuses every enemy contract in the game.
  Independent Action at EX or A+ returns `Infinity` rolls, because it is a prohibition rather
  than a difficulty and a number is a rule enough attempts can beat. Conquest frees and contracts
  in one descriptor list, so the Free state the rules describe is never observable.
- **§28.8's legality rendering**, with three kinds that are genuinely different decisions:
  `hard` refuses, `overridable` offers the Command Spell inline *only when it is affordable*,
  and `confirm` does not refuse at all — the Grail placement is legal and catastrophic, so it
  takes a second deliberate click.
- **The Scene Level operations (§20.2, §20.9)** — create, scatter, delete, owner-effect reversal
  and the teardown that sequences them. Previously logged by name; now performed.
- Two new intents, `markContract` and `grantCommandSpells`, with their writers.


- **Part III of Ch. 45 is complete** — all ten Foundry-architecture chapters (21–30).
- **The spatial `AuraIndex` and §23.9's invalidation table.** The index does spatial narrowing and
  nothing else: relations stay in `collectAuras`, which already decided them correctly, because a
  second implementation would be two answers to one question. Held against the linear scan by a
  24-unit, mixed-radius equivalence test. The table drives the canvas index, the overlays and the
  desync check — and the chapter now records honestly that it names a *snapshot cache* this system
  does not have, because snapshots are computed per resolution.
- **`@intentional` (§24.6).** An unmarked `priority` override is now a build error; a marked one
  warns and names the band it lands between. The marker must be prose.
- **Charm and control transfer (§25.7)**, following the chain rather than one hop — if A charms B
  and B charms C, C answers to whoever holds B — with a cycle guard, because an unguarded cycle
  hangs the turn HUD.
- **The round-boundary desync detector (§25.10)**, hashing positions, health and effect ids and
  deliberately nothing else: any field that can legitimately differ between clients turns it into
  a false alarm, and a detector that cries wolf is turned off.
- **Per-viewer chat cards (§26.7)**, redacting by side. A row with no side is kept — unattributed
  is a board fact, and dropping it leaves a breakdown whose numbers do not add up.
- **Per-rung reaction timeouts (§27.5).** GM-clocked, with the deadline stored on the message so
  no two clients disagree, and every default asserted to spend nothing as a property over the
  whole table rather than reviewed row by row.
- **The last three §28.9 overlays** — Decoy pull, platform footprints with level badges, and the
  Grail contest ring. The overlays now redraw from `fgt.invalidate` instead of a hand-maintained
  hook list that had gone stale in both directions.
- **The Master sheet (§29.3), the token HUD (§29.5) and the ability editor (§29.6).** The editor's
  targeting picker shows diagrams rather than internal names, and a drift test holds its shape
  list against `expand()` in both directions.
- **The game log (§30.8), export (§30.9) and GM overrides (§30.10)**, with a viewer that filters by
  round, kind, actor and text. An override is recorded beside what it changed, with the original
  struck through and the reason enforced in the rules layer.
- **§16.9's per-Servant Command Spell pools**, which §29.3 needed and which were specified and
  absent: a flat count could not say which Servant a spell reached, so Unbound could not be
  derived. Added beside the existing field rather than replacing it — Ch. 39's migration runner
  does not exist, and retyping a live field would break every world that has one.


- **The summon dialog (§37.6)**, `module/apps/summon-dialog.mjs`. Pick a Servant, a Master, the
  war Region and the Master's parameter grants; roll; see every line with its arithmetic and a
  per-line re-roll; then commit. Nothing is written until the last step, which is why the engine
  operation is `prepareSummon` → `rerollSummonLine` → `commitSummon` rather than one call.
  Changing a dropdown does **not** re-roll — grants apply after the rolls, so nothing about a
  Master or a Region can change a die already thrown. Re-rolls lock once the match starts, as a
  disabled button with its reason on screen. Reached from a **Summon** button on the Actors
  sidebar and a context entry in the Servant compendium; a bare compendium drop onto the canvas is
  refused and redirected here, because the actor it makes carries the template's numbers rather
  than this Servant's rolled ones and nothing on the sheet would say so.
- **The Wisdom of Dún Scáith setup flow (§36.4)**, as **two** dialogs, because the section gives
  its two decisions to two different people: the GM curates what to offer
  (`module/apps/copy-dialog.mjs`) and Scáthach's player picks two
  (`module/apps/choice-dialog.mjs`). The rank band is a toggle rather than a filter, and
  `canCopy` is re-checked when the player answers — the offer and the pick are separated by a
  human. An ability reaches its dialog through `opensDialog` on its own document, so the next one
  needs content and not code.
- **`FGTSocket.ask(userId, spec)`** — a question routed to **one named user**, awaiting their
  answer, alongside `request` (always the GM) and `broadcast` (nobody in particular). Answers are
  rendered by `module/apps/prompt.mjs`, a kind table rather than a dialog class per question.
- **A Master's setup rolls**, from a button on its own sheet: five lines and no choices do not
  warrant an application of their own.
- **`test/unit/i18n.test.mjs`** holds every literal `localize` key in the templates and modules
  against `lang/en.json`, and **`test/unit/module-graph.test.mjs`** resolves every relative
  import, every `PARTS` template and every `system.json` entry point. Neither defect throws
  anywhere a test could see it: a missing key renders as the key, and a mistyped import path is a
  black screen with one 404 in a console nobody has open — which is how `v0.2.10` shipped.


- **The roll log (§14.8)**, `module/rules/roll-log.mjs`. Every Evade and Luck Check files a
  record carrying its formula, the raw die, each modifier with its source and stage, and the
  total; records accumulate on the Combat Process state and render on the attack card, filtered
  per viewer so a hidden roll stays hidden. A GM re-roll **keeps the original** and links to it,
  because a replacement that erased its predecessor would let a re-roll pass unnoticed.
- **Setup rolls and the summon operation (§14.9, §37.6)**, `module/rules/setup-rolls.mjs` and
  `module/engine/summon.mjs`. `summonPlan` returns an ordered, inspectable sequence — rolls
  first, then Master grants, then the war Region's, ending in a re-rollable confirmation. A
  Servant's Max Health takes **no roll**; a Master's is a coin-flipped `2d100` over a flat 250.
  Granted parameter steps are stored separately (`system.grantedSteps`) and move Base Attack by
  ±10 each, for STR and MAG only.
- **Items (§15.8)**, `module/rules/items.mjs` and `module/engine/items.mjs`, with two new
  intents (`itemQuantity`, `itemGrant`) and their writers. `transferable` defaults to **false**,
  and a consumed item is spent **before** its effect runs so a consumable that kills its bearer
  is still gone.
- **The remaining §15.4 requirement kinds** — all twelve, with `REQUIREMENT_KINDS` exported so
  content can be held against it. An unrecognised kind refuses.
- **Copied abilities (§15.7)**, `module/rules/copy.mjs` and `module/engine/copy.mjs`. Copies are
  by reference (`copiedFrom`, no phases of their own), take the copier's rank and cooldown, and
  are read through `effectivePhases` — the single reader, so no phase consumer can forget.


- **Penthesilea**, the second Servant of the D1 pass, with two new effects (`debuffImmune`,
  `npRegen`). Her *Charisma* is the archetypal aura and the first content to exercise A5's
  relation filtering: *"all damage dealt by **other** allied Units within a 2 panel area"* means
  allies **without** self, so `self` drops from the default `[ally, self]` and she gains nothing
  from her own Charisma. Ch. 11 §11.6 cites this exact case.

  Four of her features are deliberately unauthored, each named in Ch. 45 rather than stubbed:
  *Hatred of Achilles* (the targeting executors write keys the resolver does not read, so the
  compulsion would compel nothing — and its Command Spell counterpart from B1 would have had
  nothing to negate), *Goddess of War* (per-damage-event `1d4` rolls and a rank-raising passive),
  Charisma's own suppression clause (Heracles's Bravery problem — an ability disabled by its
  owner's other ability), and *Howl of the War God* (a target-attribute predicate no content has
  exercised yet).
- **Penthesilea is fully authored**, and four engine additions came with her (Ch. 45 D1). None
  would have been designed up front; all four are general. This is the argument for authoring
  content continuously rather than last, made concrete.

  - **`Compulsion`** (`rules/compulsion.mjs`), for *Hatred of Achilles*. Positional like an aura,
    because it lifts the instant the Greek Male leaves — an applied effect would need a
    position-watcher writing on every move. Two halves that had never met: `unmetCompulsions`
    read a `hatred` effect **nothing applied**, and §45.4 records that the targeting executors
    write keys **nothing reads**. `resolveTargets` now narrows a compelled unit's candidates,
    because the compulsion does not make the attack illegal — it makes the *choice* illegal.
  - **`skill:`, `skillActive:` and `region:` roll options** (`rules/options.mjs`). `tables.mjs`
    has predicated on `target:skill:divinity` since the tables were transcribed and **nothing
    ever emitted a `skill:` option**, so the Divinity-versus-Divinity clause could not fire in
    either direction. Option-building moved out of the attack flow into the rules layer, where it
    can be tested without Foundry — which is the only reason the gap lasted this long.
  - **Self-options in `contributionsOf`**, which passed an **empty set**. Every `self:` predicate
    in the system was unsatisfiable, so *Charisma*'s "negated when Mad Enhancement is activated"
    could never have fired.
  - **Rolled modifiers**, for *Goddess of War*: a magnitude rolled per damage event rather than
    fixed before the attack, with the dice kept on the caller like every other roll here. This
    turned up a separate bug — a modifier with no numeric magnitude produced `NaN`, which
    survived every pipeline stage and clamped the final total to **zero**. One malformed element
    silently deleted an attack.

  One clause is left: Goddess of War's *"Divinity Rank is increased from B to A"*. `RankShift`
  moves a parameter; this moves another ability's rank, a different operation no other Servant
  needs yet. Her Divinity is authored at B.
- **Command Spells can interrupt a resolution in flight** (Ch. 45 B1, completed). Six of the
  sixteen commands shipped logging their own names, because changing an in-flight resolution
  needs the ladder to be interruptible — a property of the state machine, not of the command.

  `applyInterrupt` is a GM-side mutation (§27.9): it changes a Process another client is
  participating in. Escape sends it to `noDamage`; Damage Block, Damage Up, Halve NP and NP Max
  accumulate a damage factor applied to the finished total; Teleport Servant replaces the
  defender and restarts the ladder with the reactions it never had a chance to declare
  forbidden; Survive Kill is honoured at the moment of defeat rather than when declared; and
  Force NP records an override consulted **per reason**, so it bypasses cooldown and still cannot
  bypass the Round gate.

  The damage factors compose **multiplicatively**. Halve NP followed by NP Max must come back to
  ×1 in either order, and summing the deltas would give +50% both ways round — a test worth
  having precisely because both commands sit in the same catalogue.

  The offer is rendered on the attack card to whichever Masters could actually spend, per viewer.
  Non-prompting rungs are held open for the §17.4 timeout (`commandSpellTimeout`, 45s, 0 to
  disable) **only when somebody could actually use a command there** — a blanket pause on every
  rung would be unplayable. A window that closes unused says so, so a disconnected player sees
  the opportunity they missed rather than silently losing it.
- **The environment** (Ch. 45 C2) — the Day/Night cycle, the Home Base and the Holy Grail.
  `snapshotBoard` runs `annotateEnvironment` beside terrain and auras, for the same reason: these
  are facts about the *field*, and a unit projected alone cannot know which Round it is or whose
  ground it is standing on. `endRound` maps the Home Base descriptors into intents.

  The phase is a **pure function of the round number** — one coin flip at the start, so nothing
  drifts and a reconnect cannot lose it. The `Dark` rule carries no `npValue`, because both its
  clauses are "including NP" and an `npValue` would silently halve them. E1's exclusion is
  narrower than it reads: only combat *within* the base disqualifies, so a unit that sortied out,
  fought and came home still regenerates. And the Grail's two distances differ — a claimant must
  be adjacent, a blocker need only be in the 2-panel Area — which makes two adjacent rivals a
  standoff, as intended.

  Not done: Region, Random Events, Civilians, the board setup sequence and E5. The Grail's rules
  are complete but **have no runtime owner** — nothing holds a `GrailState` yet.

- **`tools/check-layers.mjs`**, and the finding behind it. `eslint.config.mjs` has computed a
  `zones` table since the project started; its header calls the layer boundary *"the rule that
  matters here"* and says a violation *"is a lint failure rather than a code review comment"*. It
  was neither — `zones` was exported and **nothing consumed it**, because enforcing it needs
  `eslint-plugin-import`, which is not a dependency. So the project's central architectural rule
  was documented, computed and unchecked.

  It surfaced the honest way: `rules/environment.mjs` imported `engine/intents.mjs` and lint
  passed. The checker now enforces `ALLOWED` as part of `npm run lint`, and found three
  pre-existing violations, recorded as named exceptions with the reason each exists rather than
  waved through by widening the table. A stale exception fails too, so the list shrinks as the
  debt is paid.

### Fixed

- **Every effect whose behaviour is expressed as rule elements did nothing.** `contributionsOf`
  resolved the definition from `effect.system.def` — a field nothing has ever populated and which
  is not on the schema — so the collection beneath it never ran. Medea's MOV Up granted no MOV
  and her automatic evasion granted no evasion, and both looked perfectly applied on the sheet,
  which is what let it survive. Resolved from the registry by `defId` now.
- **Aura-delivered contributions went into `modifiers` regardless of their reader.** The effect
  applier reads `applicationChances`, so Item Construction's six-element severity ladder was
  collected on every snapshot and consulted by nobody.
- **`timing.window` was only on the Command Spell schema**, so an ability authored "used when
  Attacked" compiled with its window and the DataModel dropped it on load — leaving the reaction
  rung with nothing to offer.
- **The attack path read only `phases[].rules`**, silently dropping every rider authored in
  §15.2's own `effects:` shape: Aero dealt its damage and inflicted no Bleed.
- **`AutoSucceed` discarded `chance` and `chanceWhen`**, so a conditional automatic success was
  unconditional — Trofa would have evaded a Noble Phantasm outright rather than on a coin.

- **No Noble Phantasm has ever been payable, and no second Servant has ever been orderable.**
  A document stores `health: {value, max}`; `snapshotUnit` flattens it to a **number**. Six rules
  files read `unit.health.value` directly, so against a real snapshot they saw `undefined`, took
  the `?? 0` beside them, and compared zero. `cannotPay` then refused every NP (strictly greater),
  and `mayOrderAnotherServant` refused every second Servant. Every fixture in the unit tests used
  the document shape, so the code and the tests agreed with each other and not with the system.
  `module/domain/health.mjs` is the only reader now, with a guard.
- **No Attack Skill or Noble Phantasm has ever gone on cooldown.** `resolveAttack` never set one;
  the Skill path did. `module/engine/cooldown.mjs` is now the single implementation for both,
  applied at confirmation beside the cost, and `alsoTriggers` (§7.6) rides it.
- **An attack froze permanently at its first interruptible rung** whenever a Master could offer a
  Command Spell. `awaitInterrupt` compared the process flag against the **in-memory** state, which
  had already advanced past it — so the first poll reported "somebody spent" when nobody had, and
  the caller re-read the flag, restoring the pre-advance state and discarding the advance. It
  needed a Master *on the board* to appear at all.
- **Tokens are linked at the document level**, not only for compendium content. An actor a GM
  creates by hand is just as much one unit, and the compiled default did not reach it.
- **The targeting picker offered an anchor the resolver does not have.** It called `withinRange`
  "point", which authored cleanly, validated, and threw the first time Medea's Rain of Light was
  aimed. The drift test guarded shapes and not anchors; it now guards both, which immediately
  found an invented anchor and an unreachable one.

- **Every `noneRefresh` effect duplicated instead of refreshing.** `resolveStacking` decided
  `refresh` / `extend` / `stage` and the emit step **ignored the action**, always emitting a bare
  `applyEffect` — which always creates. So Bleed, Burn, Stun and most of Appendix A grew a second
  document on every reapplication. Found in a live world when Medea's NP Cooldown Regen appeared
  twice with the same expiry.
- **A granted END step did nothing to a Servant who states its own `baseHealth`.** The step was
  applied by re-reading the Health table at the shifted rank, which looks equivalent and is not:
  `servantSetupPlan` prefers a stated figure, so the shifted lookup returned the same number.
  §14.9 says "± 100 per END step" literally, and it now does. Medea is the first Servant to
  state one, and her Greece Region grant silently missed her Health.
- **Servant, Master and platform tokens are now LINKED by default.** Foundry defaults
  `actorLink` to false, so a skill resolved from the board wrote to the token's copy while the
  sheet showed the world actor — "the heal applied and the Health did not change". Summons stay
  unlinked, which is the reason the default is per type rather than global: Medea conjures up to
  six Dragon Tooth Warriors from one statblock, and six linked tokens would share one pool of
  Health.
- **`summonServant` handed a live document's `system` to the pure layer**, whose contract is that
  it takes a snapshot. `region` is a `SetField`, so `region.includes(...)` threw on the first real
  summon. The engine normalizes at that boundary now, and the SetField guard covers the one
  pure-layer file that is knowingly handed document data.
- **`inflictBonus` was a parameter every caller passed 0.** Outgoing `ApplicationChance`
  contributions were collected on every snapshot and read by nothing; Medea's Item Construction
  is the first content that needs them.

- **A Skill was resolved as an Attack.** Using Asterios's *Avyssos of Labrys* — three buffs
  applied to Asterios, touching nobody — opened a targeting session listing Asterios as a target,
  priced him at "120–165" damage, offered a button labelled **Attack**, and on confirmation
  started a Combat Process that asked him to Evade or Block. *Natural Monster* did the same.

  `resolveAttack` was the only route into using an ability. Every layer already had what was
  needed to prevent this: `classifyAbility` returned `isAttack: false`, and `targetSpecFor`
  returned a self/self spec. The sheet's click handler read neither — the signature defect of
  this project, a rule that is right and inert.

  A non-attacking Skill now has its own path (`module/engine/skill-use.mjs`): no Combat Process,
  because there is no defender and a ladder whose every rung is skipped is not a ladder; a plain
  card instead of a reaction card; the **skill** budget rather than an attack; and no targeting
  session at all unless something is genuinely being chosen.

  Two rules the code had never expressed, both from §15.1 and both now honoured. **"Attack Skills
  deal damage" means *directly***: a skill whose only effect is a debuff that costs Health over
  time is not an Attack Skill, however much Health the poison eventually removes. And **"unless
  stated"** — `countsAsAttack` and `countsAsAct` appear in this chapter's own worked example and
  nothing had ever read them.

- **Every Servant sheet threw on open.** `canContract` called `.includes` on
  `system.servantClasses`, which is a `SetField` and therefore arrives as a `Set` — and a `Set`
  has `.has`, not `.includes`. The `?? []` beside it reads like a guard and defended against
  nothing: the field is required, so it is always present and always a Set. Not a data or
  migration problem; a brand-new Servant failed identically.

  A guard test now pins the whole class: in the layers that read documents, a `SetField` must be
  spread before `.includes`. It immediately found a **second** instance — `io.setContract`
  testing `master.system.servantIds`, which would have thrown the first time anyone formed a
  contract and which nothing had exercised. Two reasons no existing test caught either: the rules
  layer works on snapshots, where `snapshotUnit` has always spread these into arrays, so the
  pattern looks safe when read; and the document-touching layers have no unit tests because they
  need a live world.

- **`destroyLevel` refuses while passengers are still aboard.** Verified against the Foundry v14
  source: `TokenDocument#level` is `required` and non-nullable, and `Level._onDeleteOperation`
  fixes only the *view* — it does not re-parent tokens. A level deleted under its passengers
  leaves every one of them pointing at an id that no longer resolves, which survives a reload
  and which nothing on screen explains. §20.9's scatter-before-delete order is therefore enforced
  by the schema, not merely recommended.
- **`visibility.levels` is one-way per level**, so creating a platform level now sets the
  reference on both sides. Setting only the platform's left the board unable to see what was
  hovering over it.
- **`masterMode` and `interruptTimeout` were registered settings that nothing read.** Both are
  live now: §14.9's three Master rank modes, and §27.5's configurable prompt deadlines.
- **`io.prompt` emitted an operation that did not exist.** It has asked for `"prompt"` since
  intents were written and `OPERATIONS` has never had that key, so every prevention Luck Check
  threw `UNKNOWN_OP` where a player should have been asked a question. The operation exists now,
  and forwards to the named user through `ask`.
- **The `masterMode` setting was registered and read by nothing**, so every Master was ranked by
  essence whatever the world was configured for. §14.9's other two modes work: `coinFlip` puts
  the flip on the Base Attack line itself, and `rankless` gives every Master 100.
- **A resolved setup line reported the die where it meant the contribution**, so a tails `2d100`
  of 87 would have displayed as "250 + 87" for a result of 163. `rolled` and `applied` are now
  separate.
- **Spending a Command Spell threw, and so did every platform write.** Four call sites passed
  `applyIntents` its io adapter *positionally* with a third `{ reason }` argument no signature
  accepts, so `canWrite` came out `undefined` and the first non-log intent died on
  `canWrite is not a function`. B1's whole spend flow and C3's board, fall and destruction
  writes were dead on arrival. Fixed by a single `applyWorldIntents` helper plus
  `test/unit/applier-callsites.test.mjs`, which reads the source — a unit test cannot catch this,
  because the broken calls only run inside a live world.
- **`canUseAbility` ignored an ability's `requirements`.** The list was implemented and consulted
  by nothing, so an ability could carry a requirement that never refused anything. It is now
  checked after the cooldown, round and ZON gates, which stay first because those are the
  refusals a player can act on.
- **The multi-Servant tax charged every Master at turn end**, not the one whose faction had just
  acted — seven players billed for one player's turn.
- **`ctx.grandOrder` was read by the scheduler and populated by nothing**, so the Grand Order
  exemption never applied on that path.

### Changed

- **The specification chapters are back in step with the code.** Ch. 45 had been kept current all
  along; the other 44 had not, and a specification the code has overtaken is worse than none —
  the next implementer builds to the stale text. Twenty chapters now carry implementation notes
  naming the modules, what is live, and **what is not**.

  The substantive one is Ch. 24, which gains three vocabulary additions in their proper group
  tables rather than a footnote: `Compulsion`, the `ApplicationChance` executor, and `roll:` on
  `DamageModifier`. It also records that `Appendix B` has predicated on `target:skill:divinity`
  since the tables were transcribed with **nothing ever emitting a `skill:` option**.


- **The changelog is split into per-version sections.** Everything from `0.2.2` onward had
  accumulated under `[Unreleased]`. Attribution is by first appearance in a tagged changelog, so
  it survives entries having been reordered and rewritten between releases; all 44 entries
  attributed, 389 content lines preserved.

  `[Unreleased]` is deliberately **empty**: `release-notes.mjs` skips an empty section and falls
  through to the commit log, whereas a placeholder line would be published verbatim as the
  release notes for any version lacking its own section.
  `test/unit/release-notes.test.mjs` pins the whole fallback chain — notes are produced and the
  exit code is 0 for a version with no section, and no version ever yields an empty file.

---

## [0.2.12] — 2026-08-15

### Added

- **Asterios**, the first Servant of the D1 pass, converted from the original tabletop sheet in
  `char_orig_sheets/`. Three abilities and five new effects (`critUp`, `nAtkUp`, `bleedAtk`,
  `offDebuffResUp`, `bleed`) come with him.

  One Servant found four gaps, which is the argument for authoring content continuously rather
  than last:

  - **`ApplicationChance` had no executor.** Named in Ch. 24 Group 6, accepted by the content
    validator, implemented nowhere — so `Off.Debuff ResUp` compiled and did nothing. And
    `effect-applier` read `ctx.resist` that **no caller ever supplied**, so the resistance path
    was dead at both ends. Now: an `applicationChances` bucket, carried on the snapshot, read off
    the target by `applyEffect`.
  - **`bleed` had no definition**, despite `scheduler.PERIODICS` having always known how to tick
    it. Nothing could inflict it.
  - **The rule-element vocabulary is maintained twice**, in the validator and the executor. The
    paired tests in `elements.test.mjs` caught the drift the moment the new executor landed.
  - **Mad Enhancement has no lockout field.** Asterios' cannot be deactivated until 2◈ after
    activation and vice versa; Heracles never surfaced this because his cannot be deactivated at
    all.

  His Noble Phantasm is **deliberately absent**: `Chaos Labyrinthos` is a bounded field with
  membership, a climbing escape check, per-unit escape history and hard containment — Ch. 43
  almost entire, which is C4. A stub applying its debuffs without the containment would look
  like the Labyrinth worked.
- **Detect is per class container**, not derived from attack range. Master 1, Saber/Lancer/Rider/
  Berserker 2, Archer/Assassin 4, Caster 5 inside its own Home Base and 3 outside — the only
  position-dependent sight line in the game. This supersedes Ch. 08 §8.7's `max(2, range)`
  reading, which gave a Caster the same sight as a Saber and could not express a Master at all:
  1 is *below* the old floor.

- **Overpower, Underpower, Sustainability and the multi-Servant tax** (Ch. 16 §16.5–16.7).
  Overpower and Underpower are direction-scoped and report `applies: false` rather than a zero
  chance when the pair is wrong — "the rule does not apply" and "it cannot happen" are different
  facts. The Luck Check that prevents an Overpower **also** saves the Master from the lethal
  damage that would follow; one success buys both.

  On a Master's death, `null` Sustainability is **not** zero: one has no clock and stays
  indefinitely, the other disappears immediately. The multi-Servant tax is **flat** — two
  Servants acting costs 25 and five costs 25 — and is a *loss*, so nothing reduces it. A new
  `grandOrder` setting switches it and its at-25-Health prohibition off.

- **Transfer, effect visibility, Confuse's selector and Undo.** `transferEffect` **moves** an
  instance and keeps its absolute expiry, rebasing only when one side has been Stopped — a
  re-application would restart the clock, which is what "duration maintained" forbids. A debuff
  is visible to whoever **inflicted** it as well as its bearer: they applied it and already know.
  Confuse logs every roll, because it is the only place the system decides for a player. And
  `canUndo`'s boundary is information disclosure — an action kind it does not recognise is
  **refused**, never rewound.

- **Servant identity, and Detect.** A Servant is publicly its **class**, not its name:
  "Berserker", or "Berserker of Yellow" once it belongs to a named faction, and its true name
  only once `identityRevealed` is set — which is what gives closed-information play something to
  conceal. New sheet fields: `classContainer` (the class it was summoned into, alongside the
  `servantClasses` set it qualifies for), `concealedIdentity` for a Servant publicly known as
  something else, `identityRevealed`, `detect`, and `defaultImage`.

  `publicNameOf` always shows the true name to the unit's own owner — the concealment is from
  opponents, not from the player running it.

  **Detect** (Ch. 08 §8.7) is the same number as vision range. It defaults to attack range with a
  floor of 2 applied *after* every modifier, so Deafen cannot take a unit below two panels —
  which makes it useless against short-ranged units rather than merely weak. Every Discover
  attempt is marked GM-only and silent, because broadcasting the *attempt* leaks the presence it
  is checking for.

- **Rule elements apply in priority bands** (Ch. 24 §24.6). They previously applied in collection
  order, which is document **load** order — so two clients could compute two different numbers
  from the same board. Bands fix the what; a stable sort on source id fixes the tie. An unknown
  key lands in the additive band rather than sorting to either end, so a new element cannot gain
  the power to run before or after everything simply by not being listed.

- **A Delay against a faction that had already acted was discarded** (Ch. 07 §7.8). It is meant
  to apply *next* round, and because `system.delays` is cleared at round start it was being
  dropped instead. The one clause the rule spells out was the one that did nothing.

- **Bounded fields** (Ch. 45 C4) — **Phase C is complete.** Ten fields across nine Servants are
  points in one six-axis model rather than ten special cases, which is Ch. 43's own argument for
  having a model: geometry, membership, isolation, interior rules, duration/extension and
  vulnerability. `NPFieldBehavior` carries the axes on a Region, `snapshotBoard` runs
  `annotateFields`, and `resolveTargets` enforces isolation.

  Decisions worth keeping. **`rollRequired` is not a refusal** — it refuses the *free* move and
  the caller offers the escape roll; conflating the two would turn a Labyrinth into a wall.
  **Blocking Command Spells is its own axis**, not an inference from isolation, because the duel
  field is the only thing in the game that stops one and deriving it would have given every
  isolating field a power only that one has. **`???` never satisfies a tag threshold**, so the
  check surfaces a prompt rather than silently deciding. And NP tags are an **ordered scale plus
  unordered qualifiers**, listed separately rather than inferred.

  **Asterios is now fully authored.** *Chaos Labyrinthos* was the clause C4 had been blocking,
  and it lands as the reference point in the model — including §43.4's escape ladder and the
  veteran clause that lets an escapee lead adjacent allies out, which is what makes a Labyrinth a
  puzzle rather than a soft lock.

  Not built: the paint-style canvas tool `freeform` needs (The Mist), the two-phase `markDefined`
  construction (Blood Fort Andromeda), and §43.9's scheduled detonation.

- **Platforms and levels** (Ch. 45 C3). The model, the movement linkage, the cross-level
  protection rules, boarding, falling, destruction, and the three reference platforms — the
  Hanging Gardens, the Golden Hind and the Storm Border.

  The defect this closed is the familiar one: `resolveTargets` has had a `crossLevelAllows` step
  since it was written, keyed on `board.crossLevel[unit.platformId]`, and **nothing ever supplied
  that map or set `platformId`**. The rule was implemented, called on every resolution, and
  permanently inert.

  Decisions worth keeping. Passenger membership is a **consequence of the level**, not a stored
  manifest — one Scene Level per platform means nothing else occupies it, so there is no list to
  fall out of step with the board. Protection has **two axes**: shooting *in* is the target
  platform's rule, shooting *out* is the attacker's, and a fortress nobody can shoot into may
  still let its occupants shoot out. The platform **itself** is always targetable, because a
  vehicle nobody can shoot at is not a vehicle. And a platform spends **no budget**, checked
  before every other gate: it is equipment its owner operates, not a combatant taking a slot.

  Not built, and logged by name rather than skipped: the Scene Level operations themselves —
  creating a level on activation, deleting it on destruction, scattering passengers to the
  ground, reversing the owner's effects. Those need a level API rather than more rules.
- **The environment is finished** (Ch. 45 C2). Region, Civilians, victory conditions, the setup
  gates and E5 join the Day/Night cycle, the Home Base and the Grail.

  Two fields had sat on `MatchData` since the schema was written with **nothing incrementing or
  reading either**: `grailCounter`, so the Grail could never materialize, and `region`, so the
  parameter step it implies was never granted. Both are live — `io.defeat` counts Servants
  towards the threshold (and not Erase), and `scheduler-hooks` advances the contest and checks
  victory at round end.

  Details worth keeping. The Region bonus is applied as a **rank shift**, so it flows through the
  same derived path as Enkidu's reduction and moves Base Attack with it. A Civilian **never
  enters a Combat Process** — the kill resolves before one is built, because a ladder whose every
  rung has one outcome is not a ladder. Victory checks **destruction first**, so throwing an area
  Noble Phantasm over the Grail can never be a way to win. E5 is keyed on where the *owner*
  stands, not the target, because the bonus applies "even to attacks out of the base". And the
  region adjacency graph is **symmetric by test**, because a one-way edge would make Semiramis's
  Construction counter depend on which region was named first.

  Still GM-driven, correctly: the Random Event table. §19.5 asks for "tooling, not automation",
  and the one event the rulebook actually specifies — Civilians — is implemented.
- **Terrain is finished** (Ch. 45 C1). The snapshot had carried a `terrain` field since it was
  written and nothing ever populated or read it. Now: standing modifiers, periodic clauses,
  on-entry consequences and attack-driven conversions, plus the `Region` behaviour schemas that
  `system.json` had declared from the beginning **with no data model behind any of them** — so an
  `fgt.terrain` behaviour on a Region carried no type, no duration and no meaning.

  `rules/terrain.mjs` holds the §42.2 catalogue and `snapshotBoard` runs `annotateTerrain` beside
  `annotateAuras` — which is the chapter's own observation, that terrain is *"mechanically a
  positional aura whose source is a region rather than a unit"*. It is also why terrain cannot be
  dispelled, cured or resisted, and why leaving ends it instantly with no removal step: a unit
  never carried it in the first place.

  MOV, Evade, Agility Check, attack range, healing and the damage modifiers are all live, with
  the attribute gates a third of the catalogue turns on (`Swimsuit!`, `Santa`, `Levitating`,
  `Dark (Outsider)`). Overlapping areas **sum**: two MOV −1 areas cost two panels, because they
  are two pieces of difficult ground rather than one status applied twice. `effectiveMov` applies
  terrain after Slow and additively — Slow halves what the unit has, a Forest costs a panel of
  what is left; halving after would make difficult ground twice as expensive to a Slowed unit,
  which no rule says.

  **Absent rather than half-present:** every periodic and event-driven clause — Burning's
  inescapable `Burn`, Poison Swamp's stage roll, the Forest→Burning coin flip, Lava's and
  Frozen's and Magnetic's on-entry consequences, Eldritch's Horrors, Meadow reverting after a
  Damage Step, Underworld's `Near-Death`. Those need the scheduler and the movement hooks rather
  than the catalogue table, and a half-entry would look implemented. Eight of the nineteen types
  are registered with no standing effects at all, which the catalogue states rather than omits.

  Also not done: the `Region` behaviour that would populate areas from a scene (§42.1, §22.10).
  The rules read `board.terrain.areas`, so this is live for any caller that supplies areas and
  dormant in a real world until that behaviour exists.
- **Command Spells can be spent** (Ch. 45 B1). The schema, the `spendCS` intent, the applier case
  and `io.spendCommandSpells` all existed and were reachable end to end. What was missing was the
  middle: nothing decided *which* command a Master may use, *when*, or *what it does* — so nothing
  ever constructed the intent and no Command Spell was ever spent by anybody.

  All 16 commands of §17.2 are now authored in `packs/_source/command-spells/` and compile into
  the `command-spells` pack. `CommandSpellData` and the content compiler carry `requirements`,
  `timing`, `blockedWhen`, `effect`, `costByMasterRank` and `permanentConsequence` — without
  which the catalogue built into items that knew their name and cost and nothing about when they
  could be used or what they did.

  `rules/command-spells.mjs` decides and `engine/command-spells.mjs` pays and writes, in that
  order: validate → pay → apply, because paying first burns a charge on a refusal. A
  `spendCommandSpell` socket operation authorizes it to the Master's owner. Kill Yourself costs 1
  for a High Rank Master, 2 for a Low Rank one, and 1 for everybody when the whole table is
  Rankless. Unusable commands are **never offered** — §17.6 requires Van Gogh's immunity to be
  checked at offer time "so the option never appears", and the same argument covers cost.

  **A test caught a real defect while this was being written.** The authored catalogue used two
  requirement kinds (`notInZone`, `noOtherRevival`) that the rules did not implement. Unknown
  kinds refuse, which is the safe direction — and it means Escape and Survive Kill would have
  compiled, loaded, appeared in the pack and been **unusable by anybody, silently**. Exactly this
  project's recurring defect. `REQUIREMENT_KINDS` is now exported and a test holds the shipped
  catalogue against it.

  Applied today: `statChange`, `defeat`, `cureDebuffs`, `cooldownDelta`, `survive`. Not yet:
  `modifyDamage`, `teleport` and `overrideValidation` — the six commands that rewrite a
  resolution already in flight. Those need the **interrupt protocol** (§17.4) rather than more
  effect code: suspend/resume around a Combat Process, a non-blocking offer with its 45-second
  timeout, and the "spend to override" affordance in the targeting preview. An unapplied effect
  **logs itself by name** rather than resolving silently.

### Fixed

- **Granted capabilities were granted to nothing** (Ch. 45 B3). `GrantedAbility` collected
  ability ids into `grantedAbilities` and no code read the bucket. Riding's double move did
  work — but through a completely separate `hasSkill(actor, "riding")` name-match.

  So the defect was not "the grant does nothing"; it was **two mechanisms for one rule, one of
  them inert**. A Servant granted the double move by a Master Essence, by Semiramis's *Double
  Summon*, or by one of Scáthach's copies would not have got it, and every future granted
  capability would have needed its own bespoke check somewhere in the engine.

  `rules/granted.mjs` makes the grant the input, and `planMovement` and `canConsume` read it.
  The old `hasRiding` flag stays as a fallback, so a world whose Riding item predates the rule
  element does not silently lose its second move.

  Worth recording for anyone reading Ch. 45's plan: `doubleMove`, `ridingAttack` and
  `passengerSeat` **have no content anywhere**. They are not ability documents waiting to be
  granted — they are capabilities the engine asks about, which is why "make them real items on
  the actor" was the wrong shape for this half. `passengerSeat` is granted and nothing reads it
  yet; it needs platforms (Ch. 20).
- **Using a Noble Phantasm cost its Master nothing** (Ch. 45 B4). `npCostByRank` and
  `freeServantNPSustainabilityCost` had been in `domain/tables.mjs` since the tables were
  transcribed, with **nothing reading either of them**. The same shape as ZON and `fireEvent`:
  data that loads correctly and is never asked a question.

  `rules/costs.mjs` answers "can this be used, and what does it cost" in one call — Master Health
  by rank column and rank step, Sustainability for a Free Servant, double self-Health for a Free
  Servant with no clock at all, the cooldown gate, the Noble Phantasm round gate and the ZON
  gate. `resolveAttack` **validates at declaration and pays at confirmation**, which is §15.4's
  own decision and means cancelling during targeting costs nothing.

  Two details worth stating. The Health comparison is **strict** — *"cannot use its NP if its
  Master's Health is equal to or less than the amount that would be lost"* — so a Master at
  exactly 50 cannot pay a 50-cost NP, and the refusal says "MORE than 50" because that is the
  half people misread. And the cost is paid with `statDelta`, never `damage`: it is Health *loss*,
  not damage, so it must not trigger `Dmged NP Regen` or an Injury Roll. Paying it as damage
  would make every Noble Phantasm feed its own Master's triggers.

  `requiresRound` is authored in `targeting.limits`, the same untyped object `requiresZon`
  already lives in — a gate content can write today rather than a schema field waiting to exist.

  Not done, and listed rather than implied: §15.4's other requirement kinds (`hasSkill`,
  `inZone`, `modeActive`, `counterpartAdjacent`, `targetHasEffect`, `predicate`) and Karna's
  `supersedes` override.
- **Combat Process step 6, the Counter, did nothing** (Ch. 45 A4) — and with it, **Phase A of
  Ch. 45 is complete**: all six steps of the Combat Process now run.

  `case "counter": return process.advance(state, "done")`. The rung was reached and advanced
  past, unconditionally. `canCounter` existed and **was never called from anywhere**, which is
  the more interesting half: the rule was written, exported and tested, and no code path
  consulted it.

  It was also missing four clauses of §12.8. All are present now and all are derived from the
  board by the caller rather than assumed: Berserk, Fragarach (Mannanán trades the normal
  counter for an automatic one), Presence Concealment against a slower defender, and
  *"Counters cannot be Countered again"* — the last being a safety property rather than a rules
  detail, since without it two Servants in range of each other counter until something gives out.

  `beginCounter` builds the nested Process with the roles swapped, `isCounter` set and no budget
  cost, running the **full** ladder rather than a bare damage roll (Ch. 41's ruling that the
  source's *"Steps 1 and 4 are repeated"* is a typo for "1 **to** 4").

  The rung is **conditionally prompting**, which is new for this machine: `pendingPrompt` offers
  the counter only when the orchestrator has recorded that one is available, so an ineligible
  defender is never stopped to answer a question with one answer. `promptOptions` needed a
  `counter` branch of its own — without it the card fell through to the Luck Check branch and
  rendered a "Contest" button emitting an event this rung has no transition for.

  Named rather than skipped: `sleepRemovedThisPhase` is Process-scoped state nothing tracks, so
  that clause waits. And counters do not yet resolve *"sequentially in turn order"* across an
  AoE group — each card offers independently. The `groupId` from A2 is what that will hang off.
- **An area attack damaged one unit** (Ch. 45 A2). `resolveAttack` took `targets.units[0]` and
  discarded the rest, keeping them only long enough to set an `isAoE` flag. A Noble Phantasm
  over seven units resolved against one of them and nothing anywhere said so — the card showed
  a correct calculation against a correct target and the other six vanished. The comment above
  the code read *"One Combat Process per target"*, which is exactly what it did not do.

  `process.beginFanOut` now builds one Process per defender, and each gets its own card and its
  own reaction ladder, because each defender reacts independently: prompted in parallel, evading
  separately, contested separately. Process states are plain values, so one advancing cannot
  disturb another.

  They share a `groupId`, which is what remembers they were one attack — the attacker's budget
  is spent once for the group (it always was; `budget.spend` runs before the fan-out), and
  counters will resolve across the group *"sequentially in turn order"* rather than per-card.

  Two deliberate edges: a **single** caught unit is not an AoE resolution, so facing still
  applies and no card claims a fan-out over one defender; and a resolution that caught **nobody**
  keeps its single null-defender Process, because a ground-placed non-damaging NP is a real
  resolution with no defenders.

  Not done: §12.10's *batched* damage pass. Damage is computed and applied per Process rather
  than as one pure batch across all defenders. Each defender's number is right, so this is a
  performance shape rather than a correctness one.
- **An aura reached its own bearer and stopped there** (Ch. 45 A5). `Aura` wrote its modifier
  into the owner's `modifiers` bag carrying `radius` and `relations` fields that the damage
  pipeline does not read, so the contribution applied **to the bearer, at any distance,
  regardless of relation** and to nobody else. A live wrong answer rather than an inert one,
  which is why it was pulled ahead of A2 and A4 in the plan.

  Worth stating precisely, because the audit in Ch. 45 had it half wrong: **reaching the bearer
  was correct.** In F/GT "every allied unit" includes the unit itself unless the text says
  otherwise, which is why `relations` defaults to `["ally", "self"]`. The auras that exclude
  their bearer — Penthesilea's *Charisma* ("other allies"), Kiritsugu's *Affection of the Holy
  Grail* ("everyone except himself") — say so, and drop `"self"`. The bug was the aura stopping
  at the bearer, not starting there.

  `Aura` now fills its own `auras` bucket and `rules/auras.mjs` expands it: radius by
  nearest-panel distance, relation filtering, and `highestOnly` resolved across every source that
  reached the recipient — which is the whole reason auras resolve at evaluation time instead of
  being applied as effects (*"only the highest-rank Territory Creation takes effect"* is a
  comparison you cannot make from an applied instance). `snapshotBoard` runs the pass once every
  unit is projected, in the same place and for the same reason as `annotateZon`, and collects for
  all units against the untouched board so an aura cannot feed an aura.

  Writing into `modifiers` is what made the defect look plausible: the value landed in a bag the
  pipeline reads, so it appeared wired, and the two fields riding along were silently dropped.
  The bound modifier no longer carries `radius` or `relations` at all.

  Still simpler than §23.9 asks for: the pass is a linear scan, not the spatially-bucketed
  `AuraIndex`. Correct, and 28 units is not a performance problem yet.
- **Combat Process step 4, the Injury Roll, did nothing** (Ch. 45 A3). `attack.mjs` advanced
  straight through `case "injury"` with `"done"`, and the damage pipeline's
  `flags.exceededInjuryThreshold` — computed correctly, at the right point, for the right
  reason — had no reader anywhere in the system. A surviving unit hit for 250 lost no Agility.

  `rules/injury.mjs` decides and `applyInjury` rolls the `1d4`. The decision reads the
  pipeline's flag rather than comparing the total to 100 itself, which matters more than it
  looks: `Def Crk`'s bonus damage *"does not count towards the amount required for an Injury
  Roll"*, and stage 16 adds it **after** the threshold snapshot — so a fresh `damage > 100`
  would have fired on hits the rules exclude. Survival, zero damage, `Light Wound` and the
  Golden Hind *"only performs Injury Roll when damaged by NP"* override are all covered.

  That override is carried as a granted **attribute** rather than a new schema field, because
  the `attributes` bucket is already read by targeting and the pipeline — this adds a reader to
  a live input instead of introducing another one nothing writes.

  Named, not skipped: no rung of the reaction ladder offers `Light Wound` yet, so the parameter
  that honours it is always false today.
- **Every event handler in the game did nothing** (Ch. 45 A1). `OnEvent` stored the element as
  authored and `scheduler.fireEvent` dispatched `handler.intents` — a field no executor and no
  content ever wrote. So a handler contributed one log line and stopped. Battle Continuation, the
  most-cited event in the reference set, has always been authored as `OnEvent: unitDefeated` and
  has never once revived anybody.

  `OnEvent` now normalizes to `{events, actions, automatic, abilityId, source}` at collection
  time, with every rank-dependent table already resolved — rank is in scope there and nowhere
  downstream, so a `4d20` that is not settled then can never be settled. `fireEvent` dispatches
  the actions through Ch. 24 §24.5's action vocabulary (`Damage`, `Heal`, `StatDelta`,
  `ApplyEffect`, `RemoveEffect`, `ResourceDelta`, `CooldownDelta`, `Message`, and `Revive` from
  the `revive:` shorthand). `events` is always a list, so Fragarach's two-event subscription is
  the ordinary case rather than a special one. **An unknown action logs itself by name** rather
  than resolving silently, which is the failure mode this whole repair is about.

  Finding it turned up a second, larger hole: **nothing emitted a defeat when Health reached
  zero.** `unitDefeated` had no reader *and no raiser* — the question "is this unit dead" was
  answered without ever asking the one rule that exists to answer it differently. `resolveDefeat`
  is that raiser, called from `applyDamage`, and a unit that revives is never defeated in the
  first place rather than defeated and then healed. The revive is gated on the skill's own
  cooldown, which reuses the clock `advanceCooldowns` already turns and shows the window on the
  sheet where a player can see it.

  Still open, and named rather than quietly dropped: Battle Continuation's `requiresHealthAbove`
  clause needs a health-peak history that nothing records. Gating on a field no code writes is
  precisely the defect just repaired, so it waits for the history.

---

## [0.2.11] — 2026-08-15

### Added

- **A smoke check that actually loads a world** — `npm run check:smoke -- --world=<id>`
  ([`tools/smoke-world.mjs`](tools/smoke-world.mjs)). Every other gate here runs without Foundry,
  which is right for L1 and L2 and leaves exactly one thing uncovered: whether the system still
  boots. `0.2.10` proved what that costs. Lint passed, 629 tests passed, the content validator
  passed, and every world rendered a black page, because nothing in the repository had ever
  loaded one. This drives a real browser at a real Foundry over the DevTools Protocol, launches
  the world, joins it, and waits for `game.ready`; an uncaught exception fails the run and is
  printed with its stack. Verified against the `0.2.10` defect itself — restored the broken
  schema, and the check exits 1 naming the throw.

  It needs a running Foundry and a Chrome started with `--remote-debugging-port`, so it is not in
  CI — GitHub's runners have neither. It is a local gate, to run before tagging, next to
  `npm run check:release`.
- **`CONFIG.debug.hooks` is on.** F/GT is driven almost entirely by hooks — the scheduler,
  movement, budget and turn order all hang off them — so when a rule does not fire, the first
  question is whether its hook was reached at all. This is what answers it. Verbose by design;
  the console is where this system is debugged.

### Fixed

- **`EffectData` declares `changes`, by inheriting core's own field.** Core requires every
  ActiveEffect subtype to carry it. F/GT drives effects through rule elements rather than
  Foundry's change system, but the field being unused is not the same as it being absent — core
  UI and modules both read it.

  The first attempt at this hand-rolled the field with a v13-style numeric `mode`, and that
  **black-screened every world on `0.2.10`**. The two failure modes are not symmetric: when
  `changes` is *missing* core patches it in and logs, but when it is *present and misshapen*
  `#verifyActiveEffectModels` throws — `Class EffectData must define a string type in its
  EffectChangeData schema` — and it throws inside `Game.setupGame`, where nothing catches it, so
  the world never renders at all. In v14 a change carries string `type` and `phase`
  (`CONST.ACTIVE_EFFECT_CHANGE_TYPES`), not a numeric `mode`. `EffectData` now extends
  `foundry.data.ActiveEffectTypeDataModel` and spreads `super.defineSchema()`, so the one shape
  that cannot drift out of sync with core's contract is core's own.

---

## [0.2.10] — 2026-08-15

### Fixed

- **Writes went to a different actor than reads.** Every rule reads its units from
  `canvas.tokens.placeables` via `t.actor`, which for an *unlinked* token is a synthetic actor
  backed by the token's own `ActorDelta` — a different document from `game.actors.get(id)`, which
  is what the write adapter resolved first. Damage was computed, applied, and landed somewhere
  the board never looks at, which on screen is indistinguishable from damage that was never
  applied. The adapter now prefers the token's actor and falls back to the world actor, so reads
  and writes address the same document; for a linked token they are the same document already and
  nothing changes.
- **A targeting Region's offsets are `{i, j}` objects, not `[i, j]` pairs.** `GridShapeData`
  rejected the pairs with *"i: may not be undefined"* the moment a placement was confirmed. Pinned
  by `test/unit/target-region.test.mjs`, because the failure only surfaces inside Foundry.

---

## [0.2.9] — 2026-08-14

### Fixed

- **The turn state now expires by tick rather than by being cleared.** It was reset by *writing*
  a blank state at each turn boundary, so a single boundary hook that did not fire — for any
  reason, on any client — left a Unit reporting "0 remain of MOV 7" for the rest of the match,
  with nothing on screen to explain it. Each write is stamped with the ◈ tick it happened on, and
  a state from an earlier tick projects blank: the reset is a property of *reading*, so no write
  has to succeed for a turn to end. The boundary write is kept, but only to keep the stored data
  tidy — nothing depends on it. State with no stamp at all, written before the field existed,
  counts as stale, which also un-sticks any Unit already caught by the old bug.

---

## [0.2.8] — 2026-08-14

### Added

- **`hasRiding` is projected onto the unit snapshot.** Three places each decided it for
  themselves, two of them by reaching into `game.actors` from a layer that may not.

### Fixed

- **Every data preparation of a Combat threw**, which took `turns` with it and left the tracker
  showing nothing at all. `setupTurns` sorts with
  `this.combatants.contents.sort(this._sortCombatants)` — the method is passed **unbound**, so
  `Array#sort` calls it with no receiver and `this` is `undefined`. Core's own comparator never
  notices because it only touches `a` and `b`; ours read `this.system.turnOrder`. The order now
  comes from the combatants' parent. This is also why no factions appeared in the tracker, and
  why the turn state was still never being cleared.

### Corrected

- **Movement is limited by MOV, not by a count of moves.** The superseded reading was *one Move
  per Turn*, with Riding granting a second — so every drag after the first was refused with
  "This Unit has already Moved this Turn", or, with Riding, "Riding's second Move requires an
  Attack between the two segments". The rule is that a Unit may Move as many times as it likes
  until the total reaches its MOV; what fixes it in place is **Attacking**, and Riding is the one
  exception, its two phases sharing the single allowance. `segmentCheck` now has exactly three
  refusals — Riding Attack is terminal, the allowance is spent, or it has Attacked without Riding
  — and the drag count gates nothing. See Ch. 18 §18.4.

---

## [0.2.7] — 2026-08-14

### Added

- **A combat tracker that can create the combatants F/GT needs.** A combatant here is a
  **faction**, not a token, and nothing could make one — so a match ran with zero turns and four
  separate symptoms followed. `FGTCombatTracker` adds "Add Faction" and "Add Every Faction",
  creating a combat offers to populate it, and starting an empty one is refused with the fix
  named. The affordance is borrowed from the Universal Tabletop System's
  `CombatTracker#addPlayer`, which solves the same problem for the same reason. The GM gets a
  slot of its own, flagged rather than given a reserved faction id, because it takes a turn but
  owns no units and has no budget.
- **Grid-shape Regions for the committed targeting area, and a confirmation step** (§28.14).
  `GridShapeData` is *"any arbitrary set of grid squares, defined by their grid offset"*, which
  is exactly what `resolveTargets` returns. Aiming stays on the PIXI layer; a *committed*
  placement is drawn as a real Region, proxied so a player can do it, discarded in a `finally`,
  and swept at `ready`. The review window then lists every unit that will be hit with its damage
  range, and every unit the area caught that the rules excluded, with the reason — the pattern
  from `isaacsHBPF2e`, whose three outcomes (confirm, re-aim, cancel) have to stay distinct
  values because an empty confirmation and a cancellation are both legal and mean opposite
  things.
- **`placement.chosenIds` narrows any chooser**, so unchecking a unit in that window actually
  spares it. It can only remove: the dialog runs on the player's client, so a crafted id naming
  an ally must not make that ally a target.
- **Exclusion reasons in the targeting resolver.** `ResolvedTargets.excluded` records, for every
  unit an area caught and a filter then dropped, the reason it was dropped — captured where the
  decision is made rather than reconstructed afterwards. The preview HUD renders them as
  struck-through rows, which is the layout §28.6 has specified since it was written; the
  "no legal targets" error names the first exclusion instead of stating only that there were
  none; and a session with nothing to offer lists the resolver's distinct reasons rather than
  discarding them, after the roster check that already told a factionless world what to do.
  Adapted from the area-targeting flow in `isaacsHBPF2e`, whose review dialog lists every
  rejected token with its reason *"so a target going missing is never a mystery the caster has
  to debug mid-turn"*.
- **Delay** (§25.3). The field existed on the combatant schema and nothing read it.
  `computeTurnOrder` derives the played order from the rolled one rather than mutating it, so a
  delay cannot compound; it reorders only the factions that have not yet acted; and delays apply
  in declaration order, so two factions each delaying one place past each other end up where
  they began. Declared through the GM proxy, with the resulting order shown in the HUD.
- **ZON** (§6.9, §16.3). `unit.outsideZon` had two consumers — pipeline stage 9's 5d10 reduction
  and the `requiresZon` limit gating every Noble Phantasm — and no producer, so both rules had
  always been inert. `rules/zon.mjs` derives it; because the zone belongs to the Master–Servant
  *pair*, `snapshotBoard` annotates once every unit exists and the attack flow takes its
  combatants from the board through `unitFrom` rather than re-projecting them. The class split
  follows §6.9's reading, with a max-not-sum bonus channel shared with Independent Action, from
  a config table rather than arithmetic because that reading is flagged for an authorial ruling.
  Both reference-set exceptions are modelled: Semiramis's exemption and the Dioscuri's
  `any`-across-twins test. Content declares its own bonuses through a new `ZonBonus` element.
- **The persistent overlay layer** (§28.9): the ZON ring around a selected Servant's Master, red
  when the Servant is outside it; an enemy's threat range on hover, in the clipped-corner
  octagon their attack will actually use; and a Master's protection radius, drawn only while a
  Servant is standing in it, because the rule is conditional.
- **`game.user.targets` mirroring** (D28.8) — written after a resolution, never read.
- **The targeting controls are announced** when the canvas is taken over.
- **`test/unit/zon.test.mjs`** and **`test/unit/targeting-boundary.test.mjs`** — 35 tests
  covering the ZON derivation, both of its consumers, and every exclusion reason.

### Fixed

- **The turn state was never reset**, so a unit had no movement left for the rest of the match
  after one move. `clearTurnState` early-returned on the acting faction being `undefined`, which
  it always was in a match with no combatants.
- **The Round counter advanced on every turn.** Foundry's `nextTurn`, finding no turns to
  advance through, fell straight into `nextRound`.
- **The HUD showed the ◈ tick where the position in the Round belonged**, so a two-faction match
  announced "Turn 2 of 3". They are different numbers and are now shown as such.
- **A player assigned to a faction was not recognised as controlling it**: `controlsFaction`
  checked actor ownership only and ignored the roster's `userId`, which is where the GM had just
  assigned them.
- **Moving on another faction's turn now says so**, naming whose turn it is, instead of the drag
  silently reverting.
- **The budget is no longer written under the key `null`** on the GM's turn.
- **Board bounds were pinned to the `boardSize` setting**, so on a scene larger than the setting
  every unit past the last row was clipped out of every shape and became untargetable, silently.
  The scene's own dimensions answer when it has them; the setting is the fallback.
- **The preview attacked with the wrong stat.** `normalAttack.component` was missing from the
  unit snapshot, so a MAG attacker was previewed as a STR one.

### Corrected

- **D28.9 is revised, not reversed.** The superseded reading was that transient targeting never
  creates a document. Aiming still does not — that half stands, and it is what keeps the preview
  frame-rate cheap — but a committed placement now creates a grid-shape Region. The two
  objections that were about lifecycle rather than geometry are answered by *when* it exists:
  nothing is ever read back from it, so the raciness that killed the prototype's approach cannot
  recur, and one document per commit is not one per pointer move. See §28.14 for D28.10–D28.13.

---

---

## [0.2.6] — 2026-08-14

### Fixed

- **Every attack reported its target out of range.** Two position bugs compounding:
  - **`snapshot.panel` read a token's `x`/`y` as grid offsets. They are pixels.** Two tokens
    standing next to each other were projected a hundred panels apart, so nothing was ever in
    range of anything. Positions now come from `getOccupiedGridSpaceOffsets`, which also gives a
    multi-panel unit its whole footprint.
  - **Most callers passed no token at all.** `snapshotUnit` is layer 2 and cannot look one up —
    the canvas is a global — so `snapshotUnit(attacker)` placed the attacker at `{0, 0}` while
    the defender stood wherever it actually was. `engine/board.mjs#unitSnapshot` resolves the
    token and the panel first, and every call site in the engine and the interface now uses it.

---

## [0.2.4] — 2026-08-14

### Added

- **`tools/check-templates.mjs`** — static checks over `templates/`, wired into CI and
  `npm run check:templates`. Template defects are invisible to ESLint and to every other test,
  and surface as a stack trace inside Foundry at render time; two have already shipped. It
  catches both: a helper Foundry v14 does not register (`array`, `upper`), and a bare context
  name passed to a helper that throws on `undefined` from inside an `{{#each}}` — tracking block
  params so `{{#each xs as |x|}}{{selectOptions x.choices}}{{/each}}` is correctly left alone.

### Fixed

- **The faction editor crashed on open.** `{{selectOptions players …}}` sat inside
  `{{#each factions}}`, where a bare name resolves against the **item** rather than the template
  context — so the helper received `undefined` and threw. Fixed with `@root.players`, and the
  class of defect is now caught statically.

---

## [0.2.3] — 2026-08-14

### Added

- **A GM-managed faction roster.** Settings → F/GT → **Manage Factions**: create a faction, name
  and colour it, assign a player to it, and tick which other factions it is allied with. Unit
  sheets now pick from that list with a `<select>` instead of accepting free text — two units
  whose faction strings differed by a typo were enemies, silently, with nothing on screen to
  explain it.
  - Ids are **generated from the name and never change**, so renaming a faction does not orphan
    its units.
  - Alliances are stored per faction but **normalized to be symmetric and reflexive** on read: a
    roster where red allies blue but blue does not ally red is a half-finished edit, and the safe
    reading of one is where nobody is surprised by an attack from an ally.
  - Deleting a faction says how many units it will leave unaligned before it does it.

### Fixed

- **No edit on either sheet was ever saved.** Both templates had a `<form>` as their root
  element. ApplicationV2 renders a document sheet's frame **as** the form (`tag: "form"`), and a
  part's HTML is parsed detached — so the inner `<form>` really was created, every input's form
  owner was the inner form, and `FormDataExtended(outerForm)` collected nothing. The change event
  bubbled, the submit ran, and it submitted an empty object. Both roots are now `<div>`.
  This is why typing a faction did nothing; it is also why typing a Health value did nothing.
- **`alliances` was never passed to any board snapshot.** Four call sites each built their own
  snapshot and not one of them included it, so `relationOf` saw an empty map and every faction
  was an island. There is now one board builder, `engine/board.mjs#currentBoard`, and it fills in
  the alliance graph from the roster.

---

## [0.2.1] — 2026-08-14

### Fixed

- **Nothing on a Servant sheet could be used.** Three separate faults, each of which alone was
  enough to make the system untestable:
  - **There was no Normal Attack button.** `resolveAttack` had always accepted `abilityId: null`;
    nothing in the UI ever called it. The sheet now has one.
  - **Every ability was treated as an attack.** The targeting default handed a single-enemy spec
    to anything with no declaration of its own, so clicking a class skill — Mad Enhancement,
    Divinity — opened an enemy targeting session and then reported no legal targets.
    `classifyAbility` now separates the four kinds: an attack opens targeting, a **mode** toggles,
    an active skill resolves against its own spec, and a **passive is not a button at all**.
  - **The DataModel was silently discarding the fields that distinguish them.** `isMode`,
    `active`, `cannotDeactivate`, `slug`, `isAttackSkill` and `isSpell` were authored in YAML and
    compiled into the packs, but the schema never declared them, so Foundry dropped every one on
    load. A mode was indistinguishable from an attack, `system.active` was permanently
    `undefined`, and `hasSkill(actor, "riding")` could only ever match on the display name.
- **A Unit with no faction is neutral to everyone**, which is correct — but the sheet had no
  faction field, so a freshly imported Servant could never be given one and nothing on the board
  could target anything. The sheet now has a Faction input with an inline explanation, and
  "No legal targets" now names this cause when it is the cause.
- **`snapshot.range` projected the `{panels, targets}` schema object** where every consumer
  compares it against a distance. Comparing a number to an object is silently `false`, so any
  range check that fell back to the caster's own Range failed rather than erroring.
- **Riding's Active MOV Up applied at all times.** With `system.active` undefined, the collector's
  `?? true` fallback treated every mode as switched on.

### Added

- **[Chapter 45 — Implementation Status and Completion Plan](docs/45-implementation-status.md)**
  — an audit of all 44 specification chapters against the code, and a phased plan to finish it.
  It distinguishes **missing** from **stubbed** from **collected but unread**, because the last
  two resolve silently and look like they worked. Findings worth naming here:
  - The Combat Process runs three of its six steps; the **Injury Roll**, the **Counter** and the
    **AoE fan-out** are stubs — an area attack on seven units currently damages one of them.
  - `scheduler.fireEvent` reads `handler.intents`, which the `OnEvent` executor never writes, so
    every event handler contributes a log line and nothing else. Battle Continuation's revive is
    inert.
  - **`Aura` applies to the wrong unit**: it writes a modifier carrying `radius` and `relations`
    into its own owner's bag, and the pipeline ignores both fields.
  - **ZON is checked in two places and computed in none** — `outsideZon` and `zonDistance` are
    projected from actor fields no code writes.

### Changed

- **The changelog no longer gates a release.** `tools/release-notes.mjs` used to exit non-zero
  when it found no `## [x.y.z]` section, which made a heading a release blocker: the workflow
  reads the file at the tagged commit, a tag cannot be edited, so the fix required deleting and
  re-pushing the tag. It now falls back to the `## [Unreleased]` section, then to the commit
  subjects since the previous tag, then to a one-line placeholder — and never fails. The build
  still fails on lint, content and test failures; it no longer fails on prose.

---

## [0.2.0] — 2026-08-14

**Making the content actually run.** `0.1.0` shipped a rules engine and a compendium of content
that the engine collected and then ignored. Every entry here closes one of those gaps.

### Added

- **`module/rules/elements.mjs`** — the rule-element executor table. Thirty keys, each turning a
  data declaration on a compendium document into a contribution the engine consumes. Elements
  with no executor are surfaced in `contributions.unhandled` rather than dropped, because a rule
  element that silently does nothing is the single worst failure mode in a data-driven system.
- **`module/rules/registry.mjs`** — `EffectRegistry`, loaded from the `fgt.effects` pack at
  `setup`, so an ability's `applyEffects` phase can resolve `{id: defDwn}` to a real definition.
- **`module/rules/derived.mjs`** — `applyStatDeltas`, folding collected `StatDelta`, `MaxDelta`,
  `MovDelta`, `RangeDelta` and `RankShift` contributions into the actor's derived data. Mad
  Enhancement's `MOV +2, Range +1` now shows on the sheet and reaches the movement planner, not
  only a damage calculation.
- **`checkPlan(unit, check)`** — the bridge from `CheckModifier`, `TableOverride`, `AutoSucceed`
  and `RollAdjustment` contributions to the arguments an Evade or Luck Check actually takes.
  Mad Enhancement clause 6 is no longer a hard-coded effect id in the attack orchestrator.
- **`module/engine/turn-order.mjs`**, **`module/documents/combat.mjs`** — `FGTCombat` with the
  global turn counter, ◈-aware `turnsPerRound`, and tie-breaking rerolls.
- **`module/engine/scheduler-hooks.mjs`** — the scheduler bound to `combatTurnChange` and
  `combatRound`, guarded so only the active GM writes.
- **Content**: `Mad Enhancement` (all seven clauses), the `Def Dwn` effect family.
- **`module/rules/budget.mjs`** — the turn budget: four independent pools, the per-unit
  once-each limits, the prevention table, and the compulsion check. The unit-counting rule
  (D18.3) is implemented as stated: a Servant that moves and then uses an Active Skill has
  consumed **one** `servantMove`, and an Active Skill draws from the move pool (D18.2).
- **`module/engine/budget.mjs`** — the budget stored per faction on a Combat flag, spent through
  the GM proxy, with a `setBudget` operation whose authorizer refuses any write to a faction the
  caller does not control **or** whose turn it is not.
- **`TurnHUD`** — the panel from §18.9: pool pips, a per-unit move/attack/movement-left row, and
  the compulsion warnings, with **End Turn disabled while any compulsion is unmet** and the
  reason shown inline. Compulsions are turn-scoped constraints that can only be violated in
  retrospect, so they are displayed from the moment they apply rather than raised as an error
  after the fact.
- **`markTurn` intent** and the `turnState` fields it writes — `movedPanels`, `moveSegments`,
  `usedActiveSkill`, `mayMoveAgain`, `usedRidingAttack` — so Riding's two-segment move and
  Riding Attack's terminality are representable.
- **`legalPlacements` / `validate`** in the targeting resolver — one pure function behind all
  four targeting modes. Illegal placements are returned rather than filtered, because a player
  needs to see that a direction exists and why it cannot be chosen (D28.6).
- **`module/rules/preview.mjs`** — speculative damage. Two runs of the **real** pipeline, one
  with every die at the end that minimises damage and one at the end that maximises it, giving
  an exact range rather than an estimate. The bounds are not symmetric: `attackMinus` subtracts,
  so its maximum is the low end.
- **`TargetingLayer` and the preview panel** — the canvas interaction from Ch. 28. Mode A draws
  all four directions simultaneously, tinted by legality, and one click chooses; Mode B dims the
  reachable panels and previews on pointer-move; Mode C cycles legal units with Tab. Arrow keys,
  Enter, Escape and right-click all work. The layer draws and never decides — every panel it
  fills came from `legalPlacements`.
- Clicking an ability on a sheet now opens the targeting session instead of reading
  `game.user.targets`, which carries no shape, band or relation information. Foundry's target set
  remains the fallback when no canvas is available.
- **`module/rules/movement.mjs`** — the seven legality clauses, reachability over the Manhattan
  diamond (*"Units are not allowed to Move diagonally"*), and Riding's two segments. Clause 3
  says **through**, not *onto*: an allied panel is passable but not stoppable, and an enemy
  panel is neither, so passability and stoppability are separate predicates. `Slow` halves MOV
  rounding down rather than doubling step cost, per its text.
- **`module/engine/movement-hooks.mjs`** — `preMoveToken` rejects an illegal drag before
  anything is written, and `moveToken` records what it cost and spends the pool slot. The veto
  lives on the hook rather than on a movement cost function because a cost function can be
  bypassed by a direct `update()`. Forced movement — knockback, Gather — is displacement and is
  exempt from both.
- Declaring an attack now spends the budget and marks the unit, and the start of each faction's
  turn resets both. A non-damaging Noble Phantasm costs the Servant's attack, as the source
  states explicitly.

### Fixed

- **Rule elements were collected and never executed.** `snapshot.mjs` now runs
  `collectContributions` over every owned item and unsuppressed effect, so Divinity A produces
  its `+50` at stage 7 instead of nothing at all.
- **Stage 12 ignored dice-mode `DamageNegation`.** The defender's negation formulas are rolled
  by the orchestrator and consumed by the pipeline; Battle Continuation's doubled *dice* against
  a Noble Phantasm (not doubled *total*, per the per-Servant sheets) is honoured.
- **The immunity gate read only carried statuses.** An immunity granted by a rule element now
  blocks at exactly the same point as the equivalent status effect.
- **`heracles-nine-lives`** applied `Def Up` at magnitude −30. Def Dwn is a distinct family with
  its own stacking rule; the ability now applies `Def Dwn 30`.

### Corrected

- **`TableOverride` used `table:` for a check table.** Every other rule element uses `table:` to
  name a **rank table** from Appendix B, so the two collided and the validator rejected valid
  content with an unreadable message. `TableOverride` now takes **`forceTable:`**, the validator
  enforces the split in both directions, and a check-table name in the `table:` field produces a
  message that names the fix. Superseded reading: `- key: TableOverride, table: unfavourable`.

---

## [0.1.0] — 2026-08-14

**The first installable release.** Everything below `Documentation 0.2.1` describes the
specification this was built from; this entry describes the system itself.

### Added

**The rules engine, complete and tested.** Four layers with a strict dependency direction,
enforced by ESLint rather than convention:

- **L1 domain** (pure, no Foundry): the `Rank` value object with grade-major ordinals, the ◈
  operator with the published fraction table as data, the three distance metrics with the
  corrected `8R − 12` attack-range shape, and Appendix B's rank tables.
- **L2 rules** (pure, consumes snapshots): the 16-stage damage pipeline over a pre-rolled dice
  map, the eleven-step targeting resolver, Agility and Luck Checks, the data-grammar predicate
  evaluator, the document→snapshot projection, and the damage explainer.
- **L3 engine**: intents as the decide/write boundary, the seven-step effect applier, the
  Combat Process as a resumable reducer, the turn and round scheduler, and the write adapter.
- **Foundry layer**: the v14 manifest, `TypeDataModel` schemas for every actor and item
  subtype, document subclasses, ApplicationV2 sheets, and the bootstrap.

**The GM proxy socket.** Typed operations with request/response and timeouts, so a failed
application surfaces as a rejected promise rather than a silent no-op. Authorization refuses a
batch in which even one intent targets a unit the caller does not own.

**A working attack flow.** Open a Servant sheet, target a token, click an ability: the attack
resolves through the real Combat Process, the defender is prompted on the chat card, the Luck
Check ladder runs across both clients, and the card expands into the full stage-by-stage damage
breakdown. Process state lives on a message flag, so the ladder survives a reconnect and a match
can be replayed from its log.

**The content pipeline.** YAML under `packs/_source/` compiled to LevelDB packs, with a
validator that catches unknown effect ids, unparseable ranks and durations, unregistered
rule-element keys, refs that do not resolve, and one-sided mutual exclusions.

**Content:** 6 effects, 4 class-skill templates, and Heracles and Karna with their Noble
Phantasms.

**324 tests**, none of which require Foundry. They pin behaviour to the *documentation*: the
R = 4 attack-range diagram is asserted character for character, all six Mad Enhancement sheets
are checked against the rank table, and both worked examples from Chapter 13 are golden
fixtures.

### Known limitations

This release is honest about being early:

- **No canvas targeting preview.** Targets come from Foundry's own targeting (select a token,
  press `T`). The declarative targeting engine is complete and tested; only its preview layer
  is missing.
- **No turn HUD, action budgets or Delay.** The scheduler exists and is tested; nothing drives
  it from the interface yet.
- **Abilities do not yet apply their effect phases automatically.** Damage resolves; riders
  declared in an ability's `phases` do not.
- **Two Servants of twenty-nine.** The remaining twenty-seven are fully specified in Appendix D
  and not yet authored as YAML.
- **Not yet exercised in a live world.** Every Foundry API used here was verified against the
  v14.364 sources, and the manifest check confirms every declared path resolves — but this is
  the first build to be installed, and the interface layer has had no runtime testing.

---

## Documentation `0.2.1` — 2026-08-14

Two more answers from the game's author, both of which **correct readings `0.2.0` had reasoned
its way into** — plus a third correction found while implementing the pipeline against the
reference calculation supplied with the Q39 answer. Together they have the largest numerical
consequence of any release so far.

### Corrected

- **Crit-damage percentages scale the `Attack+` roll, and only that roll.** `0.2.0` placed
  `Crit DmUp`, `Crit DmDwn`, `Crit ResUp`, `Crit ResDwn` and `Over Crit` in the **stage-4
  bucket**, gated on `attack:crit`, so they multiplied the whole attack. They do not. They
  multiply the `5d10` at **stage 3**:

  ```
  crit:      total += 5d10 × max(0, 1 + critPct/100)
  non-crit:  total -= 5d10                              // never scaled
  ```

  `Crit DmUp +100%` is therefore worth about **27 points at stage 3** (which downstream
  multipliers then amplify), not a doubling of the finished number. On a Karna `4×` NP with
  `+40%` crit damage and a roll of 31, `0.2.0` produced 743 where the correct figure is 543.

  The author supplied the pre-`0.2.0` reference calculation to settle it, ending: *"35 was the
  5d10 of the crit damage; if this was duplicated the damage increase would be felt."*

  **If you implemented `predicate: ["attack:crit"]` `DamageModifier` rule elements for crit
  damage, delete them.**

  *Where:* Ch. 13 §13.2 (stage list) and §13.3 stage 3, which carries the superseded reading
  and a side-by-side numeric comparison. *Answered by:* Q39.

  **Our reasoning for the wrong answer, recorded.** We argued that a 27-point mean roll was too
  small for the game's many `Crit DmUp +100%` effects to be meaningful, so they *must* scale the
  attack. That inference was backwards: crits are a small consistent bonus, and crit-damage
  effects are a small bonus on a small bonus. Wanting a mechanic to matter is not evidence about
  what it does. This is the second time in three releases that a confident derivation lost to a
  direct answer — the first being the Range formula in `0.2.0`.

- **The `5d10` applies to Base Attack, before the ability multiplier.** Found while
  implementing the pipeline against the reference calculation the author supplied with the Q39
  answer. `0.2.0` ran the multiplier at stage 2 and added the roll at stage 3; the formula
  brackets it the other way:

  ```
  [(Base Attack ± 5d10) × (Skill/Spell/NP multiplier) ± … ] × …
  ```

  Only that placement reproduces the author's stated total. Their worked case is
  `[(200+35) × 4 × 2 + 100] = 1980`; our order gave 1,735.

  **Stages 2 and 3 have swapped.** Stage 2 is now *Crit*, stage 3 is *Ability multiplier*.
  Crit-damage effects therefore act at **stage 2** in Appendix A, not stage 3.

  Consequences compound with the Q39 fix, because the roll is now multiplied by the ability's
  multiplier as well:

  | | `0.2.0` | `0.2.1` |
  |---|---|---|
  | Worked example 2 (Karna's *Brahmastra Kundala*) | 1,076 | **1,151** |
  | Worked example 1 on a crit (Penthesilea) | 537 | **536** |
  | Karna `4×` NP, `+40%` crit damage, roll 31 | 743 | **673** |

  Worked example 1's headline figure of **409 is unchanged**, because its multiplier is 1.

  *Where:* Ch. 13 §13.2 (stage list), §13.3 stages 2 and 3, and both worked examples in §13.5
  and §13.6, fully retraced. Appendix A §A.1–A.2 and §A.9 stage column.

- **`Luck Check−` is `1d20+4`, not `1d20`.** The identical formulas in the `0.2.0` source were a
  **typo**. Everything `0.2.0` concluded from that identity is reversed:

  | `0.2.0` said | `0.2.1` |
  |---|---|
  | `Luck Boost` and `Luck Loss` are **inert** | Both are **live**, each worth a flat 4 |
  | The Luck comparison in `luckCheck()` is **cosmetic** | It is **load-bearing** |
  | Luck is a *budget*, not a *matchup* | Luck is **both** |

  Luck Checks are now exactly symmetric with Evade: `1d20` favourable, `1d20+4` unfavourable.
  High-Luck Servants — Drake (`EX`), Semiramis, Quetzalcoatl, Ozymandias (`A+`) — impose the
  penalty on every contest and never pay it, which makes them stronger in the reaction ladder
  than `0.2.0` assessed.

  *Where:* Ch. 14 §14.4, Appendix A §A.3 and §A.9, Appendix C §C.1 and §C.5.
  *Answered by:* Q40.

### Changed

- **Ability-stated conditional multipliers apply at stage 3**, inside the bracket, before the
  flat bonus — not in the stage-4 bucket. An ability that says *"deals 100% extra damage to
  units with `[Sky]`"* multiplies at stage 3; a **buff** that says *"damage dealt is increased
  by X%"* joins the bucket at stage 4. The dividing line is where the text lives — on the
  ability, or on an effect. Ch. 13 §13.3 stage 3.

### Open

- **Q49** — the reference calculation supplied with the Q39 answer reads
  `[(200+35) × 4 × 2 + 100] × (100+100+20−30)%`, and the second `+100` has no stated source once
  the `× 2` is accounted for as the `[Sky]` clause. We implement the clause as multiplying once,
  at stage 2, and have asked whether the bucket term is a separate bonus. Nothing in the engine
  changes either way, so this ships rather than blocks.

Q41–Q48 remain open, unchanged.

---

## Documentation `0.2.0` — 2026-08-13

The game's author returned an annotated copy of Chapter 41 answering **Q1–Q38**, supplied the
**Terrain Effects** document, and supplied **seventeen additional Servant sheets**. This release
applies all three.

It is a `MINOR` bump by the letter of SemVer — nothing in the architecture changed shape — but
it contains eight **corrections**, three of which (the Range geometry, Block, and the crit
roll's position in the damage pipeline) would invalidate an implementation built against
`0.1.0`. Read `Corrected` first.

### Corrected

- **The attack Range shape was wrong.** `0.1.0` derived the diagonal reduction as
  `d + s ≤ R + 1` from the rulebook's single stated case (*"at Range 3, the twelve corner
  panels are excluded"*). That formula reproduces R = 3 exactly and is wrong from R = 4 upward:
  it clips one ring too far inward, giving 57 panels at R = 4 where the correct count is 61,
  and 81 at R = 5 where the correct count is 93.

  The actual rule excludes **only the outer ring's corner region**:

  ```
  in range  ⟺  d ≤ R  and  not (d = R and s ≥ 2)
      where d = max(|Δi|, |Δj|)  and  s = min(|Δi|, |Δj|)
  ```

  Excluded panel count is `8R − 12` for R ≥ 3, and pure Chebyshev applies at R = 1 and R = 2.
  Panel counts: R1 → 9, R2 → 25, R3 → 37, R4 → 61, R5 → 93, R6 → 133.

  *Where:* Ch. 08 §8.2 (with R = 3 and R = 4 diagrams and the superseded reading recorded
  in place at §8.2), Ch. 28 §28.3 (`attackRangePanels`), and the test-count assertions in
  Ch. 28 §28.12.
  *Answered by:* Q7.

  **Why this matters beyond the numbers.** The `0.1.0` formula fit every piece of evidence
  available when it was written. It was still wrong. That is the argument for the Chapter 41
  process — asking rather than deriving — and it is why this entry is longer than the fix
  deserves.

- **Block is a flat 25% reduction, not a roll.** `0.1.0` modelled Block as a dice roll (a
  registry entry, `block`) subtracted from damage, and further assumed it was halved against
  Noble Phantasms. Both were wrong. Block reduces **Total Damage by a flat 25%**, it is
  **undiminished against Noble Phantasms**, `Block Up` adds percentage points, and the
  *Strengthen Block* Luck Check adds another 25 points rather than granting a second roll.

  The practical consequence is large: under the old model, blocking a 2,000-damage NP saved
  about 55 points; it now saves 500. Block becomes the strongest routine defensive action in
  the game, and `Pierce` and `Break` — which bypass it — rise correspondingly in value.

  *Where:* Ch. 12 §12.4 (`blockReduction`), Ch. 13 §13.2 and §13.3 stage 14, Appendix C §C.1.
  *Answered by:* Q1.

- **`Attack+` / `Attack−` are a flat `5d10`, applied at pipeline stage 3.** `0.1.0` treated
  crit damage percentages as multipliers of this roll. They are not: the roll is a flat
  `±5d10` on the base attack, and crit-damage percentages are ordinary **stage-4 bucket**
  entries gated on the `attack:crit` roll option.

  Both worked examples in Ch. 13 were fully retraced. Example 1 now yields **409** where
  `0.1.0` printed 473; example 2 now yields **1,076** where `0.1.0` printed 2,071. If you
  memorised either figure, discard it.

  *Where:* Ch. 13 §13.3 (stages 3 and 4) and the worked examples in §13.5 and §13.6,
  Appendix C §C.1. *Answered by:* Q1.

- **Servant Max Health has no variance roll.** `Health(S)` is unused. Two Servants of the same
  END rank and steps have **identical** Max Health, and setup variance is confined to Agility
  and Luck. This removes an entire source of pre-game variance the rulebook's phrasing implied.

  *Where:* Ch. 05 §5.6, Appendix B §B.1, Appendix C §C.2. *Answered by:* Q1.

- **Faction turn order is re-rolled every Round**, not once at setup. `1d100` per faction,
  highest first, GM last; ties are re-rolled **only among the tied factions and only for the
  contested positions**.

  *Where:* Ch. 19 §19.8, Ch. 25 §25.3 (`rollTurnOrder`, called from `beginRound` in §25.4),
  decision D25.3. *Answered by:* Q32.

- **The Dioscuri's linked death fires on *true* defeat**, after every revival effect has been
  exhausted — trigger `unitDefeated`, not `unitHealthZero` — and the effect on the survivor is
  `mode: ignoresRevival`. `0.1.0` had the twins dying to each other's *first* death, which
  would have made Battle Continuation and Guts useless on them.

  *Where:* Ch. 34 §34.4. *Answered by:* Q11.

- **`Kill Yourself` (Command Spell) bypasses revival.** *Where:* Ch. 17 §17.6, decision D17.7. *Answered by:*
  Q35.

- **Cross-level protection is case-by-case, not a general rule.** `0.1.0` proposed a single
  policy for whether passengers on a platform can be hit. The author's answer is that each
  platform states its own, so `0.2.0` replaces the rule with a four-axis `CrossLevelRules`
  model and a table covering the Hanging Gardens, the Golden Hind, the Storm Border, the
  Quetzalcoatlus and Ramesseum Tentyris.

  *Where:* Ch. 20 §20.7. *Answered by:* Q37.

### Answered

Q1–Q38 are resolved. Chapter 41 was restructured into **Part 1 — Answered** (condensed, each
with its resolution and where it is implemented) and **Part 2 — Open**. The eight answers that
changed the design are listed under `Corrected` above. Of the rest:

- **Every dice formula is now stated.** Appendix C contains no placeholders; `DiceRegistry
  .placeholders()` returns empty and the provisional-formulas banner is dormant. The registry
  remains settings-backed so that a future gap is a settings change, not a code change.
- **`Luck Check−` is identical to `Luck Check`.** The favourable/unfavourable distinction has
  no mechanical effect for Luck, which makes `Luck Boost` and `Luck Loss` **inert**. Both ship
  implemented and marked inert in Appendix A so they become live the instant the formulas
  diverge. Whether this is intended is now **Q40**.
- **Master setup values:** Base Health **250**; Max Agility `4+1d8`; Max Luck `8+1d12`. A
  Master is roughly one clean Servant hit from death, evades poorly, and contests Luck Checks
  respectably — which is exactly the profile that makes Overpower, ZON and Master protection
  load-bearing.
- Q17–Q19, Q21–Q23, Q25–Q28, Q30, Q31, Q33, Q34, Q36 and Q38 were **confirmed as already
  implemented**. No text changed.

### Added

- **Ch. 42 — Terrain.** The 21 terrain types (Burning, Waterside, Forest, Dead Zone, Poison
  Swamp, Thunderstorm, Eldritch, Snowfield, City, Indoors, Sunlight, Darkness, Lava, Frozen,
  Magnetic, Meadow, Underworld, Airspace, Universe, Labyrinth, Halloween) and the **directional
  overlap matrix** with its five verbs (`coexist`, `overwrite`, `extendExisting`, `replaceWith`,
  `cancel`). Overlap is directional: what happens when Fire meets Water is not what happens
  when Water meets Fire.

- **Ch. 43 — Bounded Fields.** A third area family, distinct from platforms (which are about
  *elevation*) and terrain (which is about *panel properties*). Six axes — footprint,
  membership, permeability, duration, escape, termination — covering ten fields across nine
  Servants. Includes the ordered NP tag scale, paid duration extension, `kind: schedule`
  phases, and the state-history ring buffer that Nursery Rhyme's rewind reads from.

- **Ch. 44 — Case Studies: The Expanded Roster.** Everything the seventeen new Servants
  demanded, grouped by mechanism rather than by Servant, with twelve numbered decisions
  (D44.1–D44.12).

- **Seventeen Servants** in Appendix D §D.15–D.32: Nursery Rhyme, Hassan of Serenity, Jack the
  Ripper, Yan Qing, Katō Danzō, Hundred-Faced Hassan, Medea, Achilles, Ozymandias, Medusa, Pale
  Rider, Anastasia & Viy, Quetzalcoatl, EMIYA, Proto Gil, Asterios, Raikou. Twenty-nine
  Servants total; §D.33 is the combined aggregate.

- **Twenty-six effects, statuses and resources** in Appendix A §A.17, and the effect-visibility
  model in §A.18. Notably: **no new debuffs were needed** — the debuff vocabulary catalogued in
  `0.1.0` turned out to be complete, and every addition is a buff, a status or a resource.

- **Day and night became a per-panel property.** `phaseAt(panel)` consults terrain first —
  `Indoors` yields neither, `Sunlight` forces Day, `Darkness` forces Night — and falls back to
  the Round's phase. Three Quetzalcoatl abilities and one of Ozymandias's create local Day.

- **New rank tables and table kinds** in Appendix B: `Divinity` (scaled, ±5 per step), the
  `Divine Core = 2 × Divinity` identity, `Independent Action` Sustainability, Achilles's
  `andreiasAmarantosByAttackerDivinity` (a threshold table whose *default* case is total
  immunity), Proto Gil's `enkiduByDivinity`, `masterBaseHealth`, and Magic Resistance's new
  `mode: dice`.

- **Twenty-two rule elements**, all general-purpose: `stance`, `weakPoint`, `Disguise`,
  `membership: pool`, `relationshipProxy`, `health: null`, `Resistance mode: dice`,
  `shieldScope`, `bleedThrough`, `reactionLock`, `requiresClearPath`, `requiresFacing`,
  `RollAdjustment`, `SwapPositions`, `FakeDefeat`, `OptionalCost` extended to Agility,
  `ResetCooldownGroup`, `AttackerPropertyTier`, `commandSpellCost`, `kind: schedule`,
  `deferredUntil`, `SustainabilityGain`.

- **Four script elements**, bringing the total to six: `nurseryRhyme.rewind`,
  `emiya.brokenPhantasm`, `paleRider.innocentWorld`, `achilles.heel`. Six scripts across ~202
  abilities is **3.0%**, against a 15% budget — the ratio held across a roster substantially
  more exotic than the one the architecture was designed against.

- **This changelog.**

### Changed

- Targeting gained **diagonal lines** (`allowDiagonal`), **bidirectional projection** (a line
  extending both ways from the caster on the 13×13 board and one way on the 25×25), and
  **diagonal length shortening** (Danzō's 1×5 becomes 1×4 on the diagonal).

- **Line of sight remains absent from the game.** Medusa's Mystic Eyes is the sole exception
  and is implemented as a per-ability `requiresClearPath` predicate rather than as a general
  LOS system, so the global rule stays intact and the exception stays visible.

- `Alignment.moral` is now an **open string** with a suggested enumeration rather than a closed
  enum. Anastasia's sheet reads *"Chaotic Summer"*.

- Presence Concealment is now a **parameterized template with per-Servant clause overrides**
  rather than one shared effect document. Hundred-Faced Hassan's sheet carries a ninth clause
  no other bearer has.

- `Sustainability: null` is a first-class value meaning *the clock does not exist for this
  unit*, not *a very large number*. Two of the new Servants have it.

- Ch. 19 §19.6 (the old two-paragraph terrain sketch) is **superseded** by Ch. 42 and marked
  as such in place rather than deleted.

### Validation

Adding seventeen Servants required **zero rank-table value changes** and **one** new table
kind. Asterios (B) and Raikou (EX) reproduce the Mad Enhancement table — derived months
earlier from Heracles and Penthesilea — exactly, including the Master drain floor. Medusa's
`Divinity E−`, the first sub-E rank in the corpus, reproduces from the Divinity scale without a
special case.

Four of the eight "mechanisms the twelve do not exercise" closed: `Dark`, `Charm`, `Petrify`
and `Drowning` now have content validating them end to end.

### Known risks

- **Katō Danzō's fake death is the only mechanic in the corpus that requires the system to
  lie to a client.** It is implemented as a GM-mediated shadow state with a `provisional: true`
  public log entry that is later **annotated, never rewritten**, a desync-detector exemption,
  and a per-world disable. It carries a `requiresGmComfort` flag. See Ch. 44 §44.1 and D44.2.

- **Jack the Ripper's Information Erasure is not automated.** It depends on the closed-info
  knowledge model, which is deferred past v1. Until then it posts a GM-facing reminder to chat
  — honest about being unautomated rather than silently doing nothing. It has no D44 number
  because it is a deferral, not a decision. See Ch. 44 §44.4.

### Open

Ten new questions, **Q39–Q48**: whether crit-damage percentages scale the whole attack or only
the `Attack+` roll (Q39); whether `Luck Check−`'s identity with `Luck Check` is intended (Q40);
what a "Dead panel" is (Q41); what `Style Change` is (Q42); whether day/night is evaluated at
the attacker's or the defender's panel now that phase is per-panel (Q43); whether the NP tag
scale is ordered as we assume (Q44); whether Nursery Rhyme's rewind restores *position* (Q45);
Hundred-Faced Hassan's bracketed alternatives (Q46); how much of Secret Poison should be hidden
(Q47); and whether Rule Breaker overrides absolute Independent Action (Q48).

---

## Documentation `0.1.0` — 2026-08-12

Initial design specification. Forty-one chapters and five appendices, written from the F/GT
rulebook, the Common Skills and Status Effects documents, the ◈-notation note, the General
Notes, and twelve reference Servant sheets.

### Added

**Part 0 — Orientation.** Ch. 00 (index and reading paths), Ch. 01 (scope of automation, seven
success criteria SC-1…SC-7, the four-layer architecture, and the case for replacing the
existing prototype), Ch. 02 (glossary).

**Part I — Domain model.** Ch. 03 (object graph, aggregate roots, the eight subsystems, and the
Snapshot/Intent boundary), Ch. 04 (units, facing, factions, attribute closure, multi-panel
units), Ch. 05 (rank grammar and ordinal-vs-step arithmetic), Ch. 06 (resources, derived
scalars, counters, health loss vs damage), Ch. 07 (the ◈ operator, `TickExpr`, absolute expiry
storage, cooldown rates, the scheduler), Ch. 08 (three distance metrics, Range shape derivation,
movement legality, knockback), Ch. 09 (**the targeting type system** — four orthogonal axes of
anchor × shape × selection × limits), Ch. 10–11 (effect taxonomy and the effect engine), Ch. 12
(the Combat Process state machine and the Luck Check contest ladder).

**Part II — Resolution.** Ch. 13 (the 16-stage damage pipeline as a pure function over a
pre-rolled roll map), Ch. 14 (checks and the dice registry), Ch. 15 (abilities), Ch. 16
(contracts, ZON, Sustainability, Cover, Overpower/Underpower), Ch. 17 (Command Spells as the
only pre-emption mechanism), Ch. 18 (action economy), Ch. 19 (environment), Ch. 20 (platforms
as scene levels).

**Part III — Foundry architecture, targeting Foundry VTT v14.** Ch. 21–22 (skeleton and
`TypeDataModel` schemas), Ch. 23 (derived-data pipeline), Ch. 24 (rule elements, predicates,
roll options, and a **closed script registry** — no `eval`), Ch. 25 (player-based `Combat`),
Ch. 26 (the GM proxy socket with typed operations, request/response and timeouts), Ch. 27 (the
message-chain reaction protocol), Ch. 28 (v14 grid shape generators), Ch. 29 (ApplicationV2
sheets), Ch. 30 (chat and audit).

**Part IV — Case studies and reference.** Ch. 31–36 (Heracles, Semiramis, Mannanán mac Lir, the
Dioscuri, Van Gogh, and the remaining seven), Ch. 37–40 (content pipeline, testing, migration,
roadmap), Ch. 41 (38 open questions), and Appendices A (126 effects), B (rank tables), C (dice
registry), D (twelve Servant data sheets), E (event reference).

### Notable decisions in `0.1.0`

- **Foundry v14, not v11.** This removed the prototype's Mass Edit module dependency for
  targeting (v14 ships grid shape generators) and provided Scene Levels for flying platforms.
- **Four layers with a strict dependency direction:** Domain (pure, no Foundry) → Rules (pure,
  consumes snapshots) → Orchestration (owns all writes) → Presentation.
- **Rules return `Intent[]`; they never write.** Documents are projected into plain
  `UnitSnapshot` / `BoardSnapshot` values at the boundary.
- **Additive vs multiplicative** in the damage pipeline was settled from the rulebook's own
  worked example, `(100 + 30 − 100)% = 30%`, and the phrase *"Total Damage"* was adopted as the
  textual marker dividing the stage-4 additive bucket from the stage-15 multiplicative one.
  The author confirmed both in `0.2.0`.
- **Kept from the prototype:** the GM proxy, player-based turns, step-per-message chat state,
  the damage-modifier bag. **Discarded:** FGO vocabulary, effects-as-Items, racy Region-based
  targeting, and additive-only modifier collection.

---

[0.2.12]: https://github.com/zarex97/FGT_FVTT_v2/releases/tag/v0.2.12
[0.2.11]: https://github.com/zarex97/FGT_FVTT_v2/releases/tag/v0.2.11
[0.2.10]: https://github.com/zarex97/FGT_FVTT_v2/releases/tag/v0.2.10
[0.2.9]: https://github.com/zarex97/FGT_FVTT_v2/releases/tag/v0.2.9
[0.2.8]: https://github.com/zarex97/FGT_FVTT_v2/releases/tag/v0.2.8
[0.2.7]: https://github.com/zarex97/FGT_FVTT_v2/releases/tag/v0.2.7
[0.2.6]: https://github.com/zarex97/FGT_FVTT_v2/releases/tag/v0.2.6
[0.2.4]: https://github.com/zarex97/FGT_FVTT_v2/releases/tag/v0.2.4
[0.2.3]: https://github.com/zarex97/FGT_FVTT_v2/releases/tag/v0.2.3
[0.2.1]: https://github.com/zarex97/FGT_FVTT_v2/releases/tag/v0.2.1
[0.2.0]: https://github.com/zarex97/FGT_FVTT_v2/releases/tag/v0.2.0
[0.1.0]: https://github.com/zarex97/FGT_FVTT_v2/releases/tag/v0.1.0
