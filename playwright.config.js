// Browser tests for the games. Run all: `npx playwright test`.
// Run one game: `npx playwright test games/cat`. factory/checks.sh picks the
// games a change touched. PORT lets several checkouts test at once.
const { defineConfig, devices } = require('@playwright/test');

const port = Number(process.env.PORT || 8780);

module.exports = defineConfig({
  testMatch: ['games/*/tests/*.spec.js', 'tests/*.spec.js'],
  testIgnore: ['**/node_modules/**', '.worktrees/**'],
  timeout: 60_000,
  retries: 1,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    actionTimeout: 10_000, // a broken game fails fast instead of waiting a minute per click
    // Full Chromium with software 3D, so three.js can draw without a GPU.
    channel: 'chromium',
    launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 }, hasTouch: true } },
  ],
  webServer: {
    command: `python3 -m http.server ${port} --bind 127.0.0.1`,
    url: `http://127.0.0.1:${port}/index.html`,
    reuseExistingServer: false,
  },
});
