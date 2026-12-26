---
file: module/rules/authoring/timing.mjs
sha: d64425bf1ae70328
runs: pure (layer rules)
---
# module/rules/authoring/timing.mjs

The timing windows as the editor offers them, and the seven fields that narrow one.

## Does

The windows come from `module/rules/windows.mjs`, so picker and engine cannot differ. Each says whether anything offers it at its
moment (`dispatched`).

## Holds

- `TIMING_DESCRIPTORS`, `TIMING_IDS`.
- `AGAINST_FIELDS` : `againstKind`, `againstRank`, `requiresAoE`, `radius`, `radiusTo`, `requiresDefenderEffect`, `aimedAt`.

## Connects

- import module/rules/windows.mjs : the windows
- import module/rules/authoring/contract.mjs : `describeTable`
