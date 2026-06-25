import type {
  GithubApiErrorKind,
  GithubUser,
  GithubUserApiResponse,
  Repository,
  RepositoryApiResponse,
} from './github-api.types'

const API_URL = 'https://api.github.com'
const PER_PAGE = 100

export class GithubApiError extends Error {
  readonly kind: GithubApiErrorKind
  readonly status?: number
  readonly retryAt?: Date

  constructor(
    kind: GithubApiErrorKind,
    message: string,
    status?: number,
    retryAt?: Date,
  ) {
    super(message)
    this.name = 'GithubApiError'
    this.kind = kind
    this.status = status
    this.retryAt = retryAt
  }
}

const headers = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
}

async function request<T>(path: string, signal: AbortSignal): Promise<T> {
  try {
    const response = await fetch(`${API_URL}${path}`, { headers, signal })

    if (!response.ok) {
      const remaining = response.headers.get('x-ratelimit-remaining')
      const reset = response.headers.get('x-ratelimit-reset')

      if (response.status === 404) {
        throw new GithubApiError('not-found', 'Recurso não encontrado.', 404)
      }

      if (response.status === 429 || (response.status === 403 && remaining === '0')) {
        const retryAt = reset ? new Date(Number(reset) * 1000) : undefined
        throw new GithubApiError(
          'rate-limit',
          'O limite de consultas da API foi atingido.',
          response.status,
          retryAt,
        )
      }

      throw new GithubApiError(
        'http',
        `A API respondeu com o status ${response.status}.`,
        response.status,
      )
    }

    return (await response.json()) as T
  } catch (error) {
    if (error instanceof GithubApiError) throw error
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new GithubApiError('aborted', 'Consulta cancelada.')
    }
    throw new GithubApiError('network', 'Não foi possível conectar à API do GitHub.')
  }
}

function mapUser(user: GithubUserApiResponse): GithubUser {
  return {
    login: user.login,
    name: user.name,
    bio: user.bio,
    avatarUrl: user.avatar_url,
    location: user.location,
    followers: user.followers,
    following: user.following,
    publicRepos: user.public_repos,
    profileUrl: user.html_url,
  }
}

function mapRepository(repository: RepositoryApiResponse): Repository {
  return {
    id: repository.id,
    name: repository.name,
    fullName: repository.full_name,
    description: repository.description,
    stars: repository.stargazers_count,
    forks: repository.forks_count,
    watchers: repository.watchers_count,
    openIssues: repository.open_issues_count,
    language: repository.language,
    topics: repository.topics ?? [],
    repositoryUrl: repository.html_url,
    homepage: repository.homepage,
    createdAt: repository.created_at,
    updatedAt: repository.updated_at,
    defaultBranch: repository.default_branch,
    isArchived: repository.archived,
  }
}

export async function getUser(username: string, signal: AbortSignal): Promise<GithubUser> {
  const user = await request<GithubUserApiResponse>(
    `/users/${encodeURIComponent(username)}`,
    signal,
  )
  return mapUser(user)
}

export async function getAllUserRepositories(
  username: string,
  signal: AbortSignal,
): Promise<Repository[]> {
  const repositories: Repository[] = []
  let page = 1

  while (true) {
    const response = await request<RepositoryApiResponse[]>(
      `/users/${encodeURIComponent(username)}/repos?type=owner&sort=full_name&direction=asc&per_page=${PER_PAGE}&page=${page}`,
      signal,
    )

    repositories.push(...response.map(mapRepository))
    if (response.length < PER_PAGE) return repositories
    page += 1
  }
}

export async function getRepository(
  owner: string,
  repository: string,
  signal: AbortSignal,
): Promise<Repository> {
  const response = await request<RepositoryApiResponse>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`,
    signal,
  )
  return mapRepository(response)
}
