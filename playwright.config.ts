import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

// Load test-specific variables first, then local defaults.
dotenv.config({ path: '.env.test', override: false });
dotenv.config({ path: '.env.local', override: false });

const testPort = process.env.PLAYWRIGHT_PORT ?? '3100';
const baseURL = process.env.BASE_URL ?? `http://127.0.0.1:${testPort}`;
const shouldReuseExistingServer = process.env.PLAYWRIGHT_REUSE_SERVER !== '0';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['html']],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'setup',
      testMatch: '**/setup/auth.setup.ts',
    },
    {
      name: 'public',
      testMatch: '**/public/**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        storageState: { cookies: [], origins: [] },
      },
    },
    {
      name: 'chromium',
      testIgnore: '**/public/**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      testIgnore: '**/public/**/*.spec.ts',
      use: {
        ...devices['Desktop Firefox'],
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      testIgnore: '**/public/**/*.spec.ts',
      use: {
        ...devices['Desktop Safari'],
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
    },
  ],
  webServer: {
    command: `pnpm exec next dev --hostname 127.0.0.1 --port ${testPort}`,
    url: baseURL,
    reuseExistingServer: shouldReuseExistingServer,
    timeout: 120_000,
  },
});
