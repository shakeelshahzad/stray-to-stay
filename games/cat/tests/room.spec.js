// Cat game: the bigger room that fills the window (issue #7). Each runs at desktop and phone size.
const { test, expect } = require('@playwright/test');

const KEY = 'stray-to-stay-v1';
const URL = '/games/cat/';
const TOY_IDS = ['teddy', 'fish', 'giraffe', 'crinkle', 'mouse', 'spring'];

// Fails the test on any page error, console error or failed file load.
// The browser asks for /favicon.ico on its own; the site has none, so skip it.
function watchErrors(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push(m.text());
  });
  page.on('response', r => {
    if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) errors.push(`${r.status()} ${r.url()}`);
  });
  page.on('requestfailed', r => errors.push(`failed ${r.url()}`));
  return errors;
}

const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);

// An old save from before the newer fields, with extra fields mixed in.
function oldSave(extra) {
  return Object.assign({
    phase: 'home', intro: 2, day: 17, ap: 5, apMax: 5, name: 'Oldie', fur: 'grey',
    stats: { food: 60, water: 60, fun: 50, clean: 50, bond: 40 },
    health: 80, money: 120, inv: { milk: 1, food: 4, toys: 0, treats: 2 },
    vaccinated: true, sick: false, pregnant: null, litter: null, household: [],
    spayed: false, litters: 0, cooldown: 0, dayBond: 0, log: [],
  }, extra);
}

// Puts the save in place once, so later reloads keep what the game saved.
async function seed(page, s) {
  await page.addInitScript(([k, v]) => {
    if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, v); sessionStorage.setItem('seeded', '1'); }
  }, [KEY, JSON.stringify(s)]);
  await page.goto(URL);
  await expect.poll(() => page.evaluate(() => !!(window.__stray && __stray.R3.ok && __stray.R3.base))).toBe(true);
}

// The 7 corner points fitCam frames, on screen (-1..1), plus the status sign's bottom edge in pixels.
function corners(page) {
  return page.evaluate(() => {
    const R3 = __stray.R3, F = R3.base.F, H = 1.5;
    const pts = [[0, 0, 0], [F, 0, 0], [0, 0, F], [F, 0, F], [0, H, 0], [F, H, 0], [0, H, F]]
      .map(p => new THREE.Vector3(p[0], p[1], p[2]).project(R3.cam));
    const r = document.querySelector('#hudStatus').getBoundingClientRect();
    return { pts: pts.map(q => [q.x, q.y]), signBottom: r.bottom, h: innerHeight };
  });
}

async function expectFramed(page) {
  const c = await corners(page);
  for (const [x, y] of c.pts) {
    expect(x).toBeGreaterThanOrEqual(-1);
    expect(x).toBeLessThanOrEqual(1);
    expect(y).toBeGreaterThanOrEqual(-1);
    expect(y).toBeLessThanOrEqual(1);
  }
  if (page.viewportSize().width < 600) {
    for (const [, y] of c.pts.slice(0, 4)) expect((1 - y) / 2 * c.h).toBeGreaterThan(c.signBottom);
  }
}

test('fresh game starts in the 460 Cosy room', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(URL);
  await page.locator('#iNext').click();
  await page.locator('#iNext').click();
  await page.locator('#catName').fill('Roomy');
  await page.locator('#iStart').click();
  await expect.poll(() => page.evaluate(() => !!(window.__stray && __stray.R3.base))).toBe(true);
  expect(await page.evaluate(() => __stray.R3.base.F)).toBeCloseTo(4.6, 5);
  expect(await page.evaluate(() => __stray.state.roomSize)).toBe(0);
  await expect(page.locator('#hudStatus #hTitle')).toHaveText('Roomy');
  expect(errors).toEqual([]);
});

test('the room fills the window, the page does not scroll and the room is framed', async ({ page }) => {
  const errors = watchErrors(page);
  await seed(page, oldSave());
  await page.waitForTimeout(500);
  const box = await page.locator('#scenePanel').boundingBox();
  const vp = await page.evaluate(() => ({ w: innerWidth, h: innerHeight, sh: document.scrollingElement.scrollHeight }));
  expect(Math.abs(box.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(box.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(box.width - vp.w)).toBeLessThanOrEqual(1);
  expect(Math.abs(box.height - vp.h)).toBeLessThanOrEqual(1);
  expect(vp.sh).toBeLessThanOrEqual(vp.h);
  // The name sits in the status sign; the chapter shows on desktop only.
  await expect(page.locator('#hudStatus #hTitle')).toHaveText('Oldie');
  if (page.viewportSize().width > 640) await expect(page.locator('#hudStatus #hChapter')).toBeVisible();
  else await expect(page.locator('#hudStatus #hChapter')).toBeHidden();
  await expectFramed(page);
  expect(errors).toEqual([]);
});

test('default places are spread out over the floor', async ({ page }) => {
  const errors = watchErrors(page);
  await seed(page, oldSave({
    money: 0, post: true, toys: TOY_IDS, layout: { bed: [300, 300, 1] },
    litter: { kittens: [{ name: 'Pip', fur: 'orange', sex: 'm' }], born: 15, clean: 80, social: 50, health: 80, momCare: 0, named: true, raised: false },
  }));
  await page.locator('#hudTools [data-tool="build"]').click();
  await page.locator('#editBar [data-ed="reset"]').click();
  await expect.poll(async () => (await saved(page)).layout).toEqual({});
  const spots = await page.evaluate(() => {
    const R3 = __stray.R3, o = {};
    for (const k in R3.items) o[k] = [R3.items[k].position.x * 100, R3.items[k].position.z * 100];
    for (const k in R3.toys) o['toy:' + k] = [R3.toys[k].position.x * 100, R3.toys[k].position.z * 100];
    return o;
  });
  const ids = Object.keys(spots);
  expect(ids.length).toBe(11 + TOY_IDS.length); // every movable piece, the nest and all six toys
  for (const id of ids) {
    for (const v of spots[id]) {
      expect(v, id).toBeGreaterThanOrEqual(30 - 1e-6);
      expect(v, id).toBeLessThanOrEqual(436 + 1e-6);
    }
  }
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const a = spots[ids[i]], b = spots[ids[j]];
      expect(Math.hypot(a[0] - b[0], a[1] - b[1]), ids[i] + '/' + ids[j]).toBeGreaterThanOrEqual(80);
    }
  }
  expect(errors).toEqual([]);
});

test('an old save keeps its room size and every moved piece', async ({ page }) => {
  const errors = watchErrors(page);
  const layout = { bed: [300, 300, 1], food: [60, 380, 0] };
  await seed(page, oldSave({ roomSize: 1, layout }));
  await page.waitForTimeout(1000);
  const s = await saved(page);
  expect(s.roomSize).toBe(1);
  expect(s.layout).toEqual(layout);
  expect(await page.evaluate(() => __stray.R3.base.F)).toBeCloseTo(5.4, 5);
  const bed = await page.evaluate(() => { const p = __stray.R3.items.bed.position; return [p.x, p.z]; });
  expect(bed[0]).toBeCloseTo(3, 5);
  expect(bed[1]).toBeCloseTo(3, 5);
  expect(errors).toEqual([]);
});

test('growing the room makes it the 540 Comfy room and the camera refits', async ({ page }) => {
  const errors = watchErrors(page);
  await seed(page, oldSave({ money: 500 }));
  await page.locator('#hudTools [data-tool="build"]').click();
  await page.locator('#editBar [data-ed="grow"]').click();
  await expect.poll(async () => (await saved(page)).roomSize).toBe(1);
  await expect.poll(() => page.evaluate(() => __stray.R3.base.F)).toBeCloseTo(5.4, 5);
  await page.locator('#editBar [data-ed="done"]').click();
  await page.waitForTimeout(300);
  await expectFramed(page);
  expect(errors).toEqual([]);
});
