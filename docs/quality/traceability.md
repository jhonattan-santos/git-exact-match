# Behavior traceability

Update this matrix whenever a Use Case, contract, or test file changes responsibility.

| Use Case | Domain tests | Integration tests | E2E journey |
|---|---|---|---|
| UC-01 Search user | `username-validation.test.ts` | `App.test.tsx` search by button/Enter | Main flow |
| UC-02 View profile | `github-api.test.ts` pagination | `App.test.tsx` loading/success/offline cache | Main flow and mobile |
| UC-03 Filter/sort | `repository-filters.test.ts` | `App.test.tsx` URL criteria | Main flow filters |
| UC-04 UI pagination | — | `App.test.tsx` six per page | Add when pagination journey grows |
| UC-05 Repository details | `github-api.test.ts` mapping/errors | `App.test.tsx` direct route/offline cache | Details and refresh |
| UC-06 Failure handling | `github-api.test.ts` error kinds | `App.test.tsx` not-found/rate-limit/online status/offline cache | Not-found and network |

## Change rule

A behavior change is complete only when its UC acceptance criteria, implementation, applicable tests, and this matrix agree. Documentation-only wording changes do not require new tests unless they alter a contract or invariant.
