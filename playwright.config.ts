import { defineConfig } from '@playwright/test'

/**
 * End-to-end tests for every flow in the assignment.
 *   npm run test:e2e                          -> starts the dev server and runs against it
 *   BASE_URL=http://localhost:8080 npm run test:e2e   -> runs against the Docker prod build
 * Uses the Chrome installed on this machine, so no browser download is needed.
 */
const baseURL = process.env.BASE_URL ?? 'http://localhost:5173'

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    channel: process.env.PW_CHANNEL ?? 'chrome',
    viewport: { width: 1440, height: 1024 },
    trace: 'retain-on-failure',
  },
  webServer: process.env.BASE_URL
    ? undefined
    : { command: 'npm run dev', url: baseURL, reuseExistingServer: true, timeout: 60_000 },
})
