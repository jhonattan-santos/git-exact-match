import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { validateUsername } from '../domain/username-validation'
import styles from './SearchPage.module.scss'

export function SearchPage() {
  const [username, setUsername] = useState('')
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationError = validateUsername(username)
    setError(validationError)
    if (validationError) return
    navigate(`/users/${encodeURIComponent(username.trim())}`)
  }

  return (
    <main className={`${styles.page} page`}>
      <div className={styles.heroLayout}>
      <section className={styles.hero} aria-labelledby="search-title">
        <p className={styles.eyebrow}>Explore código aberto</p>
        <h1 id="search-title">Um perfil. Todos os repositórios.</h1>
        <p className={styles.lead}>
          Encontre pessoas no GitHub, compare estrelas e descubra os projetos por trás de cada perfil.
        </p>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <label htmlFor="username">Nome de usuário do GitHub</label>
          <div className={styles.searchControl}>
            <span aria-hidden="true">@</span>
            <input
              id="username"
              name="username"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value)
                if (error) setError(null)
              }}
              aria-describedby={error ? 'username-error' : 'username-hint'}
              aria-invalid={Boolean(error)}
              autoComplete="off"
              autoFocus
              placeholder="octocat"
            />
            <button type="submit">Buscar perfil</button>
          </div>
          {error ? <p id="username-error" className={styles.error} role="alert">{error}</p> : <p id="username-hint" className={styles.hint}>Pressione Enter ou use o botão para buscar.</p>}
        </form>
      </section>
      <figure className={styles.illustration}>
        <img
          src="/code-thinking.svg"
          alt="Pessoa analisando código em uma tela"
          width="960"
          height="418"
        />
        <figcaption className="sr-only">Ilustração Code Thinking, por unDraw.</figcaption>
      </figure>
      </div>
      <aside className={styles.note} aria-label="Sobre os resultados">
        <strong>Dados públicos, visão completa.</strong>
        <span>Carregamos todas as páginas de repositórios para calcular filtros e estrelas com precisão.</span>
      </aside>
    </main>
  )
}
