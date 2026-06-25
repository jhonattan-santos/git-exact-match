export interface GithubUser {
  login: string
  name: string | null
  bio: string | null
  avatarUrl: string
  location: string | null
  followers: number
  following: number
  publicRepos: number
  profileUrl: string
}

export interface Repository {
  id: number
  name: string
  fullName: string
  description: string | null
  stars: number
  forks: number
  watchers: number
  openIssues: number
  language: string | null
  topics: string[]
  repositoryUrl: string
  homepage: string | null
  createdAt: string
  updatedAt: string
  defaultBranch: string
  isArchived: boolean
}

export type GithubApiErrorKind =
  | 'not-found'
  | 'rate-limit'
  | 'network'
  | 'http'
  | 'aborted'

export interface GithubUserApiResponse {
  login: string
  name: string | null
  bio: string | null
  avatar_url: string
  location: string | null
  followers: number
  following: number
  public_repos: number
  html_url: string
}

export interface RepositoryApiResponse {
  id: number
  name: string
  full_name: string
  description: string | null
  stargazers_count: number
  forks_count: number
  watchers_count: number
  open_issues_count: number
  language: string | null
  topics?: string[]
  html_url: string
  homepage: string | null
  created_at: string
  updated_at: string
  default_branch: string
  archived: boolean
}
