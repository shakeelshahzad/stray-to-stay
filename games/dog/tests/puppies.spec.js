// Dog game: birth and naming, the 3-month choice, and a household dog's night.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, modalOpen, open, tapItem, adultSave } = require('./helpers');

// Every coat a puppy can be born with (PUP_FURS, the keys of FURS).
const COATS = ['golden', 'black', 'brown', 'spotted', 'brindle', 'collie', 'beagle', 'grey', 'red', 'cream', 'merle', 'tan'];

// birth() picks 2 + floor(random * 4) puppies, so 0 gives 2 and 0.99 gives 5.
// With 0 the night's room event and journal event fire too, so this checks
// only the litter, the naming window and the save fields it names.
for (const [r, count] of [[0, 2], [0.99, 5]]) {
  test(`birth and naming: ${count} puppies`, async ({ page }) => {
    const errors = watchErrors(page);
    const base = adultSave();
    const before = adultSave({ ap: 0, pregnant: { since: base.day - 10 } });
    await fixRandom(page, r);
    await seed(page, before);
    await open(page);

    await tapItem(page, 'bed', () => modalOpen(page), 20000);
    const box = page.locator('#modalBox');
    await expect(box.locator('h2')).toHaveText(`${count} puppies`);
    await expect(box.locator('.pup-card')).toHaveCount(count);
    const tags = await box.locator('.pup-card .sex').allTextContents();
    expect(tags).toHaveLength(count);
    for (const t of tags) expect(['♀ girl', '♂ boy']).toContain(t);

    let s = await saved(page);
    expect(s.day).toBe(before.day + 1);
    expect(s.pregnant).toBeNull();
    expect(s.litter.kittens).toHaveLength(count);
    for (const k of s.litter.kittens) {
      expect(['girl', 'boy']).toContain(k.sex);
      expect(COATS).toContain(k.fur);
    }
    expect(new Set(s.litter.kittens.map(k => k.fur)).size).toBe(count);
    expect(tags).toEqual(s.litter.kittens.map(k => (k.sex === 'girl' ? '♀ girl' : '♂ boy')));

    const names = ['Rosie', 'Buddy', 'Hazel', 'Toby', 'Luna'].slice(0, count);
    for (let i = 0; i < count; i++) await box.locator(`#pn${i}`).fill(names[i]);
    await expect(box.locator('[data-do="name"]')).toHaveText('Welcome them');
    await box.locator('[data-do="name"]').click();
    await expect(page.locator('#modal')).not.toHaveClass(/open/);
    await expect.poll(async () => (await saved(page)).litter.kittens.map(k => k.name)).toEqual(names);
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });
}

const pup = (name, fur, sex, bond) => ({ name, fur, sex, bond, stats: { food: 70, water: 70, fun: 50, clean: 70, bond, health: 80 } });
// pupPrice() in js/modals.js: the litter's care, a spotted or collie coat, and the puppy's own bond.
const pupPrice = (k, L) => Math.round((40 + L.social * 0.5 + L.health * 0.3 + (k.fur === 'spotted' || k.fur === 'collie' ? 15 : 0) + k.bond * 0.25) / 5) * 5;

test('the 3-month choice: sell one, gift one, keep one', async ({ page }) => {
  const errors = watchErrors(page);
  const base = adultSave();
  const litter = {
    kittens: [pup('Pip', 'spotted', 'girl', 20), pup('Mochi', 'cream', 'boy', 60), pup('Olive', 'merle', 'girl', 35)],
    born: base.day - 15, clean: 80, social: 40, health: 80,
  };
  const before = adultSave({ litters: 1, litter });
  // 0.99 picks the last friend, "your cousin Sam", who sends food, not coins.
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('Three months old');

  const price = pupPrice(litter.kittens[0], litter);
  const sell = box.locator('[data-do="sell0"]');
  await expect(sell).toHaveText(`Sell for ${price} coins`);
  await sell.click();
  await box.locator('[data-do="gift1"]').click();
  await expect(box).toContainText('Going to your cousin Sam');
  await box.locator('[data-do="keep2"]').click();
  await expect(box.locator('[data-do="done"]')).toHaveText('Close the chapter');
  await box.locator('[data-do="done"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);

  await expect.poll(async () => (await saved(page)).litter).toBeNull();
  const s = await saved(page);
  expect(s.money).toBe(before.money + price);
  expect(s.friendship).toBe(before.friendship + 15 + (litter.kittens[1].bond >= 50 ? 5 : 0));
  expect(s.kitchen.food).toBe(before.kitchen.food + 8);
  expect(s.cooldown).toBe(12);
  expect(s.household).toHaveLength(1);
  const kept = litter.kittens[2];
  expect(s.household[0]).toMatchObject({ name: kept.name, fur: kept.fur, sex: kept.sex, born: litter.born, bond: kept.bond, stats: kept.stats });
  const chip = page.locator('#picker [data-sel="h:0"]');
  await expect(chip).toBeVisible();
  await expect(chip).toContainText(kept.name);
  await expect(page.locator('#plaque')).toContainText(`${before.money + price} coins`);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

const hhDog = { name: 'Rex', fur: 'brown', sex: 'boy', born: 10, bond: 40, vaccinated: true,
  stats: { food: 60, water: 60, fun: 50, clean: 50, bond: 40, health: 80 } };

test('household dog: a night with food in the kitchen', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ ap: 0, household: [hhDog] });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await expect(page.locator('#picker [data-sel="h:0"]')).toContainText('Rex');
  await tapItem(page, 'bed', async () => (await saved(page)).day === before.day + 1, 20000);
  const s = await saved(page);
  const b = hhDog.stats, a = s.household[0].stats;
  // food -30 +28, water -25 +16, fun -12 +6, clean -10 +5
  expect([a.food, a.water, a.fun, a.clean]).toEqual([b.food - 2, b.water - 9, b.fun - 6, b.clean - 5]);
  expect(s.kitchen.food).toBe(before.kitchen.food - 1);
  expect(s.money).toBe(before.money);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('household dog: a night with an empty kitchen', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ ap: 0, household: [hhDog], kitchen: { food: 0, milk: 0 } });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapItem(page, 'bed', async () => (await saved(page)).day === before.day + 1, 20000);
  const s = await saved(page);
  const b = hhDog.stats, a = s.household[0].stats;
  // food -30 +6 with nothing in the kitchen, and 4 coins for the late-shop tin
  expect(a.food).toBe(b.food - 24);
  expect(s.kitchen.food).toBe(0);
  expect(s.money).toBe(before.money - 4);
  await expect(page.locator('#plaque')).toContainText(`${before.money - 4} coins`);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
