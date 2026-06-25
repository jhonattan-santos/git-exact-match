import { Link } from 'react-router-dom'
import type { Repository } from '../api/github-api.types'
import styles from './RepositoryCard.module.scss'

export function RepositoryCard({ repository, username }: { repository: Repository; username: string }) {
  return (
    <article className={styles.card}>
      <div className={styles.topline}>
        <span>{repository.language ?? 'Sem linguagem'}</span>
        <span aria-label={`${repository.stars} estrelas`}>★ {repository.stars.toLocaleString('pt-BR')}</span>
      </div>
      <h3>
        <Link to={`/users/${encodeURIComponent(username)}/repos/${encodeURIComponent(repository.name)}`}>
          {repository.name}
        </Link>
      </h3>
      <p>{repository.description || 'Sem descrição.'}</p>
      <div className={styles.footer}>
        <span>Forks {repository.forks.toLocaleString('pt-BR')}</span>
        {repository.isArchived && <span className={styles.archived}>Arquivado</span>}
      </div>
    </article>
  )
}
