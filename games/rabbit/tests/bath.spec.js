// Rabbit game: bath time for the main rabbit ("All activities" and her care
// list), a kit and a household rabbit (their care lists from the picture row).
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, open, doActivity, adultSave } = require('./helpers');

const TOOLS = ['water', 'soap', 'shampoo', 'dry', 'towel', 'carry'];
const stats = clean => ({ food: 60, water: 60, fun: 60, clean, bond: 50 });
const modalOpen = page => page.evaluate(() => document.getElementById('modal').classList.contains('open'));

// Kits with every need set, so the save before and after can be compared.
const kit = (name, fur, sex, clean, bond) => ({ fur, name, sex, decision: '', food: 60, fun: 50, clean, bond, water: 60, health: 70 });
const litter = born => ({
  kittens: [kit('Pip', 'white', 'doe', 55, 10), kit('Acorn', 'dutch', 'buck', 30, 20), kit('Fern', 'sandy', 'doe', 70, 15)],
  born, clean: 60, social: 20, health: 70, runt: 2, runtStr: 45, runtFed: false, checked: false,
});

// Opens a rabbit's care list from its chip in the picture row. The chip's
// little rabbit picture breathes, so it is clicked with force.
async function openCare(page, name) {
  const chip = page.locator(`#roster .pchip[aria-label="Select ${name}"]`);
  await expect(chip).toBeVisible();
  await chip.click({ force: true });
  const menu = page.locator('#petMenu');
  await expect(menu).toHaveClass(/open/);
  await expect(menu.locator('.kmhead')).toContainText(name);
  return menu;
}

// Checks that exactly one tool glows, and which one.
async function expectSuggest(page, id) {
  const box = page.locator('#modalBox');
  await expect(box.locator('.bathtools .suggest')).toHaveCount(1);
  await expect(box.locator(`.bathtools [data-do="${id}"]`)).toHaveClass(/suggest/);
  await expect(box.locator('#bathHint')).not.toHaveText('');
}

async function expectBath(page, name) {
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText(`Bath time for ${name}`);
  await expect(box.locator('#bathStage svg')).toBeVisible();
  await expect(box.locator('.bathtools [data-do]')).toHaveCount(TOOLS.length);
  for (const t of TOOLS) await expect(box.locator(`.bathtools [data-do="${t}"]`)).toHaveCount(1);
  await expect(box.locator('[data-do="close"]')).toHaveCount(0);
}

async function startBath(page) {
  await doActivity(page, 'bath');
  await expectBath(page, 'Tester');
}

// Taps the tools in order. `suggests` (optional) is the tool that should glow after each tap.
async function tapTools(page, tools, suggests) {
  for (let i = 0; i < tools.length; i++) {
    await page.locator(`#modalBox .bathtools [data-do="${tools[i]}"]`).click();
    if (suggests) await expectSuggest(page, suggests[i]);
  }
}

async function carryBack(page, clean, coins) {
  await page.locator('#modalBox .bathtools [data-do="carry"]').click();
  const box = page.locator('#modalBox');
  await expect(box.locator('h2')).toHaveText('Bath time');
  await expect(box).toContainText(`Clean +${clean}, trust +3, coins +${coins}.`);
  await expect(box.locator('[data-do="close"]')).toHaveText('Back to the yard');
}

async function closeResult(page) {
  await page.locator('#modalBox [data-do="close"]').click();
  expect(await modalOpen(page)).toBe(false);
}

test('bath: a good bath for a bit grubby rabbit, Escape kept out, tools fit', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ stats: stats(40) });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await startBath(page);
  await expect(page.locator('#modalBox')).toContainText('Tester is a bit grubby today. Tap the tools in any order.');
  await expectSuggest(page, 'water');

  // Escape does not close the bath, and nothing is saved.
  const was = await saved(page);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  expect(await modalOpen(page)).toBe(true);
  await expect(page.locator('#bathStage')).toBeVisible();
  expect(await saved(page)).toEqual(was);

  // Every tool fits on screen, with no sideways page scroll.
  for (const t of TOOLS) await expect(page.locator(`#modalBox .bathtools [data-do="${t}"]`)).toBeInViewport();
  await expect(page.locator('#bathStage svg')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  await tapTools(page, ['water', 'soap', 'dry', 'towel'], ['soap', 'dry', 'towel', 'carry']);
  await expect(page.locator('#bathHint')).toContainText('back to the yard');
  await carryBack(page, 25, 6);

  const s = await saved(page);
  expect(s.stats.clean).toBe(65);
  expect(s.stats.bond).toBe(before.stats.bond + 3);
  expect(s.money).toBe(before.money + 6);
  expect(s.ap).toBe(before.ap - 1);
  expect(s.dayBond).toBe(before.dayBond + 1);
  expect(s.log).toHaveLength(1);
  expect(s.log[0].text).toContain('Tester');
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

  await startBath(page);
  await tapTools(page, ['water', 'soap']);
  await carryBack(page, 25, 0);
  const s = await saved(page);
  expect(s.stats.clean).toBe(65);
  expect(s.stats.bond).toBe(before.stats.bond + 3);
  expect(s.money).toBe(before.money);
  expect(s.ap).toBe(before.ap - 1);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: a good bath for a dirty rabbit', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ stats: stats(20) });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await startBath(page);
  await expect(page.locator('#modalBox')).toContainText('Tester is dirty today.');
  await expectSuggest(page, 'water');
  await tapTools(page, ['water', 'soap', 'shampoo', 'dry', 'towel'], ['soap', 'shampoo', 'dry', 'towel', 'carry']);
  await carryBack(page, 40, 10);
  const s = await saved(page);
  expect(s.stats.clean).toBe(60);
  expect(s.money).toBe(before.money + 10);
  expect(s.ap).toBe(before.ap - 1);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: a quite clean rabbit earns a little', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ stats: stats(80) });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await startBath(page);
  await expect(page.locator('#modalBox')).toContainText('Tester is quite clean today.');
  await expectSuggest(page, 'water');
  await tapTools(page, ['water', 'dry', 'towel'], ['dry', 'towel', 'carry']);
  await carryBack(page, 10, 2);
  const s = await saved(page);
  expect(s.stats.clean).toBe(90);
  expect(s.money).toBe(before.money + 2);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: soap on dry fur counts nothing', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ stats: stats(40) });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await startBath(page);
  await tapTools(page, ['soap'], ['water']);
  await carryBack(page, 0, 0);
  const s = await saved(page);
  expect(s.stats.clean).toBe(40);
  expect(s.stats.bond).toBe(before.stats.bond + 3);
  expect(s.money).toBe(before.money);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: a reload mid-bath leaves the save as it was', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ stats: stats(40) });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await startBath(page);
  const was = await saved(page);
  await tapTools(page, ['water', 'soap']);
  expect(await saved(page)).toEqual(was);
  await page.reload();
  await expect(page.locator('#labels3d .lbl3', { hasText: 'Hutch (bedtime)' })).toBeVisible({ timeout: 30000 });
  await expect(page.locator('#bathStage')).toHaveCount(0);
  const s = await saved(page);
  expect(s.stats.clean).toBe(before.stats.clean);
  expect(s.money).toBe(before.money);
  expect(s.ap).toBe(before.ap);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: greyed out with no energy left', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  // The picture row shows from 2 rabbits, so a household rabbit is added.
  await seed(page, adultSave({ ap: 0, household: [{ name: 'Bramble', fur: 'lop', sex: 'buck', born: 1 }] }));
  await open(page);

  const menu = await openCare(page, 'Tester');
  await expect(menu.locator('button[data-pet="bath"]')).toBeDisabled();
  await page.keyboard.press('Escape');
  await doActivity(page, 'bath');
  await page.waitForTimeout(300);
  await expect(page.locator('#bathStage')).toHaveCount(0);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: a kit under 1 month is greyed out', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ litters: 1, litter: litter(31 - 3) }));
  await open(page);

  const menu = await openCare(page, 'Pip');
  const btn = menu.locator('button[data-pet="k:kbath"]');
  await expect(btn).toBeDisabled();
  await expect(btn).toContainText('from 1 month');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: bathing a kit changes only that kit', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ litters: 1, litter: litter(31 - 8) });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  const menu = await openCare(page, 'Acorn');
  const btn = menu.locator('button[data-pet="k:kbath"]');
  await expect(btn).toBeEnabled();
  await btn.click();
  await expectBath(page, 'Acorn');
  // Acorn has clean 30: a dirty kit.
  await tapTools(page, ['water', 'soap', 'shampoo', 'dry', 'towel'], ['soap', 'shampoo', 'dry', 'towel', 'carry']);
  await carryBack(page, 40, 10);
  await closeResult(page);
  const s = await saved(page);
  const [pip, acorn, fern] = before.litter.kittens;
  expect(s.litter.kittens[1]).toMatchObject({ ...acorn, clean: 70, bond: 23 });
  expect(s.litter.kittens[0]).toMatchObject(pip);
  expect(s.litter.kittens[2]).toMatchObject(fern);
  expect(s.litter.social).toBe(before.litter.social);
  expect(s.stats).toEqual(before.stats);
  expect(s.money).toBe(before.money + 10);
  expect(s.ap).toBe(before.ap - 1);
  expect(s.log[0].text).toContain('Acorn');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: bathing a household buck changes only him, in he/his words', async ({ page }) => {
  const errors = watchErrors(page);
  const hh = { food: 70, water: 70, fun: 60, clean: 70, bond: 40, health: 85 };
  const bramble = { name: 'Bramble', fur: 'lop', sex: 'buck', born: 1, ...hh };
  const clover = { name: 'Clover', fur: 'sandy', sex: 'doe', born: 1, ...hh, clean: 45 };
  const before = adultSave({ household: [bramble, clover] });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  const menu = await openCare(page, 'Bramble');
  await menu.locator('button[data-pet="h:bath"]').click();
  await expectBath(page, 'Bramble');
  // Bramble has clean 70: quite clean.
  await tapTools(page, ['water', 'dry', 'towel'], ['dry', 'towel', 'carry']);
  const hint = await page.locator('#bathHint').textContent();
  expect(hint).toMatch(/\bhis\b/);
  expect(hint).not.toMatch(/\b(she|her)\b/i);
  await carryBack(page, 10, 2);
  await closeResult(page);
  const s = await saved(page);
  expect(s.household[0]).toMatchObject({ ...bramble, clean: 80, bond: 43 });
  expect(s.household[1]).toMatchObject(clover);
  expect(s.stats).toEqual(before.stats);
  expect(s.ap).toBe(before.ap - 1);
  expect(s.log[0].text).toContain('Bramble');
  expect(s.log[0].text).toMatch(/\b(he|his)\b/);
  expect(s.log[0].text).not.toMatch(/\b(she|her)\b/i);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
