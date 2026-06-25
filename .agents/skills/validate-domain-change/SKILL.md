---
name: validate-domain-change
description: Validate Git Exact Match changes against domain Use Cases, invariants, traceability, and quality gates. Use when adding, fixing, refactoring, or reviewing behavior under src/features, application routes, API mappings, filters, pagination, feedback states, or tests.
---

# Validate Domain Change

## Workflow

1. Inspect `git status` and preserve unrelated changes.
2. Identify the impacted domain from the changed paths. For `src/features/github-user`, read `docs/domains/github-user/README.md`.
3. Read only the impacted Use Cases and `docs/quality/traceability.md`.
4. List the acceptance criteria and invariants that the change must preserve before editing.
5. Update implementation, tests, Use Cases, and traceability together when observable behavior changes.
6. Run targeted tests first, then select the required gate:
   - Code/domain/component: `npm run check`.
   - Route, API integration, responsive UI, or journey: `npm run check:all`.
7. Review the final diff for secrets, generated artifacts, unrelated files, and undocumented contract changes.
8. Report impacted UCs, checks run, results, and any residual risk.

## Rules

- Follow root and nearest nested `AGENTS.md` instructions.
- Do not weaken or delete a test merely to make a change pass.
- Do not claim a UC is covered without a traceable automated test or an explicit documented gap.
- Do not accept partial GitHub repository data as a complete result.
- Do not commit, push, merge, deploy, or mutate cloud resources unless explicitly requested.
- Use [references/use-case-template.md](references/use-case-template.md) when a new UC is required.

## Completion report

Return a compact report containing:

- Domain and impacted UC IDs.
- Behavior added, changed, or preserved.
- Test and documentation files updated.
- Commands executed with pass/fail status.
- Unverified scenarios or follow-up work.
