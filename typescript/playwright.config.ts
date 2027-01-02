import { defineConfig, devices } from '@playwright/test'

// A separate port from local development, so the tests can run while the app is
// running. Each test gets a new browser profile, and so an empty database.
const baseURL = 'http://localhost:5174'

export default defineConfig({
  testDir: './tests/acceptance',
  forbidOnly: !!process.env.CI,
  fullyParallel: true,
  use: { baseURL, locale: 'en-GB', trace: 'retain-on-failure' },
  projects: [{ name: 'phone', use: { ...devices['Pixel 7'] } }],
  webServer: {
    command: 'npm run dev -- --port 5174 --strictPort',
    env: { VITE_CACHE_DIR: 'node_modules/.vite-tests' },
    url: baseURL,
    reuseExistingServer: false,
  },
})
