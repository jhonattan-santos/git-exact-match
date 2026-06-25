import { Link } from 'react-router-dom'
import styles from './Header.module.scss'

export function Header() {
  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Navegação principal">
        <Link className={styles.brand} to="/" aria-label="Git Exact Match — início">
          <span className={styles.mark} aria-hidden="true">&lt;/&gt;</span>
          <span>Git Exact Match</span>
        </Link>
        <a href="https://github.com" target="_blank" rel="noreferrer">
          GitHub
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
      </nav>
    </header>
  )
}
