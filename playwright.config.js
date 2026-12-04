import { defineConfig, devices } from '@playwright/test';

// In the planning/implementation sandbox only the system Chrome can run (claim C-011):
// set PW_LOCAL_CHROME=1 there to run the chromium project with channel 'chrome'.
const localChrome = process.env.PW_LOCAL_CHROME === '1';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30000,
  expect: { timeout: 5000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [['list'], ['github']] : [['list']],
  use: { baseURL: 'http://127.0.0.1:4173/joining-pipes/' },
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://127.0.0.1:4173/joining-pipes/',
    reuseExistingServer: false,
    timeout: 120000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 }, ...(localChrome ? { channel: 'chrome' } : {}) } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 800 } } },
    // 375 px is the narrowest width promised at intake (A-020); Pixel 7's own viewport is 412 px.
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'], viewport: { width: 375, height: 740 }, ...(localChrome ? { channel: 'chrome' } : {}) } },
    { name: 'mobile-webkit', use: { ...devices['iPhone 15'] } },
  ],
});
