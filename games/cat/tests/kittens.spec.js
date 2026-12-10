// Cat game: birth and naming, the 3-month choice, and a household cat's night.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, modalOpen, open, tapItem, adultSave } = require('./helpers');

// birth() picks 2 + floor(random * 4) kittens, so 0 gives 2 and 0.99 gives 5.
for (const [r, count] of [[0, 2], [0.99, 5]]) {
  test(`birth and naming: ${count} kittens`, async ({ page }) => {
    const errors = watchErrors(page);
    const before = adultSave({ ap: 0, stats: { food: 60, water: 60, fun: 50, clean: 50, bond: 60 }, pregnant: { since: 51 } });
    await fixRandom(page, r);
    await seed(page, before);
    await open(page);

    await tapItem(page, 'bed', () => modalOpen(page), 20000);
    const box = page.locator('#modalBox');
    await expect(box.locator('h2')).toHaveText(`${count} kittens!`);
    await expect(box.locator('.kitten-card')).toHaveCount(count);

    let s = await saved(page);
    expect(s.day).toBe(62);
    expect(s.pregnant).toBeNull();
    expect(s.litter.kittens).toHaveLength(count);
    expect(s.litter.named).toBe(false);
    expect(new Set(s.litter.kittens.map(k => k.fur)).size).toBe(count);

    // An empty name keeps the locked pop-up open.
    await box.locator('#kn0').fill('');
    await box.locator('[data-do="named"]').click();
    await expect(page.locator('#toast')).toHaveText('Kitten 1 needs a name.');
    expect(await modalOpen(page)).toBe(true);
    await page.keyboard.press('Escape');
    expect(await modalOpen(page)).toBe(true);
    await expect(box.locator('h2')).toHaveText(`${count} kittens!`);

    const names = ['Pip', 'Bean', 'Mochi', 'Socks', 'Biscuit'].slice(0, count);
    for (let i = 0; i < count; i++) await box.locator(`#kn${i}`).fill(names[i]);
    await box.locator('[data-do="named"]').click();
    await expect(page.locator('#modal')).not.toHaveClass(/open/);
    await expect.poll(async () => (await saved(page)).litter.named).toBe(true);
    s = await saved(page);
    expect(s.litter.kittens.map(k => k.name)).toEqual(names);
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });
}

const kitten = (name, fur, sex) => ({ name, fur, sex, look: null, st: { food: 70, water: 70, fun: 50, clean: 70, bond: 30 }, decision: '', vaccinated: true });

test('the 3-month choice: sell one, gift one, keep one', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({
    ap: 0, stats: { food: 70, water: 70, fun: 50, clean: 50, bond: 40 }, litters: 1,
    litter: {
      kittens: [kitten('Pip', 'grey', 'f'), kitten('Bean', 'black', 'm'), kitten('Mochi', 'calico', 'f')],
      born: 61 - 14, clean: 80, social: 40, health: 80, momCare: 0, named: true,
    },
  });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  // One night makes the litter 15 days old.
  await tapItem(page, 'bed', () => modalOpen(page), 20000);
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('Three months old');
  const night = await saved(page);

  const sell = box.locator('[data-do="sell0"]');
  const price = Number((await sell.textContent()).match(/Sell for (\d+)/)[1]);
  await sell.click();
  await box.locator('[data-do="gift1"]').click();
  await box.locator('[data-do="keep2"]').click();
  await expect(box.locator('[data-do="done"]')).toHaveText('Close the chapter');
  await box.locator('[data-do="done"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);

  await expect.poll(async () => (await saved(page)).litter).toBeNull();
  const s = await saved(page);
  expect(s.money).toBe(night.money + price);
  expect(s.friends).toBe(night.friends + 15);
  expect(s.giftThanks).toBe(night.giftThanks + 1);
  expect(s.cooldown).toBe(12);
  expect(s.household).toHaveLength(1);
  expect(s.household[0].name).toBe('Mochi');
  const chip = page.locator('#hudStatus .petchip[data-pet="h0"]');
  await expect(chip).toBeVisible();
  await expect(chip).toContainText('Mochi');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

const hhCat = (name, st) => ({ name, fur: 'tabby', sex: 'f', look: null, born: 1, vaccinated: true, spayed: true, st });

test('household cats: a night of decay, health floor and upkeep', async ({ page }) => {
  const errors = watchErrors(page);
  const low = { food: 19, water: 19, fun: 50, clean: 50, bond: 40, health: 27 };
  const fed = { food: 70, water: 70, fun: 50, clean: 50, bond: 40, health: 80 };
  const before = adultSave({ ap: 0, household: [hhCat('Pip', low), hhCat('Bean', fed)] });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await expect(page.locator('#hudStatus .petchip[data-pet="h0"]')).toContainText('Pip');
  await expect(page.locator('#hudStatus .petchip[data-pet="h1"]')).toContainText('Bean');
  await tapItem(page, 'bed', async () => (await saved(page)).day === 62, 20000);

  const s = await saved(page);
  const after = (b, h) => ({ food: b.food - 14, water: b.water - 18, fun: b.fun - 12, clean: b.clean - 8, bond: b.bond - 1, health: h });
  // The low cat would drop to 22 (-5), but health never goes below 25.
  expect(s.household[0].st).toEqual(after(low, 25));
  expect(s.household[1].st).toEqual(after(fed, fed.health + 4));
  expect(s.money).toBe(before.money - 3 * 2);
  await expect(page.locator('#hudStatus')).toContainText(`🪙 ${before.money - 6} coins`);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
