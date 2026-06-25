# UC-05 — View repository details

## Goal

Open public repository details through a canonical, refresh-safe route.

## Main flow

1. Enter `/users/:username/repos/:repository` from a card or direct URL.
2. Fetch the repository directly from the GitHub API.
3. Present description, language, stars, forks, watchers, issues, dates, branch, topics, and external links.

## Alternatives

- Missing repository follows the not-found branch of UC-06.
- Missing optional description, language, homepage, or topics receives a safe representation.
- If the repository exists in cached complete user data and the network cannot be reached, cached repository details can be displayed with an explicit offline notice.

## Acceptance criteria

- Direct navigation and browser refresh do not depend on prior page state.
- External destinations are distinguishable and safely opened.
- A route back to the profile remains available.
- Cached repository details are identified as offline data and come from a previously complete user repository collection.

## Tests

- `src/features/github-user/api/github-api.test.ts`
- `src/app/App.test.tsx`
- `cypress/e2e/main-flow.cy.ts`
