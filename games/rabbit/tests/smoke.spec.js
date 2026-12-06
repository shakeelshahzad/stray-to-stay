// Rabbit game: basic browser checks. Each runs at desktop and phone size.
// Add a test here for every new rabbit feature.
const { test, expect } = require('@playwright/test');

const KEY = 'stray-to-stay-rabbit-v1';
const URL = '/games/rabbit/';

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

test('fresh game: intro, name the rabbit, home opens', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(URL);
  await page.locator('#iNext').click();
  await page.locator('#iNext').click();
  await page.locator('#petName').fill('Testy');
  await page.locator('#iStart').click();
  await expect.poll(async () => (await saved(page))?.phase).toBe('home');
  const s = await saved(page);
  expect(s.name).toBe('Testy');
  expect(s.ap).toBe(5);
  await expect(page.getByText('Testy').filter({ visible: true }).first()).toBeVisible();
  await page.waitForTimeout(1000);
  expect(errors).toEqual([]);
});

test('old save from before the newer fields still loads', async ({ page }) => {
  const errors = watchErrors(page);
  // The test save from CLAUDE.md: an adult with 3 kits and one household rabbit,
  // missing every newer key.
  const old = {
    phase: 'home', name: 'Oldie', day: 31, ap: 5, apMax: 5, fur: 'agouti', money: 500,
    stats: { food: 60, water: 60, fun: 60, clean: 60, bond: 50 }, health: 80,
    inv: { milk: 6, food: 12, toys: 1, treats: 10 },
    litter: {
      kittens: [
        { fur: 'white', name: 'Pip', sex: 'doe', decision: '' },
        { fur: 'dutch', name: 'Acorn', sex: 'buck', decision: '' },
        { fur: 'sandy', name: 'Fern', sex: 'doe', decision: '' },
      ],
      born: 23, clean: 60, social: 20, health: 70, runt: 2, runtStr: 45, runtFed: false, checked: false,
    },
    household: [{ name: 'Bramble', fur: 'lop', sex: 'buck', born: 1 }], log: [],
  };
  await page.addInitScript(([k, s]) => {
    if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, s); sessionStorage.setItem('seeded', '1'); }
  }, [KEY, JSON.stringify(old)]);
  await page.goto(URL);
  await expect(page.getByText('Oldie').filter({ visible: true }).first()).toBeVisible();
  await page.waitForTimeout(1000);
  // The game migrates in memory and saves on the next action, so check the page.
  await expect(page.getByText('Day 31').filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText('Bramble').filter({ visible: true }).first()).toBeVisible();
  expect(errors).toEqual([]);
});
