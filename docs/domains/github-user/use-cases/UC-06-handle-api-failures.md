# UC-06 — Handle API and connectivity failures

## Goal

Give actionable, non-misleading feedback when a request cannot complete.

## Failure mapping

| Condition | Expected state |
|---|---|
| HTTP 404 | User or repository not found |
| HTTP 403 with no remaining quota, or 429 | Rate limit, including reset time when available |
| Fetch/network failure with cached complete user data | Offline cached profile, repositories, or repository detail |
| Fetch/network failure without cached complete user data | Connectivity feedback |
| Browser connectivity changes | Global online/offline status in the header |
| Other non-success HTTP | Generic API failure |
| Abort signal | No stale error rendered |

## Acceptance criteria

- Errors are classified in the API boundary.
- Error feedback is announced and offers a navigation path.
- The header reflects browser online/offline status changes.
- Cached offline data is announced and never comes from a partial repository collection.
- Failed pagination never renders partial totals or filters.
- A canceled request cannot overwrite a later route result.

## Tests

- `src/features/github-user/api/github-api.test.ts`
- `src/app/App.test.tsx`
- `cypress/e2e/main-flow.cy.ts`
