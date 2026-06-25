# Domain: GitHub user discovery

## Purpose

Allow a visitor to find a public GitHub user, understand the profile, explore the complete public repository collection, and open repository details through shareable routes.

## Boundaries

- Owns username validation, GitHub API mapping, repository collection, totals, filters, sorting, UI pagination, profile presentation, and repository details.
- Does not own authentication, private repositories, persistent cache, GitHub tokens, or AWS hosting.

## Language

- **API page:** one GitHub request containing at most 100 repositories.
- **Complete collection:** all successfully fetched public repositories for a user.
- **Cached user data:** a previously fetched complete profile and repository collection stored in browser IndexedDB.
- **UI page:** six repositories derived from the filtered and sorted complete collection.
- **Total stars:** sum of `stargazers_count` over the complete collection.

## Use Cases

| ID | Capability |
|---|---|
| [UC-01](use-cases/UC-01-search-user.md) | Search a public user |
| [UC-02](use-cases/UC-02-view-profile.md) | View profile and complete repositories |
| [UC-03](use-cases/UC-03-filter-sort-repositories.md) | Filter and sort repositories |
| [UC-04](use-cases/UC-04-paginate-repositories.md) | Navigate repository UI pages |
| [UC-05](use-cases/UC-05-view-repository.md) | View repository details |
| [UC-06](use-cases/UC-06-handle-api-failures.md) | Handle API and connectivity failures |

## Cross-cutting invariants

- User-controlled route values are encoded before API calls and navigation.
- Stale or aborted responses never replace current route data.
- Partial repository collections are not presented as complete.
- Cached user data is written only after the complete repository collection is available.
- Empty and error states remain distinguishable and announced accessibly.
