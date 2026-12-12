// Rabbit game: every grown rabbit dies of old age at 300 to 400 days, with a
// grave choice and a new main rabbit (issue #44). Modelled on
// games/dog/tests/old-age.spec.js.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, open, openActivities, doActivity, tapHutch, sleep, sleepNow, waitNight, adultSave } = require('./helpers');

const box = page => page.locator('#modalBox');
const modalOpen = page => page.locator('#modal').evaluate(m => m.classList.contains('open'));

const pip = (o = {}) => ({ name: 'Pip', fur: 'white', sex: 'doe', born: 1, lifespan: 69, ...o });
const heirSave = (o = {}) => adultSave({
  ap: 0, day: 399, lifespan: 400, money: 123,
  household: [
    { name: 'Bramble', fur: 'lop', sex: 'buck', born: 200, lifespan: 400, outfit: { collar: '#3f86bd' } },
    { name: 'Fern', fur: 'sandy', sex: 'doe', born: 200, lifespan: 400 },
  ],
  ...o,
});
const litterAt = born => ({
  kittens: [
    { fur: 'white', name: 'Clover', sex: 'doe', decision: '' },
    { fur: 'dutch', name: 'Acorn', sex: 'buck', decision: '' },
  ],
  born, clean: 60, social: 20, health: 70, runt: 1, runtStr: 45, runtFed: false, checked: false,
});

async function expectDeathPopup(page, name) {
  await expect(box(page).locator('h2')).toHaveText(`Goodbye, ${name}`);
  await expect(box(page)).toContainText('passed away peacefully');
  await expect(box(page)).toContainText('old age');
  await expect(box(page)).toContainText('very loved');
  await expect(box(page).locator('button')).toHaveText(['Dig a grave', 'Throw it away']);
}

// Every button in the pop-up sits fully on screen, and the page never scrolls sideways.
async function expectFits(page) {
  const vw = page.viewportSize().width;
  for (const b of await box(page).locator('button').all()) {
    const r = await b.boundingBox();
    expect(r.x).toBeGreaterThanOrEqual(0);
    expect(r.x + r.width).toBeLessThanOrEqual(vw);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(vw);
}

// Reloads the page so the yard starts fresh: on a morning with no wake-up hop
// (her death night, the 3-month night) the main rabbit can still sit in front
// of the hutch, where a tap lands on her.
async function reopen(page) {
  await page.reload();
  await expect(page.locator('#labels3d .lbl3', { hasText: 'Hutch (bedtime)' })).toBeVisible({ timeout: 30000 });
  await page.waitForLoadState('networkidle');
}

// From the heir save: the main rabbit dies, "Dig a grave", then the heir pop-up.
async function toHeir(page) {
  await sleepNow(page, 400);
  await expectDeathPopup(page, 'Tester');
  await box(page).locator('[data-do="grave"]').click();
  await expect(box(page).locator('h2')).toHaveText('Who will be the rabbit of the farm?');
}

test('a household rabbit dies of old age: Dig a grave', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0, day: 70, household: [pip()] }));
  await open(page);

  await sleepNow(page, 71);
  await expectDeathPopup(page, 'Pip');
  await expectFits(page);
  const night = await saved(page);
  expect(night.household).toEqual([]);
  expect(night.deaths).toHaveLength(1);
  expect(night.deaths[0]).toMatchObject({ name: 'Pip', main: false });
  expect(night.money).toBe(498);

  await box(page).locator('[data-do="grave"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await expect.poll(async () => (await saved(page)).deaths).toEqual([]);
  const s = await saved(page);
  expect(s.log[0].text).toBe('You dug a little grave in a sunny corner of the meadow for Pip. Pip was 1 year 2 mo old.');
  expect(s.log[0].kind).toBe('story');
  expect(s.money).toBe(night.money);
  expect(s.stats).toEqual(night.stats);
  expect(s.health).toBe(night.health);
  expect(s.inv).toEqual(night.inv);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('a household rabbit dies of old age: Throw it away', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0, day: 70, household: [pip()] }));
  await open(page);

  await sleepNow(page, 71);
  await expectDeathPopup(page, 'Pip');
  const night = await saved(page);
  await box(page).locator('[data-do="away"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await expect.poll(async () => (await saved(page)).deaths).toEqual([]);
  const s = await saved(page);
  expect(s.log[0].text).toBe('You said a quiet goodbye to Pip.');
  expect({ ...s, log: null }).toEqual({ ...night, deaths: [], log: null });
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('a household rabbit one night short of its lifespan lives on', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0, day: 70, household: [pip({ lifespan: 71 })] }));
  await open(page);

  await sleepNow(page, 71);
  await page.waitForTimeout(1500);
  expect(await modalOpen(page)).toBe(false);
  const s = await saved(page);
  expect(s.household.map(h => h.name)).toEqual(['Pip']);
  expect(s.deaths).toEqual([]);
  expect(errors).toEqual([]);
});

test('two household rabbits in one night get a pop-up each', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0, day: 70, household: [pip(), pip({ name: 'Bean', sex: 'buck', fur: 'black', lifespan: 68 })] }));
  await open(page);

  await sleepNow(page, 71);
  await expectDeathPopup(page, 'Pip');
  await box(page).locator('[data-do="grave"]').click();
  await expectDeathPopup(page, 'Bean');
  await box(page).locator('[data-do="away"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await expect.poll(async () => (await saved(page)).deaths).toEqual([]);
  const s = await saved(page);
  expect(s.household).toEqual([]);
  expect(s.log[0].text).toContain('Bean');
  expect(s.log[1].text).toContain('Pip');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('the main rabbit dies with no household: thank you and start over', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0, day: 399, lifespan: 400 }));
  await open(page);

  await sleepNow(page, 400);
  await expectDeathPopup(page, 'Tester');
  await box(page).locator('[data-do="grave"]').click();
  await expect(box(page).locator('h2')).toHaveText('Thank you');
  await expect(box(page).locator('button')).toHaveText(['Start over']);
  expect((await saved(page)).phase).toBe('over');
  await box(page).locator('[data-do="restart"]').click();
  await expect(page.locator('#iNext')).toBeVisible();
  const s = await saved(page);
  expect(s.phase).toBe('intro');
  expect(s.day).toBe(1);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('a buck household rabbit takes over and reads "he"', async ({ page }) => {
  // Several nights, each with a hop to the hutch: slow on a busy machine.
  test.setTimeout(180_000);
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, heirSave());
  await open(page);

  await toHeir(page);
  await expect(box(page).locator('button')).toHaveText(['Bramble', 'Fern', 'Start over']);
  await expectFits(page);
  const night = await saved(page);
  const fern = night.household.find(h => h.name === 'Fern');
  await box(page).locator('button', { hasText: 'Bramble' }).click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);

  await expect.poll(async () => (await saved(page)).name).toBe('Bramble');
  const s = await saved(page);
  expect(s).toMatchObject({ name: 'Bramble', fur: 'lop', sex: 'buck', bornDay: 200, lifespan: 400, pregnant: null, deaths: [] });
  expect(s.outfit).toEqual({ collar: '#3f86bd' });
  expect(s.household).toEqual([fern]);
  expect(s.money).toBe(123 - 4);
  expect(s.log[0].text).toBe('Bramble is the rabbit of the farm now.');
  await expect(page.locator('#hStats')).toContainText('Grown buck');
  await expect(page.locator('#labels3d .tag3', { hasText: 'Bramble' })).toBeVisible();

  // "All activities" reads him, and the journal reads his.
  await openActivities(page);
  await expect(box(page)).toContainText('Sit with him');
  await expect(box(page)).not.toContainText(/\b(she|her|She|Her)\b/);
  await page.locator('#modalBox [data-do="close"]').click();
  await doActivity(page, 'feed');
  await expect.poll(async () => (await saved(page)).log[0].text).toContain('his');
  expect((await saved(page)).log[0].text).not.toMatch(/\b(she|her|She|Her)\b/);

  // No Spay row at the vet. "Put him to bed" is checked in the promoted buck's nights below.
  await doActivity(page, 'vet');
  await expect(box(page).locator('h2')).toHaveText('Dr. Adeyemi, the farm vet');
  await expect(box(page)).not.toContainText('Spay');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('a doe household rabbit takes over', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, heirSave());
  await open(page);

  await toHeir(page);
  await box(page).locator('button', { hasText: 'Fern' }).click();
  await expect.poll(async () => (await saved(page)).name).toBe('Fern');
  const s = await saved(page);
  expect(s).toMatchObject({ sex: 'doe', bornDay: 200, pregnant: null });
  expect(s.household.map(h => h.name)).toEqual(['Bramble']);
  await expect(page.locator('#hStats')).toContainText('Grown doe');
  await doActivity(page, 'vet');
  await expect(box(page).locator('h2')).toHaveText('Dr. Adeyemi, the farm vet');
  await expect(box(page)).not.toContainText('Spay');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

// A promoted rabbit (bornDay set) with every chance roll passing (random 0)
// and trust 40+ never gets pregnant.
for (const sex of ['buck', 'doe']) {
  test(`a promoted ${sex} never has babies`, async ({ page }) => {
    // Several nights, each with a hop to the hutch: slow on a busy machine.
    test.setTimeout(180_000);
    const errors = watchErrors(page);
    await fixRandom(page, 0);
    await seed(page, adultSave({ name: 'Fern', sex, day: 260, bornDay: 200, lifespan: 400, stats: { food: 90, water: 90, fun: 90, clean: 90, bond: 90 } }));
    await open(page);

    for (let day = 261; day <= 263; day++) {
      // At random 0 a storm blows in each morning, and a hutch tap would
      // shoo it instead: handle it with its button first. A reload starts
      // the yard fresh, with nobody in front of the hutch.
      if (day > 261) await reopen(page);
      if (await page.locator('#evBtn').isVisible()) await page.locator('#evBtn').click();
      await tapHutch(page);
      await expect(box(page).locator('[data-do="yes"]')).toHaveText(sex === 'buck' ? 'Put him to bed' : 'Put her to bed');
      await box(page).locator('[data-do="yes"]').click();
      await waitNight(page, day);
      expect((await saved(page)).pregnant).toBeNull();
    }
    const s = await saved(page);
    expect(s.stats.bond).toBeGreaterThanOrEqual(40);
    expect(s.litters).toBe(0);
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });
}

test('start over from the heir pop-up', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, heirSave());
  await open(page);

  await toHeir(page);
  await box(page).locator('[data-do="restart"]').click();
  await expect(page.locator('#iNext')).toBeVisible();
  const s = await saved(page);
  expect(s).toMatchObject({ day: 1, phase: 'intro', household: [], deaths: [], bornDay: null, sex: 'doe' });
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('no death while she is expecting or has a litter', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0, day: 399, lifespan: 400, pregnant: { since: 397, count: 4, nest: 3, scanned: false } }));
  await open(page);

  await sleepNow(page, 400);
  await page.waitForTimeout(1500);
  expect(await modalOpen(page)).toBe(false);
  expect((await saved(page)).deaths).toEqual([]);
  expect(errors).toEqual([]);
});

test('no death with a litter aged 5 days', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0, day: 399, lifespan: 400, litter: litterAt(394), litters: 1 }));
  await open(page);

  await sleepNow(page, 400);
  await page.waitForTimeout(1500);
  expect(await modalOpen(page)).toBe(false);
  expect((await saved(page)).deaths).toEqual([]);
  expect(errors).toEqual([]);
});

test('the 3-month choice comes first; she dies the next night', async ({ page }) => {
  // Several nights, each with a hop to the hutch: slow on a busy machine.
  test.setTimeout(180_000);
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0, day: 399, lifespan: 400, litter: litterAt(385), litters: 1,
    household: [pip({ name: 'Old', born: 1, lifespan: 300 })] }));
  await open(page);

  await sleepNow(page, 400);
  await expect(box(page).locator('h2')).toHaveText('Three months old');
  await box(page).locator('[data-do="sell0"]').click();
  await box(page).locator('[data-do="sell1"]').click();
  await box(page).locator('[data-do="done"]').click();
  await expectDeathPopup(page, 'Old');
  await box(page).locator('[data-do="grave"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await expect.poll(async () => (await saved(page)).deaths).toEqual([]);
  expect((await saved(page)).name).toBe('Tester');
  expect((await saved(page)).phase).toBe('home');

  await reopen(page);
  await sleep(page);
  await expectDeathPopup(page, 'Tester');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('the pop-ups cannot be skipped with Escape or a reload', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, heirSave({ household: [pip({ lifespan: 300 }), ...heirSave().household] }));
  await open(page);

  await sleepNow(page, 400);
  await expectDeathPopup(page, 'Pip');
  await page.keyboard.press('Escape');
  await expectDeathPopup(page, 'Pip');
  await page.reload();
  await expectDeathPopup(page, 'Pip');
  await box(page).locator('[data-do="away"]').click();
  await expectDeathPopup(page, 'Tester');
  await page.keyboard.press('Escape');
  await expectDeathPopup(page, 'Tester');
  await box(page).locator('[data-do="grave"]').click();
  await expect(box(page).locator('h2')).toHaveText('Who will be the rabbit of the farm?');
  await page.keyboard.press('Escape');
  await expect(box(page).locator('h2')).toHaveText('Who will be the rabbit of the farm?');
  await page.reload();
  await expect(box(page).locator('h2')).toHaveText('Who will be the rabbit of the farm?');
  await expect(box(page).locator('button')).toHaveText(['Bramble', 'Fern', 'Start over']);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

// The game fills in the new fields in memory and saves on the next action:
// turn the sound off and on again to save.
async function saveNow(page) {
  const before = JSON.stringify(await saved(page));
  await page.locator('#soundBtn').click();
  await page.locator('#soundBtn').click();
  await expect.poll(async () => JSON.stringify(await saved(page))).not.toBe(before);
  return saved(page);
}

test('an old save gets a lifespan for every rabbit', async ({ page }) => {
  const errors = watchErrors(page);
  const old = adultSave({ household: [{ name: 'Bramble', fur: 'lop', sex: 'buck', born: 1 }] });
  await fixRandom(page);
  await seed(page, old);
  await open(page);

  const s = await saveNow(page);
  for (const l of [s.lifespan, s.household[0].lifespan]) {
    expect(Number.isInteger(l)).toBe(true);
    expect(l).toBeGreaterThanOrEqual(300);
    expect(l).toBeLessThanOrEqual(400);
  }
  expect(s).toMatchObject({ sex: 'doe', bornDay: null, deaths: [] });
  expect(errors).toEqual([]);
});

test('a very old save gets 10 more days and survives the night', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ day: 450, household: [{ name: 'Old', fur: 'white', sex: 'doe', born: 1 }] }));
  await open(page);

  let s = await saveNow(page);
  expect(s.lifespan).toBe(460);
  expect(s.household[0].lifespan).toBe(459);
  await sleep(page);
  await page.waitForTimeout(1500);
  expect(await modalOpen(page)).toBe(false);
  s = await saved(page);
  expect(s.household.map(h => h.name)).toEqual(['Old']);
  expect(s.deaths).toEqual([]);
  expect(errors).toEqual([]);
});

test('a save loaded with "Load code" gets the same lifespans', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave());
  await open(page);

  const old = adultSave({ name: 'Pasty', day: 450, household: [{ name: 'Old', fur: 'white', sex: 'doe', born: 1 }] });
  await page.locator('#saveBtn').click();
  await page.locator('#loadCode').fill(JSON.stringify(old));
  await page.getByRole('button', { name: 'Load code' }).click();
  await page.getByRole('button', { name: 'Load it' }).click();
  await expect.poll(async () => (await saved(page)).name).toBe('Pasty');
  const s = await saved(page);
  expect(s).toMatchObject({ lifespan: 460, sex: 'doe', bornDay: null, deaths: [] });
  expect(s.household[0].lifespan).toBe(459);
  expect(errors).toEqual([]);
});

test('a kept kit gets a lifespan', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ litter: litterAt(17), litters: 1 }));
  await open(page);

  await sleep(page);
  await expect(box(page).locator('h2')).toHaveText('Three months old');
  await box(page).locator('[data-do="keep0"]').click();
  await box(page).locator('[data-do="sell1"]').click();
  await box(page).locator('[data-do="done"]').click();
  await expect.poll(async () => (await saved(page)).household.length).toBe(1);
  const l = (await saved(page)).household[0].lifespan;
  expect(Number.isInteger(l)).toBe(true);
  expect(l).toBeGreaterThanOrEqual(300);
  expect(l).toBeLessThanOrEqual(400);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('health 0 still ends with the vet\'s van, not old age', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0, health: 1, stats: { food: 0, water: 0, fun: 0, clean: 0, bond: 0 } }));
  await open(page);

  await sleepNow(page, 32);
  await expect(box(page).locator('h2')).toHaveText('The vet\'s van');
  expect((await saved(page)).deaths).toEqual([]);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
