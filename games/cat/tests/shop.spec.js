// Cat game: buying at the corner shop and feeding from the kitchen.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, modalOpen, open, tapItem, adultSave } = require('./helpers');

test('shop: a tin, treats and the cosy bed', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ money: 100 });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapItem(page, 'shop', () => modalOpen(page));
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('Corner shop');
  await expect(box.locator('#shopMoney')).toHaveText(String(before.money));

  await box.locator('[data-do="food"]').click();
  await expect(box.locator('#shopMoney')).toHaveText(String(before.money - 10));
  await box.locator('[data-do="treats"]').click();
  await expect(box.locator('#shopMoney')).toHaveText(String(before.money - 16));
  await box.locator('[data-do="bed"]').click();
  await expect(box.locator('#shopMoney')).toHaveText(String(before.money - 56));

  const s = await saved(page);
  expect(s.money).toBe(before.money - 56);
  expect(s.pantry).toBe(before.pantry + 3);
  expect(s.inv.treats).toBe(before.inv.treats + 3);
  expect(s.bed).toBe(1);

  await box.locator('[data-do="close"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  const sign = page.locator('#hudStatus');
  await expect(sign).toContainText(`🪙 ${before.money - 56} coins`);
  await expect(sign).toContainText(`🍽 ${before.pantry + 3} meals`);
  await expect(sign).toContainText(`🍬 ${before.inv.treats + 3} treats`);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('kitchen: fill her bowl uses one meal', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave();
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapItem(page, 'kitchen', () => modalOpen(page));
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('The kitchen');
  await box.locator('[data-do="feed"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await expect.poll(async () => (await saved(page)).pantry).toBe(before.pantry - 1);
  const s = await saved(page);
  expect(s.stats.food).toBe(before.stats.food + 40);
  expect(s.ap).toBe(before.ap - 1);
  await expect(page.locator('#hudStatus')).toContainText(`🍽 ${before.pantry - 1} meals`);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
