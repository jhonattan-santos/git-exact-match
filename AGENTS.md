# Repository guidance

## Purpose and sources of truth

- Build and maintain the Git Exact Match React SPA.
- Read `DECISIONS.md` before changing architecture or infrastructure.
- Read `docs/architecture/aws-static-hosting.md` and `infra/README.md` before changing AWS resources or deployment automation.
- Read `docs/domains/<domain>/README.md` and the impacted Use Cases before changing behavior.
- Treat tests and `docs/quality/traceability.md` as the executable map of expected behavior.

## Working rules

1. Inspect `git status` before editing and preserve unrelated user changes.
2. Keep product code organized by feature under `src/features`.
3. Keep domain rules pure and immutable; keep HTTP concerns inside `api` and lifecycle concerns inside hooks.
4. Update the impacted Use Case, tests, and traceability matrix when externally observable behavior changes.
5. Use semantic, focused commits. Never use `git add .`; stage only the files belonging to one concern.
6. Never commit credentials, tokens, AWS access keys, `.env.local`, or generated cloud state.
7. Use GitHub OIDC and least-privilege IAM roles for AWS automation; do not add long-lived AWS secrets.
8. Ask before introducing external visual assets. Record the source and license when an asset is approved.
9. Do not commit, push, merge, deploy, or mutate cloud resources unless the user explicitly requests that action.

## Required validation

- Documentation-only change: `npm run lint` when code/config is touched; otherwise verify links and Markdown structure.
- Domain or component change: `npm run check`.
- Routing, responsive UI, API integration, or user journey change: `npm run check:all`.
- Dependency change: run `npm audit` and include the lockfile.
- Infrastructure change: validate YAML and CloudFormation templates, run `npm run check`, and document any command that could not run without an authenticated AWS account.

Do not report completion when a required check failed or was skipped. State the command and reason instead.

## Product invariants

- The frontend contains no GitHub or AWS secret.
- Direct refresh works for search, user results, and repository details routes.
- Loading, not-found, rate-limit, network, empty, and filtered-empty states remain explicit and accessible.
- Inputs retain real labels; feedback remains announced; keyboard focus remains visible.
- The GitHub repository collection is complete before totals, filtering, sorting, or UI pagination are derived.

## Definition of Done

- Acceptance criteria of every impacted UC pass.
- Types, lint, unit/integration tests, build, and applicable E2E tests pass.
- No unrelated files or generated artifacts are included.
- Architecture, README, and decisions are updated when their contracts change.
