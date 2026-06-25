import styles from './RepositoryPagination.module.scss'

interface RepositoryPaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function RepositoryPagination({
  currentPage,
  totalPages,
  onPageChange,
}: RepositoryPaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav className={styles.pagination} aria-label="Paginação dos repositórios">
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        ← Anterior
      </button>
      <p aria-live="polite">
        Página <strong>{currentPage}</strong> de <strong>{totalPages}</strong>
      </p>
      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Próxima →
      </button>
    </nav>
  )
}
