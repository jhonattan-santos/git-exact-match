import type { Repository } from '../api/github-api.types'

export type SortOption = 'name-asc' | 'name-desc' | 'stars-asc' | 'stars-desc'

export const DEFAULT_SORT: SortOption = 'stars-desc'

export function isSortOption(value: string | null): value is SortOption {
  return ['name-asc', 'name-desc', 'stars-asc', 'stars-desc'].includes(value ?? '')
}

export function filterAndSortRepositories(
  repositories: Repository[],
  nameFilter: string,
  minimumStars: number,
  sort: SortOption,
): Repository[] {
  const normalizedFilter = nameFilter.trim().toLocaleLowerCase('pt-BR')
  const safeMinimumStars = Number.isFinite(minimumStars) ? Math.max(0, minimumStars) : 0

  return repositories
    .filter(
      (repository) =>
        repository.name.toLocaleLowerCase('pt-BR').includes(normalizedFilter) &&
        repository.stars >= safeMinimumStars,
    )
    .sort((left, right) => {
      if (sort === 'stars-asc' || sort === 'stars-desc') {
        const difference = left.stars - right.stars
        if (difference !== 0) return sort === 'stars-asc' ? difference : -difference
      }

      const difference = left.name.localeCompare(right.name, 'pt-BR', { sensitivity: 'base' })
      return sort === 'name-desc' ? -difference : difference
    })
}
