import { openDB, type DBSchema } from 'idb'
import type { GithubUser, Repository } from './github-api.types'

const DATABASE_NAME = 'git-exact-match'
const DATABASE_VERSION = 1
const USER_STORE = 'github-user-cache'

export interface GithubUserCacheData {
  user: GithubUser
  repositories: Repository[]
}

export interface CachedGithubUser extends GithubUserCacheData {
  cachedAt: string
}

interface GithubUserCacheRecord extends CachedGithubUser {
  username: string
}

interface GitExactMatchDatabase extends DBSchema {
  [USER_STORE]: {
    key: string
    value: GithubUserCacheRecord
  }
}

function cacheKey(username: string) {
  return username.trim().toLowerCase()
}

function normalizeRepositoryIdentifier(value: string) {
  try {
    return decodeURIComponent(value).trim().toLowerCase()
  } catch {
    return value.trim().toLowerCase()
  }
}

function openCacheDatabase() {
  return openDB<GitExactMatchDatabase>(DATABASE_NAME, DATABASE_VERSION, {
    upgrade(database) {
      if (!database.objectStoreNames.contains(USER_STORE)) {
        database.createObjectStore(USER_STORE, { keyPath: 'username' })
      }
    },
  })
}

export async function readCachedGithubUser(username: string): Promise<CachedGithubUser | undefined> {
  if (typeof indexedDB === 'undefined') return undefined

  const database = await openCacheDatabase()
  const record = await database.get(USER_STORE, cacheKey(username))

  if (!record) return undefined

  return {
    user: record.user,
    repositories: record.repositories,
    cachedAt: record.cachedAt,
  }
}

export async function readCachedRepository(
  username: string,
  repositoryName: string,
): Promise<(Repository & { cachedAt: string }) | undefined> {
  const cachedUser = await readCachedGithubUser(username)
  if (!cachedUser) return undefined

  const normalizedOwner = cacheKey(username)
  const normalizedRepositoryName = normalizeRepositoryIdentifier(repositoryName)
  const repository = cachedUser.repositories.find((item) => {
    const normalizedName = normalizeRepositoryIdentifier(item.name)
    const normalizedFullName = normalizeRepositoryIdentifier(item.fullName)

    return (
      normalizedName === normalizedRepositoryName
      || normalizedFullName === `${normalizedOwner}/${normalizedRepositoryName}`
    )
  })

  return repository ? { ...repository, cachedAt: cachedUser.cachedAt } : undefined
}

export async function writeCachedGithubUser(
  username: string,
  data: GithubUserCacheData,
): Promise<void> {
  if (typeof indexedDB === 'undefined') return

  const database = await openCacheDatabase()
  await database.put(USER_STORE, {
    username: cacheKey(username),
    user: data.user,
    repositories: data.repositories,
    cachedAt: new Date().toISOString(),
  })
}
