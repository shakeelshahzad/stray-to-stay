// The home page links to all three games.
const { test, expect } = require('@playwright/test');

// Fails the test on any page error, console error or failed file load.
// The browser asks for /favicon.ico on its own; the site has none, so skip it.
function watchErrors(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push(m.text());
  });
  page.on('response', r => {
    if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) errors.push(`${r.status()} ${r.url()}`);
  });
  page.on('requestfailed', r => errors.push(`failed ${r.url()}`));
  return errors;
}

test('home page loads and links to every game', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  for (const g of ['cat', 'dog', 'rabbit']) {
    await expect(page.locator(`a[href="games/${g}/"]`)).toBeVisible();
  }
  expect(errors).toEqual([]);
});
