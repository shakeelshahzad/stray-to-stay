// Dog game: every grown dog dies of old age at 300 to 400 days, with a grave choice and a new main dog (issue #43).
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, fixRandom, saved, modalOpen, open, tapItem, ringTap, adultSave } = require('./helpers');

const st = (o = {}) => ({ food: 70, water: 70, fun: 50, clean: 50, bond: 40, health: 80, ...o });
const hhDog = (name, o = {}) => ({ name, fur: 'golden', sex: 'girl', born: 1, lifespan: 400, bond: 40, vaccinated: true, stats: st(), ...o });
const pup = (name, fur, sex) => ({ name, fur, sex, bond: 30, decision: '', stats: { food: 70, water: 70, fun: 50, clean: 70, bond: 30, health: 85 } });
const litterAt = (born, kittens) => ({ kittens, born, clean: 80, social: 40, health: 80 });

// Taps the bed. With several dogs walking about, one can hide the bed for a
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

// Sleeps with energy left: the bed menu, then "Bedtime".
async function sleepWithEnergy(page, day) {
  const menu = page.locator('#dogMenu');
  await tapBed(page, () => menu.evaluate(m => m.classList.contains('open')), 4000);
  await menu.locator('[data-dog="bedtime"]').click();
  await expect.poll(async () => (await saved(page)).day, { timeout: 30000 }).toBe(day);
}

const box = page => page.locator('#modalBox');

async function expectDeathPopup(page, name) {
  await expect(box(page).locator('h2')).toHaveText(`Goodbye, ${name}`);
  await expect(box(page)).toContainText('passed away peacefully');
  await expect(box(page)).toContainText('old age');
  await expect(box(page).locator('button')).toHaveText(['Dig a grave', 'Throw it away']);
}

test('a household dog dies of old age: Dig a grave', async ({ page }) => {
  const errors = watchErrors(page);
  const before = adultSave({ ap: 0, household: [hhDog('Pip', { lifespan: 69 })] });
  await fixRandom(page);
  await seed(page, before);
  await open(page);

  await sleepToModal(page);
  await expectDeathPopup(page, 'Pip');
  const night = await saved(page);
  expect(night.day).toBe(71);
  expect(night.household).toEqual([]);
  expect(night.deaths).toHaveLength(1);
  expect(night.deaths[0]).toMatchObject({ name: 'Pip', main: false });

  await box(page).locator('[data-do="grave"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await expect.poll(async () => (await saved(page)).deaths).toEqual([]);
  const s = await saved(page);
  const text = s.log[0].text;
  expect(text).toContain('grave');
  expect(text).toContain('Pip');
  expect(text).toMatch(/ old\.$/);
  expect(s.money).toBe(night.money);
  expect(s.stats).toEqual(night.stats);
  expect(s.room).toEqual(night.room);
  await expect(page.locator('#picker [data-sel="h:0"]')).toHaveCount(0);
  await expect(page.locator('#picker')).not.toContainText('Pip');

  // The next night the kitchen feeds no one for her.
  await sleepWithEnergy(page, 72);
  const next = await saved(page);
  expect(next.kitchen.food).toBe(s.kitchen.food);
  expect(await modalOpen(page)).toBe(false);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('a household dog dies of old age: Throw it away', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0, household: [hhDog('Pip', { lifespan: 69 })] }));
  await open(page);

  await sleepToModal(page);
  await expectDeathPopup(page, 'Pip');
  const night = await saved(page);
  await box(page).locator('[data-do="away"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await expect.poll(async () => (await saved(page)).deaths).toEqual([]);
  const s = await saved(page);
  expect(s.log[0].text).toBe('You said a quiet goodbye to Pip.');
  expect(s.money).toBe(night.money);
  expect(s.stats).toEqual(night.stats);
  expect(s.health).toBe(night.health);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('a household dog short of its lifespan lives on', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0, household: [hhDog('Pip', { lifespan: 400 })] }));
  await open(page);

  await tapBed(page, async () => (await saved(page)).day === 71);
  await page.waitForTimeout(1000);
  expect(await modalOpen(page)).toBe(false);
  const s = await saved(page);
  expect(s.household.map(h => h.name)).toEqual(['Pip']);
  expect(s.deaths).toEqual([]);
  expect(errors).toEqual([]);
});

test('two household dogs in one night get a pop-up each', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0, household: [hhDog('Pip', { lifespan: 69 }), hhDog('Bean', { sex: 'boy', lifespan: 68 })] }));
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

test('the main dog dies with no household dogs: thank you and start over', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ day: 399, lifespan: 400, ap: 0 }));
  await open(page);

  await sleepToModal(page);
  await expectDeathPopup(page, 'Bella');
  await box(page).locator('[data-do="grave"]').click();
  await expect(box(page)).toContainText('Thank you');
  await expect(box(page).locator('button')).toHaveText(['Start over']);
  await page.keyboard.press('Escape');
  expect(await modalOpen(page)).toBe(true);
  expect((await saved(page)).phase).toBe('over');
  await box(page).locator('[data-do="restart"]').click();
  await expect(page.locator('#intro')).toBeVisible();
  await expect.poll(async () => (await saved(page)).phase).toBe('intro');
  expect((await saved(page)).day).toBe(1);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

const heirSave = () => adultSave({
  day: 399, lifespan: 400, ap: 0, money: 150,
  log: [{ day: 300, text: 'An old line.', kind: '' }, { day: 200, text: 'An older line.', kind: '' }],
  household: [hhDog('Rex', { sex: 'boy', fur: 'brown', born: 300, lifespan: 400, vaccinated: true, bond: 60, stats: st({ bond: 60 }) })],
});

test('the main dog dies and a household boy takes over', async ({ page }) => {
  test.slow(); // two nights and several pop-ups
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, heirSave());
  await open(page);

  await sleepToModal(page);
  await expectDeathPopup(page, 'Bella');
  const night = await saved(page);
  await box(page).locator('[data-do="grave"]').click();
  await expect(box(page).locator('h2')).toHaveText('Who will be the dog of the house?');
  await expect(box(page).locator('button')).toHaveText(['Rex', 'Start over']);
  await page.keyboard.press('Escape');
  expect(await modalOpen(page)).toBe(true);
  await box(page).locator('[data-do="heir0"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);

  await expect.poll(async () => (await saved(page)).name).toBe('Rex');
  const s = await saved(page);
  expect(s.sex).toBe('boy');
  expect(s.fur).toBe('brown');
  expect(s.bornDay).toBe(300);
  expect(s.lifespan).toBe(400);
  expect(s.stats.bond).toBe(60);
  expect(s.vaccinated).toBe(true);
  expect(s.spayed).toBe(true);
  expect(s.pregnant).toBeNull();
  expect(s.household).toEqual([]);
  expect(s.deaths).toEqual([]);
  expect(s.money).toBe(night.money);
  expect(s.day).toBe(night.day);
  expect(s.kitchen).toEqual(night.kitchen);
  expect(s.room).toEqual(night.room);
  expect(s.log.slice(2)).toEqual(night.log);
  expect(s.log[0].text).toBe('Rex is the dog of the house now.');
  await expect(page.locator('#plaque .pname')).toHaveText('Rex');

  // The vet offers Rex a neuter, not a spay. The ring follows him, so retry if it moves away.
  await expect(async () => {
    await page.locator('#picker [data-sel="main"]').click({ timeout: 2000 });
    await page.locator('#selcard [data-hud="ring"]').click({ timeout: 2000 });
    await ringTap(page, '[data-rtab="out"]');
    await ringTap(page, '[data-rk="vet"]');
    await expect(page.locator('#modal')).toHaveClass(/open/, { timeout: 2000 });
  }).toPass({ timeout: 30000 });
  await expect(box(page)).toContainText('Neuter');
  await expect(box(page)).not.toContainText('Spay');
  await box(page).locator('[data-do="close"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await expect(page.locator('#selcard')).toContainText('Neutered');

  // A boy never becomes pregnant, even when every chance() roll would fire.
  const menu = page.locator('#dogMenu');
  await tapBed(page, () => menu.evaluate(m => m.classList.contains('open')), 4000);
  await page.evaluate(() => { Math.random = () => 0; });
  await menu.locator('[data-dog="bedtime"]').click();
  await expect.poll(async () => (await saved(page)).day, { timeout: 30000 }).toBe(night.day + 1);
  const next = await saved(page);
  expect(next.pregnant).toBeNull();
  expect(next.name).toBe('Rex');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('start over from the new-main-dog choice', async ({ page }) => {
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
  expect(s.sex).toBe('girl');
  expect(s.household).toEqual([]);
  expect(s.deaths).toEqual([]);
  expect(s.bornDay).toBeNull();
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('no death while she is raising puppies', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ day: 399, lifespan: 400, ap: 0, litters: 1, litter: litterAt(394, [pup('Dot', 'cream', 'girl'), pup('Fig', 'black', 'boy')]) }));
  await open(page);

  await tapBed(page, async () => (await saved(page)).day === 400);
  await page.waitForTimeout(1000);
  expect(await modalOpen(page)).toBe(false);
  const s = await saved(page);
  expect(s.name).toBe('Bella');
  expect(s.deaths).toEqual([]);
  expect(s.litter.kittens).toHaveLength(2);
  expect(errors).toEqual([]);
});

test('the main dog dies the night after the 3-month choice, not on it', async ({ page }) => {
  test.slow(); // two nights and several pop-ups
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ day: 399, lifespan: 400, ap: 0, litters: 1, litter: litterAt(385, [pup('Dot', 'cream', 'girl'), pup('Fig', 'black', 'boy')]) }));
  await open(page);

  await sleepToModal(page);
  await expect(box(page).locator('h2')).toHaveText('Three months old');
  await box(page).locator('[data-do="sell0"]').click();
  await box(page).locator('[data-do="sell1"]').click();
  await box(page).locator('[data-do="done"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await page.waitForTimeout(1000);
  expect(await modalOpen(page)).toBe(false);
  let s = await saved(page);
  expect(s.day).toBe(400);
  expect(s.litter).toBeNull();
  expect(s.deaths).toEqual([]);

  await sleepWithEnergy(page, 401);
  await expect.poll(() => modalOpen(page), { timeout: 10000 }).toBe(true);
  await expectDeathPopup(page, 'Bella');
  s = await saved(page);
  expect(s.day).toBe(401);
  expect(s.deaths).toHaveLength(1);
  expect(errors).toEqual([]);
});

test('a death waits behind the 3-month choice', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({
    ap: 0, litters: 1, household: [hhDog('Pip', { lifespan: 69 })],
    litter: litterAt(71 - 15, [pup('Dot', 'cream', 'girl'), pup('Fig', 'black', 'boy')]),
  }));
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
  expect(s.household.map(h => h.name)).toEqual(['Fig']);
  expect(s.household[0].lifespan).toBeGreaterThanOrEqual(300);
  expect(s.household[0].lifespan).toBeLessThanOrEqual(400);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('the pop-up cannot be skipped with Escape or a reload', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 0, household: [hhDog('Pip', { lifespan: 69 })] }));
  await open(page);

  await sleepToModal(page);
  await expectDeathPopup(page, 'Pip');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  expect(await modalOpen(page)).toBe(true);
  const night = await saved(page);

  await page.reload();
  await page.waitForFunction(() => {
    const t = window.__dogTest3d;
    let bed = false;
    if (t) t.scene.traverse(o => { if (o.userData.item === 'bed') bed = true; });
    return bed;
  });
  await expectDeathPopup(page, 'Pip');
  expect((await saved(page)).deaths).toEqual(night.deaths);
  await box(page).locator('[data-do="grave"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  await expect.poll(async () => (await saved(page)).deaths).toEqual([]);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('an old save gets a lifespan for every dog', async ({ page }) => {
  const errors = watchErrors(page);
  const old = adultSave({ household: [hhDog('Pip', { born: 20 })] });
  delete old.household[0].lifespan;
  await seed(page, old);
  await open(page);

  // Nothing is saved until something changes, so read the migrated state.
  const s = await page.evaluate(() => state);
  expect(s.lifespan).toBeGreaterThanOrEqual(300);
  expect(s.lifespan).toBeLessThanOrEqual(400);
  expect(Number.isInteger(s.lifespan)).toBe(true);
  expect(s.sex).toBe('girl');
  expect(s.bornDay).toBeNull();
  expect(s.deaths).toEqual([]);
  expect(s.household[0].lifespan).toBeGreaterThanOrEqual(300);
  expect(s.household[0].lifespan).toBeLessThanOrEqual(400);
  expect(errors).toEqual([]);
});

test('a very old save gets 10 more days and survives the night', async ({ page }) => {
  const errors = watchErrors(page);
  const old = adultSave({ day: 460, ap: 0, household: [hhDog('Pip', { born: 1 })] });
  delete old.household[0].lifespan;
  await fixRandom(page);
  await seed(page, old);
  await open(page);

  let s = await page.evaluate(() => state);
  expect(s.lifespan).toBeGreaterThanOrEqual(470);
  expect(s.household[0].lifespan).toBeGreaterThanOrEqual(469);
  await tapBed(page, async () => (await saved(page)).day === 461);
  await page.waitForTimeout(1000);
  expect(await modalOpen(page)).toBe(false);
  s = await saved(page);
  expect(s.household.map(h => h.name)).toEqual(['Pip']);
  expect(s.name).toBe('Bella');
  expect(s.deaths).toEqual([]);
  expect(errors).toEqual([]);
});

test('health 0 still ends with the clinic, not old age', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ day: 399, lifespan: 400, ap: 0, health: 5, stats: { food: 0, water: 0, fun: 0, clean: 0, bond: 55 } }));
  await open(page);

  await sleepToModal(page);
  await expect(box(page).locator('h2')).toHaveText('The clinic calls');
  await expect(box(page)).not.toContainText('Goodbye');
  const s = await saved(page);
  expect(s.phase).toBe('over');
  expect(s.deaths).toEqual([]);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
