// Cat game: daily care of the main cat, through room taps and the Care ring.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, open, tapItem, openCareRing, adultSave } = require('./helpers');

test('daily care: food bowl, water bowl and litter house', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave();
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapItem(page, 'food', async () => (await saved(page)).pantry === before.pantry - 1);
  let s = await saved(page);
  expect(s.stats.food).toBe(before.stats.food + 40);
  expect(s.stats.bond).toBe(before.stats.bond + 2);
  expect(s.ap).toBe(before.ap - 1);
  await expect(page.locator('#hudStatus')).toContainText(`🍽 ${before.pantry - 1} meals`);

  await tapItem(page, 'water', async () => (await saved(page)).stats.water === before.stats.water + 50);
  s = await saved(page);
  expect(s.ap).toBe(before.ap - 2);

  await tapItem(page, 'litter', async () => (await saved(page)).stats.clean === before.stats.clean + 30);
  s = await saved(page);
  expect(s.ap).toBe(before.ap - 3);
  await expect(page.locator('#hudStatus .nrg i:not(.off)')).toHaveCount(before.ap - 3);
  await expect(page.locator('#hudStatus .nrg i.off')).toHaveCount(3);

  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('daily care: pet, cuddle and brush from the Care ring', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave();
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  // Pet is free and gives the play bonus.
  await openCareRing(page);
  await page.locator('#ring .rbtn[data-r="pet"]').click();
  await expect.poll(async () => (await saved(page)).stats.fun).toBe(before.stats.fun + 2);
  let s = await saved(page);
  expect(s.ap).toBe(before.ap);

  // Cuddle with trust 20 or more: trust +8, fun +6, 1 energy.
  await openCareRing(page);
  await page.locator('#ring .rbtn[data-r="cuddle"]').click();
  await expect.poll(async () => (await saved(page)).stats.bond).toBe(before.stats.bond + 8);
  s = await saved(page);
  expect(s.stats.fun).toBe(before.stats.fun + 2 + 6);
  expect(s.ap).toBe(before.ap - 1);

  // Brush: clean +25, trust +2, 1 energy.
  await openCareRing(page);
  await page.locator('#ring .rbtn[data-r="brush"]').click();
  await expect.poll(async () => (await saved(page)).stats.clean).toBe(before.stats.clean + 25);
  s = await saved(page);
  expect(s.stats.bond).toBe(before.stats.bond + 8 + 2);
  expect(s.ap).toBe(before.ap - 2);
  await expect(page.locator('#hudStatus .nrg i.off')).toHaveCount(2);

  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
