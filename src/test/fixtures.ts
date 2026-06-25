import type { GithubUser, Repository } from '../features/github-user/api/github-api.types'

export const userFixture: GithubUser = {
  login: 'octocat',
  name: 'The Octocat',
  bio: 'Mascote e desenvolvedor.',
  avatarUrl: 'https://example.com/avatar.png',
  location: 'San Francisco',
  followers: 100,
  following: 20,
  publicRepos: 3,
  profileUrl: 'https://github.com/octocat',
}

export function repositoryFixture(overrides: Partial<Repository> = {}): Repository {
  return {
    id: 1,
    name: 'alpha',
    fullName: 'octocat/alpha',
    description: 'Primeiro projeto',
    stars: 10,
    forks: 2,
    watchers: 10,
    openIssues: 1,
    language: 'TypeScript',
    topics: ['react'],
    repositoryUrl: 'https://github.com/octocat/alpha',
    homepage: null,
    createdAt: '2020-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
    defaultBranch: 'main',
    isArchived: false,
    ...overrides,
  }
}

export function repositoryApiFixture(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    name: 'alpha',
    full_name: 'octocat/alpha',
    description: 'Primeiro projeto',
    stargazers_count: 10,
    forks_count: 2,
    watchers_count: 10,
    open_issues_count: 1,
    language: 'TypeScript',
    topics: ['react'],
    html_url: 'https://github.com/octocat/alpha',
    homepage: null,
    created_at: '2020-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
    default_branch: 'main',
    archived: false,
    ...overrides,
  }
}
