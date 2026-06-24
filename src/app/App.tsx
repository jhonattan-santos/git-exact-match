import { Route, Routes } from 'react-router-dom'
import { Header } from '../components/Header/Header'
import { NotFoundPage } from '../components/NotFoundPage/NotFoundPage'
import { RepositoryDetailsPage } from '../features/github-user/pages/RepositoryDetailsPage'
import { SearchPage } from '../features/github-user/pages/SearchPage'
import { UserResultsPage } from '../features/github-user/pages/UserResultsPage'

export function App() {
  return (
    <div className="app-shell">
      <Header />
      <Routes>
        <Route path="/" element={<SearchPage />} />
        <Route path="/users/:username" element={<UserResultsPage />} />
        <Route
          path="/users/:username/repos/:repository"
          element={<RepositoryDetailsPage />}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}
