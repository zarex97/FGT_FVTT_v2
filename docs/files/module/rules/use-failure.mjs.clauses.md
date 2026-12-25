# File Clauses: module/rules/use-failure.mjs

- F1 @ `failureFor` : The highest chance that names the ability wins.
  - run `failureFor({ id: "i", contentId: "x" }, { useFailures: [{ of: ["x"], chance: 10, source: "A" }, { of: ["x"], chance: 30, then: "endActions", source: "B" }, { of: ["y"], chance: 90 }] }, [])` = `{ chance: 30, then: "endActions", source: "B" }`
- F2 @ `failureFor` : `self` means the ability the rule stands on.
  - run `failureFor({ id: "i" }, { useFailures: [{ of: ["self"], ownerAbilityId: "other", chance: 50 }] }, [])` = `null`
