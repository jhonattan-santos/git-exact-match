import { describe, expect, it } from 'vitest'
import { repositoryFixture } from '../../../test/fixtures'
import { filterAndSortRepositories } from './repository-filters'

const repositories = [
  repositoryFixture({ id: 1, name: 'Zulu', stars: 2 }),
  repositoryFixture({ id: 2, name: 'alpha-kit', stars: 10 }),
  repositoryFixture({ id: 3, name: 'Beta', stars: 10 }),
]

describe('filterAndSortRepositories', () => {
  it('filtra por trecho do nome sem diferenciar maiúsculas', () => {
    expect(filterAndSortRepositories(repositories, 'ALPHA', 0, 'name-asc').map(({ name }) => name))
      .toEqual(['alpha-kit'])
  })

  it('filtra pelo mínimo de estrelas', () => {
    expect(filterAndSortRepositories(repositories, '', 10, 'name-asc')).toHaveLength(2)
  })

  it.each([
    ['name-asc', ['alpha-kit', 'Beta', 'Zulu']],
    ['name-desc', ['Zulu', 'Beta', 'alpha-kit']],
    ['stars-asc', ['Zulu', 'alpha-kit', 'Beta']],
    ['stars-desc', ['alpha-kit', 'Beta', 'Zulu']],
  ] as const)('ordena com %s e desempata por nome', (sort, expected) => {
    expect(filterAndSortRepositories(repositories, '', 0, sort).map(({ name }) => name)).toEqual(expected)
  })

  it('não altera o array original', () => {
    const originalOrder = repositories.map(({ id }) => id)
    filterAndSortRepositories(repositories, '', 0, 'name-asc')
    expect(repositories.map(({ id }) => id)).toEqual(originalOrder)
  })
})
