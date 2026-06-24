import { afterEach, describe, expect, it, vi } from 'vitest'
import { repositoryApiFixture } from '../../../test/fixtures'
import { getAllUserRepositories, getRepository } from './github-api'

function jsonResponse(body: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json', ...init.headers },
    ...init,
  })
}

afterEach(() => vi.unstubAllGlobals())

describe('github-api', () => {
  it('busca todas as páginas de repositórios', async () => {
    const firstPage = Array.from({ length: 100 }, (_, id) => repositoryApiFixture({ id, name: `repo-${id}` }))
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(firstPage))
      .mockResolvedValueOnce(jsonResponse([repositoryApiFixture({ id: 101, name: 'last' })]))
    vi.stubGlobal('fetch', fetchMock)

    const result = await getAllUserRepositories('octocat', new AbortController().signal)

    expect(result).toHaveLength(101)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls[1]?.[0]).toContain('page=2')
  })

  it('classifica rate limit e informa o horário de retorno', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({}, {
      status: 403,
      headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1893456000' },
    })))

    await expect(getRepository('octocat', 'alpha', new AbortController().signal)).rejects.toMatchObject({
      kind: 'rate-limit',
      status: 403,
      retryAt: new Date(1893456000 * 1000),
    })
  })

  it('converte cancelamento em erro aborted', async () => {
    const controller = new AbortController()
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockImplementation((_input, init) => new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
    })))

    const request = getRepository('octocat', 'alpha', controller.signal)
    controller.abort()

    await expect(request).rejects.toEqual(expect.objectContaining({ kind: 'aborted' }))
  })
})
