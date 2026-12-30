import { defineConfig, devices } from '@playwright/test'

// Separate ports and a separate database from local development, so the tests
// never touch your own data and can run while the app is running.
const baseURL = 'http://localhost:5174'
const apiURL = 'http://127.0.0.1:8001'

export default defineConfig({
  testDir: './tests/acceptance',
  forbidOnly: !!process.env.CI,
  // Every test uses the same database, so they run one at a time.
  workers: 1,
  use: { baseURL, locale: 'en-GB', trace: 'retain-on-failure' },
  projects: [
    // Phone first, then the same tests in a desktop window.
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: [
    {
      command: 'uv run python -m tests.acceptance_api',
      cwd: '../python',
      url: `${apiURL}/caretakers`,
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -- --port 5174 --strictPort',
      env: { API_URL: apiURL },
      url: baseURL,
      reuseExistingServer: false,
    },
  ],
})
