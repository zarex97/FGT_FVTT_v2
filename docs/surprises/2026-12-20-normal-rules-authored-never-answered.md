---
id: 2026-12-20-normal-rules-authored-never-answered
found: live press
kind: producer-without-consumer
status: fixed
reviewed: false
---
**Expected:** the Normal sheets' clauses do what their files say: the Archer's Attack at a Range of 1 is halved, an
enemy's Contract of him takes two rolls, the Lancer's and Rider's line Noble Phantasms aim on a diagonal, an Evade of a
concealed Assassin's Attack is rolled at +4, an Attack inside its own Home Base deals +20%, and Escape is not offered to
a pair at home.

**Actual:** read in fgt2026 on 2026-12-20 (found while porting to Godot). The Archer's stage 4 took 129 to 193.5;
`rollsRequired` gave 1; both lines offered n, e, s and w; the Evade read "unfavourable table +4" and nothing of hers;
a Saber's Attack at home ran stage 4 with no contributor; and a Unit at home had `zones: []`.

**Cause:** at `053ebd6b`, six writers with no reader that agreed with them. `normal-close-combat-penalty.yml` gave
`atkDwn` a negative value, which the key negates again; `rollsRequired` read an unranked Skill as no Skill, where the
Skill's own file said the default was 2; the two lines stated `diagonalLength` without `directions: all`; Hidden
Strike's `CheckModifier` said `incoming` where the Evade asks the attacker for `imposed`; `homeBaseModifiers` gave E4
only to a caller that passed an opponent, and none did; nothing wrote a Unit's `zones`.

**Fix:** each writer or reader put right, and `environment.mjs#atHomeAgainst` asked by all three damage readers.
`test/unit/normal-live-leads.test.mjs`.
