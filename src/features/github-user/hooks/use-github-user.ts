import { useEffect, useState } from 'react'
import { getAllUserRepositories, getUser, GithubApiError } from '../api/github-api'
import type { GithubUser, Repository } from '../api/github-api.types'

interface UserData {
  user: GithubUser
  repositories: Repository[]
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
    setState({ status: 'loading' })

    Promise.all([
      getUser(username, controller.signal),
      getAllUserRepositories(username, controller.signal),
    ])
      .then(([user, repositories]) => {
        setState({ status: 'success', data: { user, repositories } })
      })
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
  }, [username])

  return state
}
