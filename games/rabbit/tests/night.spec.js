// Rabbit game: the hutch's bedtime prompt and the night's maths.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, open, tapHutch, waitNight, adultSave, adultNight } = require('./helpers');

test('hutch with energy left asks first, and "Not yet" keeps the day', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ ap: 5 });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapHutch(page);
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('Bedtime?');
  await expect(box.locator('[data-do="yes"]')).toHaveText('Put her to bed');
  await expect(box.locator('[data-do="close"]')).toHaveText('Not yet');

  await box.locator('[data-do="close"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await page.waitForTimeout(1500);
  await expect(page.locator('#hStats')).toContainText('Day 31');
  const s = await saved(page);
  expect(s.day).toBe(31);
  expect(s.ap).toBe(5);
  expect(errors).toEqual([]);
});

test('"Put her to bed" passes the night, and the needs follow the formulas', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ ap: 3, stats: { food: 60, water: 70, fun: 55, clean: 50, bond: 40 }, health: 70 });
  const want = adultNight(before);
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapHutch(page);
  await page.locator('#modalBox [data-do="yes"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await waitNight(page, 32);

  const s = await saved(page);
  expect(s.ap).toBe(5);
  expect(s.stats.water).toBe(before.stats.water - 28);
  expect(s.stats).toEqual(want.stats);
  expect(s.health).toBe(want.health);
  await expect(page.locator('#hStats')).toContainText('Day 32');
  await expect(page.locator('#energy .pips i.off')).toHaveCount(0);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
