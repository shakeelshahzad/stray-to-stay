// Dog game: the bed prompt and the night's maths.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, modalOpen, open, tapItem, adultSave, dogNight } = require('./helpers');

test('bed with energy left asks first, and "Not yet" keeps the day', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ ap: 5 });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  const menu = page.locator('#dogMenu');
  await tapItem(page, 'bed', () => menu.evaluate(m => m.classList.contains('open')));
  await expect(menu.locator('[data-dog="bedtime"]')).toContainText('Bedtime');
  await expect(menu.locator('[data-dog="cancel"]')).toContainText('Not yet');

  await menu.locator('[data-dog="cancel"]').click();
  await expect(menu).not.toHaveClass(/open/);
  await page.waitForTimeout(1500);
  await expect(page.locator('#plaque')).toContainText('Day 70');
  await expect(page.locator('#plaque')).toContainText('5 left');
  const s = await saved(page);
  expect(s.day).toBe(70);
  expect(s.ap).toBe(5);
  expect(errors).toEqual([]);
});

test('bed with no energy sleeps at once, and the night follows the formulas', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({
    ap: 0, stats: { food: 60, water: 70, fun: 55, clean: 50, bond: 40 }, health: 70,
  });
  const want = dogNight(before);
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapItem(page, 'bed', async () => (await saved(page)).day === 71, 20000);
  expect(await modalOpen(page)).toBe(false);
  await expect(page.locator('#dogMenu')).not.toHaveClass(/open/);
  await expect(page.locator('#plaque')).toContainText('Day 71');
  await expect(page.locator('#plaque')).toContainText('5 left');

  const s = await saved(page);
  expect(s.ap).toBe(5);
  expect(s.stats).toEqual(want.stats);
  expect(s.health).toBe(want.health);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
