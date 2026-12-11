// Rabbit game: the fox surprise and the first to-do.
const { test, expect } = require('@playwright/test');
const { MISSION_IDS, watchErrors, seed, fixRandom, saved, open, doActivity, adultSave } = require('./helpers');

// Every to-do done except the ones named.
const doneExcept = (...left) => {
  const done = {};
  MISSION_IDS.filter(id => !left.includes(id)).forEach(id => { done[id] = 1; });
  return done;
};

test('fox surprise: shoo it away', async ({ page }) => {
  const errors = watchErrors(page);
  // Only "Handle 3 farm surprises" is left open, so it is the first to-do row.
  const before = adultSave({ event: { id: 'fox', day: 31, done: false }, mis: { c: {}, done: doneExcept('event3') }, todoOpen: true });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  const bar = page.locator('#eventBar');
  await expect(bar).toHaveClass(/show/);
  await expect(bar).toContainText('A fox is sniffing along the fence!');
  const row = page.locator('#todo li', { hasText: 'Handle 3 farm surprises' });
  await expect(row).toContainText('0/3');

  await page.locator('#evBtn').click();
  await expect(bar).not.toHaveClass(/show/);
  await expect.poll(async () => (await saved(page)).event.done).toBe(true);
  const s = await saved(page);
  expect(s.mis.c.event).toBe(1);
  expect(s.money).toBe(before.money);
  await expect(row).toContainText('1/3');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('first to-do: fresh water pays 10 coins', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ mis: { c: {}, done: doneExcept('water1') } });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await doActivity(page, 'water');
  await expect.poll(async () => (await saved(page)).mis.done.water1).toBe(before.day);
  await expect(page.locator('#toast')).toHaveText('Done: Fill the water bowl! +10 coins');
  const s = await saved(page);
  expect(s.money).toBe(before.money + 10);
  expect(s.stats.water).toBe(Math.min(100, before.stats.water + 50));
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
