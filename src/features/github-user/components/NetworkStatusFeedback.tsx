import { Feedback } from '../../../components/Feedback/Feedback'
import { useOnlineStatus } from '../hooks/use-online-status'

export function NetworkStatusFeedback() {
  const isOnline = useOnlineStatus()

  if (isOnline) return null

  return (
    <Feedback
      tone="error"
      title="Sem conexão"
      message="Sua internet caiu durante a consulta. Assim que a conexão voltar, este aviso desaparece."
    />
  )
}
