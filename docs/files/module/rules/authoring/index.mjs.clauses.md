# File Clauses: module/rules/authoring/index.mjs

- F1 @ `describe` : An unknown word is null, not an error.
  - run `[describe("element", "noSuch"), describe("noSuch", "x")]` = `[null, null]`
- F2 @ `FAMILY_NAMES` : There are six families.
  - run `FAMILY_NAMES` = `["element", "phase", "requirement", "csRequirement", "timing", "field"]`
