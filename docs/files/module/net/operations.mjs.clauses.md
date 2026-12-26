# File Clauses: module/net/operations.mjs

- F1 @ `*` : Every operation says who may ask and what is done.
  - count 27 `    authorize: `
  - count 27 `    execute: async`
- F2 @ `OPERATIONS` : A player cannot claim that a window's attack is due.
  - has `const { atWindow: _claimed, ...asked } = payload`
- F3 @ `authorizeIntents` : One Unit in the batch that the user does not own refuses it all.
  - test `test/unit/authorize.test.mjs` `refuses if any single intent in the batch is unauthorized`
- F4 @ `authorizeIntents` : The batch's form is checked before anybody's right.
  - before `validateIntents(intents)` `testUserPermission(user, "OWNER")`
- F5 @ `OPERATIONS` : A Counter is granted only while its Process stands on the counter rung.
  - has `if (state?.state !== "counter")`
- F6 @ `OPERATIONS` : `useSkill` hands on the Unit, the ability and the placement, and nothing else a payload may claim.
  - test `test/unit/authorize.test.mjs` `hands the use only what a player may choose: the actor, the ability and the placement`
- F7 @ `OPERATIONS` : A target area must carry its flag and be made of panels. Whatever else the data holds is created as sent.
  - has `!data.flags?.fgt?.transientTarget` `s.type !== "grid"` `createEmbeddedDocuments("Region", [payload.data])`
