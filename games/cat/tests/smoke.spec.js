// Cat game: basic browser checks. Each runs at desktop and phone size.
// Add a test here for every new cat feature.
const { test, expect } = require('@playwright/test');

const KEY = 'stray-to-stay-v1';
const URL = '/games/cat/';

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

const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);

test('fresh game: intro, name the cat, room opens', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(URL);
  await page.locator('#iNext').click();
  await page.locator('#iNext').click();
  await page.locator('#catName').fill('Testy');
  await page.locator('#iStart').click();
  await expect.poll(async () => (await saved(page))?.phase).toBe('home');
  const s = await saved(page);
  expect(s.name).toBe('Testy');
  expect(s.ap).toBe(5);
  await expect(page.locator('#no3d')).toBeHidden();
  await expect(page.getByText('Testy').filter({ visible: true }).first()).toBeVisible();
  await page.waitForTimeout(1000);
  expect(errors).toEqual([]);
});

test('old save from before the newer fields still loads', async ({ page }) => {
  const errors = watchErrors(page);
  const old = {
    phase: 'home', intro: 2, day: 17, ap: 5, apMax: 5, name: 'Oldie', fur: 'grey',
    stats: { food: 60, water: 60, fun: 50, clean: 50, bond: 40 },
    health: 80, money: 120, inv: { milk: 1, food: 4, toys: 0, treats: 2 },
    vaccinated: true, sick: false, pregnant: null, litter: null, household: [],
    spayed: false, litters: 0, cooldown: 0, dayBond: 0, log: [],
  };
  await page.addInitScript(([k, s]) => {
    if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, s); sessionStorage.setItem('seeded', '1'); }
  }, [KEY, JSON.stringify(old)]);
  await page.goto(URL);
  await expect(page.getByText('Oldie').filter({ visible: true }).first()).toBeVisible();
  await page.waitForTimeout(1000);
  const s = await saved(page);
  expect(s.day).toBe(17);
  expect(s.pantry).toBe(4); // old food tins moved to the kitchen
  expect(errors).toEqual([]);
});

test('split files load and the test hook works', async ({ page }) => {
  const errors = watchErrors(page);
  const seed = {
    phase: 'home', intro: 2, day: 12, ap: 5, apMax: 5, name: 'Splitty', fur: 'grey',
    stats: { food: 60, water: 60, fun: 50, clean: 50, bond: 40 },
    health: 80, money: 120, inv: { milk: 1, food: 4, toys: 0, treats: 2 },
    vaccinated: true, sick: false, pregnant: null, litter: null, household: [],
    spayed: false, litters: 0, cooldown: 0, dayBond: 0, log: [],
  };
  await page.addInitScript(([k, s]) => {
    if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, s); sessionStorage.setItem('seeded', '1'); }
  }, [KEY, JSON.stringify(seed)]);
  await page.goto(URL);
  await expect(page.getByText('Splitty').filter({ visible: true }).first()).toBeVisible();
  // No inline code is left: every script has a src, and the CSS is a linked file.
  expect(await page.locator('script:not([src])').count()).toBe(0);
  expect(await page.locator('style').count()).toBe(0);
  expect(await page.locator('script[src^="js/"]').count()).toBe(15);
  // The six small helpers come from the one shared file at the repo root.
  expect(await page.locator('script[src="../../shared/helpers.js"]').count()).toBe(1);
  expect(await page.locator('link[href="css/game.css"]').count()).toBe(1);
  expect(await page.evaluate(() => !!window.__stray)).toBe(true);
  expect(await page.evaluate(() => window.__stray.state.day)).toBe(12);
  // Paste the save as a code (with a new name and day so the load shows) and load it.
  const code = JSON.stringify({ game: 'stray-to-stay', version: 1, state: { ...seed, name: 'Pasty', day: 9 } });
  // On desktop the open goals list sits over the save button, so send the click straight to it.
  await page.locator('#hudTools [data-tool="save"]').dispatchEvent('click');
  await page.locator('#loadCode').fill(code);
  await page.getByRole('button', { name: 'Load code' }).click();
  const replace = page.getByRole('button', { name: 'Load it' });
  if (await replace.isVisible()) await replace.click();
  await expect.poll(async () => (await saved(page))?.name).toBe('Pasty');
  expect((await saved(page)).day).toBe(9);
  expect(await page.evaluate(() => window.__stray.state.day)).toBe(9);
  expect(errors).toEqual([]);
});

test('a name with <, >, & and " shows as plain text', async ({ page }) => {
  const errors = watchErrors(page);
  const name = '<i>Al</i> & "B"';
  await page.goto(URL);
  await page.locator('#iNext').click();
  await page.locator('#iNext').click();
  await page.locator('#catName').fill(name);
  await page.locator('#iStart').click();
  await expect.poll(async () => (await saved(page))?.phase).toBe('home');
  expect((await saved(page)).name).toBe(name);
  await expect(page.getByText(name, { exact: true }).filter({ visible: true }).first()).toBeVisible();
  expect(await page.locator('i', { hasText: 'Al' }).count()).toBe(0);
  await page.waitForTimeout(1000);
  expect(errors).toEqual([]);
});

test('missing shared helpers file: friendly message, save untouched, no repeating errors', async ({ page }) => {
  const seed = JSON.stringify({
    phase: 'home', intro: 2, day: 12, ap: 5, apMax: 5, name: 'Safey', fur: 'grey',
    stats: { food: 60, water: 60, fun: 50, clean: 50, bond: 40 },
    health: 80, money: 120, inv: { milk: 1, food: 4, toys: 0, treats: 2 },
    vaccinated: true, sick: false, pregnant: null, litter: null, household: [],
    spayed: false, litters: 0, cooldown: 0, dayBond: 0, log: [],
  });
  // The one-off load errors are expected here, so count them instead of failing on them.
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/shared/helpers.js', route => route.abort());
  await page.addInitScript(([k, s]) => {
    if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, s); sessionStorage.setItem('seeded', '1'); }
  }, [KEY, seed]);
  await page.goto(URL);
  await expect(page.getByText('The game could not load')).toBeVisible();
  await expect(page.getByText('Your cat and your save are safe.')).toBeVisible();
  await page.waitForTimeout(1000);
  const early = errors.length;
  await page.waitForTimeout(1000);
  expect(await page.evaluate(k => localStorage.getItem(k), KEY)).toBe(seed);
  await page.waitForTimeout(1000);
  expect(errors.length).toBe(early);
  expect(await page.evaluate(() => !!window.__stray)).toBe(false);
});
