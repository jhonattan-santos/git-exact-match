import { Link } from 'react-router-dom'
import { useOnlineStatus } from '../../hooks/use-online-status'
import styles from './Header.module.scss'

export function Header() {
  const isOnline = useOnlineStatus()

  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Navegação principal">
        <Link className={styles.brand} to="/" aria-label="Git Exact Match — início">
          <span className={styles.mark} aria-hidden="true">&lt;/&gt;</span>
          <span>Git Exact Match</span>
        </Link>
        <div className={styles.actions}>
          <span
            className={`${styles.connectionStatus} ${isOnline ? styles.online : styles.offline}`}
            role="status"
            aria-live="polite"
          >
            {isOnline ? 'Online' : 'Offline'}
          </span>
          <a href="https://github.com" target="_blank" rel="noreferrer">
            GitHub
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        </div>
      </nav>
    </header>
  )
}
