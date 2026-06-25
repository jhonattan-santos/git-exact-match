import { MemoryRouter } from 'react-router-dom'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getAllUserRepositories, getRepository, getUser, GithubApiError } from '../features/github-user/api/github-api'
import { repositoryFixture, userFixture } from '../test/fixtures'
import { App } from './App'

vi.mock('../features/github-user/api/github-api', async (importOriginal) => {
  const original = await importOriginal<typeof import('../features/github-user/api/github-api')>()
  return { ...original, getUser: vi.fn(), getAllUserRepositories: vi.fn(), getRepository: vi.fn() }
})

const mockedGetUser = vi.mocked(getUser)
const mockedGetRepositories = vi.mocked(getAllUserRepositories)
const mockedGetRepository = vi.mocked(getRepository)

let isOnline = true

function createDeferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((promiseResolve, promiseReject) => {
    resolve = promiseResolve
    reject = promiseReject
  })

  return { promise, resolve, reject }
}

beforeEach(() => {
  vi.clearAllMocks()
  isOnline = true
  vi.spyOn(window.navigator, 'onLine', 'get').mockImplementation(() => isOnline)
  mockedGetUser.mockResolvedValue(userFixture)
  mockedGetRepositories.mockResolvedValue([
    repositoryFixture({ id: 1, name: 'alpha', stars: 2 }),
    repositoryFixture({ id: 2, name: 'beta', stars: 20 }),
  ])
  mockedGetRepository.mockResolvedValue(repositoryFixture())
})

describe('App', () => {
  it('valida e busca pelo botão', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><App /></MemoryRouter>)

    await user.click(screen.getByRole('button', { name: 'Buscar perfil' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Digite um nome')

    await user.type(screen.getByLabelText('Nome de usuário do GitHub'), 'octocat')
    await user.click(screen.getByRole('button', { name: 'Buscar perfil' }))
    expect(await screen.findByRole('heading', { name: 'The Octocat' })).toBeInTheDocument()
  })

  it('busca com Enter', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><App /></MemoryRouter>)
    await user.type(screen.getByLabelText('Nome de usuário do GitHub'), 'octocat{Enter}')
    expect(await screen.findByRole('heading', { name: 'The Octocat' })).toBeInTheDocument()
  })

  it('lê filtros da URL e atualiza os resultados', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter initialEntries={['/users/octocat?q=beta&minStars=10&sort=name-asc']}><App /></MemoryRouter>)

    expect(await screen.findByRole('heading', { name: 'The Octocat' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'beta' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'alpha' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(screen.getByRole('link', { name: 'alpha' })).toBeInTheDocument()
  })

  it('exibe seis repositórios por página', async () => {
    const user = userEvent.setup()
    mockedGetRepositories.mockResolvedValue(
      Array.from({ length: 7 }, (_, index) => repositoryFixture({
        id: index + 1,
        name: `repo-${index + 1}`,
        stars: 7 - index,
      })),
    )
    render(<MemoryRouter initialEntries={['/users/octocat']}><App /></MemoryRouter>)

    expect(await screen.findByRole('link', { name: 'repo-6' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'repo-7' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Próxima →' }))
    expect(screen.getByRole('link', { name: 'repo-7' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'repo-1' })).not.toBeInTheDocument()
    expect(screen.getByText(/Página/)).toHaveTextContent('Página 2 de 2')
  })

  it('mostra loading e usuário inexistente', async () => {
    mockedGetUser.mockRejectedValue(new GithubApiError('not-found', 'not found', 404))
    render(<MemoryRouter initialEntries={['/users/missing']}><App /></MemoryRouter>)

    expect(screen.getByText('Buscando perfil')).toBeInTheDocument()
    expect(await screen.findByText('Não encontramos')).toBeInTheDocument()
  })

  it('mostra erro de rate limit', async () => {
    mockedGetUser.mockRejectedValue(new GithubApiError('rate-limit', 'limited', 403))
    render(<MemoryRouter initialEntries={['/users/octocat']}><App /></MemoryRouter>)
    expect(await screen.findByText('Limite de consultas atingido')).toBeInTheDocument()
  })

  it('avisa imediatamente quando a conexão cai durante a busca', async () => {
    const userRequest = createDeferred<typeof userFixture>()
    const repositoriesRequest = createDeferred<ReturnType<typeof repositoryFixture>[]>()
    mockedGetUser.mockReturnValue(userRequest.promise)
    mockedGetRepositories.mockReturnValue(repositoriesRequest.promise)
    render(<MemoryRouter initialEntries={['/users/octocat']}><App /></MemoryRouter>)

    expect(screen.getByText('Buscando perfil')).toBeInTheDocument()
    expect(screen.queryByText('Sua internet caiu durante a consulta. Assim que a conexão voltar, este aviso desaparece.')).not.toBeInTheDocument()

    act(() => {
      isOnline = false
      window.dispatchEvent(new Event('offline'))
    })
    expect(await screen.findByRole('alert')).toHaveTextContent('Sua internet caiu durante a consulta')

    act(() => {
      isOnline = true
      window.dispatchEvent(new Event('online'))
    })
    await waitFor(() => {
      expect(screen.queryByText('Sua internet caiu durante a consulta. Assim que a conexão voltar, este aviso desaparece.')).not.toBeInTheDocument()
    })
  })

  it('abre detalhes por URL direta', async () => {
    render(<MemoryRouter initialEntries={['/users/octocat/repos/alpha']}><App /></MemoryRouter>)
    expect(await screen.findByRole('heading', { name: 'alpha' })).toBeInTheDocument()
    await waitFor(() => expect(mockedGetRepository).toHaveBeenCalledWith('octocat', 'alpha', expect.any(AbortSignal)))
  })
})
