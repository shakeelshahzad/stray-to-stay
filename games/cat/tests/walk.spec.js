// Cat game: the 3D walk round the neighbourhood, and the baby's 2D walk.
const { test, expect } = require('@playwright/test');
const { KEY, watchErrors, seed, fixRandom, saved, open, adultSave } = require('./helpers');

// Opens the lone mother's ring on the Out tab and taps "Go for a walk".
// Like openCareRing, it first waits until she is between activities, so the
// ring holds still for the clicks.
async function startWalk(page) {
  await page.waitForFunction(() => {
    const m = window.__stray.mom;
    return !m.step && !m.queue.length && m.idleAt - performance.now() > 1500;
  }, null, { timeout: 30_000 });
  await page.evaluate(() => { window.__stray.selectActor(window.__stray.mom); window.__stray.openRing(window.__stray.mom); });
  await page.locator('#ring [data-tab="out"]').click();
  await page.locator('#ring .rbtn[data-r="walk"]').click();
}

// Where a map point (x, z, height y) shows on screen through the walk camera,
// or null when it is off screen or under a part of the page.
function screenPoint(page, x, z, y = 0) {
  return page.evaluate(([x, z, y]) => {
    const { walk3, R3, T3 } = window.__stray;
    const v = new T3.Vector3(x, y, z).project(walk3.cam);
    if (Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.95 || v.z > 1) return null;
    const canvas = R3.rd.domElement, r = canvas.getBoundingClientRect();
    const p = { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
    return document.elementFromPoint(p.x, p.y) === canvas ? p : null;
  }, [x, z, y]);
}

// The home house on screen, at a point where a ray from the walk camera hits the house first.
function housePoint(page) {
  return page.evaluate(() => {
    const { walk3, R3, T3 } = window.__stray;
    const canvas = R3.rd.domElement, r = canvas.getBoundingClientRect(), ray = new T3.Raycaster();
    const c = walk3.house.position;
    for (const [dx, y] of [[0, 2.5], [0, 1.5], [-2, 2], [2, 2], [0, 4]]) {
      const v = new T3.Vector3(c.x + dx, y, c.z - 3).project(walk3.cam);
      if (Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.95 || v.z > 1) continue;
      const p = { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
      if (document.elementFromPoint(p.x, p.y) !== canvas) continue;
      ray.setFromCamera(new T3.Vector2(v.x, v.y), walk3.cam);
      let o = ray.intersectObjects(walk3.sc.children, true)[0];
      o = o && o.object;
      while (o && !o.userData.home) o = o.parent;
      if (o) return p;
    }
    return null;
  });
}

// One-finger taps on the phone, clicks on the desktop.
async function tap(page, p) {
  if (test.info().project.name === 'phone') await page.touchscreen.tap(p.x, p.y);
  else await page.mouse.click(p.x, p.y);
}

// Taps a spot (found again each try, as the camera may move) until she sets
// off. A busy test machine can drop a tap while the page is slow.
async function steer(page, find) {
  for (let tries = 0; ; tries++) {
    let p = null;
    await expect.poll(async () => (p = await find()), { timeout: 15_000 }).not.toBeNull();
    const w0 = await walk(page);
    await tap(page, p);
    try {
      // She is on her way, or already moved (a slow machine draws few, long frames).
      await expect.poll(async () => { const w = await walk(page); return !w || w.moving || Math.hypot(w.x - w0.x, w.z - w0.z) > 0.5; }, { timeout: 6000 }).toBe(true);
      return;
    } catch (e) {
      if (tries >= 2) throw e;
    }
  }
}

const walk = page => page.evaluate(() => {
  const w = window.__stray.walk3;
  return w && { tod: w.tod, x: w.x, z: w.z, moving: w.path.length > 0, away: w.away };
});

test('3D walk: starts from the Out tab and changes nothing in the save', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave());
  await open(page);
  const before = await saved(page);

  await startWalk(page);
  await expect(page.locator('#walkHud')).toBeVisible();
  await expect(page.locator('#walkMap svg')).toBeVisible();
  await expect(page.locator('#walkDist')).toHaveText('Home: 0 m');
  await expect(page.locator('#walkHomeBtn')).toHaveText(/Head home/);
  await expect(page.locator('#hudStatus')).toBeHidden();
  await expect(page.locator('#hudTools')).toBeHidden();
  await expect(page.locator('#hudGoals')).toBeHidden();
  expect((await walk(page)).tod).toBe('morning');

  // The mini map fits its corner: at most 120 px wide on a phone, 180 px on a wide screen.
  const box = await page.locator('#walkMap').boundingBox();
  expect(box.width).toBeLessThanOrEqual(test.info().project.name === 'phone' ? 120 : 180);

  const s = await saved(page);
  expect(s).toEqual(before);
  expect(errors).toEqual([]);
});

test('3D walk: walk away, come home, and the reward comes once', async ({ page }) => {
  test.setTimeout(240_000);
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave());
  await open(page);
  await startWalk(page);
  await expect(page.locator('#walkHud')).toBeVisible();
  const before = await saved(page);
  const map = await page.evaluate(() => window.__stray.WALK_MAP);
  const home = map.nodes[map.home];

  // Tap the street 14 m from the gate, beyond the home radius, and wait until she is there.
  await steer(page, () => screenPoint(page, home[0], home[1] - 14));
  await expect.poll(async () => { const w = await walk(page); return w.away && !w.moving; }, { timeout: 60_000 }).toBe(true);
  await expect(page.locator('#walkDist')).toHaveText('Home: 10 m');

  // "Head home" shows the way and does not move her.
  await page.locator('#walkHomeBtn').click();
  await expect.poll(() => page.evaluate(() => window.__stray.walk3.arrow.visible)).toBe(true);
  await expect.poll(() => page.locator('#wmRoute').getAttribute('points')).not.toBe('');
  expect((await walk(page)).moving).toBe(false);

  // Turn her round with a tap on the road just behind her, then tap the home house once it is in view.
  const w = await walk(page);
  // Any free spot on the road a little behind her, beside the Head home button.
  const behind = async () => {
    for (const dz of [2, 1.6, 1.2, 0.9]) for (const dx of [-2, 2, 0]) { const q = await screenPoint(page, w.x + dx, w.z + dz); if (q) return q; }
    return null;
  };
  await steer(page, behind);
  await steer(page, () => housePoint(page));
  await expect(page.locator('#modalBox h2')).toHaveText('Home again', { timeout: 60_000 });
  await expect(page.locator('#modalBox')).toContainText('Fun +25, trust +5.');

  const s = await saved(page);
  expect(s.ap).toBe(before.ap - 1);
  expect(s.stats.fun).toBe(Math.min(100, before.stats.fun + 25));
  expect(s.stats.bond).toBe(before.stats.bond + 5);
  expect(s.counts.walk).toBe((before.counts.walk || 0) + 1);
  expect(s.log.length).toBe(before.log.length + 1);
  expect(s.log[0].text).toContain('morning');

  await page.locator('#modalBox [data-do="close"]').click();
  await expect(page.locator('#hudStatus')).toBeVisible();
  await expect(page.locator('#walkHud')).toHaveCount(0);
  expect(await page.evaluate(() => window.__stray.walk3)).toBeNull();
  await page.waitForTimeout(500);
  const after = await saved(page);
  expect(after.ap).toBe(s.ap);
  expect(after.stats).toEqual(s.stats);
  expect(after.counts.walk).toBe(s.counts.walk);
  expect(after.log.length).toBe(s.log.length);
  expect(errors).toEqual([]);
});

test('3D walk: a reload during the walk leaves the save as it was', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave());
  await open(page);
  const before = await saved(page);
  await startWalk(page);
  await expect(page.locator('#walkHud')).toBeVisible();
  const p = await screenPoint(page, 0, 15);
  if (p) await tap(page, p);
  await page.waitForTimeout(1000);

  await page.reload();
  await page.waitForFunction(() => window.__stray && window.__stray.R3.ok && window.__stray.R3.items.bed);
  await expect(page.locator('#hudStatus')).toBeVisible();
  await expect(page.locator('#walkHud')).toHaveCount(0);
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY)).toEqual(before);
  expect(errors).toEqual([]);
});

test('walk: a baby still rides in the jacket on the 2D walk', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ day: 3, inv: { milk: 2, food: 0, toys: 0, treats: 2 } }));
  await open(page);
  await startWalk(page);
  await expect(page.locator('#walkStage')).toBeVisible();
  await expect(page.locator('#walkCap')).toContainText('rides in your jacket');
  await expect(page.locator('#walkHud')).toHaveCount(0);
  expect(await page.evaluate(() => window.__stray.walk3)).toBeNull();
  expect((await saved(page)).counts.walk).toBe(1);
  expect(errors).toEqual([]);
});

test('3D walk: the map has a dirt path, junctions and a 2 to 3 minute far end', async ({ page }) => {
  await seed(page, adultSave());
  await open(page);
  const { map, speed } = await page.evaluate(() => ({ map: window.__stray.WALK_MAP, speed: window.__stray.WALK_SPEED }));
  expect(map.edges.some(e => e[2] === 'dirt')).toBe(true);
  const deg = {};
  map.edges.forEach(([a, b]) => { deg[a] = (deg[a] || 0) + 1; deg[b] = (deg[b] || 0) + 1; });
  expect(Object.values(deg).filter(d => d >= 3).length).toBeGreaterThanOrEqual(3);
  // Shortest routes from home along the edges.
  const len = ([a, b]) => Math.hypot(map.nodes[a][0] - map.nodes[b][0], map.nodes[a][1] - map.nodes[b][1]);
  const dist = { [map.home]: 0 }, done = new Set();
  for (;;) {
    const n = Object.keys(dist).filter(k => !done.has(k)).sort((a, b) => dist[a] - dist[b])[0];
    if (n === undefined) break;
    done.add(n);
    map.edges.forEach(e => {
      const m = e[0] === n ? e[1] : e[1] === n ? e[0] : null;
      if (m && !(dist[m] <= dist[n] + len(e))) dist[m] = dist[n] + len(e);
    });
  }
  expect(Object.keys(dist).length).toBe(Object.keys(map.nodes).length);
  const far = Math.max(...Object.values(dist)) / speed;
  expect(far).toBeGreaterThanOrEqual(120);
  expect(far).toBeLessThanOrEqual(180);
});

test('3D walk: the time of day follows the energy left', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 1 }));
  await open(page);
  await startWalk(page);
  await expect(page.locator('#walkHud')).toBeVisible();
  expect((await walk(page)).tod).toBe('night');
  expect((await saved(page)).ap).toBe(1);
  expect(errors).toEqual([]);
});
