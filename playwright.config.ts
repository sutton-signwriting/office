import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:17045';
export default defineConfig({
  testDir: './tests',
  forbidOnly: !!process.env.CI,
  outputDir: 'work/test-results',
  webServer: { command: 'node scripts/preview.js --test', url: baseURL },
  use: { baseURL, javaScriptEnabled: false },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { name: 'phone', use: devices['Pixel 5'] }
  ]
});
