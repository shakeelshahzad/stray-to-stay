// Rabbit game: daily care of the main rabbit through "All activities".
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, open, doActivity, adultSave } = require('./helpers');

test('feed, water, brush and sit with her', async ({ page }) => {
  const errors = watchErrors(page);
  // Needs in the middle, so no change is cut off at 100.
  const before = adultSave({ stats: { food: 40, water: 40, fun: 40, clean: 40, bond: 40 } });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  const off = page.locator('#energy .pips i.off');
  const chips = page.locator('#chips');
  await expect(off).toHaveCount(0);
  await expect(chips).toContainText(`Shed: ${before.inv.food} hay, ${before.inv.treats} treats`);

  // Each step: the action, then what it adds to the saved needs.
  const steps = [
    ['feed', { food: 40 }],
    ['water', { water: 50 }],
    ['brush', { clean: 25 }],
    ['cuddle', { bond: 8, fun: 6 }],
  ];
  let prev = before;
  for (const [id, gain] of steps) {
    await doActivity(page, id);
    await expect.poll(async () => (await saved(page)).ap, { message: `${id} uses one energy` }).toBe(prev.ap - 1);
    const s = await saved(page);
    for (const [need, n] of Object.entries(gain)) expect(s.stats[need], `${id}: ${need}`).toBe(prev.stats[need] + n);
    expect(s.inv.food).toBe(prev.inv.food - (id === 'feed' ? 1 : 0));
    await expect(off).toHaveCount(5 - s.ap);
    await expect(chips).toContainText(`Shed: ${s.inv.food} hay, ${s.inv.treats} treats`);
    prev = s;
  }
  expect(prev.ap).toBe(1);
  expect(prev.inv.food).toBe(before.inv.food - 1);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
