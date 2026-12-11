// Rabbit game: the Hollow Lane feed store and the feed shed.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, open, doActivity, adultSave } = require('./helpers');

test('feed store: a big sack, treats and the wooden hutch', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ money: 200 });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await doActivity(page, 'shop');
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('Hollow Lane feed store');
  // The price shown next to a Buy button.
  const price = async k => Number(await box.locator('.item', { has: page.locator(`[data-do="${k}"]`) }).locator('.price').textContent());

  let money = before.money;
  const buy = async k => {
    const p = await price(k);
    await box.locator(`[data-do="${k}"]`).click();
    money -= p;
    await expect.poll(async () => (await saved(page)).money, { message: `buy ${k}` }).toBe(money);
    await expect(box.locator('p').first()).toContainText(`You have ${money} coins`);
  };

  await buy('food12');
  await expect(page.locator('#toast')).toHaveText('Stacked in the feed shed.');
  await buy('treats');
  await expect(page.locator('#toast')).toHaveText('Stacked in the feed shed.');
  await expect(box.locator('.item', { has: page.locator('[data-do="bed"]') })).toContainText('Wooden hutch');
  await buy('bed');
  await expect(page.locator('#toast')).toHaveText('Bought.');

  const s = await saved(page);
  expect(s.money).toBe(before.money - 32 - 6 - 40);
  expect(s.inv.food).toBe(before.inv.food + 12);
  expect(s.inv.treats).toBe(before.inv.treats + 3);
  expect(s.bed).toBe(1);

  await box.locator('[data-do="close"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await expect(page.locator('#hStats')).toContainText(String(s.money));
  await expect(page.locator('#chips')).toContainText(`Shed: ${s.inv.food} hay, ${s.inv.treats} treats`);

  await doActivity(page, 'shed');
  await expect(box.locator('h2')).toHaveText('The feed shed');
  await expect(box).toContainText(`Hay and pellets: ${before.inv.food + 12} servings`);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
