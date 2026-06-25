# UC-06 — Handle API and connectivity failures

## Goal

Give actionable, non-misleading feedback when a request cannot complete.

## Failure mapping

| Condition | Expected state |
|---|---|
| HTTP 404 | User or repository not found |
| HTTP 403 with no remaining quota, or 429 | Rate limit, including reset time when available |
| Fetch/network failure | Connectivity feedback |
| Browser goes offline while loading | Immediate offline alert until the browser reports connectivity again |
| Other non-success HTTP | Generic API failure |
| Abort signal | No stale error rendered |

## Acceptance criteria

- Errors are classified in the API boundary.
- Error feedback is announced and offers a navigation path.
- Offline alerts appear during an active load as soon as the browser reports `offline` and disappear when it reports `online`.
- Failed pagination never renders partial totals or filters.
- A canceled request cannot overwrite a later route result.

## Tests

- `src/features/github-user/api/github-api.test.ts`
- `src/app/App.test.tsx`
- `cypress/e2e/main-flow.cy.ts`
