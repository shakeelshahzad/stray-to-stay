// Rabbit game: birth and naming, kit care, the 3-month choice, and a
// household rabbits' night.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, open, sleep, adultSave } = require('./helpers');

// The three kits of the test save in games/rabbit/CLAUDE.md.
const testLitter = born => ({
  kittens: [
    { fur: 'white', name: 'Pip', sex: 'doe', decision: '' },
    { fur: 'dutch', name: 'Acorn', sex: 'buck', decision: '' },
    { fur: 'sandy', name: 'Fern', sex: 'doe', decision: '' },
  ],
  born, clean: 60, social: 20, health: 70, runt: 2, runtStr: 45, runtFed: false, checked: false,
});

test('birth and naming: 4 kits with their sex, unique coats and names', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ pregnant: { since: 25, count: 4, nest: 3, scanned: false } });
  // birth() rolls one chance(.5) per kit in a row, so a cycle of 3 gives at
  // least one doe (0.45) and one buck (0.99). No other roll fires below 0.5
  // except the overnight news, which only changes needs or coins.
  await fixRandom(page, [0.99, 0.99, 0.45]);
  await seed(page, before);
  await open(page);

  await sleep(page);
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('4 kits');
  const cards = box.locator('.pup-card');
  await expect(cards).toHaveCount(4);

  let s = await saved(page);
  expect(s.pregnant).toBeNull();
  const kits = s.litter.kittens;
  expect(kits.length).toBeGreaterThanOrEqual(3);
  expect(kits.length).toBeLessThanOrEqual(6);
  expect(kits).toHaveLength(before.pregnant.count);
  expect(new Set(kits.map(k => k.sex))).toEqual(new Set(['doe', 'buck']));
  const coats = [];
  for (let i = 0; i < kits.length; i++) {
    const card = cards.nth(i);
    await expect(card.locator('.sex')).toContainText(kits[i].sex === 'doe' ? 'girl (doe)' : 'boy (buck)');
    const coat = (await card.locator('small').textContent()).match(/Coat: (.+)/)[1];
    coats.push(coat);
  }
  expect(new Set(coats).size).toBe(kits.length);

  // Name all but the last; the last takes its suggestion.
  const names = ['Moss', 'Daisy', 'Pebble'];
  for (let i = 0; i < names.length; i++) await box.locator(`#bn${i}`).fill(names[i]);
  await expect(box.locator('#bn3')).toHaveValue('');
  const suggestion = await box.locator('#bn3').getAttribute('placeholder');
  expect(suggestion).toBeTruthy();
  await box.locator('[data-do="names"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);

  await expect.poll(async () => (await saved(page)).litter.kittens[0].name).toBe('Moss');
  s = await saved(page);
  expect(s.litter.kittens.map(k => k.name)).toEqual([...names, suggestion]);
  expect(new Set(s.litter.kittens.map(k => k.fur)).size).toBe(4);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('kit care: a bottle from the picture row', async ({ page }) => {
  const errors = watchErrors(page);
  // The test save: kits 8 days old (before weaning) and one household rabbit.
  const before = adultSave({ litter: testLitter(23), litters: 1, household: [{ name: 'Bramble', fur: 'lop', sex: 'buck', born: 1 }] });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  const chip = page.locator('#roster .pchip[aria-label="Select Pip"]');
  // The little rabbit picture in the chip breathes, so the chip's box never
  // holds still long enough for Playwright's stability check. Click anyway.
  await expect(chip).toBeVisible();
  await chip.click({ force: true });
  const menu = page.locator('#petMenu');
  await expect(menu).toHaveClass(/open/);
  await expect(menu.locator('.kmhead')).toContainText('Pip');
  const bottle = menu.locator('button[data-pet="k:kfeed"]');
  await expect(bottle).toContainText('Bottle');
  await bottle.click();

  await expect.poll(async () => (await saved(page)).ap).toBe(before.ap - 1);
  const s = await saved(page);
  // fixState gives a kit without needs food 55.
  expect(s.litter.kittens[0].food).toBe(Math.min(100, 55 + 40));
  expect(s.inv.milk).toBe(before.inv.milk - 1);
  await expect(page.locator('#energy .pips i.off')).toHaveCount(1);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('the 3-month choice: sell one, gift one, keep one', async ({ page }) => {
  const errors = watchErrors(page);
  // Born on day 17, so one night makes the litter 15 days old. Lina has the
  // lowest friendship, so she gets the gift.
  const before = adultSave({ litter: testLitter(17), litters: 1, friends: { abara: 30, lina: 10, okoro: 20 } });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await sleep(page);
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('Three months old');
  for (let i = 0; i < 3; i++) {
    await expect(box.locator(`[data-do="sell${i}"]`)).toContainText(/Sell for \d+ coins/);
    await expect(box.locator(`[data-do="gift${i}"]`)).toHaveText('Gift to Lina');
    await expect(box.locator(`[data-do="keep${i}"]`)).toHaveText('Keep');
  }
  const done = box.locator('[data-do="done"]');
  await expect(done).toBeDisabled();
  // The save just before Done: the choices themselves are not saved.
  const night = await saved(page);

  const sell = box.locator('[data-do="sell0"]');
  const price = Number((await sell.textContent()).match(/Sell for (\d+)/)[1]);
  await sell.click();
  await expect(done).toBeDisabled();
  await box.locator('[data-do="gift1"]').click();
  await expect(done).toBeDisabled();
  await box.locator('[data-do="keep2"]').click();
  await expect(done).toBeEnabled();
  await expect(done).toHaveText('Close the chapter');
  await done.click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);

  await expect.poll(async () => (await saved(page)).litter).toBeNull();
  const s = await saved(page);
  expect(s.money).toBe(night.money + price);
  expect(s.friends).toEqual({ ...night.friends, lina: night.friends.lina + 25 });
  // Lina's gift: a jar of dried apple, 4 treats.
  expect(s.inv.treats).toBe(night.inv.treats + 4);
  const kept = night.litter.kittens[2];
  expect(s.household).toHaveLength(1);
  expect(s.household[0]).toMatchObject({ name: kept.name, fur: kept.fur, sex: kept.sex });
  expect(s.cooldown).toBe(6);
  await expect(page.locator(`#roster .pchip[aria-label="Select ${kept.name}"]`)).toBeVisible();
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

const bunny = (name, st) => ({ name, fur: 'lop', sex: 'buck', born: 1, ...st });
// The nightly maths in endDay for one household rabbit.
const houseNight = h => {
  const food = Math.max(0, h.food - 18), water = Math.max(0, h.water - 20);
  const clean = Math.max(0, h.clean - 8);
  const health = Math.max(0, Math.min(100, h.health + (food >= 50 && water >= 50 && clean >= 40 ? 4 : 0) - (food < 25 ? 8 : 0) - (water < 25 ? 8 : 0)));
  return { food, water, fun: Math.max(0, h.fun - 12), clean, bond: Math.max(0, h.bond - 1), health };
};

test('household rabbits: a night of needs and 2 coins upkeep each', async ({ page }) => {
  const errors = watchErrors(page);
  const fed = { food: 80, water: 80, fun: 60, clean: 70, bond: 40, health: 80 };
  const low = { food: 30, water: 30, fun: 50, clean: 50, bond: 30, health: 60 };
  const before = adultSave({ household: [bunny('Bramble', fed), bunny('Clover', low)] });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await expect(page.locator('#roster .pchip[aria-label="Select Bramble"]')).toBeVisible();
  await expect(page.locator('#roster .pchip[aria-label="Select Clover"]')).toBeVisible();
  await sleep(page);

  const s = await saved(page);
  expect(s.money).toBe(before.money - 4);
  const pick = h => ({ food: h.food, water: h.water, fun: h.fun, clean: h.clean, bond: h.bond, health: h.health });
  expect(pick(s.household[0])).toEqual(houseNight(fed));
  expect(pick(s.household[1])).toEqual(houseNight(low));
  await expect(page.locator('#hStats')).toContainText(String(before.money - 4));
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('household rabbits: upkeep stops at 0 coins', async ({ page }) => {
  const errors = watchErrors(page);
  const st = { food: 70, water: 70, fun: 60, clean: 70, bond: 40, health: 85 };
  const before = adultSave({ money: 3, household: [bunny('Bramble', st), bunny('Clover', st)] });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await sleep(page);
  const s = await saved(page);
  expect(s.money).toBe(0);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

// housePrice in js/modals.js, written out: age, a rarer coat, then care.
const housePrice = (h, day) => {
  const m = Math.floor((day - h.born) / 5);
  const age = Math.max(4, Math.min(14, 17 - m));
  const coat = ['spotted', 'harlequin', 'silver', 'chocolate'].includes(h.fur) ? 4 : 0;
  const care = h.health * 0.10 + h.bond * 0.12 + (h.food + h.water + h.fun + h.clean) / 4 * 0.10;
  return Math.max(15, Math.min(60, Math.round(12 + age + coat + care)));
};

test('household rabbits: a new family for one, the other stays the same', async ({ page }) => {
  const errors = watchErrors(page);
  const st = { food: 70, water: 70, fun: 60, clean: 70, bond: 40, health: 85 };
  const st2 = { food: 50, water: 60, fun: 40, clean: 55, bond: 30, health: 75 };
  const before = adultSave({ household: [bunny('Bramble', st), { ...bunny('Clover', st2), fur: 'silver', sex: 'doe', born: 6 }] });
  const clover = before.household[1];
  const price = housePrice(before.household[0], before.day);
  expect(price).toBe(43);
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  const menu = page.locator('#petMenu');
  const chip = name => page.locator(`#roster .pchip[aria-label="Select ${name}"]`);
  // On phones an open care list hides the picture row, so close it first.
  const pick = async name => {
    await page.keyboard.press('Escape');
    await expect(menu).not.toHaveClass(/open/);
    await chip(name).click({ force: true });
  };
  // The main rabbit's care list has no New family button.
  await expect(chip('Tester')).toBeVisible();
  await pick('Tester');
  await expect(menu).toHaveClass(/open/);
  await expect(menu.locator('button[data-pet="pet"]')).toBeVisible();
  await expect(menu.locator('button[data-pet="h:sell"]')).toHaveCount(0);
  await expect(menu).not.toContainText('New family');

  await pick('Bramble');
  await expect(menu.locator('.kmhead')).toContainText('Bramble');
  const sell = menu.locator('button[data-pet="h:sell"]');
  await expect(sell).toContainText('New family');
  await expect(sell).toContainText(price + ' coins');
  await sell.click();
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('A new family for Bramble?');
  await expect(box).toContainText(`They offer ${price} coins.`);
  await expect(box.locator('svg')).toHaveCount(1);
  const keep = box.locator('[data-do="close"]');
  await expect(keep).toHaveText('Keep Bramble');
  await expect(box.locator('[data-do="sell"]')).toHaveText(`Sell for ${price} coins`);
  const kept = await saved(page);
  await keep.click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  expect(await saved(page)).toEqual(kept);

  await pick('Bramble');
  await expect(menu.locator('.kmhead')).toContainText('Bramble');
  await sell.click();
  await box.locator('[data-do="sell"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await expect.poll(async () => (await saved(page)).household.length).toBe(1);
  let s = await saved(page);
  expect(s.money).toBe(before.money + price);
  expect(s.ap).toBe(before.ap);
  expect(s.inv).toEqual(before.inv);
  expect(s.household[0]).toMatchObject(clover);
  expect(s.log[0]).toMatchObject({ kind: 'story', text: `Bramble goes to a good family from the feed store noticeboard. ${price} coins, and a photo of Bramble asleep in a child's lap.` });
  await expect(page.locator('#hStats')).toContainText(String(before.money + price));
  await expect(chip('Bramble')).toHaveCount(0);
  await expect(chip('Clover')).toBeVisible();

  // Clover, now at index 0, still gets her own care.
  await pick('Clover');
  await expect(menu.locator('.kmhead')).toContainText('Clover');
  await menu.locator('button[data-pet="h:feed"]').click();
  await expect.poll(async () => (await saved(page)).household[0].food).toBe(clover.food + 40);

  // One rabbit left, so the night costs 2 coins, not 4.
  await sleep(page);
  s = await saved(page);
  expect(s.money).toBe(before.money + price - 2);
  expect(s.household).toHaveLength(1);
  expect(s.household[0].name).toBe('Clover');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
