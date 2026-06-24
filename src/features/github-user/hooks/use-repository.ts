import { useEffect, useState } from 'react'
import { getRepository, GithubApiError } from '../api/github-api'
import type { Repository } from '../api/github-api.types'

interface RepositoryState {
  status: 'loading' | 'success' | 'error'
  repository?: Repository
  error?: GithubApiError
}

export function useRepository(owner: string, name: string): RepositoryState {
  const [state, setState] = useState<RepositoryState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    setState({ status: 'loading' })

    getRepository(owner, name, controller.signal)
      .then((repository) => setState({ status: 'success', repository }))
      .catch((error: unknown) => {
        if (error instanceof GithubApiError && error.kind === 'aborted') return
        setState({
          status: 'error',
          error:
            error instanceof GithubApiError
              ? error
              : new GithubApiError('http', 'Ocorreu um erro inesperado.'),
        })
      })

    return () => controller.abort()
  }, [name, owner])

  return state
}
