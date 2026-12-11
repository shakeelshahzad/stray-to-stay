// Shared helpers for the dog game's browser tests. Not a test file itself.
const { expect } = require('@playwright/test');

const KEY = 'stray-to-stay-dog-v1';
const URL = '/games/dog/';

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

// Writes the save once. A reload keeps the game's own save.
async function seed(page, state) {
  await page.addInitScript(([k, s]) => {
    if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, s); sessionStorage.setItem('seeded', '1'); }
  }, [KEY, JSON.stringify(state)]);
}

// Replaces Math.random before the game loads. A number gives that value every
// time; an array is played in order and then repeats. The default 0.99 makes
// every chance() roll fail, so no sickness, pregnancy or surprise changes a night.
async function fixRandom(page, value = 0.99) {
  await page.addInitScript(v => {
    const seq = Array.isArray(v) ? v : [v];
    let i = 0;
    Math.random = () => seq[i++ % seq.length];
  }, value);
}

const modalOpen = page => page.locator('#modal').evaluate(m => m.classList.contains('open'));
const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);

// Added to the end of three.min.js as the tests load it, never written into
// games/dog/. It wraps THREE.WebGLRenderer so each frame the game draws leaves
// its scene, camera and canvas on window.__dogTest3d. The tests only read them
// to find furniture on screen; nothing in the game changes.
const WRAP_3D = `
;(function () {
  if (!window.THREE || !THREE.WebGLRenderer || THREE.WebGLRenderer.__dogTest) return;
  var Real = THREE.WebGLRenderer;
  var Wrapped = function (opts) {
    var r = new Real(opts), draw = r.render;
    r.render = function (scene, camera) {
      window.__dogTest3d = { scene: scene, camera: camera, canvas: r.domElement };
      return draw.apply(this, arguments);
    };
    return r;
  };
  Wrapped.prototype = Real.prototype;
  Wrapped.__dogTest = true;
  THREE.WebGLRenderer = Wrapped;
})();
`;

// The test server (python3 -m http.server) accepts only a few waiting
// connections and resets the rest when the room asks for all its models and
// sounds at once. This passes the page's requests on at most 4 at a time and
// retries a reset connection. A missing file still answers 404, and a file
// that fails 5 times still fails, so watchErrors sees both. three.min.js gets
// the WRAP_3D snippet added to its end.
async function steadyLoads(page) {
  let busy = 0;
  const waiting = [];
  const take = () => (busy < 4 ? (busy++, Promise.resolve()) : new Promise(r => waiting.push(r)));
  const give = () => { const next = waiting.shift(); if (next) next(); else busy--; };
  await page.route('**/*', async route => {
    await take();
    try {
      for (let i = 0; ; i++) {
        let response;
        try { response = await route.fetch(); } catch (e) {
          if (i >= 4 || page.isClosed()) { await route.abort().catch(() => {}); return; }
          await new Promise(r => setTimeout(r, 150 * (i + 1)));
          continue;
        }
        if (route.request().url().endsWith('three.min.js') && response.ok()) {
          const body = (await response.text()) + WRAP_3D;
          await route.fulfill({ response, body }).catch(() => {});
          return;
        }
        await route.fulfill({ response }).catch(() => {});
        return;
      }
    } finally { give(); }
  });
}

// Loads the game and waits until the 3D room is drawn with its bed, and its
// model files are in.
async function open(page) {
  await steadyLoads(page);
  await page.goto(URL);
  await page.waitForFunction(() => {
    const t = window.__dogTest3d;
    if (!t) return false;
    let bed = false;
    t.scene.traverse(o => { if (o.userData.item === 'bed') bed = true; });
    return bed;
  });
  await page.waitForLoadState('networkidle');
}

// Where to click on the canvas to hit a piece of furniture. The room is 3D,
// so this projects the piece's bounding box to the screen with the game's
// camera, and keeps the first point where a ray hits that piece first (not a
// dog or the floor), no dog stands close to the ray (the game picks dogs
// within a radius), and nothing on the page covers the canvas.
function itemPoint(page, id) {
  return page.evaluate(id => {
    const { scene, camera, canvas } = window.__dogTest3d;
    let g = null;
    const dogs = [];
    scene.traverse(o => {
      if (!g && o.userData.item === id) g = o;
      if (o.userData.dog) dogs.push(o);
    });
    if (!g) return null;
    const r = canvas.getBoundingClientRect();
    const box = new THREE.Box3().setFromObject(g), c = box.getCenter(new THREE.Vector3());
    const pts = [c];
    for (const f of [0.5, 0.75]) {
      for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
        pts.push(c.clone().lerp(new THREE.Vector3(x, y, z), f));
      }
    }
    const ray = new THREE.Raycaster();
    const tagOf = o => { while (o) { if (o.userData.item || o.userData.floor || o.userData.dog) return o.userData; o = o.parent; } return null; };
    const dogAt = dogs.map(d => d.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.3, 0)));
    for (const p of pts) {
      const v = p.clone().project(camera);
      if (Math.abs(v.x) > 0.98 || Math.abs(v.y) > 0.98) continue;
      const sx = r.left + (v.x + 1) / 2 * r.width, sy = r.top + (1 - v.y) / 2 * r.height;
      if (document.elementFromPoint(sx, sy) !== canvas) continue;
      ray.setFromCamera(new THREE.Vector2(v.x, v.y), camera);
      if (dogAt.some(d => ray.ray.distanceToPoint(d) < 0.9)) continue;
      const hit = ray.intersectObjects(scene.children, true).map(h => tagOf(h.object)).find(Boolean);
      if (hit && hit.item === id) return { x: sx, y: sy };
    }
    return null;
  }, id);
}

// Clicks a piece of furniture in the room. With `changed` (a function that
// resolves true once the tap worked) it tries once more if a dog walked in
// front of the piece. `wait` is how long to wait for the change.
async function tapItem(page, id, changed, wait = 4000) {
  for (let tries = 0; tries < 2; tries++) {
    let p = null;
    await expect.poll(async () => (p = await itemPoint(page, id)), { message: `find ${id} on screen` }).not.toBeNull();
    await page.mouse.click(p.x, p.y);
    if (!changed) return;
    try {
      await expect.poll(changed, { timeout: wait }).toBe(true);
      return;
    } catch (e) {
      if (tries) throw e;
    }
  }
}

// Opens the selected dog's ring from the card at the bottom and switches it
// to the Care tab.
async function openCareRing(page) {
  await page.locator('#selcard [data-hud="ring"]').click();
  await ringTap(page, '[data-rtab="care"]');
  await expect(page.locator('#ring [data-rtab="care"]')).toHaveClass(/on/);
}

// Clicks a button in the open ring. The ring follows the dog as she walks,
// so it is never "stable" for Playwright; `force` clicks it where it is now.
// Callers check what the click changed.
async function ringTap(page, sel) {
  const b = page.locator(`#ring ${sel}`);
  await expect(b).toBeVisible();
  await b.click({ force: true });
}

const MISSION_IDS = ['feed1', 'trick3', 'dress1', 'toy3', 'walk1', 'move1', 'visit1', 'events3', 'string3',
  'vax', 'needs3', 'save300', 'room1', 'health5', 'litter'];

// A grown main dog on day 70 with every field newState() has, needs in the
// middle so changes are not cut off at 0 or 100, under 300 coins, and every
// mission done so no reward changes the coins. Pass fields to override.
function adultSave(over = {}) {
  const done = {};
  MISSION_IDS.forEach(id => { done[id] = true; });
  return {
    v: 3, phase: 'home', intro: 2, day: 70, music: false, sound: false, ap: 5, apMax: 5, name: 'Bella', fur: 'golden',
    stats: { food: 50, water: 50, fun: 45, clean: 45, bond: 55 },
    health: 70, money: 200, inv: { treats: 2 }, kitchen: { food: 10, milk: 0 }, toys: {},
    vaccinated: true, sick: false, pregnant: null, litter: null, household: [],
    spayed: false, litters: 0, cooldown: 0, dayBond: 0, log: [],
    neighbours: {}, friendship: 0, stringXP: 0, room: { size: 0, layout: {}, rot: {} },
    missions: { p: {}, done, tricks: [], open: false }, event: null,
    ...over,
  };
}

// The main dog's nightly maths in endDay for a grown dog with no litter, the
// cardboard box bed (bed 0), no dog flap (litterLvl 0) and no chew bone.
function dogNight(s) {
  const food = clampN(s.stats.food - 25 - (s.pregnant ? 10 : 0));
  const water = clampN(s.stats.water - 28);
  const fun = clampN(s.stats.fun - 16);
  const clean = clampN(s.stats.clean - 12);
  const bond = clampN(s.stats.bond - (s.dayBond > 0 ? 1 : 5));
  let h = 0;
  if (food < 20) h -= 12; else if (food < 40) h -= 4;
  if (water < 20) h -= 12; else if (water < 40) h -= 4;
  if (clean < 25) h -= 4;
  if (fun < 20) h -= 2;
  if (food >= 50 && water >= 50) h += 6;
  if (clean >= 40 && fun >= 40) h += 2;
  if (s.sick) h -= 7;
  return { stats: { food, water, fun, clean, bond }, health: clampN(s.health + h) };
}
const clampN = v => Math.max(0, Math.min(100, v));

module.exports = { KEY, URL, watchErrors, seed, fixRandom, saved, modalOpen, steadyLoads, open, itemPoint, tapItem, openCareRing, ringTap, adultSave, dogNight };
