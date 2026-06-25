import type { SortOption } from '../domain/repository-filters'
import styles from './RepositoryFilters.module.scss'

interface RepositoryFiltersProps {
  nameFilter: string
  minimumStars: number
  sort: SortOption
  onNameFilterChange: (value: string) => void
  onMinimumStarsChange: (value: number) => void
  onSortChange: (value: SortOption) => void
  onClear: () => void
}

export function RepositoryFilters({
  nameFilter,
  minimumStars,
  sort,
  onNameFilterChange,
  onMinimumStarsChange,
  onSortChange,
  onClear,
}: RepositoryFiltersProps) {
  return (
    <form className={styles.filters} onSubmit={(event) => event.preventDefault()}>
      <div className={styles.field}>
        <label htmlFor="repository-name">Filtrar por nome</label>
        <input
          id="repository-name"
          type="search"
          value={nameFilter}
          onChange={(event) => onNameFilterChange(event.target.value)}
          placeholder="Ex.: portfolio"
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="minimum-stars">Mínimo de estrelas</label>
        <input
          id="minimum-stars"
          type="number"
          min="0"
          inputMode="numeric"
          value={minimumStars}
          onChange={(event) => onMinimumStarsChange(Math.max(0, event.target.valueAsNumber || 0))}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="repository-sort">Ordenar por</label>
        <select
          id="repository-sort"
          value={sort}
          onChange={(event) => onSortChange(event.target.value as SortOption)}
        >
          <option value="stars-desc">Mais estrelas</option>
          <option value="stars-asc">Menos estrelas</option>
          <option value="name-asc">Nome A–Z</option>
          <option value="name-desc">Nome Z–A</option>
        </select>
      </div>
      <button className={styles.clear} type="button" onClick={onClear}>Limpar filtros</button>
    </form>
  )
}
