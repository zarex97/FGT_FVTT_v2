# File Clauses: module/domain/revisions.mjs

- F1 @ `effectiveRevision` : The War's pick wins over the sheet's own text.
  - run `[effectiveRevision("classic", "revised"), effectiveRevision("revised", "classic")]` = `["revised", "classic"]`
- F2 @ `effectiveRevision` : As printed asks the sheet, and a sheet that says nothing prints Classic.
  - run `[effectiveRevision("revised", "asPrinted"), effectiveRevision(null, "asPrinted"), effectiveRevision(null, undefined)]` = `["revised", "classic", "revised"]`
- F3 @ `revisionOf` : An ability that is not one of the three has no revision.
  - run `[revisionOf({ slug: "riding" }, {}), revisionOf({ slug: "divinity" }, { divinity: "classic" })]` = `[null, "classic"]`
