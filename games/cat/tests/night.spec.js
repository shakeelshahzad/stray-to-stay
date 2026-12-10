// Cat game: the bed prompt and the night's maths.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, modalOpen, open, tapItem, adultSave, adultNight } = require('./helpers');

test('bed with energy left asks first, and a nap keeps the day', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ ap: 5 });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapItem(page, 'bed', () => modalOpen(page));
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('Bedtime?');
  await expect(box.locator('[data-do="sleep"]')).toHaveText('Sleep now');
  await expect(box.locator('[data-do="nap"]')).toHaveText('Just a nap');

  await box.locator('[data-do="nap"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await page.waitForTimeout(1500);
  await expect(page.locator('#hudStatus .day')).toHaveText('Day 61');
  const s = await saved(page);
  expect(s.day).toBe(61);
  expect(s.ap).toBe(5);
  expect(errors).toEqual([]);
});

test('bed with no energy sleeps at once, and the night follows the formulas', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({
    ap: 0, stats: { food: 60, water: 70, fun: 55, clean: 50, bond: 40 }, health: 70,
  });
  const want = adultNight(before);
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapItem(page, 'bed', async () => (await saved(page)).day === 62, 20000);
  expect(await modalOpen(page)).toBe(false);
  await expect(page.locator('#hudStatus .day')).toHaveText('Day 62');
  await expect(page.locator('#toast')).toHaveText('Good morning! Day 62.');
  await expect(page.locator('#hudStatus .nrg i:not(.off)')).toHaveCount(5);

  const s = await saved(page);
  expect(s.ap).toBe(5);
  expect(s.stats).toEqual(want.stats);
  expect(s.health).toBe(want.health);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
