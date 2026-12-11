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

test('split files load, an old save and a pasted code load', async ({ page }) => {
  const errors = watchErrors(page);
  // The same old save as above, missing every newer key (mis, layout, yardLvl, outfit...).
  const seed = {
    phase: 'home', name: 'Splitty', day: 31, ap: 5, apMax: 5, fur: 'agouti', money: 500,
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
  }, [KEY, JSON.stringify(seed)]);
  await page.goto(URL);
  await expect(page.getByText('Splitty').filter({ visible: true }).first()).toBeVisible();
  // No inline code is left: only the import map is inline, and the CSS is a linked file.
  expect(await page.locator('script:not([src]):not([type="importmap"])').count()).toBe(0);
  expect(await page.locator('style').count()).toBe(0);
  expect(await page.locator('script[type="importmap"]').count()).toBe(1);
  expect(await page.locator('script[src^="js/"]').count()).toBe(17);
  // The six small helpers come from the one shared file at the repo root, and they are live.
  expect(await page.locator('script[src="../../shared/helpers.js"]').count()).toBe(1);
  expect(await page.evaluate(() => [typeof $, typeof clamp, typeof rnd, typeof chance, typeof esc, typeof shade]))
    .toEqual(Array(6).fill('function'));
  expect(await page.locator('link[href="css/game.css"]').count()).toBe(1);
  // The game fills in the newer keys in memory and saves on the next action:
  // turn the sound off and on again to save, then check them.
  await page.locator('#soundBtn').click();
  await page.locator('#soundBtn').click();
  await expect.poll(async () => (await saved(page))?.mis).toBeDefined();
  expect((await saved(page)).layout).toBeDefined();
  // Paste the save as a code (with a new name and day so the load shows) and load it.
  const code = JSON.stringify({ game: 'stray-to-stay-rabbit', version: 1, state: { ...seed, name: 'Pasty', day: 9 } });
  await page.locator('#saveBtn').click();
  await page.locator('#loadCode').fill(code);
  await page.getByRole('button', { name: 'Load code' }).click();
  const replace = page.getByRole('button', { name: 'Load it' });
  if (await replace.isVisible()) await replace.click();
  await expect.poll(async () => (await saved(page))?.name).toBe('Pasty');
  expect((await saved(page)).day).toBe(9);
  expect(errors).toEqual([]);
});

test('a name with <, >, & and " shows as plain text', async ({ page }) => {
  const errors = watchErrors(page);
  const name = '<i>Al</i> & "B"';
  await page.goto(URL);
  await page.locator('#iNext').click();
  await page.locator('#iNext').click();
  await page.locator('#petName').fill(name);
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
    phase: 'home', name: 'Safey', day: 31, ap: 5, apMax: 5, fur: 'agouti', money: 500,
    stats: { food: 60, water: 60, fun: 60, clean: 60, bond: 50 }, health: 80,
    inv: { milk: 6, food: 12, toys: 1, treats: 10 }, litter: null, household: [], log: [],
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
  await expect(page.getByText('Your rabbit and your save are safe.')).toBeVisible();
  await page.waitForTimeout(1000);
  const early = errors.length;
  await page.waitForTimeout(1000);
  expect(await page.evaluate(k => localStorage.getItem(k), KEY)).toBe(seed);
  await page.waitForTimeout(1000);
  expect(errors.length).toBe(early);
});
