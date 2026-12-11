// Dog game: a room event and the first mission.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, open, openCareRing, adultSave } = require('./helpers');

test('thunderstorm: curtains and music calm her', async ({ page }) => {
  const errors = watchErrors(page);
  const base = adultSave();
  const before = adultSave({ event: { id: 'storm', day: base.day } });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  const banner = page.locator('#evbanner');
  await expect(banner).toHaveClass(/open/);
  await expect(banner.locator('b').first()).toHaveText('Thunderstorm');
  await banner.locator('[data-ev="1"]').click();
  await expect(banner).not.toHaveClass(/open/);
  await expect.poll(async () => (await saved(page)).event).toBeNull();
  const s = await saved(page);
  expect(s.stats.fun).toBe(before.stats.fun + 3);
  expect(s.ap).toBe(before.ap);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('first mission: one meal pays 10 coins', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ missions: {} });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await openCareRing(page);
  await page.locator('#ring [data-rk="feed"]').click();
  await expect(page.locator('#toast')).toHaveText('Mission done: First meal · 10 coins');
  const s = await saved(page);
  expect(s.missions.done.feed1).toBe(true);
  expect(s.money).toBe(before.money + 10);
  expect(s.kitchen.food).toBe(before.kitchen.food - 1);
  await expect(page.locator('#plaque')).toContainText(`${before.money + 10} coins`);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
