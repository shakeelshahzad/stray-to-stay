// Cat game: outfits bought at the corner shop by size, worn in the wardrobe, and outgrown.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, modalOpen, open, tapItem, adultSave } = require('./helpers');

// A household cat 3 months old on day 61 (Small).
const smallCat = (over = {}) => ({
  name: 'Pip', fur: 'grey', sex: 'm', look: null, born: 61 - 15, vaccinated: true, spayed: false,
  st: { food: 60, water: 60, fun: 60, clean: 60, bond: 40, health: 90 },
  ...over,
});

// Opens the wardrobe list from the room, then one cat's dress-up page (0 is the main cat).
async function dressUp(page, j) {
  await tapItem(page, 'wardrobe', () => modalOpen(page));
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('Wardrobe');
  await box.locator(`[data-do="w${j}"]`).click();
  await expect(box.locator('h2')).toContainText('Dress up');
  return box;
}

test('buy a large sweater at the shop, then wear it and pick a colour', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ money: 100 });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapItem(page, 'shop', () => modalOpen(page));
  const box = page.locator('#modalBox');
  await expect(box.locator('h3.shophead', { hasText: 'Clothes' })).toBeVisible();
  const buy = box.locator('[data-do="cl_sweater_large"]');
  await expect(buy).toBeEnabled();
  await buy.click();
  await expect(box.locator('#shopMoney')).toHaveText(String(before.money - 18));
  let s = await saved(page);
  expect(s.money).toBe(before.money - 18);
  expect(s.clothes.large).toContain('sweater');
  await expect(box.locator('[data-do="cl_sweater_large"]')).toBeDisabled();
  await expect(box.locator('[data-do="cl_sweater_large"]')).toContainText('✓');
  await expect(box.locator('[data-do="cl_sweater_small"]')).toBeEnabled();
  await box.locator('[data-do="close"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);

  const ward = await dressUp(page, 0);
  await expect(ward.locator('[data-do="ossweater"]')).toBeEnabled();
  await ward.locator('[data-do="ossweater"]').click();
  await expect.poll(async () => ((await saved(page)).look || {}).outfit?.kind).toBe('sweater');
  await ward.locator('[data-do="oc0"]').click();
  await expect.poll(async () => (await saved(page)).look.outfit.color).toBe('#d9534f');
  s = await saved(page);
  expect(s.money).toBe(before.money - 18);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('an outfit owned only in Small is locked for an adult and free to wear for a 3-month cat', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({
    clothes: { small: ['bow'], medium: [], large: [] },
    household: [smallCat()],
  });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  let box = await dressUp(page, 0);
  await expect(box.locator('[data-do="osbow"]')).toBeDisabled();
  await expect(box.locator('[data-do="osbow"]')).toContainText('🔒');
  await expect(box).toContainText('corner shop');
  await expect(box).toContainText('Large');
  // Collars stay free.
  await box.locator('[data-do="c3"]').click();
  await expect.poll(async () => (await saved(page)).look?.collar).toBe('#7fb0e6');
  expect((await saved(page)).money).toBe(before.money);
  await box.locator('[data-do="all"]').click();

  await box.locator('[data-do="w1"]').click();
  await expect(box.locator('h2')).toHaveText('Dress up Pip');
  await expect(box).toContainText('Small');
  await expect(box.locator('[data-do="osbow"]')).toBeEnabled();
  await expect(box.locator('[data-do="ossweater"]')).toBeDisabled();
  await box.locator('[data-do="osbow"]').click();
  await expect.poll(async () => (await saved(page)).household[0].look?.outfit?.kind).toBe('bow');
  const s = await saved(page);
  expect(s.look.outfit || null).toBeNull();
  expect(s.money).toBe(before.money);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('growing from Medium to Large takes off a sweater owned only in Medium', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({
    day: 55, ap: 0,
    look: { collar: '#7fb0e6', tag: null, outfit: { kind: 'sweater', color: '#ec8f9f' } },
    clothes: { small: [], medium: ['sweater'], large: [] },
  });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapItem(page, 'bed', async () => (await saved(page)).day === 56, 20000);
  const s = await saved(page);
  expect(s.day).toBe(56);
  expect(s.look.outfit).toBeNull();
  expect(s.look.collar).toBe('#7fb0e6');
  expect(s.clothes.medium).toContain('sweater');
  expect(s.clothes.large).not.toContain('sweater');
  expect(s.log.some(e => e.text.includes('outgrown') && e.text.includes('her sweater'))).toBe(true);
  expect(s.money).toBe(before.money);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('an old save without clothes keeps every outfit the cats wear', async ({ page }) => {
  const errors = watchErrors(page);
  const dress = { collar: null, tag: null, outfit: { kind: 'dress', color: '#b39ddb' } };
  const hat = { collar: '#f3b354', tag: null, outfit: { kind: 'hat', color: '#8ccba0' } };
  const before = adultSave({ look: dress, household: [smallCat({ look: hat })] });
  delete before.clothes;
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  // The game saves on the first action, so read the loaded state through the hook first.
  const check = s => {
    expect(s.clothes.large).toContain('dress');
    expect(s.clothes.small).toContain('hat');
    expect(s.clothes.medium).toEqual([]);
    expect(s.look).toEqual(dress);
    expect(s.household[0].look).toEqual(hat);
  };
  check(await page.evaluate(() => JSON.parse(JSON.stringify(window.__stray.state))));

  await tapItem(page, 'shop', () => modalOpen(page));
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('Corner shop');
  await expect(box.locator('[data-do="cl_dress_large"]')).toBeDisabled();
  await expect(box.locator('[data-do="cl_hat_small"]')).toBeDisabled();
  await box.locator('[data-do="treats"]').click();
  await expect(box.locator('#shopMoney')).toHaveText(String(before.money - 6));
  check(await saved(page));
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
