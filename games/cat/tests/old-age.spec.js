// Cat game: every cat dies of old age at 300 to 400 days, with a grave choice and a new main cat.
const { test, expect } = require('@playwright/test');
const { URL, watchErrors, seed, fixRandom, saved, modalOpen, open, tapItem, adultSave } = require('./helpers');

const st = (o = {}) => ({ food: 70, water: 70, fun: 50, clean: 50, bond: 40, health: 80, ...o });
const hhCat = (name, o = {}) => ({ name, fur: 'grey', sex: 'f', look: null, born: 1, lifespan: 400, vaccinated: true, spayed: true, st: st(), ...o });
const kitten = (name, fur, sex) => ({ name, fur, sex, look: null, st: { food: 70, water: 70, fun: 50, clean: 70, bond: 30 }, decision: '', vaccinated: true });

// Taps the bed. With several cats walking about, one can hide the bed for a
// while, so it tries again a few times before failing.
async function tapBed(page, changed, wait = 20000) {
  for (let tries = 0; ; tries++) {
    try {
      await tapItem(page, 'bed', changed, wait);
      return;
    } catch (e) {
      if (await changed()) return;
      if (tries >= 3) throw e;
    }
  }
}

// Sleeps at 0 energy and waits for the next morning's pop-up.
async function sleepToModal(page) {
  await tapBed(page, () => modalOpen(page));
}

const box = page => page.locator('#modalBox');
const lastLog = async page => (await saved(page)).log[0].text;

async function expectDeathPopup(page, name) {
  await expect(box(page).locator('h2')).toContainText(name);
  await expect(box(page)).toContainText('passed away peacefully');
  await expect(box(page)).toContainText('old age');
  await expect(box(page).locator('button')).toHaveText(['Dig a grave', 'Throw it away']);
}

for (const [choice, label] of [['grave', 'Dig a grave'], ['away', 'Throw it away']]) {
  test(`a kept cat dies of old age: ${label}`, async ({ page }) => {
    const errors = watchErrors(page);
    const before = adultSave({ ap: 0, household: [hhCat('Pip', { lifespan: 61 })] });
    await fixRandom(page);
    await seed(page, before);
    await open(page);

    await sleepToModal(page);
    await expectDeathPopup(page, 'Pip');
    await page.keyboard.press('Escape');
    expect(await modalOpen(page)).toBe(true);
    const night = await saved(page);
    expect(night.day).toBe(62);
    expect(night.household).toEqual([]);

    await box(page).locator(`[data-do="${choice}"]`).click();
    await expect(page.locator('#modal')).not.toHaveClass(/open/);
    await expect.poll(async () => (await saved(page)).deaths).toEqual([]);
    const s = await saved(page);
    expect(s.household).toEqual([]);
    await expect(page.locator('#hudStatus [data-pet="h0"]')).toHaveCount(0);
    const text = await lastLog(page);
    expect(text).toContain('Pip');
    if (choice === 'grave') expect(text).toContain('grave');
    expect(s.money).toBe(night.money);
    expect(s.stats).toEqual(night.stats);
    expect(s.health).toBe(night.health);
    expect(s.ap).toBe(night.ap);
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });
}

test('a kept cat short of its lifespan lives on', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0, household: [hhCat('Pip', { lifespan: 400 })] }));
  await open(page);

  await tapBed(page, async () => (await saved(page)).day === 62);
  await page.waitForTimeout(1000);
  expect(await modalOpen(page)).toBe(false);
  const s = await saved(page);
  expect(s.household.map(c => c.name)).toEqual(['Pip']);
  expect(s.deaths).toEqual([]);
  expect(errors).toEqual([]);
});

test('the main cat dies with no kept cats: the ending and start over', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ day: 399, lifespan: 400, ap: 0 }));
  await open(page);

  await sleepToModal(page);
  await expectDeathPopup(page, 'Mittens');
  await box(page).locator('[data-do="grave"]').click();
  await expect(box(page).locator('button')).toHaveText(['Start over']);
  expect((await saved(page)).phase).toBe('over');
  await box(page).locator('[data-do="restart"]').click();
  await expect(page.locator('#intro')).toBeVisible();
  await expect.poll(async () => (await saved(page)).phase).toBe('intro');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

const heirSave = () => adultSave({
  day: 399, lifespan: 400, ap: 0, pantry: 9, log: [{ day: 10, text: 'An old line.', kind: '' }],
  household: [
    hhCat('Pip', { sex: 'm', fur: 'tabby', born: 300, lifespan: 400, spayed: false, st: st({ bond: 60 }) }),
    hhCat('Bean', { born: 300 }),
  ],
});

test('the main cat dies and a kept boy takes over', async ({ page }) => {
  test.slow(); // two nights or a reload, and several pop-ups
  const errors = watchErrors(page);
  const before = heirSave();
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await sleepToModal(page);
  await expectDeathPopup(page, 'Mittens');
  const night = await saved(page);
  await box(page).locator('[data-do="away"]').click();
  await expect(box(page).locator('button')).toHaveText(['Pip', 'Bean', 'Start over']);
  await page.keyboard.press('Escape');
  expect(await modalOpen(page)).toBe(true);
  await box(page).locator('[data-do="heir0"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);

  await expect.poll(async () => (await saved(page)).name).toBe('Pip');
  const s = await saved(page);
  expect(s.sex).toBe('m');
  expect(s.fur).toBe('tabby');
  expect(s.bornDay).toBe(300);
  expect(s.lifespan).toBe(400);
  expect(s.pregnant).toBeNull();
  expect(s.litters).toBe(0);
  expect(s.cooldown).toBe(0);
  const { health, ...needs } = night.household[0].st;
  expect(s.stats).toEqual(needs);
  expect(s.health).toBe(health);
  expect(s.household.map(c => c.name)).toEqual(['Bean']);
  expect(s.deaths).toEqual([]);
  expect(s.money).toBe(night.money);
  expect(s.day).toBe(400);
  expect(s.pantry).toBe(night.pantry);
  expect(s.log.length).toBe(night.log.length + 2); // the goodbye line and the new main cat
  expect(s.log[s.log.length - 1].text).toBe('An old line.');
  await expect(page.locator('#hTitle')).toHaveText('Pip');

  // The vet offers Pip a neuter, not a spay.
  // The ring follows him, so if he starts moving before the clicks land, wait and try again.
  await expect(async () => {
    await page.waitForFunction(() => {
      const m = window.__stray.mom;
      return !m.step && !m.queue.length && m.idleAt - performance.now() > 1500;
    }, null, { timeout: 20_000 });
    await page.locator('#hudStatus [data-pet="mom"]').click({ timeout: 2_000 });
    await page.locator('#ring [data-tab="out"]').click({ timeout: 2_000 });
    await page.locator('#ring [data-r="vet"]').click({ timeout: 2_000 });
  }).toPass({ timeout: 30_000 });
  await expect(box(page)).toContainText('Neuter');
  await expect(box(page)).not.toContainText('Spay');
  await box(page).locator('[data-do="close"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);

  // A boy never becomes pregnant, even when every chance() roll would fire.
  // Rolls are fixed only once the prompt is open, so no cat settles on the bed first.
  await tapBed(page, () => modalOpen(page), 4000);
  await page.evaluate(() => { Math.random = () => 0; });
  await box(page).locator('[data-do="sleep"]').click();
  await expect.poll(async () => (await saved(page)).day, { timeout: 60000 }).toBe(401);
  const next = await saved(page);
  expect(next.pregnant).toBeNull();
  expect(next.name).toBe('Pip');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('start over from the new-main-cat choice', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, heirSave());
  await open(page);

  await sleepToModal(page);
  await box(page).locator('[data-do="away"]').click();
  await box(page).locator('[data-do="restart"]').click();
  await expect(page.locator('#intro')).toBeVisible();
  await expect.poll(async () => (await saved(page)).phase).toBe('intro');
  const s = await saved(page);
  expect(s.day).toBe(1);
  expect(s.name).toBe('');
  expect(s.household).toEqual([]);
  expect(s.deaths).toEqual([]);
  expect(s.bornDay).toBeNull();
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('no death while she is raising kittens', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({
    day: 399, lifespan: 400, ap: 0, litters: 1, stats: { food: 70, water: 70, fun: 50, clean: 50, bond: 40 },
    litter: { kittens: [kitten('Dot', 'grey', 'f'), kitten('Fig', 'black', 'm')], born: 396, clean: 80, social: 40, health: 80, momCare: 0, named: true },
  });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await tapBed(page, async () => (await saved(page)).day === 400);
  await page.waitForTimeout(1000);
  expect(await modalOpen(page)).toBe(false);
  const s = await saved(page);
  expect(s.name).toBe('Mittens');
  expect(s.phase).toBe('home');
  expect(s.deaths).toEqual([]);
  expect(s.litter.kittens).toHaveLength(2);
  expect(errors).toEqual([]);
});

test('two kept cats in one night get a pop-up each', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0, household: [hhCat('Pip', { lifespan: 61 }), hhCat('Bean', { lifespan: 60 })] }));
  await open(page);

  await sleepToModal(page);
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

test('a death and the 3-month choice on the same night both show', async ({ page }) => {
  test.slow(); // two nights or a reload, and several pop-ups
  const errors = watchErrors(page);
  const before = adultSave({
    ap: 0, litters: 1, stats: { food: 70, water: 70, fun: 50, clean: 50, bond: 40 },
    household: [hhCat('Pip', { lifespan: 61 })],
    litter: { kittens: [kitten('Dot', 'calico', 'f'), kitten('Fig', 'black', 'm')], born: 61 - 14, clean: 80, social: 40, health: 80, momCare: 0, named: true },
  });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await sleepToModal(page);
  await expect(box(page).locator('h2')).toHaveText('Three months old');
  await box(page).locator('[data-do="sell0"]').click();
  await box(page).locator('[data-do="keep1"]').click();
  await box(page).locator('[data-do="done"]').click();
  await expectDeathPopup(page, 'Pip');
  await box(page).locator('[data-do="grave"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await expect.poll(async () => (await saved(page)).deaths).toEqual([]);
  const s = await saved(page);
  expect(s.litter).toBeNull();
  expect(s.household.map(c => c.name)).toEqual(['Fig']);
  expect(s.household[0].lifespan).toBeGreaterThanOrEqual(300);
  expect(s.household[0].lifespan).toBeLessThanOrEqual(400);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('a reload keeps an unanswered death', async ({ page }) => {
  test.slow(); // two nights or a reload, and several pop-ups
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, heirSave());
  await open(page);

  await sleepToModal(page);
  await expectDeathPopup(page, 'Mittens');
  await page.reload();
  await page.waitForFunction(() => window.__stray && window.__stray.R3.ok);
  await expectDeathPopup(page, 'Mittens');

  // The new-main-cat choice comes back too.
  await box(page).locator('[data-do="grave"]').click();
  await expect(box(page).locator('button')).toHaveText(['Pip', 'Bean', 'Start over']);
  await page.reload();
  await page.waitForFunction(() => window.__stray && window.__stray.R3.ok);
  await expect(box(page).locator('button')).toHaveText(['Pip', 'Bean', 'Start over']);
  await box(page).locator('[data-do="heir1"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await expect(page.locator('#hTitle')).toHaveText('Bean');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('an old save gets lifespans, and a very old kept cat gets 10 more days', async ({ page }) => {
  const errors = watchErrors(page);
  const old = {
    phase: 'home', intro: 2, day: 17, ap: 5, apMax: 5, name: 'Oldie', fur: 'grey',
    stats: { food: 60, water: 60, fun: 50, clean: 50, bond: 40 },
    health: 80, money: 120, inv: { milk: 1, food: 4, toys: 0, treats: 2 },
    vaccinated: true, sick: false, pregnant: null, litter: null, household: [],
    spayed: false, litters: 0, cooldown: 0, dayBond: 0, log: [],
  };
  await seed(page, old);
  await page.goto(URL);
  await expect(page.getByText('Oldie').filter({ visible: true }).first()).toBeVisible();
  await page.waitForTimeout(1000);
  const s = await saved(page);
  expect(s.lifespan).toBeGreaterThanOrEqual(300);
  expect(s.lifespan).toBeLessThanOrEqual(400);
  expect(s.sex).toBe('f');
  expect(s.bornDay).toBeNull();
  expect(errors).toEqual([]);
});

test('a kept cat already 450 days old survives the first night after the update', async ({ page }) => {
  const errors = watchErrors(page);
  const cat = hhCat('Pip', { born: 10 });
  delete cat.lifespan;
  const before = adultSave({ day: 460, ap: 0, household: [cat] });
  delete before.lifespan;
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  // Nothing is saved until something changes, so read the migrated state through the hook.
  let s = await page.evaluate(() => window.__stray.state);
  expect(s.household[0].lifespan).toBeGreaterThanOrEqual(460);
  expect(s.lifespan).toBeGreaterThanOrEqual(470);
  await tapBed(page, async () => (await saved(page)).day === 461);
  await page.waitForTimeout(1000);
  expect(await modalOpen(page)).toBe(false);
  s = await saved(page);
  expect(s.household.map(c => c.name)).toEqual(['Pip']);
  expect(s.name).toBe('Mittens');
  expect(s.deaths).toEqual([]);
  expect(errors).toEqual([]);
});
