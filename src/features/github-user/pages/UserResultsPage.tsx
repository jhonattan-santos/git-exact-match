import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ErrorFeedback, Feedback } from '../../../components/Feedback/Feedback'
import { RepositoryCard } from '../components/RepositoryCard'
import { RepositoryFilters } from '../components/RepositoryFilters'
import { RepositoryPagination } from '../components/RepositoryPagination'
import { UserProfile } from '../components/UserProfile'
import {
  DEFAULT_SORT,
  filterAndSortRepositories,
  isSortOption,
  type SortOption,
} from '../domain/repository-filters'
import { useGithubUser } from '../hooks/use-github-user'
import styles from './UserResultsPage.module.scss'

const REPOSITORIES_PER_PAGE = 6

function formatCachedAt(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function UserResultsPage() {
  const { username = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const state = useGithubUser(username)
  const nameFilter = searchParams.get('q') ?? ''
  const minimumStarsValue = Number(searchParams.get('minStars') ?? 0)
  const minimumStars = Number.isFinite(minimumStarsValue) ? Math.max(0, minimumStarsValue) : 0
  const requestedSort = searchParams.get('sort')
  const sort = isSortOption(requestedSort) ? requestedSort : DEFAULT_SORT

  function updateFilter(key: string, value: string, defaultValue = '') {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      next.delete('page')
      if (value === defaultValue) next.delete(key)
      else next.set(key, value)
      return next
    }, { replace: true })
  }

  const visibleRepositories = useMemo(
    () => filterAndSortRepositories(state.data?.repositories ?? [], nameFilter, minimumStars, sort),
    [state.data?.repositories, nameFilter, minimumStars, sort],
  )

  const requestedPage = Number(searchParams.get('page') ?? 1)
  const safeRequestedPage = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const totalPages = Math.max(1, Math.ceil(visibleRepositories.length / REPOSITORIES_PER_PAGE))
  const currentPage = Math.min(safeRequestedPage, totalPages)
  const paginatedRepositories = visibleRepositories.slice(
    (currentPage - 1) * REPOSITORIES_PER_PAGE,
    currentPage * REPOSITORIES_PER_PAGE,
  )

  function changePage(page: number) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (page <= 1) next.delete('page')
      else next.set('page', String(page))
      return next
    }, { replace: true })
  }

  if (state.status === 'loading') {
    return <main className="page page--narrow"><Feedback busy title="Buscando perfil" message="Carregando o perfil e todos os repositórios públicos…" /></main>
  }

  if (state.status === 'error' && state.error) {
    return <main className="page page--narrow"><ErrorFeedback error={state.error} subject={`o usuário “${username}”`} /><Link className="button button--secondary" to="/">Fazer outra busca</Link></main>
  }

  if (!state.data) return null

  const { user, repositories } = state.data
  const totalStars = repositories.reduce((total, repository) => total + repository.stars, 0)

  return (
    <main className="page">
      <Link className={styles.back} to="/">← Nova busca</Link>
      {state.data.cache && (
        <Feedback
          title="Dados offline"
          message={`Exibindo uma versão salva neste navegador em ${formatCachedAt(state.data.cache.cachedAt)}.`}
        />
      )}
      <UserProfile user={user} totalStars={totalStars} />
      <section className={styles.repositories} aria-labelledby="repositories-title">
        <div className={styles.heading}>
          <div>
            <p className={styles.eyebrow}>Projetos públicos</p>
            <h2 id="repositories-title">Repositórios</h2>
          </div>
          <p aria-live="polite">{visibleRepositories.length} de {repositories.length}</p>
        </div>
        {repositories.length > 0 && (
          <RepositoryFilters
            nameFilter={nameFilter}
            minimumStars={minimumStars}
            sort={sort}
            onNameFilterChange={(value) => updateFilter('q', value)}
            onMinimumStarsChange={(value) => updateFilter('minStars', String(value), '0')}
            onSortChange={(value: SortOption) => updateFilter('sort', value, DEFAULT_SORT)}
            onClear={() => setSearchParams({}, { replace: true })}
          />
        )}
        {repositories.length === 0 ? (
          <Feedback title="Nenhum repositório" message="Este usuário ainda não possui repositórios públicos." />
        ) : visibleRepositories.length === 0 ? (
          <Feedback title="Nenhum resultado" message="Ajuste ou limpe os filtros para ver outros repositórios." />
        ) : (
          <div className={styles.grid}>
            {paginatedRepositories.map((repository) => <RepositoryCard key={repository.id} repository={repository} username={user.login} />)}
          </div>
        )}
        <RepositoryPagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={changePage}
        />
      </section>
    </main>
  )
}
