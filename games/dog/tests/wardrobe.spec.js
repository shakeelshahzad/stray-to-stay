// Dog game: outfits bought at the shop in sizes, the wardrobe's size lock,
// outgrowing an outfit at night, old saves and the "Dress-up day" mission.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, modalOpen, open, tapItem, openCareRing, ringTap, adultSave } = require('./helpers');

const hhDog = (over = {}) => ({ name: 'Rex', fur: 'brown', sex: 'boy', born: 10, bond: 40, vaccinated: true,
  stats: { food: 60, water: 60, fun: 50, clean: 50, bond: 40, health: 80 }, ...over });

// Opens the selected dog's wardrobe from the Care ring.
async function openWardrobe(page) {
  await openCareRing(page);
  await ringTap(page, '[data-rk="dress"]');
  await expect(page.locator('#modalBox h2')).toContainText('Wardrobe');
}

test('shop: buy a sweater in Large, then wear it in a colour', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave();
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapItem(page, 'shop', () => modalOpen(page));
  const box = page.locator('#modalBox');
  await expect(box.locator('h3.shophead', { hasText: 'Clothes' })).toBeVisible();
  const rows = box.locator('.item.clothes');
  await expect(rows).toHaveCount(8);
  const names = ['Bandana', 'Bow', 'Party hat', 'Sweater', 'Dress', 'Striped shirt', 'Star pyjamas', 'Raincoat'];
  for (let i = 0; i < 8; i++) {
    await expect(rows.nth(i)).toContainText(names[i]);
    await expect(rows.nth(i).locator('.price')).toHaveCount(1);
    await expect(rows.nth(i).locator('.swrow button')).toHaveText(['Small', 'Medium', 'Large']);
  }
  // The rows fit a phone screen without sideways scrolling.
  expect(await box.evaluate(b => b.scrollWidth <= b.clientWidth)).toBe(true);

  await box.locator('[data-do="cl_sweater_large"]').click();
  await expect(box).toContainText(`You have ${before.money - 18} coins`);
  const bought = box.locator('[data-do="cl_sweater_large"]');
  await expect(bought).toBeDisabled();
  await expect(bought).toContainText('✓');
  await expect(box.locator('[data-do="cl_sweater_small"]')).toBeEnabled();
  let s = await saved(page);
  expect(s.money).toBe(before.money - 18);
  expect(s.clothes).toEqual({ small: [], medium: [], large: ['sweater'] });

  await box.locator('[data-do="close"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await openWardrobe(page);
  await expect(box).not.toContainText('Everything here is free');
  await box.locator('[data-do="w|wear|sweater"]').click();
  await box.locator('[data-do="w|wearColor|green"]').click();
  await expect.poll(async () => (await saved(page)).look).toMatchObject({ wear: 'sweater', wearColor: 'green' });
  s = await saved(page);
  expect(s.money).toBe(before.money - 18);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('shop: the friendship discount, and too few coins', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ friendship: 20, money: 30 });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapItem(page, 'shop', () => modalOpen(page));
  const box = page.locator('#modalBox');
  const row = box.locator('.item.clothes', { hasText: 'Raincoat' });
  await expect(row.locator('.price')).toHaveText('24');
  await box.locator('[data-do="cl_raincoat_large"]').click();
  await expect(box).toContainText('You have 6 coins');
  expect((await saved(page)).clothes.large).toEqual(['raincoat']);

  // 6 coins: every clothes button not owned is off, and the handler refuses too.
  const off = box.locator('.item.clothes button:not([data-do="cl_raincoat_large"])');
  await expect(off).toHaveCount(23);
  for (let i = 0; i < 23; i++) await expect(off.nth(i)).toBeDisabled();
  await page.evaluate(() => modalHandlers['cl_raincoat_small']());
  const s = await saved(page);
  expect(s.money).toBe(6);
  expect(s.clothes).toEqual({ small: [], medium: [], large: ['raincoat'] });
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('wardrobe: a Small outfit is locked for the grown dog and worn by a Small household dog', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ clothes: { small: ['bow'], medium: [], large: [] }, household: [hhDog({ born: 50 })] });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  const box = page.locator('#modalBox');
  await openWardrobe(page);
  await expect(box).toContainText('Locked outfits are sold at the corner shop. Bella wears Large.');
  await expect(box.locator('[data-do="w|wear|bow"]')).toHaveCount(0);
  const bow = box.locator('.chip', { hasText: 'Bow' });
  await expect(bow).toBeDisabled();
  await expect(bow).toContainText('🔒');
  await expect(box.locator('.chip:disabled')).toHaveCount(8);
  await bow.click({ force: true });
  expect((await saved(page)).look || {}).not.toMatchObject({ wear: 'bow' });
  await box.locator('[data-do="close"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);

  await page.locator('#picker [data-sel="h:0"]').click();
  await openWardrobe(page);
  await expect(box.locator('h2')).toContainText('Rex');
  await expect(box).toContainText('Rex wears Small.');
  await box.locator('[data-do="w|wear|bow"]').click();
  await expect.poll(async () => (await saved(page)).household[0].look?.wear).toBe('bow');
  expect((await saved(page)).look?.wear || 'none').toBe('none');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

// Sleeps through one night from a save and returns the saved state after it.
async function night(page, before) {
  await fixRandom(page);
  await seed(page, before);
  await open(page);
  await tapItem(page, 'bed', async () => (await saved(page)).day === before.day + 1, 20000);
  return saved(page);
}

test('growing: outfits not owned in the new size come off, nothing else changes', async ({ page, browser }) => {
  const errors = watchErrors(page);
  // Day 55 is Medium (young); day 56 is Large. Rex is 59 days old and turns 60.
  const base = { day: 55, ap: 0, stats: { food: 60, water: 70, fun: 55, clean: 50, bond: 40 } };
  const dressed = adultSave({ ...base, look: { wear: 'sweater', wearColor: 'red' },
    clothes: { small: [], medium: ['sweater', 'hat'], large: [] },
    household: [hhDog({ born: -4, look: { wear: 'hat' } })] });
  const plain = adultSave({ ...base, clothes: { small: [], medium: ['sweater', 'hat'], large: [] }, household: [hhDog({ born: -4 })] });

  const s = await night(page, dressed);
  expect(s.day).toBe(56);
  expect(s.look.wear).toBe('none');
  expect(s.household[0].look.wear).toBe('none');
  const lines = s.log.map(l => l.text);
  expect(lines).toContain('Bella has outgrown her sweater. It is folded away for a smaller dog.');
  expect(lines).toContain('Rex has outgrown his party hat. It is folded away for a smaller dog.');
  expect(s.clothes.medium).toEqual(['sweater', 'hat']);

  // The same night without outfits gives the same needs, bond, health and coins.
  const other = await browser.newPage();
  const t = await night(other, plain);
  await other.close();
  expect(s.stats).toEqual(t.stats);
  expect(s.health).toBe(t.health);
  expect(s.money).toBe(t.money);
  expect(s.household[0].stats).toEqual(t.household[0].stats);
  expect(s.household[0].bond).toBe(t.household[0].bond);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('old save: outfits worn before clothes existed stay on and count as owned', async ({ page }) => {
  const errors = watchErrors(page);
  const old = adultSave({ look: { wear: 'dress' }, household: [hhDog({ born: 30, look: { wear: 'hat' } })] });
  delete old.clothes;
  await fixRandom(page);
  await seed(page, old);
  await open(page);

  // The dress is worn and wearable in the wardrobe; closing it saves the game.
  await openWardrobe(page);
  const box = page.locator('#modalBox');
  await expect(box.locator('[data-do="w|wear|dress"]')).toHaveClass(/on/);
  await box.locator('[data-do="close"]').click();
  await expect.poll(async () => (await saved(page)).clothes).toBeTruthy();
  let s = await saved(page);
  expect(s.look.wear).toBe('dress');
  expect(s.household[0].look.wear).toBe('hat');
  expect(s.clothes).toEqual({ small: [], medium: ['hat'], large: ['dress'] });

  // The same save pasted as a save code.
  const code = JSON.stringify({ game: 'stray-to-stay-dog', version: 1, state: { ...old, name: 'Pasty' } });
  await page.locator('[data-tool="settings"]').dispatchEvent('click');
  await page.locator('[data-set="save"]').dispatchEvent('click');
  await page.locator('#loadCode').fill(code);
  await page.getByRole('button', { name: 'Load code' }).click();
  const replace = page.getByRole('button', { name: 'Load it' });
  if (await replace.isVisible()) await replace.click();
  await expect.poll(async () => (await saved(page))?.name).toBe('Pasty');
  s = await saved(page);
  expect(s.look.wear).toBe('dress');
  expect(s.household[0].look.wear).toBe('hat');
  expect(s.clothes).toEqual({ small: [], medium: ['hat'], large: ['dress'] });
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('mission: a collar change completes "Dress-up day" without spending coins', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave();
  delete before.missions.done.dress1;
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await openWardrobe(page);
  await page.locator('#modalBox [data-do="w|collar|blue"]').click();
  await expect.poll(async () => (await saved(page)).missions.done.dress1).toBe(true);
  const s = await saved(page);
  expect(s.look.collar).toBe('blue');
  expect(s.money).toBe(before.money);
  expect(s.inv.treats).toBe(before.inv.treats + 3);
  expect(s.clothes).toEqual({ small: [], medium: [], large: [] });
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
