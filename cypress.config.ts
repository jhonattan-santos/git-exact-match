import { defineConfig } from 'cypress'

export default defineConfig({
  allowCypressEnv: false,
  screenshotsFolder: 'docs/screenshots',
  trashAssetsBeforeRuns: false,
  e2e: {
    baseUrl: 'http://127.0.0.1:5173',
    supportFile: false,
    viewportWidth: 1280,
    viewportHeight: 800,
  },
  video: false,
  screenshotOnRunFailure: true,
})
