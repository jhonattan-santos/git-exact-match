# UC-02 — View profile and complete repositories

## Goal

Present public profile information, total stars, and the complete repository collection for a route username.

## Main flow

1. Enter `/users/:username`.
2. Fetch the public user and repository pages with a shared abort signal.
3. Continue repository requests in batches of 100 until a short page is returned.
4. Calculate total stars over the complete collection.
5. Present profile data and the first UI page of repositories.

## Alternatives

- A user with no public repositories receives an explicit empty state.
- Any repository page failure rejects the complete collection and follows UC-06.
- If a previous complete result exists locally and the network cannot be reached, cached user data can be displayed with an explicit offline notice.

## Acceptance criteria

- Name, username, bio, location, avatar, followers, following, repository count, and stars are represented.
- Loading is visible while profile or repository collection is incomplete.
- The original repository collection remains available for derived operations.
- Cached data preserves the complete collection contract and is identified as offline data.

## Tests

- `src/features/github-user/api/github-api.test.ts`
- `src/app/App.test.tsx`
- `cypress/e2e/main-flow.cy.ts`
