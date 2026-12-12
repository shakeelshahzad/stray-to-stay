// Cat game: bath time from the ring's Out tab, for the mother, a kitten and a household cat.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, modalOpen, open, adultSave } = require('./helpers');

const TOOLS = ['water', 'soap', 'shampoo', 'dry', 'towel', 'carry'];
const stats = clean => ({ food: 40, water: 40, fun: 40, clean, bond: 40 });

// Opens the lone mother's ring on the Out tab, once she is between activities
// (the ring follows her, see openCareRing in helpers.js).
async function openOutRing(page) {
  await page.waitForFunction(() => {
    const m = window.__stray.mom;
    return !m.step && !m.queue.length && m.idleAt - performance.now() > 1500;
  }, null, { timeout: 30_000 });
  await page.evaluate(() => { window.__stray.selectActor(window.__stray.mom); window.__stray.openRing(window.__stray.mom); });
  await page.locator('#ring [data-tab="out"]').click();
  await expect(page.locator('#ring [data-tab="out"]')).toHaveClass(/on/);
}

// Opens another animal's ring through its chip on the sign, on the Out tab.
// Kitten chips wobble (the .kit animation), so they never count as stable: force the click.
async function openChipOutRing(page, id) {
  await page.locator(`#hudStatus .petchip[data-pet="${id}"]`).click({ force: true });
  await page.locator('#ring [data-tab="out"]').click();
  await expect(page.locator('#ring [data-tab="out"]')).toHaveClass(/on/);
}

// Checks that exactly one tool glows, and which one.
async function expectSuggest(page, id) {
  const box = page.locator('#modalBox');
  await expect(box.locator('.bathtools .suggest')).toHaveCount(1);
  await expect(box.locator(`.bathtools [data-do="${id}"]`)).toHaveClass(/suggest/);
  await expect(box.locator('#bathHint')).not.toHaveText('');
}

async function startBath(page) {
  await page.locator('#ring .rbtn[data-r="bath"]').click();
  const box = page.locator('#modalBox');
  await expect(box.locator('#bathStage svg')).toBeVisible();
  for (const t of TOOLS) await expect(box.locator(`.bathtools [data-do="${t}"]`)).toHaveCount(1);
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

test('bath: a good bath for a bit grubby cat', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave();
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await openOutRing(page);
  const btn = page.locator('#ring .rbtn[data-r="bath"]');
  await expect(btn).toBeEnabled();
  await expect(btn).toContainText('Bath');
  await expect(btn).toContainText('1 energy');
  await startBath(page);
  await expect(page.locator('#modalBox #bathHint')).not.toHaveText('');
  await expectSuggest(page, 'water');

  // Escape does not close the bath.
  await page.keyboard.press('Escape');
  expect(await modalOpen(page)).toBe(true);
  await expect(page.locator('#bathStage')).toBeVisible();

  // Every tool and the hint fit inside the pop-up, with no sideways scrolling.
  const fit = await page.evaluate(() => {
    const box = document.getElementById('modalBox'), r = box.getBoundingClientRect();
    const els = [...box.querySelectorAll('.bathtools [data-do]'), document.getElementById('bathHint')];
    return {
      scroll: box.scrollWidth <= box.clientWidth,
      inside: els.every(e => { const q = e.getBoundingClientRect(); return q.width > 0 && q.left >= r.left && q.right <= r.right; }),
    };
  });
  expect(fit).toEqual({ scroll: true, inside: true });
  for (const t of TOOLS) await expect(page.locator(`#modalBox .bathtools [data-do="${t}"]`)).toBeInViewport();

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
  expect(s.counts.bath).toBe(1);

  await page.locator('#modalBox [data-do="close"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: a poor bath gives clean and trust but no coins', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave();
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await openOutRing(page);
  await startBath(page);
  await tapTools(page, ['water', 'soap']);
  await carryBack(page, 0);
  const s = await saved(page);
  expect(s.stats.clean).toBe(40 + 10 + 15);
  expect(s.money).toBe(before.money);
  expect(s.ap).toBe(before.ap - 1);
  expect(s.stats.bond).toBe(before.stats.bond + 3);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: a good bath for a dirty cat', async ({ page }) => {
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
  await fixRandom(page);
  await seed(page, adultSave({ stats: stats(20) }));
  await open(page);

  await openOutRing(page);
  await startBath(page);
  await tapTools(page, ['soap', 'water']);
  await carryBack(page, 0);
  // Only the water's +10.
  expect((await saved(page)).stats.clean).toBe(30);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: a quite clean cat earns a little', async ({ page }) => {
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

test('bath: the button is greyed out with no energy left', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0 }));
  await open(page);

  await openOutRing(page);
  await expect(page.locator('#ring .rbtn[data-r="bath"]')).toBeDisabled();
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

const kitten = (name, fur, clean) => ({ name, fur, sex: 'f', look: null, st: { food: 70, water: 70, fun: 50, clean, bond: 30 }, decision: '', vaccinated: true });
const litter = born => ({
  kittens: [kitten('Pip', 'grey', 50), kitten('Bean', 'black', 30)],
  born, clean: 80, social: 40, health: 80, momCare: 0, named: true,
});

test('bath: kittens bathe from 1 month old', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ litters: 1, litter: litter(61 - 4) }));
  await open(page);

  await openChipOutRing(page, 'k0');
  const btn = page.locator('#ring .rbtn[data-r="bath"]');
  await expect(btn).toBeDisabled();
  await expect(btn).toContainText('from 1 month');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: bathing one kitten changes only that kitten', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ litters: 1, litter: litter(61 - 5) });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await openChipOutRing(page, 'k1');
  await expect(page.locator('#ring .rbtn[data-r="bath"]')).toBeEnabled();
  await startBath(page);
  // Bean has clean 30: a dirty kitten.
  await tapTools(page, ['water', 'soap', 'shampoo', 'dry', 'towel']);
  await carryBack(page, 10);
  const s = await saved(page);
  expect(s.litter.kittens[1].st.clean).toBe(70);
  expect(s.litter.kittens[1].st.bond).toBe(33);
  expect(s.litter.kittens[0].st).toEqual(before.litter.kittens[0].st);
  expect(s.stats).toEqual(before.stats);
  expect(s.money).toBe(before.money + 10);
  expect(s.ap).toBe(before.ap - 1);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('bath: bathing a household cat changes only that cat', async ({ page }) => {
  const errors = watchErrors(page);
  const hh = (name, clean) => ({ name, fur: 'tabby', sex: 'f', look: null, born: 1, vaccinated: true, spayed: true, st: { food: 70, water: 70, fun: 50, clean, bond: 40, health: 80 } });
  const before = adultSave({ household: [hh('Pip', 50), hh('Bean', 50)] });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await openChipOutRing(page, 'h0');
  await startBath(page);
  await tapTools(page, ['water', 'soap', 'dry', 'towel']);
  await carryBack(page, 6);
  const s = await saved(page);
  expect(s.household[0].st).toEqual({ ...before.household[0].st, clean: 75, bond: 43 });
  expect(s.household[1].st).toEqual(before.household[1].st);
  expect(s.stats).toEqual(before.stats);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
