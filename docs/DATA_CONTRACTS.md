# Data Contracts
- D1 is truth; Firebase login only. No schema/rules/account/production-data change without separate approval.
- Real data only: empty database shows real zeros/empty states, never invented metrics.
- Without D1/Firebase connection: explicit state on screen; writes blocked with disabled + aria-disabled="true" + visible reason.
- Level summary aggregates real D1 counts by prefix (A1.1->A1, B1.1->B1); A1/A2/B1/B2 always render.
- Student sees only own level/group; teacher data never on student screen.
