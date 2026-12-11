// Dog game: the bigger flats that fill the window (issue #15). Each runs at desktop and phone size.
const { test, expect } = require('@playwright/test');
const { URL, watchErrors, seed, fixRandom, saved, steadyLoads, open, adultSave } = require('./helpers');

const PIECES = ['bed', 'toybox', 'food', 'water', 'nest', 'lamp', 'post'];

// The floor's width (the room size) and the world spots of the movable pieces.
function room(page) {
  return page.evaluate(ids => {
    const { scene } = window.__dogTest3d;
    let S = 0;
    const at = {};
    scene.traverse(o => {
      if (o.userData.floor) S = o.geometry.parameters.width;
      if (ids.includes(o.userData.item) && !at[o.userData.item]) at[o.userData.item] = [o.position.x, o.position.z];
    });
    return { S, at };
  }, PIECES);
}

const floorWidth = async page => (await room(page)).S;

// The 7 corners fitCam frames, on screen (-1..1), and the plaque's bottom edge in pixels.
function corners(page) {
  return page.evaluate(() => {
    const { scene, camera, canvas } = window.__dogTest3d;
    let S = 0;
    scene.traverse(o => { if (o.userData.floor) S = o.geometry.parameters.width; });
    const pts = [[0, 0, 0], [S, 0, 0], [0, 0, S], [S, 0, S], [0, 2.7, 0], [S, 2.7, 0], [0, 2.7, S]]
      .map(p => new THREE.Vector3(p[0], p[1], p[2]).project(camera));
    const r = canvas.getBoundingClientRect();
    return { pts: pts.map(q => [q.x, q.y]), top: r.top, h: r.height, plaque: document.querySelector('#plaque').getBoundingClientRect().bottom };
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
    for (const [, y] of c.pts.slice(0, 4)) expect(c.top + (1 - y) / 2 * c.h).toBeGreaterThan(c.plaque);
  }
}

async function expectFullWindow(page) {
  const v = await page.evaluate(() => {
    const r = document.querySelector('#scene canvas').getBoundingClientRect(), st = getComputedStyle(document.querySelector('.stage'));
    return { x: r.x, y: r.y, w: r.width, h: r.height, iw: innerWidth, ih: innerHeight, sh: document.scrollingElement.scrollHeight,
      radius: st.borderTopLeftRadius, border: st.borderTopWidth };
  });
  expect(Math.abs(v.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(v.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(v.w - v.iw)).toBeLessThanOrEqual(1);
  expect(Math.abs(v.h - v.ih)).toBeLessThanOrEqual(1);
  expect(v.sh).toBeLessThanOrEqual(v.ih);
  expect(v.radius).toBe('0px');
  expect(v.border).toBe('0px');
}

test.beforeEach(async ({ page }) => { await fixRandom(page); });

test('a fresh game starts in the 8-unit Studio flat that fills the window', async ({ page }) => {
  const errors = watchErrors(page);
  await steadyLoads(page);
  await page.goto(URL);
  await page.locator('#iNext').click();
  await page.locator('#iNext').click();
  await page.locator('#dogName').fill('Roomy');
  await page.locator('#iStart').click();
  await expect.poll(async () => (await saved(page))?.phase).toBe('home');
  await expect.poll(() => page.evaluate(() => !!window.__dogTest3d)).toBe(true);
  await expect.poll(() => floorWidth(page)).toBe(8);
  expect((await saved(page)).room.size).toBe(0);
  await page.waitForTimeout(500);
  await expectFullWindow(page);
  await expectFramed(page);
  expect(errors).toEqual([]);
});

test('default places are spread out, and Reset layout puts them back', async ({ page }) => {
  const errors = watchErrors(page);
  await seed(page, adultSave({ post: true, kittenBed: true, room: { size: 0, layout: { bed: [0.3, 0.7] }, rot: {} } }));
  await open(page);
  const before = (await room(page)).at;
  await page.locator('[data-tool="build"]').click();
  await page.locator('#buildbar [data-b="reset"]').click();
  await expect.poll(async () => (await saved(page)).room.layout).toEqual({});
  // Spots are whole pixels on the old floor plan, so world positions are within about 0.01.
  await expect.poll(async () => Math.abs((await room(page)).at.bed[0] - 3.84)).toBeLessThan(0.02);
  const { S, at } = await room(page);
  expect(S).toBe(8);
  expect(Object.keys(at).sort()).toEqual([...PIECES].sort());
  for (const id of PIECES) {
    const [x, z] = at[id];
    expect(x > S - 3.0 && z < 1.44, `${id} in the kitchen`).toBe(false);
    expect(x < 1.32 && z > S - 1.44, `${id} in the booth`).toBe(false);
    if (id !== 'bed') expect(at[id]).toEqual(before[id]);
  }
  for (let i = 0; i < PIECES.length; i++) {
    for (let j = i + 1; j < PIECES.length; j++) {
      const a = at[PIECES[i]], b = at[PIECES[j]];
      expect(Math.hypot(a[0] - b[0], a[1] - b[1]), PIECES[i] + '/' + PIECES[j]).toBeGreaterThanOrEqual(1.5);
    }
  }
  expect(errors).toEqual([]);
});

for (const size of [0, 3]) {
  test(`room size ${size} fills the window and is framed below the plaque`, async ({ page }) => {
    const errors = watchErrors(page);
    await seed(page, adultSave({ room: { size, layout: {}, rot: {} } }));
    await open(page);
    expect(await floorWidth(page)).toBe([8, 9.2, 10.4, 11.8][size]);
    await page.waitForTimeout(300);
    await expectFullWindow(page);
    await expectFramed(page);
    expect(errors).toEqual([]);
  });
}

test('an old v3 save keeps its flat and its moved bed by the same walls', async ({ page }) => {
  const errors = watchErrors(page);
  await seed(page, adultSave({ v: 3, room: { size: 1, layout: { bed: [0.3, 0.6] }, rot: {} } }));
  await open(page);
  expect(await floorWidth(page)).toBe(9.2);
  // The game saves on the next action; opening the missions list is one.
  await page.locator('[data-tool="missions"]').click();
  await expect.poll(async () => (await saved(page)).v).toBe(4);
  const f = 7.2 / 9.2, want = [0.3 * f, 0.6 * f + 1 - f];
  const s = await saved(page);
  expect(s.room.size).toBe(1);
  expect(s.room.rot).toEqual({});
  expect(Math.abs(s.room.layout.bed[0] - want[0])).toBeLessThanOrEqual(0.002);
  expect(Math.abs(s.room.layout.bed[1] - want[1])).toBeLessThanOrEqual(0.002);
  const bed = (await room(page)).at.bed;
  expect(Math.abs(bed[0] - s.room.layout.bed[0] * 9.2)).toBeLessThan(0.02);
  expect(Math.abs(bed[1] - s.room.layout.bed[1] * 9.2)).toBeLessThan(0.02);
  // A reload loads the v4 save and does not convert it again.
  await page.reload();
  await page.waitForFunction(() => { let b = false; window.__dogTest3d?.scene.traverse(o => { if (o.userData.item === 'bed') b = true; }); return b; });
  await page.locator('[data-tool="missions"]').click();
  await page.waitForTimeout(300);
  const again = await saved(page);
  expect(again.room.layout.bed).toEqual(s.room.layout.bed);
  expect(again.room.size).toBe(1);
  expect(again.v).toBe(4);
  expect(errors).toEqual([]);
});

test('Make bigger goes from the Studio flat to the 9.2 One-bed flat and the camera refits', async ({ page }) => {
  const errors = watchErrors(page);
  await seed(page, adultSave({ money: 200 }));
  await open(page);
  await page.locator('[data-tool="build"]').click();
  await page.locator('#buildbar [data-b="grow"]', { hasText: 'Make bigger: One-bed flat, 150 coins' }).click();
  await expect.poll(async () => (await saved(page)).room.size).toBe(1);
  expect((await saved(page)).money).toBe(50);
  await expect.poll(() => floorWidth(page)).toBe(9.2);
  await page.locator('#buildbar [data-b="done"]').click();
  await page.waitForTimeout(300);
  await expectFramed(page);
  expect(errors).toEqual([]);
});
