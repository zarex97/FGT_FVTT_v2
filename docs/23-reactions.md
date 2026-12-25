# 23 — Reactions, counters and deadlines

## What it is

Combat is an interactive negotiation, not a roll. An attack triggers a ladder of reactions: the defender chooses how to respond, each choice opens new prompts for the other side, and the exchange continues until both have had their say. The defender may Evade or Block at the first rung, may answer a Luck Check, and may declare a Counter at the end. The attacker may contest every Luck Check the defender calls. Abilities usable "when Attacked" are offered at the same rung as Block and Evade, alongside them. A third party may interpose a protective ability if an ally is about to be hit. Counters may be redirected to a Master's Servant, and the chain may be limited to prevent infinite loops. When nobody answers within a deadline, a safe default is taken.

## Where it lives

| File | Role |
|---|---|
| `module/rules/reactions.mjs` | Filtering abilities usable as reactions, and allies that may protect others |
| `module/engine/press-gate.mjs` | The gate a press runs (`pressGate`), and the offers that ask it (`offerable`) |
| `module/rules/counter.mjs` | What answers a Counter and who may Counter a Counter |
| `module/rules/windows.mjs` | The timing window vocabulary and dispatch flags |
| `module/engine/auto-counter.mjs` | Queuing automatic counters and draining the queue |
| `module/engine/await-timeout.mjs` | The clock and the deadline on prompts |
| `module/rules/await-policy.mjs` | Policy table: what happens when the deadline passes |
| `module/rules/cover.mjs` | Servant Cover: taking a Noble Phantasm for the Master |
| `module/engine/combat-process.mjs` | The state machine — states, transitions, and rung table |
| `module/apps/prompt.mjs` | Rendering prompts, dispatching by kind |
| `module/apps/hud/pending-panel.mjs` | The "Pending decisions" panel showing what you are waiting for |

## How it works

### The reaction ladder

The Combat Process is an explicit state machine with 16 states and a transition table (`module/engine/combat-process.mjs:24-110`). The ladder runs symmetric and is two rungs deep on each side: if the defender Evades, the attacker gets two Luck Check rungs to make a lucky hit; if the attacker defends against that, the defender gets two to answer back. The sequence terminates in the "accept or escape" rung (`module/engine/combat-process.mjs:64-65`), and then the Counter rung at the end (`module/engine/combat-process.mjs:120`).

Each prompting state is listed in `PROMPTS` with a side (attacker or defender), a kind, and the options (`module/engine/combat-process.mjs:113-126`). `advance()` is a pure reducer over a `ProcessState` object (`module/engine/combat-process.mjs:129-138`). It takes a state and an event, applies the transition, and returns the new state—never writing and never awaiting, so the state can be stored in a chat message flag and resumed after a disconnect.

### Reactions at the first rung

The first prompt is the "react" rung, and it asks the defender how to meet the attack (`module/engine/combat-process.mjs:114`). The options are "nothing" (take the hit), "block", and "evade". Abilities the defender could use "when Attacked" are appended to this list, prefixed `ability:` so the ladder tells them from the standard three (`module/rules/reactions.mjs:186-188`).

`reactionAbilities` returns every ability whose timing window is `whenAttacked`, that is not on cooldown, has not been used this turn, is not negated, and meets its own requirements that can be answered by the unit alone—no target-dependent gates (`module/rules/reactions.mjs:84-86`, `module/rules/reactions.mjs:133-173`). The critical gate is at line 168: requirements like `stance` are checked before the ability is offered, so a player never sees an option that will be refused when pressed—the principle of Ch. 33, applied to reactions (`module/rules/reactions.mjs:160-169`).

The subject passed to the requirements filter must carry both the snapshot and the items, because the filter reads `system` off the items and `stance` off the snapshot (`module/rules/reactions.mjs:129-131`). The `windowSubject` function assembles this (`module/rules/reactions.mjs:129-131`).

**An effect's Evade penalty is its own rule, counted once** (#258). Slow's +2 and Blind's +3 are authored on their effects and reach the roll through the defender's check plan; `evadeModifiers` added them again by hand, so one Evade read *"Blind 3"* and *"blind 3"*, and Blind's Eye of the Mind and Clairvoyance exemptions never touched the second. Immobilize authors none and stays in the hand-written list (§46.4-SG).

**A Unit that cannot react has every rung closed** (#180). Pale Rider's Riding says *"cannot Evade, Block, or Counter"*, and he and the four Kagome Spirits author it as the granted ability `noReactions`. It was read only by `offeredReactions`, which drops reaction abilities, so the react rung still offered Block and Evade, and live Pale Rider Evaded Achilles. `GrantedAbility` now adds `evade`, `block` and `counter` to the Unit's `forbiddenReactions`, the list `defenderRefusals` stamps on the Process, the card filters and `process.advance` refuses. Test: `test/unit/no-reactions-rungs.test.mjs`.

### Ally reactions

EMIYA's Rho Aias is *"used when any allied Unit (including EMIYA) within a 3 panel area of EMIYA is about to be hit by a Noble Phantasm."* The projector is neither attacker nor defender—that breaks the two-sided assumption the ladder usually rests on. `allyReactions` scans all board units, filters by relation to the defender, distance to the defender (or to the attacker, for Kiritsugu's Lethal Gunfire Suppression), and the attack kind and rank (`module/rules/reactions.mjs:238-317`). Each matching ability is returned with its owner, because the ability does not belong to the Unit the Process is protecting. The offer appears appended to the defender's rung but carries the projector's name; it is answered by the GM or the projector's player (`module/rules/reactions.mjs:218-222`). Kiritsugu's Return Fire then asks his player for a Thaumaturgy Spell to cast first (`engine/attack.mjs#offerPreAttackSpell`); that question carried no `kind` until the test arena played it (Ch. 44, *The arena*), so no client could draw it and the offer always read as declined. `test/unit/kiritsugu-pre-shot-spell.test.mjs` plays the whole reaction: Heracles attacks Medea under his Decoy, she answers with Return Fire, and Player1 is asked. **Rho Aias is for the Noble Phantasm it answered** (`until combatPhaseEnd`, #208 reading 19): the barrier reaches the 3x3 around the protected Unit and the projector, few of whom are in the Process, so `attack.mjs#barriersOfThisPhase` takes it from every Unit the Phase did not name when the Phase ends, scoped to the Units that cast a reaction in it. Against a thrown weapon (`attack:thrownWeapon`, Gáe Bolg Alternative) its Health stops at 1 and the hit does nothing. **Rho Aias protects from the whole NP** (ruled 2026-10-16, #208): the NP's riders on a covered Unit wait for the barrier (`shield.mjs#ridersHeldBy`, `holdsRiders` on the `rhoAias` effect). If it holds they are dropped, and the card says *"Stun: blocked, Rho Aias holds"*; if the hit breaks it they land after the damage. Kept back, they shape nothing: a Def Dwn "first" does not raise the hit, and a held Instakill is not inflicted, so Gáe Bolg Alternative's damage runs into the barrier and stops at 1. A rider from a check the Unit fails is not held: Gate of Skye's Death is avoided by the Luck Check alone (#204 reading 15). An Attack Skill *categorized* as an NP is an NP to `againstKind: np` (Overedge), and an NP with no damage opens no attack, so Rho Aias is never offered against one.

### Counters and counter-chains

After the attack resolves and damage is dealt, the defender gets the counter rung (`module/engine/combat-process.mjs:120`). They may declare a Counter and choose what attack to answer with (`module/rules/counter.mjs:58-72`). The Normal Attack is always first and always free; everything else is any ability `classifyAbility` calls an Attack, plus every used Noble Phantasm, damaging or not (`rules/counter.mjs#answersACounter`). A non-damaging NP declared as a Counter pays its price and runs its phases with no Combat Process -- *"they technically aren't an attack in the sense that you wouldn't walk through the ladder"*, as the game's author put it -- and one that touches only its user need not catch the attacker (`counterMustCatchAttacker`, §46.4-CK).

Counter-chains are capped to prevent infinite loops. The setting `fgt.counterChain` is either `"strict"` (default) or `"collateral"`. In strict mode, no Counter begins as the product of a Counter—the ladder always ends with the counter rung. In collateral mode, a bystander caught by an area Counter keeps its own right to counter; its answer targets its own attacker, so the rule closes it one step later (`module/rules/counter.mjs:75-111`). The depth cap is a constant, not a setting (`module/rules/counter.mjs:18-27`).

The attacker must be within the defender's Range for a Counter, measured footprint to footprint (`geometry.mjs#inAttackRangeBetween`): a 3x3 Bašmu counters whatever any part of it reaches. Measured anchor to anchor, an attacker beside its far edge could not be countered (§46.4-BT).

A Counter aimed at a Master whose Servant is within 2 panels is redirected to that Servant instead, a retarget not a refusal—the Counter happens, against the Servant (`module/rules/counter.mjs:146-159`). The redirect searches for the nearest guard, so a Master flanked by two Servants has one answer rather than whichever the board listed first (`module/rules/counter.mjs:151-157`).

### Automatic counters and the queue

Mannanán's Fragarach counters on two provocations: being Attacked *or* being debuffed. The rule states both fire one counter, so provocations are collected into a set keyed by the pair (`module/engine/auto-counter.mjs:16-21`). Counters are full declarations, and opening one from inside the write path would re-enter the applier, so they are queued (`module/engine/auto-counter.mjs:3-27`). A provocation is held while its provoker still has a Process open against the bearer in the same Combat Phase, so Toole Fragarach's three hits or Dohatsu Tenshou's five instances owe one counter, after the last (#197 reading 11; `engine/attack.mjs#flushAutoCounters`). The queue is GM-side, in-memory, and drains at the end of the exchange—a provocation that has not drained by then is a bug; persisting it would turn it into a counter on a later turn (`module/engine/auto-counter.mjs:29-32`).

`provoke` records a provocation if the bearer has an auto-counter rule matching the cause (`module/engine/auto-counter.mjs:84-101`). The `pending` Map is keyed `bearerId:provokerId` so a second provocation between the same two units inside one exchange replaces nothing (`module/engine/auto-counter.mjs:45-52`). While the queue is draining, `isDraining()` returns true; new provocations are refused so a counter's own debuff rider does not provoke a counter from anybody standing in the same shoes (`module/engine/auto-counter.mjs:55-72`).

### Deadlines and timeouts

The timer runs on the GM client only; every client rendering a card would otherwise start its own, and the first to fire would advance the process while others were still counting—a race producing two answers to one prompt (`module/engine/await-timeout.mjs:14-19`). The deadline is stored on the message, not computed per client; two clients that computed it from their own clocks would disagree by the drift between them (`module/engine/await-timeout.mjs:32-34`). The Process the deadline is read from is the message's `fgt.process` flag, which is a **JSON string**; `await-timeout.mjs#policyForMessage` deserializes it (`combat-process.mjs#deserialize`, via `readProcessFlag`, accepting an already-parsed object and failing closed to no prompt, hence no timer, when the flag does not parse). Handing the raw string to `pendingPrompt` returned `null` for every card, so no reaction, Luck Check, Command Spell, Counter or facing prompt ever got a deadline or a countdown (#166). `test/unit/await-timeout.test.mjs` feeds it a serialized Counter-rung Process and guards that every `getFlag("fgt", "process")` reader in `module/` goes through a parser. **Each prompt has its own clock** (#256, §46.4-RW): the stamp is `fgt.promptClock`, `{key, at}`, keyed by `promptKey` (kind, rung, ladder length, who is asked), and a prompt not yet stamped has its whole time left. One stamp per card, set at its reaction, made a Counter reached after the damage step's Command Spell windows expire before it was drawn.

`policyFor` maps a prompt kind to a policy table entry: the default choice, the timeout in milliseconds, what happens on expiry (`default`, `gmDecides`, or `hold`), and whether the choice spends a resource (`module/rules/await-policy.mjs:55-64`). The one property every entry satisfies is **the timeout default is always the option that spends nothing**, and it is written in the ladder's own event names: the reaction default was `none` where the ladder says `nothing`, so an absent defender's prompt threw instead of taking the hit (#197). `test/unit/await-policy.test.mjs` holds every default against `legalEvents` for its rung (`module/rules/await-policy.mjs:11-15`). A player who was disconnected should never come back to find their Luck and Command Spells drained by auto-decisions (`module/engine/await-timeout.mjs:8-13`).

When the deadline passes, `applyExpiry` takes the default choice on behalf of the absent player, logged as a timeout rather than as a decision (`module/engine/await-timeout.mjs:125-145`). The GM can override this by clicking a "Decide for them" button, which is shown from the start rather than after the timeout—a GM who can see the table knows before the clock does that somebody has left (`module/engine/await-timeout.mjs:70-75`).

### When the player is away: `fgt.gmAnswerPolicy`

A world setting, because it says how a table is run, not how one War is fought (`engine/player-wait.mjs`).

- **`ask`**, the default: another connected owner is asked, else the GM, who answers by hand with no clock. A card's
  clock runs on. This is a table with a GM at the screen, and one GM staging a board alone.
- **`clock`**: the question belongs to **one** player, there or not. That is whoever last acted with the Unit (the
  War's `hands` flag, written by the War's GM), else its first owner in the user list: a Faction's members own all its
  Units, so ownership alone names no one. While they are away the clock stands and another runs, the War Rule
  `offlinePauseCap` (300 s, for one question in all). At the cap the answer that spends nothing is taken and a card
  says why: *"Cú Chulainn takes the hit: its player was offline for 5 minutes."* When they return the clock runs on, or
  the window is asked again. Every screen reads *"Waiting for Ana (offline)"*. No teammate answers for them, by a
  press either (`operations.mjs#refusedForAway`); the GM still may.

Under `clock` a Unit no player owns, or one the GM drives, is asked of the GM for 120 s and then declined on a card
(#357). A Luck Check in a window has the War's `interruptTimeout`, as on a card. A player who is there and lets a window's
clock run out is declined on a card too. A question with no "declined" (an opening choice, a copy's picks: `AskOptions.owed`) has no clock, is asked
again when closed, and falls to the GM when its player stays away to the cap, however long it
had been open.

`promptClock` on the card stores `{key, at, awayMs, awayAt}`. When the GM's own client was the one away, no answer
could reach it, so neither clock ran meanwhile and a prompt whose player is there has its whole time again. The GM's page starts the
clock of every card that waits when it loads (`await-timeout.mjs#attachAwaitTimeouts`), under `clock` only, by the clock it
is about to write: by the stored one an old card was over before the server had answered. A short break of the GM's
connection closes the windows others asked for, not the ones it asks its own GM. A press made
while no GM is connected is refused by name (*"Waiting for the GM Window. Nothing can be done while it is closed."*).

While a player is offline their teammates' cards show no buttons for the question, and the press is refused too.

The Command Spell interrupt and the declaration windows are **open offers**, not questions: nothing waits on one
player, so they keep their own clocks and no absence stops them.

A question on the GM's own screen raises the hook `fgtGMQuestion(question, open)` with its `kind`, its clock, whether
only a person can answer it, and a `publicTitle` that names no Unit and no ability. It has a row on the pending panel.

### Cover

When a Master caught in an AoE Noble Phantasm fails to Evade, its Servants get an Agility Check. If they succeed, they shove the Master out of the area. If they fail, the Master receives no damage or effects, and each Servant takes the blast at ×2 multiplier (or ×1.5 with two Servants, ×1.33 with three, so the **increase** is divided, not the damage) (`module/rules/cover.mjs:1-29`). The covering Servants must be the Master's own guards (`guardsOf`, so Pale Rider's Kagome Spirits stand in for him), within 2 panels, able to act, inside the area, and not defeated (`module/rules/cover.mjs:58-68`). A Servant covering its Master cannot Evade the same Noble Phantasm (`module/rules/cover.mjs:155-157`).

The shove is a Move to the nearest panel outside the area, not anywhere outside—ties broken by board order so two clients agree (`module/rules/cover.mjs:109-136`).

**Any effect that prevents Acting takes Block, Evade and Counter off the rung** (#247 readings 4, 17, 18). `forbiddenReactions` read only `ForbidReaction` contributions while `canAct` read `preventsAction`: Disable, Stun, Stop, Freeze and the rest refused the Counter and left Block and Evade. The projection adds all three for any effect that prevents Acting; `cannotAct` drops its own line.

**`aimedAt: chosenIfSelf`** (#249, Kawarimi). Attacked herself, the user picks the Unit her reaction is aimed at
(`chooseReactionTarget`, never herself); an ally Attacked, it is aimed at that ally. Kawarimi's swap is that
reaction's whole effect (Ch. 21).

**`whenFatallyHit`** (#249). Not at the rung: at the Damage Step's write, once the hit's total and every floor are
known, for an ability with `insteadOfDamage` (Kirihanasu, Ch. 30). Asked of the defender's owner privately.

## Invariants & edge cases

**A reaction ability can leave the reaction open** (#193 reading 8). An ability with `reactionFree: true` (Medea's Argos) resolves at the rung and the rung stays: the defender still chooses Do nothing, Block or Evade, and every reaction ability is withdrawn for that Attack, so Trofa cannot follow Argos. Without the flag (Trofa) the ability is the reaction. **What a free reaction made answerable is offered at once** (#243 reading 6): the rung's offers are decided at the declaration, so Kiritsugu's Scapegoat giving the Unit in peril its Decoy never added the shot that answers *"whenever a Unit inflicted with Decoy (Scapegoat) is Attacked"*. After a free reaction the offers are asked again and only those never offered on that rung are added (`attack.mjs#newlyOffered`, `reactionsOffered` on the state), so Trofa still cannot follow Argos. Scapegoat is free (reading 19): the attacked ally keeps its Block and Evade. **A reaction may land on a Unit its user picks** (`timing.aimedAt: chosen`, reading 5): Scapegoat asks its player for any legal target, the Unit in peril listed first, through `skill-use.mjs#legalSkillTargets`, the reader the use itself passes. **A reaction that attacks is offered once per Attack** (reading 8) and lands *before* the Attack it answers: an attacker it defeats loses that Attack on every Process still open (`loseAttackOfFallen`, reading 7), said on the board. **A rung with only "Do nothing" left on it asks nobody** (`combat-process.mjs#pendingPrompt`): the guard counted the standing rungs, never the ones left after `forbiddenReactions`, so it never fired, and the shot waited on its defender pressing the one button drawn.

**An offer passes the gate its press runs** (#244). A window, a reaction rung or a prompt offers only what its press would let through. Each built its own list and the press ran another gate, and the two disagreed at least eight times, four in Kiritsugu's audit alone: a window offered a Spell the category cap refused, the Counter rung offered a Counter the shot forbade, the unanswerable-rung guard counted buttons the card had filtered, and the free-Spell prompt listed Spells the use gate refused off-Turn. So `useSkill` and the attack preflight call `engine/press-gate.mjs#pressGate` (`canUseAbility` and the Turn's budget, on the path the press takes), and every offer filters through `offerable` with the context its press passes: a reaction that attacks is aimed at whom its sheet names, any other is judged as `useSkill` judges it, with no target; a billed window use (Monstrous Strength) is judged on what the Unit can answer alone (`selfOnly`, `SELF_REQUIREMENTS`) and asks again when it is billed, its refusal whispered to its owner in words. A Counter asks the same gate (`isCounter`). A Silenced Medea is no longer offered Trofa, nor a Skill-Sealed Kiritsugu his shot. What is left on a rung has one reader too, `combat-process.mjs#rungOptions`, which the prompt, the card, the timeout and the transition guard ask. `tools/check-offers.mjs` holds the next prompt to `offerable`, or to a `// fgt-offer-ok: <reason>` marker; `test/unit/offer-gate-244.test.mjs` drives each site through the refusals its press meets.

**An automatic counter and a cancellation are Acts** (#197). `flushAutoCounters` and `resolveNPCancellation` stamp `acted` on the Unit they declare for, as `runCounter` always did, so Holder Mode's token *"at the end of every Turn she Acts"* hears of a Fragarach Counter or a Fragarach cast on an enemy's Turn.

**A Unit that cannot act does not counter** (#197 Q1). `flushAutoCounters` skips a bearer with `canAct === false`, so a Stun that lands with the hit stops the counter that hit provoked: the counter is an Attack and an Act, and Stun forbids both. **What performing the counter earns does not need the hit** (#197 Q2). Its a (Def Dwn (C) on the DU) and b (S.Crit Up to her allies) ride the hit, and a Dodge skips them with the damage step. Its c (NP cooldown −⅓◈) is authored `when: afterProcess` and runs when the ladder closes, whatever it decided. A clock an `afterProcess` phase turns is a line on that Process's card, as a settle's is: Nemo's Quickfire fell 6 → 3 live with no line until 2026-10-23 (`runAfterProcessPhases`). So is one an `attackDeclared` or `evadeSucceeded` handler turns mid-ladder (Chiron's Clairvoyance and Eye of the Mind, #326): `attack.mjs#applyOnCard` finds the Process's card from its state (`processMessageOf`), and the Damage Step keeps the rows said before it (`effectsBeforeDamage`) instead of replacing them. Its d (+1 token) is a `resource` phase, paid at declaration by the caster pass.

**An Evade and a Block are Acts** (#195 reading 12). `advanceAttack` marks the defender `acted` once it takes the Evade or Block rung, so *"any Turn Raikou or any of her copies Acts"* charges for a copy that only dodged. This widens #190 reading 6 for Penthesilea, re-ruled the same way on 2026-10-19 (#194): pressed live, a Turn she only Evaded drained her Master 30. **Switching a mode on is an Act too** (ruled the same day): `toggleMode` marks the Unit `acted` when it switches a mode on while the War's clock runs, so Mad Enhancement switched on costs that Turn's 30 (pressed live, 243 → 213). Switching one off is not an Act. Every reader of `acted` was checked against the wider word: the multi-Servant tax, the Mist's reshape, `actedTurnEnd` and the field clauses all mean an Act; the stance gate reads only the Unit's own Turn.

1. **A reaction ability must meet all requirements to be offered.** Every requirement answerable from the unit alone is checked before the ability is offered (`module/rules/reactions.mjs:168-169`). Target-dependent gates like `targetHasEffect` cannot be judged and must not refuse—an unsatisfiable gate is not offered, it is silently skipped (`module/rules/reactions.mjs:64-68`).

2. **The reaction options are a single list, not a second set of buttons.** Block, Evade, and reaction abilities are all in `reactionOptions`, so a player sees them in one place (`module/rules/reactions.mjs:186-188`). A second set of buttons would be a second place to keep in step, and the first thing to fall out of step is the reason a button is disabled (`module/apps/hud/pending-panel.mjs:8-10`).

3. **A promoted ability is offered before its cost is known.** When a Counter is declared, the attacker picks the attack to counter with—offered disabled with its reason if they cannot pay for it, so they know the ability exists (`module/rules/counter.mjs:51-53`).

4. **Only self-answers are checked before offer.** Gates that need a target cannot be judged—`targetHasEffect` has no target at a window (`module/rules/reactions.mjs:64-68`). Gates answerable from the unit alone are in `SELF_REQUIREMENTS` (`module/rules/items.mjs`, where the use gate reads them too when an offer has no target yet, #244).

5. **A Master's Servant within 2 panels absorbs a Counter aimed at the Master.** The rule says within 2 panels; the redirect is the nearest one, so a Master flanked by two Servants has one answer rather than an arbitrary one (`module/rules/counter.mjs:151-157`).

6. **Every Luck Check rung carries a declined edge.** Luck is a finite resource spent whether or not the check succeeds; a player may rationally refuse (`module/engine/combat-process.mjs:35-38`).

7. **The counter rung has exactly two edges—counter or declined; no other outcome.** Both finish the process; Counters cannot be Countered again, so there is nothing after this rung either way (`module/engine/combat-process.mjs:86-90`).

8. **Auto-counters are queued, never resolved inside a write.** A Counter is a full declaration, and opening one from inside the write path re-enters the applier (`module/engine/applier.mjs:103-104`). The queue drains when the Process finishes, guarded by `isDraining()` so a counter's own debuff does not provoke another (`module/engine/auto-counter.mjs:55-72`).

## Traps and anti-patterns

**Not offering reaction abilities whose requirements cannot be judged.** `abilitiesAtWindow` filters on requirements answerable from the unit alone, because a gate needing a target (or an attack) has neither at a window and must not refuse for lack. Offered without this gate, a player would see an option that vanishes when pressed. `SELF_REQUIREMENTS` lists every gate that can be answered (`module/rules/reactions.mjs:72-76`). The gate is checked before the offer and a player never sees an unsatisfiable option (`module/rules/reactions.mjs:160-169`). **Only check gates answerable from the unit alone; skip the rest**.

**Building the reaction subject from loose fields instead of a snapshot.** `abilitiesAtWindow` reads `stance` off the subject, and `rules/stance.mjs#stanceOf` returns **null** without `stanceSpec`. A subject assembled as `{items, effects, turnState, roundState}` would answer `null === "dismounted"` and refuse every stance-gated ability before it could be offered—Achilles's Runner Comet at the only window his sheet gives it. The snapshot carries every field the filter needs (`module/rules/reactions.mjs:107-124`). **Use `windowSubject(snapshot, items)` to assemble the subject** (`module/engine/attack.mjs:5399`).

Fixing the site that found it fixed one site. `offeredReactions` and `offerNPCancellation` went on hand-building their subjects afterwards, each discarding a snapshot computed on the line immediately above, and the second failure mode is worse than the stance one because it is silent in the other direction: neither literal carried `roundState`, so `abilitiesAtWindow`'s `usedThisRound` read `[]` and **the `oncePerRound` and `sameRoundExclusive` half of the gate had never refused anything, at any window, ever**. Both also carried a raw turn record, so staleness never applied and a spent ability list suppressed a reaction Turns after the Turn that spent it. Measured live with a once-per-Round ability at `whenAttacked`: the hand-built subject offered it before its use, after its use and two Rounds later — three identical answers, because it could not see the record that decides; `windowSubject` offers, refuses, then offers again. `test/unit/window-subject.test.mjs` now holds `attack.mjs` against the shape as text, because these call sites live in `engine/` and need a world to run. **A gate that cannot see the field it gates on does not fail; it permits.**

**Offering attacker-side windows when there is no dispatcher.** Asterios's Monstrous Strength and Karna's Uncrowned Arms Mastership lived in the data, shipped as inert — authored, compiled, loaded, and unreachable. They had no implementation at all because every window in `reactions.mjs` describes a moment inside somebody else's Combat Process (`module/rules/reactions.mjs:35-48`). An ability whose text places it inside the attacker's own had nowhere to go. Both are now offered at `damageStep` and `combatPhaseStart` (`module/rules/windows.mjs:103-106`). **Offer attacker windows at their explicit rungs** (`module/engine/attack.mjs:5393-5401`). The defender has one too since #206: `defendingPhaseStart` is asked of each defender after the attacker's `combatPhaseStart`, once per Combat Phase, so Uncrowned Arms Mastership switches *"at the start of any Combat Phase"* Karna is attacked in (reading 4, `DEFENDING_PHASE_START_WINDOW` in `rules/windows.mjs`). EMIYA's Reinforcement is the second: `[combatPhaseStart, defendingPhaseStart]`, a Spell cast at either, and a buff that ends with the Phase (`duration: until combatPhaseEnd`, which the defender hears as it hears the attacker's, #208 readings 8 and 9). **Every window cast and every reaction is the engine's, so it says so:** `useSkill({atWindow: true})` at the reaction and the window cast, `resolveAttack({atWindow: true})` for a reaction that attacks, and the Noble Phantasm cancellation. The use gate (`canUseAbility`) refuses a window-only ability without it (`windowOnly`, Ch. 17), so the sheet and the bar cannot press one at any time.

**Queuing automatic counters from inside the write path.** A Counter is a full declaration and opening one from inside the write path re-enters the applier, breaking the single-write-choke-point rule. Mannanán's Fragarach counters on two provocations (attacked or debuffed), and both need to produce one counter when they fire inside one exchange. A queue collects provocations, guarded by `isDraining()` so the counter's own debuff rider does not queue another (`module/engine/auto-counter.mjs:3-27`). **Queue provocations, not resolved counters; drain at the end of the exchange**.

## Open questions

- **How are two clients guaranteed to agree on the shove destination?** `shoveDestination` finds the nearest panel outside the area via Chebyshev distance and breaks ties by board order (`module/rules/cover.mjs:109-136`), but the board order on two clients may differ if tokens were added/removed since the last sync. Worth an ADR or a test against a live game.

- **Resolved, and the two halves are in different places.** The offer is **computed** on the GM
  client -- the attack flow runs there (`resolveAttack`, Model B) and builds it from a fresh
  `boardSnapshot()` (`module/engine/attack.mjs:5644-5646`) -- but it is **presented at the defender's
  rung**, and the code says why: *"Offered at the defender's rung because the ladder prompts one side
  per rung; the option is labelled with the projector's name so whoever answers knows whose Health it
  is about to cost."* So the protector is not asked; the defender is asked whether to spend the
  protector's Health, with the protector named on the button.

- **Confirmed by construction.** The offer is built once, from one `boardSnapshot()` taken at the
  react rung (`module/engine/attack.mjs:5644`). Nothing re-reads the board between rungs, so a
  Familiar that widens a protector's reach *after* the offer was assembled cannot widen the offer, and
  one that leaves scope cannot withdraw it. That is a consequence of snapshotting rather than a
  defect -- the ladder is a negotiation over a fixed situation -- but it means a range that changes
  mid-exchange is not seen.

- **Confirmed live, and the scope is narrower than it sounds.** Six await situations exist, and
  **five of them decide on expiry**: `reaction` resolves to `none`; `luckCheck`, `commandSpell` and
  `counter` to `declined`; `facing` to `attacker`. Only `gmRuling` carries
  `onExpiry: "gmDecides"`, and it alone returns `{decided: false, escalate: true}`. So an unanswered
  prompt never hangs the ladder in ordinary play -- the one situation that stays open is the one
  whose entire purpose is to require a human.

### A reaction's gates include its group (#204)

`abilityOffCooldown` is among the requirements a reaction checks against its owner alone, with the ability itself
so a gate on its own group leaves itself out. Brahmastra's card offered a Wisdom copy while the other copy cooled.

### A reaction ability answers the reaction rung only (#204 §46.4-LO)

Ruled 2026-10-14: Eye of the Mind (False), Trofa and every other reaction ability answer where Block and Evade do, and
not after a failed Evade. `combat-process.mjs#pendingPrompt` lists `s.reactionAbilities` on the `react` rung alone; the
escape rung had listed them in its options, as `ability:` events its transitions refuse.

**An ally's reaction passes the same gates as the defender's own** (#208 §46.4-MR). `rules/reactions.mjs#selfGatesPass`
(requirements, `lastUsedTick`) serves `abilitiesAtWindow` and `allyReactions`. A refusal at press is whispered to the owner
and the GM in the words of `FGT.Skill.Reason.*` (`attack.mjs#tellReactionRefused`).

**Substitution: summons in the defender's place** (#323 readings 6, 7). Offered only against an Attack aimed at Prelati's
Spellbook (`reactsToAimedObject`), the offer asked again once the attacker aims. Its press pays one named ability's full
clock (the Horrors' counts the Horrors it summons), Moves its user up to 4 off his panel, places 1d4 Horrors round the
panel he left, one on it (`summoning.mjs#placeSummonsAround`), and rebinds the Process to that Horror with every rung
closed (`attack.mjs#rebindDefender`).
