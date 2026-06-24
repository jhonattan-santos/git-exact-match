import { Link } from 'react-router-dom'
import { Feedback } from '../Feedback/Feedback'

export function NotFoundPage() {
  return (
    <main className="page page--narrow">
      <Feedback title="Página não encontrada" message="O endereço acessado não existe." tone="error" />
      <Link className="button button--primary" to="/">Voltar para a busca</Link>
    </main>
  )
}
