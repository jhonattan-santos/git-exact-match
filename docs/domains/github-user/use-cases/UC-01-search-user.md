# UC-01 — Search a public user

## Goal

Navigate from the initial search to the canonical user results route.

## Preconditions and input

- The visitor is on `/`.
- Input is a public GitHub username candidate.

## Main flow

1. The visitor enters a username and submits by button or Enter.
2. The application trims and validates the value.
3. The application navigates to `/users/:username`.

## Alternatives

- Empty or syntactically invalid input remains on the page and exposes a linked, accessible validation message.

## Acceptance criteria

- Valid usernames support letters, numbers, and allowed hyphens within the documented length.
- Button and Enter submission are equivalent.
- No API request is made before client validation succeeds.

## Tests

- `src/features/github-user/domain/username-validation.test.ts`
- `src/app/App.test.tsx`
- `cypress/e2e/main-flow.cy.ts`
