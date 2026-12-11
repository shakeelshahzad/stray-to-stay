// Dog game: buying at the corner shop and the kitchen window.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, modalOpen, open, tapItem, adultSave } = require('./helpers');

test('shop: a bag of food, a jar of treats and the cosy bed', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave();
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapItem(page, 'shop', () => modalOpen(page));
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('Corner shop');
  await expect(box).toContainText(`You have ${before.money} coins`);

  await box.locator('[data-do="food5"]').click();
  await expect(box).toContainText(`You have ${before.money - 15} coins`);
  await box.locator('[data-do="treats"]').click();
  await expect(box).toContainText(`You have ${before.money - 24} coins`);
  await box.locator('[data-do="bed"]').click();
  await expect(box).toContainText(`You have ${before.money - 64} coins`);

  const s = await saved(page);
  expect(s.money).toBe(before.money - 64);
  expect(s.kitchen.food).toBe(before.kitchen.food + 5);
  expect(s.inv.treats).toBe(before.inv.treats + 5);
  expect(s.bed).toBe(1);

  await box.locator('[data-do="close"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await expect(page.locator('#plaque')).toContainText(`${before.money - 64} coins`);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('shop: the 5-meal bag is off when the kitchen is nearly full', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ kitchen: { food: 36, milk: 0 } });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapItem(page, 'shop', () => modalOpen(page));
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('Corner shop');
  const buy = box.locator('[data-do="food5"]');
  await expect(buy).toBeDisabled();
  await expect(box.locator('.item:has([data-do="food5"]) .price')).toHaveText('Kitchen full');
  expect((await saved(page)).kitchen.food).toBe(36);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('kitchen: the window shows the stored meals', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ kitchen: { food: 7, milk: 3 } });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapItem(page, 'kitchen', () => modalOpen(page));
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('The kitchen');
  await expect(box).toContainText('7 of 40 meals stored');
  await expect(box).toContainText('3 of 12 bottles');
  await expect(box.locator('.item').first().locator('.price')).toHaveText('7');
  await expect(box.locator('[data-do="feed"]')).toContainText('Fill her bowl');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
