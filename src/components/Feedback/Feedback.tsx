import { addReactError } from '@datadog/browser-rum-react';
import type { GithubApiError } from '../../features/github-user/api/github-api'
import styles from './Feedback.module.scss'

interface FeedbackProps {
  title: string
  message: string
  tone?: 'neutral' | 'error'
  busy?: boolean
}

interface CustomErrorInfo extends React.ErrorInfo {
  source?: string;
}

export function Feedback({ title, message, tone = 'neutral', busy = false }: FeedbackProps) {
  return (
    <section
      className={`${styles.feedback} ${tone === 'error' ? styles.error : ''}`}
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      aria-busy={busy}
    >
      {busy && <span className={styles.spinner} aria-hidden="true" />}
      <div>
        <h2>{title}</h2>
        <p>{message}</p>
      </div>
    </section>
  )
}

export function ErrorFeedback({ error, subject = 'este conteúdo' }: { error: GithubApiError; subject?: string }) {
  if (error.kind === 'not-found') {
    return <Feedback tone="error" title="Não encontramos" message={`Não foi possível encontrar ${subject}. Confira o endereço e tente novamente.`} />
  }

  if (error.kind === 'rate-limit') {
    const retryMessage = error.retryAt
      ? ` Tente novamente após ${error.retryAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.`
      : ' Tente novamente em alguns minutos.'
    return <Feedback tone="error" title="Limite de consultas atingido" message={`A API pública bloqueou temporariamente novas consultas.${retryMessage}`} />
  }

  if (error.kind === 'network') {
    return <Feedback tone="error" title="Sem conexão" message="Verifique sua internet e tente novamente." />
  }

  const customErrorInfo: CustomErrorInfo = { source: 'ErrorFeedback' };
  addReactError(error, customErrorInfo);

  return <Feedback tone="error" title="Algo deu errado" message="A API não conseguiu concluir a consulta. Tente novamente." />
}
