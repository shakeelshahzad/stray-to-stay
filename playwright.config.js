// Browser tests for the games. Run all: `npx playwright test`.
// Run one game: `npx playwright test games/cat`. factory/checks.sh picks the
// games a change touched. PORT lets several checkouts test at once.
const path = require('path');
const { defineConfig, devices } = require('@playwright/test');

const port = Number(process.env.PORT || 8780);

module.exports = defineConfig({
  // Absolute paths, so only this checkout's own tests match. Relative
  // patterns also matched the copies of the repo that factory jobs and other
  // sessions keep in .worktrees/ and .claude/worktrees/: a job's checkout
  // found no tests, and the main checkout loaded the copies' tests too.
  testMatch: [path.join(__dirname, 'games/*/tests/*.spec.js'), path.join(__dirname, 'tests/*.spec.js')],
  testIgnore: ['**/node_modules/**'],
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
    // Python's plain file server, with a longer queue for waiting connections.
    // Its default of 5 turned away some of the ~50 model and sound files a
    // game loads at once, and the tests saw those as load errors.
    command: `python3 -c "import runpy, socketserver, sys; socketserver.TCPServer.request_queue_size = 128; sys.argv = ['http.server', '${port}', '--bind', '127.0.0.1']; runpy.run_module('http.server', run_name='__main__')"`,
    url: `http://127.0.0.1:${port}/index.html`,
    reuseExistingServer: false,
  },
});
