import type { GithubUser } from '../api/github-api.types'
import styles from './UserProfile.module.scss'

interface UserProfileProps {
  user: GithubUser
  totalStars: number
}

export function UserProfile({ user, totalStars }: UserProfileProps) {
  return (
    <section className={styles.profile} aria-labelledby="profile-title">
      <img
        className={styles.avatar}
        src={user.avatarUrl}
        alt={`Foto de perfil de ${user.name ?? user.login}`}
        width="160"
        height="160"
      />
      <div className={styles.content}>
        <p className={styles.eyebrow}>Perfil público</p>
        <h1 id="profile-title">{user.name ?? user.login}</h1>
        <a className={styles.username} href={user.profileUrl} target="_blank" rel="noreferrer">
          @{user.login}<span className="sr-only"> no GitHub (abre em nova aba)</span>
        </a>
        <p className={styles.bio}>{user.bio || 'Este perfil ainda não possui uma bio.'}</p>
        <dl className={styles.stats}>
          <div><dt>Seguidores</dt><dd>{user.followers.toLocaleString('pt-BR')}</dd></div>
          <div><dt>Seguindo</dt><dd>{user.following.toLocaleString('pt-BR')}</dd></div>
          <div><dt>Repositórios</dt><dd>{user.publicRepos.toLocaleString('pt-BR')}</dd></div>
          <div><dt>Estrelas</dt><dd>{totalStars.toLocaleString('pt-BR')}</dd></div>
        </dl>
        {user.location && <p className={styles.location}>⌖ {user.location}</p>}
      </div>
    </section>
  )
}
