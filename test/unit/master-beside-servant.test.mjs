/**
 * @file A Master directly next to its Servant has MOV +1 (#423), in an Advanced War as in a Normal one.
 * @see char_orig_sheets/extra docs/Normal Great Holy Grail War.md (Rules - Relationships), docs/32-relationships.md
 *
 * Read on the live board of fgt2026 on 2026-12-20: MOV 2 beside and 2 apart. Nothing read the rule.
 */

import { describe, it, expect, beforeAll } from "vitest";
import { withSubjects, prepareSubjects } from "../helpers/subject.mjs";
import { remainingMovement } from "../../module/rules/movement.mjs";

beforeAll(prepareSubjects, 120_000);

const MASTER = "besideMaster0001";
const SERVANT = "besideServant001";

/** The Master's MOV with the Servant on `at`, and the panels it may still Move. */
const mov = (at, { state = {}, ruleset = "normal", more = [] } = {}) => withSubjects([
  { from: "master-normal", id: MASTER, state: { factionId: "A" }, panel: { i: 5, j: 5 } },
  { from: "normal-saber", id: SERVANT, state: { factionId: "A", masterId: MASTER, ...state }, panel: at },
  ...more,
], ({ unit }) => [unit(MASTER).mov, remainingMovement(unit(MASTER)), unit(SERVANT).mov], { settings: { ruleset } });

describe("a Master beside its Servant (#423)", () => {
  it("has one more MOV on any of the eight panels around it, and may Move that far", async () => {
    const apart = await mov({ i: 5, j: 7 });
    expect(await mov({ i: 5, j: 6 })).toEqual([apart[0] + 1, apart[1] + 1, apart[2]]);
    expect(await mov({ i: 6, j: 6 })).toEqual([apart[0] + 1, apart[1] + 1, apart[2]]);
  });

  it("has it once, however many of its Servants stand there", async () => {
    const one = await mov({ i: 5, j: 6 });
    const two = await mov({ i: 5, j: 6 }, { more: [
      { from: "normal-lancer", id: "besideServant002", state: { factionId: "A", masterId: MASTER }, panel: { i: 4, j: 5 } },
    ] });
    expect(two).toEqual(one);
  });

  it("has it in an Advanced War too", async () => {
    const apart = await mov({ i: 5, j: 7 }, { ruleset: "advanced" });
    expect((await mov({ i: 5, j: 6 }, { ruleset: "advanced" }))[0]).toBe(apart[0] + 1);
  });

  it("is had by whoever holds the Contract, a Servant among them, and not by the Servant held", async () => {
    const held = (j) => withSubjects([
      { from: "medea", id: "besideMedea00001", state: { factionId: "A" }, panel: { i: 5, j: 5 } },
      { from: "normal-saber", id: SERVANT, state: { factionId: "A", masterId: "besideMedea00001" }, panel: { i: 5, j } },
    ], ({ unit }) => [unit("besideMedea00001").mov, unit(SERVANT).mov]);
    const [apart, beside] = [await held(8), await held(6)];
    expect(beside).toEqual([apart[0] + 1, apart[1]]);
  });

  it("has nothing from another Master's Servant or from a fallen one", async () => {
    const apart = await mov({ i: 5, j: 7 });
    expect(await mov({ i: 5, j: 6 }, { state: { masterId: "someoneElse00001" } })).toEqual(apart);
    expect(await mov({ i: 5, j: 6 }, { state: { defeated: true } })).toEqual(apart);
  });
});
