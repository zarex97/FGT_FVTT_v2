# File Clauses: module/data/regions.mjs

- F1 @ `TerrainBehavior` : A created area stays where it was made unless its sheet says otherwise.
  - has `followsSource: new fields.BooleanField({ initial: false })`
- F2 @ `TerrainBehavior` : The end is a Tick, not a count.
  - has `expiry: new fields.NumberField(`
- F3 @ `NPFieldBehavior` : Each field has an id, and that id is its ability's content id.
  - has `fieldId: new fields.StringField({ required: true, blank: false })`
  - read `sourceFieldId` in `module/data/misc.mjs`, which says so
- F4 @ `NPFieldBehavior` : A field drawn by hand stores its panels.
  - has `panels: new fields.ArrayField(`
