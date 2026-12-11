// Dog game: daily care of the main dog, through the Care ring and the pad booth.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, open, tapItem, openCareRing, adultSave } = require('./helpers');

test('baby feed: a bottle from the Care ring uses 1 milk', async ({ page }) => {
  const errors = watchErrors(page);
  // Day 3 is a month-old baby, so feeding warms a bottle of milk.
  const before = adultSave({ day: 3, kitchen: { food: 0, milk: 2 } });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await openCareRing(page);
  await expect(page.locator('#ring [data-rk="feed"]')).toContainText('Bottle');
  await page.locator('#ring [data-rk="feed"]').click();
  await expect.poll(async () => (await saved(page)).kitchen.milk).toBe(before.kitchen.milk - 1);
  const s = await saved(page);
  expect(s.stats.food).toBe(before.stats.food + 45);
  expect(s.stats.bond).toBe(before.stats.bond + 2);
  expect(s.kitchen.food).toBe(before.kitchen.food);
  expect(s.ap).toBe(before.ap - 1);
  await expect(page.locator('#plaque')).toContainText(`${before.ap - 1} left`);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('adult feed: the Care ring uses 1 kitchen meal', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave();
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await openCareRing(page);
  await page.locator('#ring [data-rk="feed"]').click();
  await expect.poll(async () => (await saved(page)).kitchen.food).toBe(before.kitchen.food - 1);
  const s = await saved(page);
  expect(s.stats.food).toBe(before.stats.food + 40);
  expect(s.stats.bond).toBe(before.stats.bond + 2);
  expect(s.ap).toBe(before.ap - 1);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('water, cuddle and brush from the Care ring', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave();
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  // Water: +50, 1 energy.
  await openCareRing(page);
  await page.locator('#ring [data-rk="water"]').click();
  await expect.poll(async () => (await saved(page)).stats.water).toBe(before.stats.water + 50);
  let s = await saved(page);
  expect(s.ap).toBe(before.ap - 1);

  // Cuddle with trust 20 or more: trust +8, fun +6, 1 energy.
  await openCareRing(page);
  await page.locator('#ring [data-rk="cuddle"]').click();
  await expect.poll(async () => (await saved(page)).stats.bond).toBe(before.stats.bond + 8);
  s = await saved(page);
  expect(s.stats.fun).toBe(before.stats.fun + 6);
  expect(s.ap).toBe(before.ap - 2);

  // Brush: clean +25, trust +2, 1 energy.
  await openCareRing(page);
  await page.locator('#ring [data-rk="brush"]').click();
  await expect.poll(async () => (await saved(page)).stats.clean).toBe(before.stats.clean + 25);
  s = await saved(page);
  expect(s.stats.bond).toBe(before.stats.bond + 8 + 2);
  expect(s.ap).toBe(before.ap - 3);
  await expect(page.locator('#plaque')).toContainText(`${before.ap - 3} left`);

  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('pad booth tap cleans the pad', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave();
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapItem(page, 'booth', async () => (await saved(page)).stats.clean === before.stats.clean + 30);
  const s = await saved(page);
  expect(s.ap).toBe(before.ap - 1);
  await expect(page.locator('#plaque')).toContainText(`${before.ap - 1} left`);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
