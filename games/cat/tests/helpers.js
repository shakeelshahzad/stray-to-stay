// Shared helpers for the cat game's browser tests. Not a test file itself.
const { expect } = require('@playwright/test');

const KEY = 'stray-to-stay-v1';
const URL = '/games/cat/';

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

// The test server (python3 -m http.server) accepts only a few waiting
// connections and resets the rest when the room asks for all its models and
// sounds at once. This passes the page's requests on at most 4 at a time and
// retries a reset connection. A missing file still answers 404, and a file
// that fails 5 times still fails, so watchErrors sees both.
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
        await route.fulfill({ response }).catch(() => {});
        return;
      }
    } finally { give(); }
  });
}

// Loads the game and waits until the 3D room and its model files are in.
async function open(page) {
  await steadyLoads(page);
  await page.goto(URL);
  await page.waitForFunction(() => window.__stray && window.__stray.R3.ok && window.__stray.R3.items.bed);
  await page.waitForLoadState('networkidle');
}

// Where to click on the canvas to hit a piece of furniture. The room is 3D,
// so this projects the piece's bounding box to the screen with the game's
// camera, and keeps the first point where a ray hits that piece first (not
// the cat) and nothing on the page covers the canvas.
function itemPoint(page, id) {
  return page.evaluate(id => {
    const { R3, T3 } = window.__stray;
    const g = R3.items[id];
    if (!g) return null;
    const canvas = R3.rd.domElement, r = canvas.getBoundingClientRect();
    const box = new T3.Box3().setFromObject(g), c = box.getCenter(new T3.Vector3());
    const pts = [c];
    for (const f of [0.5, 0.75]) {
      for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
        pts.push(c.clone().lerp(new T3.Vector3(x, y, z), f));
      }
    }
    const ray = new T3.Raycaster();
    const tagOf = o => { while (o) { if (o.userData.actor || o.userData.item || o.userData.floor) return o.userData; o = o.parent; } return null; };
    for (const p of pts) {
      const v = p.clone().project(R3.cam);
      if (Math.abs(v.x) > 0.98 || Math.abs(v.y) > 0.98) continue;
      const sx = r.left + (v.x + 1) / 2 * r.width, sy = r.top + (1 - v.y) / 2 * r.height;
      if (document.elementFromPoint(sx, sy) !== canvas) continue;
      ray.setFromCamera(new T3.Vector2(v.x, v.y), R3.cam);
      const hit = ray.intersectObjects(R3.sc.children, true).map(h => tagOf(h.object)).find(Boolean);
      if (hit && hit.item === id) return { x: sx, y: sy };
    }
    return null;
  }, id);
}

// Clicks a piece of furniture in the room. With `changed` (a function that
// resolves true once the tap worked) it tries once more if the cat walked in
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

// Opens the lone mother's ring and switches it to the Care tab. A lone cat has
// no chip on the sign, and she moves, so the hook opens her ring.
// The ring follows her, so while she walks its buttons never hold still for a
// click, and on a busy machine a walk can outlast the click timeout. So first
// wait (reading only) until she is between activities with at least 1.5 s
// before her next one, the gap `finishStep` leaves after every activity.
async function openCareRing(page) {
  await page.waitForFunction(() => {
    const m = window.__stray.mom;
    return !m.step && !m.queue.length && m.idleAt - performance.now() > 1500;
  }, null, { timeout: 30_000 });
  await page.evaluate(() => { window.__stray.selectActor(window.__stray.mom); window.__stray.openRing(window.__stray.mom); });
  await page.locator('#ring [data-tab="care"]').click();
  await expect(page.locator('#ring [data-tab="care"]')).toHaveClass(/on/);
}

const MISSION_IDS = ['feed1', 'water3', 'scoop3', 'trick5', 'dress1', 'arrange', 'pantry20', 'walk3', 'event3',
  'vax', 'catch10', 'friends20', 'needs3', 'bigger', 'litter', 'day30'];

// An adult cat on day 61 with every field newState() has, needs in the middle
// so changes are not cut off at 0 or 100, and every goal done so no reward
// changes the coins. Pass fields to override.
function adultSave(over = {}) {
  const missions = {};
  MISSION_IDS.forEach(id => { missions[id] = 1; });
  return {
    phase: 'home', intro: 2, day: 61, ap: 5, apMax: 5, name: 'Mittens', fur: 'orange',
    stats: { food: 40, water: 40, fun: 40, clean: 40, bond: 40 },
    health: 70, money: 200, inv: { milk: 0, food: 0, toys: 0, treats: 2 },
    vaccinated: true, sick: false, pregnant: null, litter: null, household: [],
    spayed: false, litters: 0, cooldown: 0, dayBond: 0, dayPlay: 0, log: [],
    pantry: 6, toys: [], friends: 0, catches: 0, giftThanks: 0,
    layout: {}, roomSize: 0, missions, counts: {}, event: null, music: false, sound: false,
    hints: { kit: 1 },
    ...over,
  };
}

// The nightly maths in endDay for an adult main cat with no litter, no bed
// upgrade, no post and the plain litter box, as written in games/cat/CLAUDE.md.
function adultNight(s) {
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

module.exports = { KEY, URL, watchErrors, seed, fixRandom, saved, modalOpen, open, tapItem, openCareRing, adultSave, adultNight };
