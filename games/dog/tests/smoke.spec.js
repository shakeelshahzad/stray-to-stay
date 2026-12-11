// Dog game: basic browser checks. Each runs at desktop and phone size.
// Add a test here for every new dog feature.
const { test, expect } = require('@playwright/test');

const KEY = 'stray-to-stay-dog-v1';
const URL = '/games/dog/';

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

test('fresh game: intro, name the dog, home opens', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(URL);
  await page.locator('#iNext').click();
  await page.locator('#iNext').click();
  await page.locator('#dogName').fill('Testy');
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
  // Shape from before the kitchen, toy box, room and missions (VERIFY.md "Old save").
  const old = {
    v: 2, phase: 'home', intro: 2, day: 17, ap: 5, apMax: 5, name: 'Oldie', fur: 'golden',
    stats: { food: 60, water: 60, fun: 50, clean: 50, bond: 40 },
    health: 80, money: 120, inv: { treats: 0, food: 3, milk: 1, toys: 1 },
    vaccinated: true, sick: false, pregnant: null, litter: null, household: [],
    spayed: false, litters: 0, cooldown: 0, dayBond: 0, log: [],
  };
  await page.addInitScript(([k, s]) => {
    if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, s); sessionStorage.setItem('seeded', '1'); }
  }, [KEY, JSON.stringify(old)]);
  await page.goto(URL);
  await expect(page.getByText('Oldie').filter({ visible: true }).first()).toBeVisible();
  await page.waitForTimeout(1000);
  // The game migrates in memory and saves on the next action, so check the page.
  await expect(page.getByText('Day 17').filter({ visible: true }).first()).toBeVisible();
  await expect(page.locator('body')).not.toHaveClass(/flat/); // 3D room, not the flat fallback
  expect(errors).toEqual([]);
});

test('split files load and an old save and a pasted code still load', async ({ page }) => {
  const errors = watchErrors(page);
  // The same old shape as the old-save test, with its own name and day.
  const seed = {
    v: 2, phase: 'home', intro: 2, day: 12, ap: 5, apMax: 5, name: 'Splitty', fur: 'golden',
    stats: { food: 60, water: 60, fun: 50, clean: 50, bond: 40 },
    health: 80, money: 120, inv: { treats: 0, food: 3, milk: 1, toys: 1 },
    vaccinated: true, sick: false, pregnant: null, litter: null, household: [],
    spayed: false, litters: 0, cooldown: 0, dayBond: 0, log: [],
  };
  await page.addInitScript(([k, s]) => {
    if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, s); sessionStorage.setItem('seeded', '1'); }
  }, [KEY, JSON.stringify(seed)]);
  await page.goto(URL);
  await expect(page.getByText('Splitty').filter({ visible: true }).first()).toBeVisible();
  // No inline code is left apart from the two three.js loader lines, and the CSS is a linked file.
  expect(await page.locator('style').count()).toBe(0);
  expect(await page.locator('script[src^="js/"]').count()).toBe(16);
  // The six small helpers come from the one shared file at the repo root.
  expect(await page.locator('script[src="../../shared/helpers.js"]').count()).toBe(1);
  expect(await page.locator('link[href="css/game.css"]').count()).toBe(1);
  const inline = await page.locator('script:not([src])').evaluateAll(els => els.map(e => e.textContent));
  expect(inline).toHaveLength(2);
  for (const t of inline) expect(t).toContain('document.write');
  // Paste the save as a code (with a new name and day so the load shows) and load it.
  const code = JSON.stringify({ game: 'stray-to-stay-dog', version: 1, state: { ...seed, name: 'Pasty', day: 9 } });
  // Something can sit over the menu buttons on a phone, so send the clicks straight to them.
  await page.locator('[data-tool="settings"]').dispatchEvent('click');
  await page.locator('[data-set="save"]').dispatchEvent('click');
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
  await page.locator('#dogName').fill(name);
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
    v: 2, phase: 'home', intro: 2, day: 12, ap: 5, apMax: 5, name: 'Safey', fur: 'golden',
    stats: { food: 60, water: 60, fun: 50, clean: 50, bond: 40 },
    health: 80, money: 120, inv: { treats: 0, food: 3, milk: 1, toys: 1 },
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
  await expect(page.getByText('Your dog and your save are safe.')).toBeVisible();
  await page.waitForTimeout(1000);
  const early = errors.length;
  await page.waitForTimeout(1000);
  expect(await page.evaluate(k => localStorage.getItem(k), KEY)).toBe(seed);
  await page.waitForTimeout(1000);
  expect(errors.length).toBe(early);
});
