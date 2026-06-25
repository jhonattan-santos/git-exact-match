import { useEffect, useState } from 'react'
import { getRepository, GithubApiError } from '../api/github-api'
import { readCachedRepository } from '../api/github-user-cache'
import type { Repository } from '../api/github-api.types'

interface RepositoryState {
  status: 'loading' | 'success' | 'error'
  repository?: Repository
  cache?: {
    source: 'indexed-db'
    cachedAt: string
  }
  error?: GithubApiError
}

export function useRepository(owner: string, name: string): RepositoryState {
  const [state, setState] = useState<RepositoryState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    let isCurrent = true
    setState({ status: 'loading' })

    function setCachedRepository(repositoryWithCache: Repository & { cachedAt: string }) {
      const { cachedAt, ...repository } = repositoryWithCache
      setState({
        status: 'success',
        repository,
        cache: {
          source: 'indexed-db',
          cachedAt,
        },
      })
    }

    async function tryReadCachedRepository() {
      return readCachedRepository(owner, name).catch(() => undefined)
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      void tryReadCachedRepository().then((cachedRepository) => {
        if (!isCurrent || !cachedRepository) return
        setCachedRepository(cachedRepository)
      })
    }

    getRepository(owner, name, controller.signal)
      .then((repository) => {
        if (!isCurrent) return
        setState({ status: 'success', repository })
      })
      .catch(async (error: unknown) => {
        if (error instanceof GithubApiError && error.kind === 'aborted') return
        if (!isCurrent) return

        if (error instanceof GithubApiError && error.kind === 'network') {
          const cachedRepository = await tryReadCachedRepository()
          if (!isCurrent) return

          if (cachedRepository) {
            setCachedRepository(cachedRepository)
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
  }, [name, owner])

  return state
}
