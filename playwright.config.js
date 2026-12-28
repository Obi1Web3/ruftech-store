const { defineConfig, devices } = require('@playwright/test');
const externalServer=Boolean(process.env.E2E_BASE_URL);
module.exports = defineConfig({
  testDir: './tests/e2e', timeout: 30000, fullyParallel: true, reporter: 'list',
  globalTeardown: externalServer?undefined:'./tests/e2e-global-teardown.js',
  use: { baseURL: process.env.E2E_BASE_URL || 'http://127.0.0.1:3100', trace: 'retain-on-failure' },
  webServer: externalServer?undefined:{ command: `"${process.execPath}" tests/e2e-server.js`, url: 'http://127.0.0.1:3100/health', reuseExistingServer: false, timeout: 15000, gracefulShutdown: { signal:'SIGTERM', timeout:5000 } },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }]
});
