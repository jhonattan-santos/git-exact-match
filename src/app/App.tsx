import { Route, Routes } from 'react-router-dom'
import { Header } from '../components/Header/Header'
import { NotFoundPage } from '../components/NotFoundPage/NotFoundPage'
import { RepositoryDetailsPage } from '../features/github-user/pages/RepositoryDetailsPage'
import { SearchPage } from '../features/github-user/pages/SearchPage'
import { UserResultsPage } from '../features/github-user/pages/UserResultsPage'
import { datadogRum } from '@datadog/browser-rum';
import { reactPlugin } from '@datadog/browser-rum-react';
const env = import.meta.env.DEV ? 'development' : 'prod';


datadogRum.init({
    applicationId: '919c8f70-65ff-4be6-a631-40c5901ba8f8',
    clientToken: 'pub7ddcf522fb096592c4c7bbb26d8cc895',
    site: 'datadoghq.com',
    service: 'react-exact-match',
    env: env,
    version: '1.0.0',
    sessionSampleRate: 100,			// capture 100% of sessions
    sessionReplaySampleRate: 20,	// capture 20% of sessions with replay
    trackResources: true,			// Enable Resource tracking
    trackUserInteractions: true,	// Enable Action tracking
    trackLongTasks: true,			// Enable Long Tasks tracking
    plugins: [reactPlugin({ router: true })],
    defaultPrivacyLevel: 'mask-user-input',
});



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
