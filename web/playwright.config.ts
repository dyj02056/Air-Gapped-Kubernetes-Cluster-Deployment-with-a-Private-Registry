import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e',
  webServer: { command: 'npx serve out -l 4173 -n', port: 4173, reuseExistingServer: true },
  use: { baseURL: 'http://localhost:4173', channel: 'chrome' },
});
