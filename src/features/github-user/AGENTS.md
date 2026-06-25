# GitHub user domain guidance

Read `docs/domains/github-user/README.md` and only the Use Cases affected by the requested change.

## Invariants

- Fetch public repositories from GitHub in batches of up to 100 until the complete collection is available.
- Reject partial repository collections; totals and filters must never imply completeness after a page failure.
- Display six filtered and sorted repositories per UI page and persist pages after the first in `page`.
- Reset UI pagination when filter or sort criteria change.
- Calculate total stars over the complete repository collection, not the visible UI page.
- Never mutate the original repository array when filtering or sorting.
- Cancel obsolete requests with `AbortController` and ignore aborted responses in the UI.
- Fetch repository details directly so a shared or refreshed detail URL remains functional.
- Preserve `q`, `minStars`, and `sort` URL contracts unless the impacted UC and compatibility notes are updated.

## Change routing

- API or mapping: update `api/*.test.ts` and UC-02, UC-05, or UC-06 as applicable.
- Validation/filter/pagination: update domain tests and UC-01, UC-03, or UC-04.
- Page, route, or feedback: update `App.test.tsx` and the corresponding Cypress journey when user-visible.

Run `npm run check:all` for any change that crosses API, route, or page boundaries.
