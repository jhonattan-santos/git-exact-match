# UC-03 — Filter and sort repositories

## Goal

Derive a predictable repository view without mutating the complete collection.

## Main flow

1. Filter by a case-insensitive name fragment and minimum stars.
2. Sort by name or stars, ascending or descending.
3. Use name as the stable tie-breaker for equal star counts.
4. Persist non-default criteria in `q`, `minStars`, and `sort`.
5. Reset the UI page when any criterion changes.

## Alternatives

- No matches produce a filtered-empty state without replacing the underlying collection.
- Invalid URL criteria fall back to safe defaults.

## Acceptance criteria

- Filtering and sorting return a new array.
- Clearing filters removes their query parameters.
- Shared URLs restore supported criteria.

## Tests

- `src/features/github-user/domain/repository-filters.test.ts`
- `src/app/App.test.tsx`
- `cypress/e2e/main-flow.cy.ts`
