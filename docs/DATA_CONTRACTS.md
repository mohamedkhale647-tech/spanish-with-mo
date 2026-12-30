# Data Contracts
- D1 is truth; Firebase login only. No schema/rules/account/production-data change without separate approval.
- Real data only: empty database shows real zeros/empty states, never invented metrics.
- Without D1/Firebase connection: explicit state on screen; writes blocked with disabled + aria-disabled="true" + visible reason.
- Level summary aggregates real D1 counts by prefix (A1.1->A1, B1.1->B1); A1/A2/B1/B2 always render.
- Student sees only own level/group; teacher data never on student screen.

## Phase 0 real-API rule (2026-12-30)
- Every number/list/state shown comes from the real Worker/D1 API (or is
  labelled synthetic in Preview). API failure = honest error + retry,
  never a false zero/empty (D59); absent count key at zero defaults
  server-side. No fake progress, simulated persistence, or demo data
  presented as real; cuota stays demo until Mohamed decides policy.
- Privacy server-enforced: student own level/group/data only; assistant
  assigned groups only, never payments/sensitive data/roles; teacher data
  never reaches student screen or public/static URL.
