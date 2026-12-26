# File Clauses: module/apps/canvas/target-region.mjs

- F1 @ `showArea` : All see it while it is there.
  - has `CONST.REGION_VISIBILITY?.ALWAYS ?? 2`
- F2 @ `sweepTransientRegions` : Only marked Regions go.
  - has `r.getFlag("fgt", TRANSIENT_FLAG)`
