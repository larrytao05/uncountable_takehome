import { defineConfig } from '@playwright/test'

const port = Number(process.env.VERIFY_PORT ?? 4173)
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  throw new Error('VERIFY_PORT must be an integer between 1024 and 65535')
}
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './verification',
  testMatch: '**/*.browser.mjs',
  outputDir: process.env.VERIFY_ARTIFACTS ?? 'test-results',
  workers: 1,
  use: {
    browserName: 'chromium',
    channel: process.env.VERIFY_BROWSER_CHANNEL,
    baseURL,
    viewport: { width: 1280, height: 900 },
    screenshot: 'only-on-failure',
    trace: 'on',
  },
  webServer: {
    command: `npm run dev -- --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`,
    url: baseURL,
    reuseExistingServer: false,
    stdout: 'pipe',
  },
})
