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
