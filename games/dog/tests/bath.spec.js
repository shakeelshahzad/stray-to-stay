// Dog game: bath time from the ring's Out tab, for the main dog, a puppy and a household dog.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, modalOpen, open, ringTap, adultSave } = require('./helpers');

const TOOLS = ['water', 'soap', 'shampoo', 'dry', 'towel', 'carry'];
const stats = clean => ({ food: 50, water: 50, fun: 45, clean, bond: 55 });

// Selects a dog by its name button (main, p:<i> or h:<i>) and opens its ring on the Out tab.
async function openOutRing(page, id = 'main') {
  await page.locator(`#picker [data-sel="${id}"]`).click();
  await page.locator('#selcard [data-hud="ring"]').click();
  await ringTap(page, '[data-rtab="out"]');
  await expect(page.locator('#ring [data-rtab="out"]')).toHaveClass(/on/);
}

// Checks that exactly one tool glows, and which one.
async function expectSuggest(page, id) {
  const box = page.locator('#modalBox');
  await expect(box.locator('.bathtools .suggest')).toHaveCount(1);
  await expect(box.locator(`.bathtools [data-do="${id}"]`)).toHaveClass(/suggest/);
  await expect(box.locator('#bathHint')).not.toHaveText('');
}

async function startBath(page) {
  await ringTap(page, '[data-rk="bath"]');
  const box = page.locator('#modalBox');
  await expect(box.locator('#bathStage svg')).toBeVisible();
  for (const t of TOOLS) await expect(box.locator(`.bathtools [data-do="${t}"]`)).toHaveCount(1);
  await expect(box.locator('[data-do="close"]')).toHaveCount(0);
}

// Taps the tools in order. `suggests` (optional) is the tool that should glow after each tap.
async function tapTools(page, tools, suggests) {
  for (let i = 0; i < tools.length; i++) {
    await page.locator(`#modalBox .bathtools [data-do="${tools[i]}"]`).click();
    if (suggests) await expectSuggest(page, suggests[i]);
  }
}

async function carryBack(page, coins) {
  await page.locator('#modalBox .bathtools [data-do="carry"]').click();
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('Bath time');
  await expect(box).toContainText(`coins +${coins}.`);
}

async function closeResult(page) {
  await page.locator('#modalBox [data-do="close"]').click();
  expect(await modalOpen(page)).toBe(false);
  await expect.poll(() => page.evaluate(() => !!state.__real)).toBe(false);
}

test('bath: a good bath for a bit grubby dog, Escape kept out, tools fit', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ stats: stats(40) });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await openOutRing(page);
  const btn = page.locator('#ring [data-rk="bath"]');
  await expect(btn).toHaveText('Bath · 1');
  await expect(btn).not.toHaveClass(/off/);
  await startBath(page);
  await expectSuggest(page, 'water');

  // Escape does not close the bath.
  await page.keyboard.press('Escape');
  expect(await modalOpen(page)).toBe(true);
  await expect(page.locator('#bathStage')).toBeVisible();

  // Every tool fits on screen, with no sideways page scroll.
  for (const t of TOOLS) await expect(page.locator(`#modalBox .bathtools [data-do="${t}"]`)).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  await tapTools(page, ['water', 'soap', 'dry', 'towel'], ['soap', 'dry', 'towel', 'carry']);
  await carryBack(page, 6);

  const s = await saved(page);
  expect(s.stats.clean).toBe(65);
  expect(s.stats.bond).toBe(before.stats.bond + 3);
  expect(s.money).toBe(before.money + 6);
  expect(s.ap).toBe(before.ap - 1);
  expect(s.dayBond).toBe(before.dayBond + 1);
  expect(s.log).toHaveLength(1);
  expect(s.log[0].text).toContain(before.name);
  expect(s).not.toHaveProperty('bath');

  await closeResult(page);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: a poor bath gives clean and trust but no coins', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ stats: stats(40) });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await openOutRing(page);
  await startBath(page);
  await tapTools(page, ['water', 'soap']);
  await carryBack(page, 0);
  const s = await saved(page);
  expect(s.stats.clean).toBe(65);
  expect(s.stats.bond).toBe(before.stats.bond + 3);
  expect(s.money).toBe(before.money);
  expect(s.ap).toBe(before.ap - 1);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: a good bath for a dirty dog', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ stats: stats(20) });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await openOutRing(page);
  await startBath(page);
  await expectSuggest(page, 'water');
  await tapTools(page, ['water', 'soap', 'shampoo', 'dry', 'towel'], ['soap', 'shampoo', 'dry', 'towel', 'carry']);
  await carryBack(page, 10);
  const s = await saved(page);
  expect(s.stats.clean).toBe(60);
  expect(s.money).toBe(before.money + 10);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: soap on dry fur counts nothing', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ stats: stats(40) });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await openOutRing(page);
  await startBath(page);
  await tapTools(page, ['soap', 'dry', 'towel']);
  await carryBack(page, 0);
  await expect(page.locator('#modalBox')).toContainText('Clean +0,');
  const s = await saved(page);
  expect(s.stats.clean).toBe(40);
  expect(s.money).toBe(before.money);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: a quite clean dog earns a little', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ stats: stats(80) });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await openOutRing(page);
  await startBath(page);
  await expectSuggest(page, 'water');
  await tapTools(page, ['water', 'dry', 'towel'], ['dry', 'towel', 'carry']);
  await carryBack(page, 2);
  const s = await saved(page);
  expect(s.stats.clean).toBe(90);
  expect(s.money).toBe(before.money + 2);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: greyed out with no energy left', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0 }));
  await open(page);

  await openOutRing(page);
  await expect(page.locator('#ring [data-rk="bath"]')).toHaveClass(/off/);
  await ringTap(page, '[data-rk="bath"]');
  await page.waitForTimeout(300);
  await expect(page.locator('#bathStage')).toHaveCount(0);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

const pup = (name, fur, sex, clean) => ({ name, fur, sex, bond: 30, stats: { food: 70, water: 70, fun: 50, clean, bond: 30, health: 80 } });
const litter = born => ({ kittens: [pup('Pip', 'spotted', 'girl', 30), pup('Mochi', 'cream', 'boy', 50)], born, clean: 80, social: 40, health: 80 });

test('bath: a puppy under 1 month is greyed out', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ litters: 1, litter: litter(70 - 3) }));
  await open(page);

  await openOutRing(page, 'p:0');
  const btn = page.locator('#ring [data-rk="bath"]');
  await expect(btn).toHaveClass(/off/);
  await expect(btn).toContainText('From 1 month');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: bathing a puppy changes only that puppy', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ litters: 1, litter: litter(70 - 6) });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await openOutRing(page, 'p:0');
  await expect(page.locator('#ring [data-rk="bath"]')).not.toHaveClass(/off/);
  const was = await saved(page);
  await startBath(page);
  // Pip has clean 30: a dirty puppy.
  await tapTools(page, ['water', 'soap', 'shampoo', 'dry', 'towel']);
  await carryBack(page, 10);
  await closeResult(page);
  const s = await saved(page);
  expect(s.litter.kittens[0].stats).toEqual({ ...was.litter.kittens[0].stats, clean: 70, bond: 33 });
  expect(s.litter.kittens[1].stats).toEqual(was.litter.kittens[1].stats);
  expect(s.stats).toEqual(was.stats);
  expect(s.money).toBe(was.money + 10);
  expect(s.ap).toBe(was.ap - 1);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: bathing a household dog changes only him, in boy words', async ({ page }) => {
  const errors = watchErrors(page);
  const bean = { name: 'Bean', fur: 'cream', sex: 'girl', born: 10, bond: 40, stats: { food: 60, water: 60, fun: 50, clean: 50, bond: 40, health: 80 } };
  const before = adultSave({ household: [{ name: 'Rex', fur: 'brown', sex: 'boy', born: 70 - 60 }, bean] });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await openOutRing(page, 'h:0');
  const was = await saved(page);
  expect(was.household[1].stats).toEqual(bean.stats);
  await startBath(page);
  // Rex gets the default clean 70: quite clean.
  await tapTools(page, ['water', 'dry', 'towel'], ['dry', 'towel', 'carry']);
  await carryBack(page, 2);
  const text = await page.locator('#modalBox p').first().textContent();
  expect(text).toMatch(/\b(he|his)\b/);
  expect(text).not.toMatch(/\b(she|her)\b/i);
  await closeResult(page);
  const s = await saved(page);
  // Rex had no stats in the seed, so he starts from ensurePupStats' defaults (clean 70, bond 30).
  expect(s.household[0].stats).toEqual({ food: 70, water: 70, fun: 50, clean: 80, bond: 33, health: 80 });
  expect(s.household[1].stats).toEqual(was.household[1].stats);
  expect(s.stats).toEqual(was.stats);
  expect(s.log[0].text).toContain('Rex');
  expect(s.log[0].text).toMatch(/\bhis\b/);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: a reload mid-bath lands in the room with the save as it was', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ stats: stats(40) }));
  await open(page);

  await openOutRing(page);
  await startBath(page);
  // Opening the bath saves the game once (as every pop-up action does); the taps save nothing.
  const was = await saved(page);
  await tapTools(page, ['water', 'soap']);
  expect(await saved(page)).toEqual(was);
  await page.reload();
  await page.waitForFunction(() => {
    const t = window.__dogTest3d;
    let bed = false;
    if (t) t.scene.traverse(o => { if (o.userData.item === 'bed') bed = true; });
    return bed;
  });
  await expect(page.locator('#plaque')).toBeVisible();
  await expect(page.locator('#bathStage')).toHaveCount(0);
  expect(await saved(page)).toEqual(was);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
