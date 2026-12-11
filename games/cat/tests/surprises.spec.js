// Cat game: the mouse surprise and the first goal.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, open, tapItem, adultSave } = require('./helpers');

test('mouse surprise: chase it out', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ event: { kind: 'mouse', who: -1, day: 61 } });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  const banner = page.locator('#eventBanner');
  await expect(banner).toHaveClass(/on/);
  await expect(banner).toContainText('A mouse in the house');
  await banner.locator('[data-ev]').click();
  await expect(banner).not.toHaveClass(/on/);
  await expect.poll(async () => (await saved(page)).event).toBeNull();
  const s = await saved(page);
  expect(s.stats.fun).toBe(before.stats.fun + 10);
  expect(s.ap).toBe(before.ap);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('first goal: fill a food bowl pays 10 coins', async ({ page }) => {
  const errors = watchErrors(page);
  // Day 11 is a 3-month kitten, so the bowl uses kitchen meals. Not vaccinated
  // and no counts yet, so no other goal is done.
  const before = adultSave({ day: 11, vaccinated: false, missions: {}, counts: {}, pantry: 5 });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  expect((await saved(page)).missions).toEqual({});
  await tapItem(page, 'food', async () => (await saved(page)).pantry === before.pantry - 1);
  await expect(page.locator('#toast')).toContainText('Goal done');
  const s = await saved(page);
  expect(s.missions).toEqual({ feed1: 11 });
  expect(s.money).toBe(before.money + 10);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

// Known bug: render() draws the status sign first and only then runs
// checkMissions(), which pays the reward. So the sign still shows the old
// coins (200) until something else redraws it. It should show the new total
// (210) as soon as the goal is done.
test('first goal: the sign shows the reward coins at once', async ({ page }) => {
  test.fail();
  const errors = watchErrors(page);
  const before = adultSave({ day: 11, vaccinated: false, missions: {}, counts: {}, pantry: 5 });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapItem(page, 'food', async () => (await saved(page)).pantry === before.pantry - 1);
  await expect.poll(async () => (await saved(page)).money).toBe(before.money + 10);
  await expect(page.locator('#hudStatus')).toContainText(`🪙 ${before.money + 10} coins`, { timeout: 3000 });
  expect(errors).toEqual([]);
});
