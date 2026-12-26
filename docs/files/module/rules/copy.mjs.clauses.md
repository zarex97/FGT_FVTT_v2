# File Clauses: module/rules/copy.mjs

- F1 @ `canCopy` : Each refusal has its reason.
  - run `[{ isNP: true }, { kind: "classSkill" }, { rank: "EX" }, { passive: true, hasPhases: true }, { hasPhases: true, copyable: { allowed: false, reason: "physical" } }, { hasPhases: true }].map((a) => canCopy(a).reason ?? "ok")` = `["notASkill", "classSkill", "rankEX", "notActive", "physical", "ok"]`
- F2 @ `effectivePhases` : A copy runs its source's phases, and one whose source is gone runs none.
  - run `[effectivePhases({ copiedFrom: "x" }, () => ({ phases: [1] })), effectivePhases({ copiedFrom: "x" }, () => null)]` = `[[1], []]`
