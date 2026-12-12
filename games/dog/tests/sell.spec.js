// Dog game: "New family" for a household dog (issue #41).
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, open, openCareRing, ringTap, adultSave } = require('./helpers');

// housePrice() in js/modals.js: care (the four needs), coat, bond and vaccine, easing with age.
const housePrice = (h, s) => {
  const st = h.stats, care = (st.food + st.water + st.fun + st.clean) / 4;
  const raw = 40 + care * 0.5 + (h.fur === 'spotted' || h.fur === 'collie' ? 15 : 0) + st.bond * 0.25 + (h.vaccinated ? 10 : 0);
  const age = s.day - h.born, ageF = age <= 30 ? 1 : Math.max(0.6, 1 - (age - 30) * 0.01);
  return Math.round(raw * ageF / 5) * 5;
};

const rex = born => ({ name: 'Rex', fur: 'spotted', sex: 'boy', born, lifespan: 400, bond: 40, vaccinated: true,
  stats: { food: 80, water: 80, fun: 80, clean: 80, bond: 40, health: 80 } });
const daisy = { name: 'Daisy', fur: 'cream', sex: 'girl', born: 40, lifespan: 400, bond: 65, vaccinated: false,
  look: { collar: 'pink' }, stats: { food: 55, water: 60, fun: 40, clean: 70, bond: 65, health: 90 } };

async function openSell(page, id) {
  await page.locator(`#picker [data-sel="${id}"]`).click();
  await openCareRing(page);
  const items = page.locator('#ring .rb');
  await expect(items.last()).toHaveAttribute('data-rk', 'sell');
  await expect(items.last()).toHaveText('New family');
  await ringTap(page, '[data-rk="sell"]');
  await expect(page.locator('#modal')).toHaveClass(/open/);
}

test('selling the first of two household dogs keeps the second', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ household: [rex(50), daisy] });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  const start = await saved(page);
  const keepEnt = await page.evaluate(() => { window.__daisy = crowd.find(c => c.key === 'h1'); return { x: window.__daisy.x, y: window.__daisy.y }; });
  expect(keepEnt.x).toBeGreaterThan(0);
  await openSell(page, 'h:0');
  const price = housePrice(before.household[0], before);
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('A new family for Rex?');
  await expect(box.locator('.pup-card svg')).toBeVisible();
  await expect(box).toContainText(`They offer ${price} coins`);
  await expect(box).toContainText('photos of his new garden');
  await expect(box).not.toContainText(/\b(she|her)\b/i);
  await expect(box.locator('[data-do="close"]')).toHaveText('Keep Rex');
  await box.locator('[data-do="sell"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);

  await expect.poll(async () => (await saved(page)).household.length).toBe(1);
  const s = await saved(page);
  expect(s.money).toBe(before.money + price);
  expect(s.household[0]).toEqual(start.household[1]);
  const last = s.log[s.log.length - 1];
  expect(JSON.stringify(last)).toContain(`Rex goes to a new family. ${price} coins`);
  await expect(page.locator('#plaque')).toContainText(`${before.money + price} coins`);
  await expect(page.locator('#picker [data-sel="h:0"]')).toContainText('Daisy');
  await expect(page.locator('#picker [data-sel="h:1"]')).toHaveCount(0);
  await expect(page.locator('#selcard .sname')).toHaveText('Bella');
  // the remaining dog keeps its place in the room: the same crowd entry, now h0
  expect(await page.evaluate(() => crowd.find(c => c.key === 'h0') === window.__daisy && window.__daisy.i === 0)).toBe(true);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

for (const [age, coins] of [[20, 115], [60, 80], [100, 70]]) {
  test(`the price at ${age} days, and Keep changes nothing`, async ({ page }) => {
    const errors = watchErrors(page);
    const base = adultSave();
    const before = adultSave({ household: [rex(base.day - age)] });
    expect(housePrice(before.household[0], before)).toBe(coins);
    await fixRandom(page);
    await seed(page, before);
    await open(page);

    const start = await saved(page);
    await openSell(page, 'h:0');
    const box = page.locator('#modalBox');
    await expect(box.locator('[data-do="sell"]')).toHaveText(`Sell for ${coins} coins`);
    await box.locator('[data-do="close"]').click();
    await expect(page.locator('#modal')).not.toHaveClass(/open/);
    await page.waitForTimeout(300);
    const s = await saved(page);
    expect(s.money).toBe(start.money);
    expect(s.household).toEqual(start.household);
    expect(s.log).toEqual(start.log);
    expect(errors).toEqual([]);
  });
}

test('the main dog and puppies have no sell button', async ({ page }) => {
  const errors = watchErrors(page);
  const base = adultSave();
  const litter = { kittens: [{ name: 'Pip', fur: 'merle', sex: 'girl', bond: 20 }], born: base.day - 12, clean: 80, social: 40, health: 80 };
  await fixRandom(page);
  await seed(page, adultSave({ litters: 1, litter, household: [rex(40)] }));
  await open(page);

  for (const id of ['main', 'p:0']) {
    await page.locator(`#picker [data-sel="${id}"]`).click();
    await page.locator('#selcard [data-hud="ring"]').click();
    for (const tab of ['tricks', 'care', 'out']) {
      await ringTap(page, `[data-rtab="${tab}"]`);
      await expect(page.locator(`#ring [data-rtab="${tab}"]`)).toHaveClass(/on/);
      await expect(page.locator('#ring [data-rk="sell"]')).toHaveCount(0);
    }
  }
  // calling ringDo('sell') for the main dog opens nothing
  await page.locator('#picker [data-sel="main"]').click();
  await page.evaluate(() => ringDo('sell'));
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await page.waitForTimeout(300);
  expect(errors).toEqual([]);
});
