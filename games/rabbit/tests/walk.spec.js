// Rabbit game: the 3D walk round the farm lanes, and the kit's 2D basket walk.
// The tests act through real clicks and taps. To find a lane or the home yard
// on the canvas they read walk3, WALK_MAP, V3 and T by name (top-level names
// of the game's classic scripts); they never call game code or write state.
const { test, expect } = require('@playwright/test');
const { KEY, watchErrors, seed, fixRandom, saved, open, doActivity, adultSave } = require('./helpers');

const raw = page => page.evaluate(k => localStorage.getItem(k), KEY);

// The live walk, read by name.
const walk = page => page.evaluate(() => walk3 && {
  tod: walk3.tod, x: walk3.x, z: walk3.z, moving: walk3.path.length > 0, away: walk3.away,
});

// Where a map point (x, z, height y) shows on screen through the walk camera,
// or null when it is off screen or under a part of the page.
function screenPoint(page, x, z, y = 0) {
  return page.evaluate(([x, z, y]) => {
    const v = new T.Vector3(x, y, z).project(walk3.cam);
    if (Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.95 || v.z > 1) return null;
    const canvas = V3.r.domElement, r = canvas.getBoundingClientRect();
    const p = { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
    return document.elementFromPoint(p.x, p.y) === canvas ? p : null;
  }, [x, z, y]);
}

// A point on the canvas where a ray from the walk camera first hits the home
// yard (home) or open grass more than a metre past the snap distance of
// every lane and path (grass).
function canvasPoint(page, what) {
  return page.evaluate(what => {
    const canvas = V3.r.domElement, r = canvas.getBoundingClientRect(), ray = new T.Raycaster();
    const N = WALK_MAP.nodes;
    const far = (x, z) => WALK_MAP.edges.every(([a, b]) => {
      const A = N[a], B = N[b], dx = B[0] - A[0], dz = B[1] - A[1];
      const t = Math.max(0, Math.min(1, ((x - A[0]) * dx + (z - A[1]) * dz) / (dx * dx + dz * dz)));
      return Math.hypot(x - A[0] - dx * t, z - A[1] - dz * t) > WALK_SNAP + 1;
    });
    for (let fy = 0.08; fy < 0.95; fy += 0.04) for (let fx = 0.06; fx < 0.95; fx += 0.04) {
      const p = { x: r.left + fx * r.width, y: r.top + fy * r.height };
      if (document.elementFromPoint(p.x, p.y) !== canvas) continue;
      ray.setFromCamera(new T.Vector2(fx * 2 - 1, -fy * 2 + 1), walk3.cam);
      const hit = ray.intersectObjects(walk3.sc.children, true)[0];
      if (!hit) continue;
      let o = hit.object, home = false;
      while (o) { if (o.userData.home) home = true; o = o.parent; }
      if (what === 'home' ? home : !home && far(hit.point.x, hit.point.z)) return p;
    }
    return null;
  }, what);
}

// One-finger taps on the phone, clicks on the desktop.
async function tap(page, p) {
  if (test.info().project.name === 'phone') await page.touchscreen.tap(p.x, p.y);
  else await page.mouse.click(p.x, p.y);
}

// Taps a spot (found again each try, as the camera may move) until she sets off.
async function steer(page, find) {
  for (let tries = 0; ; tries++) {
    let p = null;
    await expect.poll(async () => (p = await find()), { timeout: 15_000 }).not.toBeNull();
    const w0 = await walk(page);
    await tap(page, p);
    try {
      await expect.poll(async () => { const w = await walk(page); return !w || w.moving || Math.hypot(w.x - w0.x, w.z - w0.z) > 0.3; }, { timeout: 6000 }).toBe(true);
      return;
    } catch (e) {
      if (tries >= 2) throw e;
    }
  }
}

// Hops 14 m up the lane and stops, more than 10 m from home.
async function hopOut(page) {
  const home = await page.evaluate(() => WALK_MAP.nodes[WALK_MAP.home]);
  await steer(page, () => screenPoint(page, home[0], home[1] - 14));
  await expect.poll(async () => { const w = await walk(page); return w.away && !w.moving; }, { timeout: 60_000 }).toBe(true);
}

// Turns round with a tap just behind her, then taps the home yard and waits
// for the "Back in the yard" card.
async function comeHome(page) {
  const w = await walk(page);
  const behind = async () => {
    for (const dz of [1.2, 0.9, 0.6]) { const q = await screenPoint(page, w.x, w.z + dz); if (q) return q; }
    return null;
  };
  await steer(page, behind);
  await steer(page, () => canvasPoint(page, 'home'));
  await expect(page.locator('#modalBox h2')).toHaveText('Back in the yard', { timeout: 60_000 });
}

test('3D walk: starts from All activities, saves nothing, and steers on the lanes', async ({ page }) => {
  const errors = watchErrors(page);
  const seeded = adultSave();
  await fixRandom(page);
  await seed(page, seeded);
  await open(page);
  const before = await raw(page);
  expect(before).toBe(JSON.stringify(seeded));

  await doActivity(page, 'explore');
  await expect(page.locator('#walkHud')).toBeVisible();
  await expect(page.locator('#walkMap svg')).toBeVisible();
  await expect(page.locator('#walkDist')).toHaveText('Home: 0 m');
  await expect(page.locator('#walkHomeBtn')).toHaveText(/Head home/);
  await expect(page.locator('#walkHint')).toContainText('Tap a lane or path');
  await expect(page.locator('#game')).toHaveClass(/walking/);
  await expect(page.locator('#modal')).not.toHaveClass(/open/);
  for (const id of ['#tools', '#todo', '#roster', '#labels3d']) await expect(page.locator(id)).toBeHidden();
  expect((await walk(page)).tod).toBe('morning');
  expect(await raw(page)).toBe(before);

  // The map sits in a top corner, about 120 px wide on a phone and 180 px on
  // a wide screen; neither it nor Head home covers the rabbit.
  const phone = test.info().project.name === 'phone';
  const box = await page.locator('#walkMap').boundingBox();
  expect(box.width).toBeLessThanOrEqual(phone ? 120 : 180);
  const rab = await page.evaluate(() => {
    const p = walk3.rab.position, v = new T.Vector3(p.x, 0.25, p.z).project(walk3.cam), r = V3.r.domElement.getBoundingClientRect();
    return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
  });
  for (const sel of ['#walkHud .wcard', '#walkHomeBtn']) {
    const b = await page.locator(sel).boundingBox();
    const inside = rab.x >= b.x && rab.x <= b.x + b.width && rab.y >= b.y && rab.y <= b.y + b.height;
    expect(inside, `${sel} covers the rabbit`).toBe(false);
  }

  // A tap on open grass far from every way does nothing.
  const grass = await canvasPoint(page, 'grass');
  expect(grass).not.toBeNull();
  await tap(page, grass);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => walk3.path.length)).toBe(0);
  await expect(page.locator('#walkHint')).toBeVisible();

  // A tap on the lane ahead sends her hopping, and home gets further away.
  const home = await page.evaluate(() => WALK_MAP.nodes[WALK_MAP.home]);
  await steer(page, () => screenPoint(page, home[0], home[1] - 12));
  await expect(page.locator('#walkHint')).toHaveCount(0);
  await expect(page.locator('#walkDist')).not.toHaveText('Home: 0 m', { timeout: 30_000 });
  expect(await raw(page)).toBe(before);
  expect(errors).toEqual([]);
});

test('3D walk: the night sky at 1 energy', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ ap: 1 }));
  await open(page);
  await doActivity(page, 'explore');
  await expect(page.locator('#walkHud')).toBeVisible();
  expect((await walk(page)).tod).toBe('night');
  expect((await saved(page)).ap).toBe(1);
  expect(errors).toEqual([]);
});

test('3D walk: Head home shows the way, and coming home gives the reward once', async ({ page }) => {
  test.setTimeout(240_000);
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave());
  await open(page);
  const view0 = await page.evaluate(() => ({ zoom: V3.zoom, pos: V3.cam.position.toArray() }));
  const before = await saved(page);
  await doActivity(page, 'explore');
  await expect(page.locator('#walkHud')).toBeVisible();

  await hopOut(page);
  await expect(page.locator('#walkDist')).toHaveText('Home: 10 m');
  const w0 = await walk(page);
  await page.locator('#walkHomeBtn').click();
  await expect(page.locator('#walkHomeBtn')).toHaveClass(/on/);
  await expect.poll(async () => ((await page.locator('#wmRoute').getAttribute('points')) || '').trim().split(' ').length).toBeGreaterThan(1);
  await expect.poll(() => page.evaluate(() => walk3.arrow.visible)).toBe(true);
  await page.waitForTimeout(500);
  const w1 = await walk(page);
  expect(w1.moving).toBe(false);
  expect([w1.x, w1.z]).toEqual([w0.x, w0.z]);
  // Nothing is counted or saved before she is home.
  expect(await saved(page)).toEqual(before);

  await comeHome(page);
  await expect(page.locator('#modalBox')).toContainText('Fun +25, trust +5.');
  const s = await saved(page);
  expect(s.ap).toBe(before.ap - 1);
  expect(s.stats.fun).toBe(Math.min(100, before.stats.fun + 25));
  expect(s.stats.bond).toBe(Math.min(100, before.stats.bond + 5));
  expect(s.dayBond).toBe(before.dayBond + 1);
  expect(s.mis.c.explore).toBe((before.mis.c.explore || 0) + 1);
  expect(s.inv.treats).toBe(before.inv.treats);
  expect(s.log).toHaveLength(before.log.length + 1);
  expect(s.log[0].text).toContain('Tester');
  expect(s.log[0].text).toContain('farm');
  expect(s.log[0].text).toContain('morning');
  await expect(page.locator('#walkHud')).toHaveCount(0);
  await expect(page.locator('#game')).not.toHaveClass(/walking/);
  expect(await page.evaluate(() => walk3)).toBeNull();

  // Nothing more happens afterwards.
  const after = await raw(page);
  await page.waitForTimeout(2000);
  expect(await raw(page)).toBe(after);
  await page.locator('#modalBox [data-do="close"]').click();
  await expect(page.locator('#tools')).toBeVisible();
  // The yard camera is where it was.
  expect(await page.evaluate(() => ({ zoom: V3.zoom, pos: V3.cam.position.toArray() }))).toEqual(view0);
  expect(errors).toEqual([]);
});

test('3D walk: a reload during the walk leaves the save as it was', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave());
  await open(page);
  const before = await raw(page);
  await doActivity(page, 'explore');
  await expect(page.locator('#walkHud')).toBeVisible();
  const home = await page.evaluate(() => WALK_MAP.nodes[WALK_MAP.home]);
  await steer(page, () => screenPoint(page, home[0], home[1] - 12));
  await page.waitForTimeout(1000);

  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#labels3d .lbl3', { hasText: 'Hutch (bedtime)' })).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#walkHud')).toHaveCount(0);
  expect(await raw(page)).toBe(before);
  expect(errors).toEqual([]);
});

test('walk: a main rabbit under 2 months still rides in the basket on the 2D walk', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ day: 3, inv: { milk: 6, food: 0, toys: 0, treats: 0 } }));
  await open(page);
  await doActivity(page, 'explore');
  await expect(page.locator('#modal #walkStage')).toBeVisible();
  await expect(page.locator('#walkCap')).toContainText('rides in your basket');
  await expect(page.locator('#walkHud')).toHaveCount(0);
  expect(await page.evaluate(() => walk3)).toBeNull();
  expect(errors).toEqual([]);
});

test('3D walk: a household buck walks, and only his needs rise', async ({ page }) => {
  test.setTimeout(240_000);
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ household: [{ name: 'Bramble', fur: 'lop', sex: 'buck', born: 1 }] }));
  await open(page);
  const chip = page.locator('#roster .pchip[aria-label="Select Bramble"]');
  await expect(chip).toBeVisible();
  await chip.click({ force: true });
  const menu = page.locator('#petMenu');
  await expect(menu).toHaveClass(/open/);
  const before = await saved(page);
  await menu.locator('button[data-pet="h:walk"]').click();
  await expect(page.locator('#walkHud')).toBeVisible();
  await expect(menu).not.toHaveClass(/open/);
  await expect(page.locator('#ring')).not.toHaveClass(/open/);

  await hopOut(page);
  await comeHome(page);
  const s = await saved(page);
  // A household rabbit without needs in the save starts from HOUSE_DEF: fun 60, trust 40.
  const b0 = before.household[0], b1 = s.household[0];
  expect(b1.fun).toBe(Math.min(100, (b0.fun ?? 60) + 25));
  expect(b1.bond).toBe(Math.min(100, (b0.bond ?? 40) + 5));
  expect(s.stats).toEqual(before.stats);
  expect(s.ap).toBe(before.ap - 1);
  expect(s.log[0].text).toContain('Bramble');
  expect(s.log[0].text).toMatch(/\bhe\b/);
  expect(s.log[0].text).not.toMatch(/\bshe\b/i);
  expect(errors).toEqual([]);
});

test('3D walk: the map has a dirt path, a footpath, junctions and a 2 to 3 minute far end', async ({ page }) => {
  await seed(page, adultSave());
  await open(page);
  const { map, speed } = await page.evaluate(() => ({ map: WALK_MAP, speed: WALK_SPEED }));
  expect(map.edges.some(e => e[2] === 'dirt')).toBe(true);
  expect(map.edges.some(e => e[2] === 'foot')).toBe(true);
  expect(map.edges.some(e => e[2] === 'lane')).toBe(true);
  const deg = {};
  map.edges.forEach(([a, b]) => { deg[a] = (deg[a] || 0) + 1; deg[b] = (deg[b] || 0) + 1; });
  expect(Object.values(deg).filter(d => d >= 3).length).toBeGreaterThanOrEqual(3);
  expect(deg[map.home]).toBe(1);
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
