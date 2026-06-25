import { useEffect, useState } from 'react'
import { getAllUserRepositories, getUser, GithubApiError } from '../api/github-api'
import {
  readCachedGithubUser,
  writeCachedGithubUser,
  type CachedGithubUser,
} from '../api/github-user-cache'
import type { GithubUser, Repository } from '../api/github-api.types'

interface UserData {
  user: GithubUser
  repositories: Repository[]
  cache?: {
    source: 'indexed-db'
    cachedAt: string
  }
}

interface UserState {
  status: 'loading' | 'success' | 'error'
  data?: UserData
  error?: GithubApiError
}

export function useGithubUser(username: string): UserState {
  const [state, setState] = useState<UserState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    let isCurrent = true
    setState({ status: 'loading' })

    function setCachedData(cachedData: CachedGithubUser) {
      setState({
        status: 'success',
        data: {
          user: cachedData.user,
          repositories: cachedData.repositories,
          cache: {
            source: 'indexed-db',
            cachedAt: cachedData.cachedAt,
          },
        },
      })
    }

    Promise.all([
      getUser(username, controller.signal),
      getAllUserRepositories(username, controller.signal),
    ])
      .then(([user, repositories]) => {
        if (!isCurrent) return

        const data = { user, repositories }
        setState({ status: 'success', data })
        void writeCachedGithubUser(username, data).catch(() => undefined)
      })
      .catch(async (error: unknown) => {
        if (error instanceof GithubApiError && error.kind === 'aborted') return
        if (!isCurrent) return

        if (error instanceof GithubApiError && error.kind === 'network') {
          const cachedData = await readCachedGithubUser(username).catch(() => undefined)
          if (!isCurrent) return
          if (cachedData) {
            setCachedData(cachedData)
            return
          }
        }

        setState({
          status: 'error',
          error:
            error instanceof GithubApiError
              ? error
              : new GithubApiError('http', 'Ocorreu um erro inesperado.'),
        })
      })

    return () => {
      isCurrent = false
      controller.abort()
    }
  }, [username])

  return state
}
