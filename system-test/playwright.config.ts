import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // Legacy teaching modules are kept for the course but must never run.
  testIgnore: ['**/tests/legacy/**'],
  timeout: 60000,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  reporter: [['./channel-list-reporter.ts'], ['html', { open: 'never' }], ['json']],
  use: {
    trace: 'on-first-retry',
    timezoneId: 'UTC',
  },
  projects: [
    {
      name: 'architecture-test',
      testDir: './tests',
      testMatch: '**/architecture/**/*.spec.ts',
    },
    {
      name: 'acceptance-test',
      testDir: './tests',
      testMatch: '**/acceptance/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'smoke-test',
      testDir: './tests',
      testMatch: '**/smoke/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'e2e-test',
      testDir: './tests',
      testMatch: '**/e2e/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'contract-test',
      testDir: './tests',
      testMatch: '**/contract/**/*.spec.ts',
    },
  ],
});
