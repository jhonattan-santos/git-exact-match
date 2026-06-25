import { MemoryRouter } from 'react-router-dom'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getAllUserRepositories, getRepository, getUser, GithubApiError } from '../features/github-user/api/github-api'
import { readCachedGithubUser, readCachedRepository, writeCachedGithubUser } from '../features/github-user/api/github-user-cache'
import { repositoryFixture, userFixture } from '../test/fixtures'
import { App } from './App'

vi.mock('../features/github-user/api/github-api', async (importOriginal) => {
  const original = await importOriginal<typeof import('../features/github-user/api/github-api')>()
  return { ...original, getUser: vi.fn(), getAllUserRepositories: vi.fn(), getRepository: vi.fn() }
})

vi.mock('../features/github-user/api/github-user-cache', () => ({
  readCachedGithubUser: vi.fn(),
  readCachedRepository: vi.fn(),
  writeCachedGithubUser: vi.fn(),
}))

const mockedGetUser = vi.mocked(getUser)
const mockedGetRepositories = vi.mocked(getAllUserRepositories)
const mockedGetRepository = vi.mocked(getRepository)
const mockedReadCachedGithubUser = vi.mocked(readCachedGithubUser)
const mockedReadCachedRepository = vi.mocked(readCachedRepository)
const mockedWriteCachedGithubUser = vi.mocked(writeCachedGithubUser)

let isOnline = true

beforeEach(() => {
  vi.clearAllMocks()
  isOnline = true
  vi.spyOn(window.navigator, 'onLine', 'get').mockImplementation(() => isOnline)
  mockedReadCachedGithubUser.mockResolvedValue(undefined)
  mockedReadCachedRepository.mockResolvedValue(undefined)
  mockedWriteCachedGithubUser.mockResolvedValue(undefined)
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
    await waitFor(() => {
      expect(mockedWriteCachedGithubUser).toHaveBeenCalledWith('octocat', {
        user: userFixture,
        repositories: [
          repositoryFixture({ id: 1, name: 'alpha', stars: 2 }),
          repositoryFixture({ id: 2, name: 'beta', stars: 20 }),
        ],
      })
    })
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

  it('atualiza o indicador global quando a conexão muda', async () => {
    render(<MemoryRouter><App /></MemoryRouter>)

    expect(screen.getByRole('status')).toHaveTextContent('Online')

    act(() => {
      isOnline = false
      window.dispatchEvent(new Event('offline'))
    })
    expect(screen.getByRole('status')).toHaveTextContent('Offline')

    act(() => {
      isOnline = true
      window.dispatchEvent(new Event('online'))
    })
    expect(screen.getByRole('status')).toHaveTextContent('Online')
  })

  it('exibe dados salvos quando a busca falha por conexão', async () => {
    const repositories = [
      repositoryFixture({ id: 1, name: 'cached-alpha', stars: 5 }),
      repositoryFixture({ id: 2, name: 'cached-beta', stars: 7 }),
    ]
    mockedGetUser.mockRejectedValue(new GithubApiError('network', 'offline'))
    mockedReadCachedGithubUser.mockResolvedValue({
      user: userFixture,
      repositories,
      cachedAt: '2026-06-25T08:00:00.000Z',
    })

    render(<MemoryRouter initialEntries={['/users/octocat']}><App /></MemoryRouter>)

    expect(await screen.findByRole('heading', { name: 'The Octocat' })).toBeInTheDocument()
    expect(screen.getByText('Dados offline')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'cached-alpha' })).toBeInTheDocument()
    expect(screen.getByText('2 de 2')).toBeInTheDocument()
    expect(mockedReadCachedGithubUser).toHaveBeenCalledWith('octocat')
    expect(mockedWriteCachedGithubUser).not.toHaveBeenCalled()
  })

  it('abre detalhes por URL direta', async () => {
    render(<MemoryRouter initialEntries={['/users/octocat/repos/alpha']}><App /></MemoryRouter>)
    expect(await screen.findByRole('heading', { name: 'alpha' })).toBeInTheDocument()
    await waitFor(() => expect(mockedGetRepository).toHaveBeenCalledWith('octocat', 'alpha', expect.any(AbortSignal)))
  })

  it('exibe detalhe salvo quando a busca do repositório falha por conexão', async () => {
    mockedGetRepository.mockRejectedValue(new GithubApiError('network', 'offline'))
    mockedReadCachedRepository.mockResolvedValue({
      ...repositoryFixture({
        name: 'cached-detail',
        fullName: 'octocat/cached-detail',
        description: 'Detalhe salvo localmente',
      }),
      cachedAt: '2026-06-25T08:00:00.000Z',
    })

    render(<MemoryRouter initialEntries={['/users/octocat/repos/cached-detail']}><App /></MemoryRouter>)

    expect(await screen.findByRole('heading', { name: 'cached-detail' })).toBeInTheDocument()
    expect(screen.getByText('Dados offline')).toBeInTheDocument()
    expect(screen.getByText('Detalhe salvo localmente')).toBeInTheDocument()
    expect(mockedReadCachedRepository).toHaveBeenCalledWith('octocat', 'cached-detail')
  })

  it('consulta o cache imediatamente no detalhe quando o navegador está offline', async () => {
    isOnline = false
    mockedGetRepository.mockRejectedValue(new GithubApiError('network', 'offline'))
    mockedReadCachedRepository.mockResolvedValue({
      ...repositoryFixture({
        name: 'offline-detail',
        fullName: 'octocat/offline-detail',
        description: 'Aberto sem internet',
      }),
      cachedAt: '2026-06-25T08:00:00.000Z',
    })

    render(<MemoryRouter initialEntries={['/users/octocat/repos/offline-detail']}><App /></MemoryRouter>)

    expect(await screen.findByRole('heading', { name: 'offline-detail' })).toBeInTheDocument()
    expect(screen.getByText('Dados offline')).toBeInTheDocument()
    expect(screen.getByText('Aberto sem internet')).toBeInTheDocument()
  })
})
