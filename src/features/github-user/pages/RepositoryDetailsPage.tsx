import { Link, useParams } from 'react-router-dom'
import { ErrorFeedback, Feedback } from '../../../components/Feedback/Feedback'
import { useRepository } from '../hooks/use-repository'
import styles from './RepositoryDetailsPage.module.scss'

function formatCachedAt(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value))
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date(value))
}

export function RepositoryDetailsPage() {
  const { username = '', repository = '' } = useParams()
  const state = useRepository(username, repository)

  if (state.status === 'loading') {
    return <main className="page page--narrow"><Feedback busy title="Carregando repositório" message="Consultando os detalhes mais recentes…" /></main>
  }

  if (state.status === 'error' && state.error) {
    return <main className="page page--narrow"><ErrorFeedback error={state.error} subject={`o repositório “${repository}”`} /><Link className="button button--secondary" to={`/users/${encodeURIComponent(username)}`}>Voltar para o perfil</Link></main>
  }

  if (!state.repository) return null
  const item = state.repository

  return (
    <main className="page">
      <Link className={styles.back} to={`/users/${encodeURIComponent(username)}`}>← Voltar para @{username}</Link>
      {state.cache && (
        <Feedback
          title="Dados offline"
          message={`Exibindo este repositório a partir de uma versão salva neste navegador em ${formatCachedAt(state.cache.cachedAt)}.`}
        />
      )}
      <article className={styles.details}>
        <p className={styles.eyebrow}>Repositório público</p>
        <div className={styles.titleRow}>
          <h1>{item.name}</h1>
          {item.isArchived && <span className={styles.badge}>Arquivado</span>}
        </div>
        <p className={styles.description}>{item.description || 'Este repositório não possui uma descrição.'}</p>
        <dl className={styles.stats}>
          <div><dt>Estrelas</dt><dd>{item.stars.toLocaleString('pt-BR')}</dd></div>
          <div><dt>Forks</dt><dd>{item.forks.toLocaleString('pt-BR')}</dd></div>
          <div><dt>Observadores</dt><dd>{item.watchers.toLocaleString('pt-BR')}</dd></div>
          <div><dt>Issues abertas</dt><dd>{item.openIssues.toLocaleString('pt-BR')}</dd></div>
        </dl>
        <section className={styles.metadata} aria-labelledby="metadata-title">
          <h2 id="metadata-title">Sobre o projeto</h2>
          <dl>
            <div><dt>Linguagem principal</dt><dd>{item.language ?? 'Não informada'}</dd></div>
            <div><dt>Branch padrão</dt><dd><code>{item.defaultBranch}</code></dd></div>
            <div><dt>Criado em</dt><dd>{formatDate(item.createdAt)}</dd></div>
            <div><dt>Atualizado em</dt><dd>{formatDate(item.updatedAt)}</dd></div>
          </dl>
        </section>
        {item.topics.length > 0 && <ul className={styles.topics} aria-label="Tópicos">{item.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>}
        <div className={styles.actions}>
          <a className="button button--primary" href={item.repositoryUrl} target="_blank" rel="noreferrer">Abrir no GitHub<span className="sr-only"> (abre em nova aba)</span></a>
          {item.homepage && <a className="button button--secondary" href={item.homepage} target="_blank" rel="noreferrer">Visitar projeto<span className="sr-only"> (abre em nova aba)</span></a>}
        </div>
      </article>
    </main>
  )
}
