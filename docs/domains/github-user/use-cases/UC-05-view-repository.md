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

## Acceptance criteria

- Direct navigation and browser refresh do not depend on prior page state.
- External destinations are distinguishable and safely opened.
- A route back to the profile remains available.

## Tests

- `src/features/github-user/api/github-api.test.ts`
- `src/app/App.test.tsx`
- `cypress/e2e/main-flow.cy.ts`
