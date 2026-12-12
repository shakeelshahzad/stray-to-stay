// Dog game: the 3D walk round the neighbourhood, and the baby's 2D walk.
const { test, expect } = require('@playwright/test');
const { KEY, watchErrors, seed, fixRandom, saved, modalOpen, open, tapItem, ringTap, adultSave } = require('./helpers');

// Opens the selected dog's ring on the Out tab and taps "Walk · 1".
async function startWalk(page) {
  await page.locator('#selcard [data-hud="ring"]').click();
  await ringTap(page, '[data-rtab="out"]');
  await ringTap(page, '[data-rk="walk"]');
}

// The live walk, read by name (walk3 is a top-level name of js/walk3d.js).
const walk = page => page.evaluate(() => walk3 && { tod: walk3.tod, who: walk3.who, x: walk3.x, z: walk3.z, moving: walk3.path.length > 0, away: walk3.away });

// Where a map point (x, z, height y) shows on screen through the walk camera,
// or null when it is off screen or under a part of the page.
function screenPoint(page, x, z, y = 0) {
  return page.evaluate(([x, z, y]) => {
    const v = new THREE.Vector3(x, y, z).project(walk3.cam);
    if (Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.95 || v.z > 1) return null;
    const canvas = G3.r.domElement, r = canvas.getBoundingClientRect();
    const p = { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
    return document.elementFromPoint(p.x, p.y) === canvas ? p : null;
  }, [x, z, y]);
}

// The home house on screen, at a point where a ray from the walk camera hits the house first.
function housePoint(page) {
  return page.evaluate(() => {
    const canvas = G3.r.domElement, r = canvas.getBoundingClientRect(), ray = new THREE.Raycaster();
    const c = walk3.house.position;
    for (const [dx, y] of [[0, 2.5], [0, 1.5], [-2, 2], [2, 2], [0, 4]]) {
      const v = new THREE.Vector3(c.x + dx, y, c.z - 3).project(walk3.cam);
      if (Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.95 || v.z > 1) continue;
      const p = { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
      if (document.elementFromPoint(p.x, p.y) !== canvas) continue;
      ray.setFromCamera(new THREE.Vector2(v.x, v.y), walk3.cam);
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

// Taps a spot (found again each try, as the camera may move) until she sets off.
async function steer(page, find) {
  for (let tries = 0; ; tries++) {
    let p = null;
    await expect.poll(async () => (p = await find()), { timeout: 15_000 }).not.toBeNull();
    const w0 = await walk(page);
    await tap(page, p);
    try {
      await expect.poll(async () => { const w = await walk(page); return !w || w.moving || Math.hypot(w.x - w0.x, w.z - w0.z) > 0.5; }, { timeout: 6000 }).toBe(true);
      return;
    } catch (e) {
      if (tries >= 2) throw e;
    }
  }
}

// Walks 14 m up the street, turns round and taps the home house, then waits for "Home again".
async function walkOutAndBack(page) {
  const home = await page.evaluate(() => WALK_MAP.nodes[WALK_MAP.home]);
  await steer(page, () => screenPoint(page, home[0], home[1] - 14));
  await expect.poll(async () => { const w = await walk(page); return w.away && !w.moving; }, { timeout: 60_000 }).toBe(true);
  await expect(page.locator('#walkDist')).toHaveText('Home: 10 m');
  const w = await walk(page);
  const behind = async () => {
    for (const dz of [2, 1.6, 1.2, 0.9]) for (const dx of [-2, 2, 0]) { const q = await screenPoint(page, w.x + dx, w.z + dz); if (q) return q; }
    return null;
  };
  await steer(page, behind);
  await steer(page, () => housePoint(page));
  await expect(page.locator('#modalBox h2')).toHaveText('Home again', { timeout: 60_000 });
  await expect(page.locator('#modalBox')).toContainText('Fun +25, trust +5.');
}

test('3D walk: starts from the Out tab and changes nothing in the save', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave());
  await open(page);
  const raw = () => page.evaluate(k => localStorage.getItem(k), KEY);
  const before = await raw();

  await startWalk(page);
  await expect(page.locator('#walkHud')).toBeVisible();
  await expect(page.locator('#walkMap svg')).toBeVisible();
  await expect(page.locator('#walkDist')).toHaveText('Home: 0 m');
  await expect(page.locator('#walkHomeBtn')).toHaveText(/Head home/);
  await expect(page.locator('#plaque')).toBeHidden();
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#ring')).toBeHidden();
  expect((await walk(page)).tod).toBe('morning');
  expect(await page.evaluate(() => window.__dogTest3d.scene === walk3.sc)).toBe(true);

  // The mini map fits its corner: at most 120 px wide on a phone, 180 px on a wide screen.
  const box = await page.locator('#walkMap').boundingBox();
  expect(box.width).toBeLessThanOrEqual(test.info().project.name === 'phone' ? 120 : 180);

  // A tap on the grass far from any road does nothing.
  const grass = await page.evaluate(() => {
    for (const [x, z] of [[-18, 12], [18, 12], [-15, 8], [15, 8]]) {
      if (walkSnap(x, z)) continue;
      const v = new THREE.Vector3(x, 0, z).project(walk3.cam);
      if (Math.abs(v.x) > 0.9 || Math.abs(v.y) > 0.9 || v.z > 1) continue;
      const r = G3.r.domElement.getBoundingClientRect(), p = { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
      if (document.elementFromPoint(p.x, p.y) === G3.r.domElement) return p;
    }
    return null;
  });
  if (grass) {
    await tap(page, grass);
    await page.waitForTimeout(500);
    expect((await walk(page)).moving).toBe(false);
  }

  expect(await raw()).toBe(before);
  expect(errors).toEqual([]);
});

test('3D walk: the front door starts it too', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave());
  await open(page);
  const menu = page.locator('#dogMenu');
  await tapItem(page, 'door', () => menu.evaluate(m => m.classList.contains('open')));
  await expect(menu.locator('[data-dog="out:walk"]')).toContainText('Walk Bella');
  await menu.locator('[data-dog="out:walk"]').click();
  await expect(page.locator('#walkHud')).toBeVisible();
  expect((await walk(page)).who).toBe('main');
  expect(errors).toEqual([]);
});

test('3D walk: walk away, come home, and the reward comes once', async ({ page }) => {
  test.setTimeout(240_000);
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ missions: { p: {}, done: {}, tricks: [], open: false } }));
  await open(page);
  const view0 = await page.evaluate(() => ({ zoom: G3.zoom, pos: G3.cam.position.toArray() }));
  await startWalk(page);
  await expect(page.locator('#walkHud')).toBeVisible();
  const before = await saved(page);

  // "Head home" shows the way and does not move her.
  const home = await page.evaluate(() => WALK_MAP.nodes[WALK_MAP.home]);
  await steer(page, () => screenPoint(page, home[0], home[1] - 14));
  await expect.poll(async () => { const w = await walk(page); return w.away && !w.moving; }, { timeout: 60_000 }).toBe(true);
  await page.locator('#walkHomeBtn').click();
  await expect.poll(() => page.evaluate(() => walk3.arrow.visible)).toBe(true);
  await expect.poll(() => page.locator('#wmRoute').getAttribute('points')).not.toBe('');
  await page.waitForTimeout(500);
  expect((await walk(page)).moving).toBe(false);
  // Nothing was counted at the start.
  expect((await saved(page)).missions.p.walk1 || 0).toBe(before.missions.p.walk1 || 0);

  const w = await walk(page);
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
  // One walk line, plus the "Out and about" mission line now that the walk counts.
  const fresh = s.log.slice(0, s.log.length - before.log.length);
  const walkLines = fresh.filter(l => !l.text.startsWith('Mission done'));
  expect(walkLines).toHaveLength(1);
  expect(walkLines[0].text).toContain('morning');
  expect(s.missions.done.walk1).toBe(true);
  expect(fresh.filter(l => l.text.includes('Out and about'))).toHaveLength(1);

  await page.locator('#modalBox [data-do="close"]').click();
  await expect(page.locator('#plaque')).toBeVisible();
  await expect(page.locator('#walkHud')).toHaveCount(0);
  expect(await page.evaluate(() => walk3)).toBeNull();
  await page.waitForTimeout(500);
  const after = await saved(page);
  expect(after.ap).toBe(s.ap);
  expect(after.stats).toEqual(s.stats);
  expect(after.log.length).toBe(s.log.length);
  // The room is drawn again, with the same zoom and camera as before.
  expect(await page.evaluate(() => window.__dogTest3d.scene === G3.scene)).toBe(true);
  expect(await page.evaluate(() => ({ zoom: G3.zoom, pos: G3.cam.position.toArray() }))).toEqual(view0);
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
  const home = await page.evaluate(() => WALK_MAP.nodes[WALK_MAP.home]);
  const p = await screenPoint(page, home[0], home[1] - 10);
  if (p) await tap(page, p);
  await page.waitForTimeout(1000);

  await page.reload();
  await page.waitForFunction(() => {
    const t = window.__dogTest3d;
    let bed = false;
    if (t) t.scene.traverse(o => { if (o.userData.item === 'bed') bed = true; });
    return bed;
  });
  await expect(page.locator('#plaque')).toBeVisible();
  await expect(page.locator('#walkHud')).toHaveCount(0);
  expect(await saved(page)).toEqual(before);
  expect(errors).toEqual([]);
});

test('walk: a main dog under 2 months still rides in the jacket on the 2D walk', async ({ page }) => {
  const errors = watchErrors(page);
  await fixRandom(page);
  await seed(page, adultSave({ day: 3, kitchen: { food: 0, milk: 2 } }));
  await open(page);
  await startWalk(page);
  await expect(page.locator('#walkStage')).toBeVisible();
  await expect(page.locator('#modalBox h2')).toContainText('A walk to');
  await expect(page.locator('#walkCap')).toContainText('rides in your jacket');
  await expect(page.locator('#walkHud')).toHaveCount(0);
  expect(await page.evaluate(() => walk3)).toBeNull();
  expect(errors).toEqual([]);
});

test('3D walk: a household dog walks, and only her needs rise', async ({ page }) => {
  test.setTimeout(240_000);
  const errors = watchErrors(page);
  const rex = { name: 'Rex', fur: 'brown', sex: 'boy', born: 10, bond: 40, vaccinated: true,
    stats: { food: 60, water: 60, fun: 50, clean: 50, bond: 40, health: 80 } };
  const tiny = { name: 'Bean', fur: 'cream', sex: 'girl', born: 66, bond: 30, vaccinated: false,
    stats: { food: 60, water: 60, fun: 50, clean: 50, bond: 30, health: 80 } };
  await fixRandom(page);
  await seed(page, adultSave({ household: [rex, tiny] }));
  await open(page);

  // A dog under 2 months has Walk greyed out.
  await page.locator('#picker [data-sel="h:1"]').click();
  await page.locator('#selcard [data-hud="ring"]').click();
  await ringTap(page, '[data-rtab="out"]');
  await expect(page.locator('#ring [data-rk="walk"]')).toHaveClass(/off/);
  await expect(page.locator('#ring [data-rk="walk"]')).toContainText('From 2 months');
  await ringTap(page, '[data-rk="close"]');

  await page.locator('#picker [data-sel="h:0"]').click();
  const before = await saved(page);
  await startWalk(page);
  await expect(page.locator('#walkHud')).toBeVisible();
  expect((await walk(page)).who).toBe('h:0');
  expect(await page.evaluate(() => walk3.dog.fk || 'coded')).toMatch(/brown|coded/);
  await walkOutAndBack(page);

  const s = await saved(page);
  expect(s.ap).toBe(before.ap - 1);
  expect(s.household[0].stats.fun).toBe(before.household[0].stats.fun + 25);
  expect(s.household[0].stats.bond).toBe(before.household[0].stats.bond + 5);
  expect(s.stats).toEqual(before.stats);
  expect(s.log[0].text).toContain('Rex');
  expect(s.log[0].text).toContain('his tail');
  await page.locator('#modalBox [data-do="close"]').click();
  expect(await modalOpen(page)).toBe(false);
  expect(await page.evaluate(() => !!state.__real)).toBe(false);
  expect(errors).toEqual([]);
});

test('3D walk: the map has a dirt path, junctions and a 2 to 3 minute far end', async ({ page }) => {
  await seed(page, adultSave());
  await open(page);
  const { map, speed } = await page.evaluate(() => ({ map: WALK_MAP, speed: WALK_SPEED }));
  expect(map.edges.some(e => e[2] === 'dirt')).toBe(true);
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

test('3D walk: the night sky at 1 energy', async ({ page }) => {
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
