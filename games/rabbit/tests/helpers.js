// Shared helpers for the rabbit game's browser tests. Not a test file itself.
// Copied and adapted from games/cat/tests/helpers.js, so each game stays
// self-contained. The rabbit game has no test hook: every helper acts through
// the page and only reads the save from localStorage.
const { test, expect } = require('@playwright/test');

const KEY = 'stray-to-stay-rabbit-v1';
const URL = '/games/rabbit/';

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
// every chance() roll fail, so no sickness, conception, overnight news or
// surprise changes a test.
async function fixRandom(page, value = 0.99) {
  await page.addInitScript(v => {
    const seq = Array.isArray(v) ? v : [v];
    let i = 0;
    Math.random = () => seq[i++ % seq.length];
  }, value);
}

const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);

// The test server (python3 -m http.server) accepts only a few waiting
// connections and resets the rest when the yard asks for all its models and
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

const hutchLabel = page => page.locator('#labels3d .lbl3', { hasText: 'Hutch (bedtime)' });

// Loads the game and waits until the 3D yard shows the hutch label and its
// model files are in.
async function open(page) {
  await steadyLoads(page);
  await page.goto(URL);
  await expect(hutchLabel(page)).toBeVisible({ timeout: 30000 });
  await page.waitForLoadState('networkidle');
}

// "All activities" lists every care action as a button a_<id>.
async function openActivities(page) {
  await page.locator('#moreBtn').click();
  await expect(page.locator('#modal')).toHaveClass(/open/);
}
async function doActivity(page, id) {
  await openActivities(page);
  await page.locator(`#modalBox [data-do="a_${id}"]`).click();
}

// Points on the canvas just under the hutch's station label. The label layer
// lets clicks through, so a click there lands on the canvas over the hutch.
// Only points where nothing on the page covers the canvas are kept.
function hutchPoints(page) {
  return page.evaluate(() => {
    const e = [...document.querySelectorAll('#labels3d .lbl3')].find(l => l.textContent === 'Hutch (bedtime)');
    if (!e || e.style.display === 'none') return [];
    const r = e.getBoundingClientRect(), x = (r.left + r.right) / 2, pts = [];
    for (const dy of [12, 24, 36, 50, 65, 80]) for (const dx of [0, -14, 14]) {
      const p = { x: x + dx, y: r.bottom + dy };
      const hit = document.elementFromPoint(p.x, p.y);
      if (hit && hit.tagName === 'CANVAS') pts.push(p);
    }
    return pts;
  });
}

// Taps the hutch on the canvas until the "Bedtime?" card shows. A rabbit may
// hop in front of it, so it tries the next point under the label each time.
async function tapHutch(page) {
  const title = page.locator('#modalBox h2');
  for (let round = 0; round < 3; round++) {
    let pts = [];
    await expect.poll(async () => (pts = await hutchPoints(page)).length, { message: 'find the hutch on screen' }).toBeGreaterThan(0);
    for (const p of pts) {
      await page.mouse.click(p.x, p.y);
      try {
        await expect(title).toHaveText('Bedtime?', { timeout: 700 });
        return;
      } catch (e) { /* missed: a rabbit or the grass was hit, try the next point */ }
    }
  }
  await expect(title).toHaveText('Bedtime?');
}

// Puts her to bed and waits for the night to pass and the game to save.
async function sleep(page) {
  const day = (await saved(page)).day;
  await tapHutch(page);
  await page.locator('#modalBox [data-do="yes"]').click();
  await waitNight(page, day + 1);
}

// At 0 energy a hutch tap starts the night at once, with no "Bedtime?" card.
// It taps the next point under the label until the screen darkens or the
// night is saved, then waits for that night.
async function sleepNow(page, day) {
  const night = async () => (await page.locator('#veil').evaluate(v => v.classList.contains('on'))) || (await saved(page)).day === day;
  for (let round = 0; round < 3; round++) {
    let pts = [];
    await expect.poll(async () => (pts = await hutchPoints(page)).length, { message: 'find the hutch on screen' }).toBeGreaterThan(0);
    for (const p of pts) {
      await page.mouse.click(p.x, p.y);
      try {
        await expect.poll(night, { timeout: 8000 }).toBe(true);
        await waitNight(page, day);
        return;
      } catch (e) { /* missed: a rabbit or the grass was hit, try the next point */ }
    }
  }
  await waitNight(page, day);
}

// Waits for endDay to save the next day. She hops to the hutch first, and her
// steps are tied to the frame rate, so a busy machine drawing in software can
// take well over the usual 4 to 6 seconds. The test gets extra time for it.
async function waitNight(page, day) {
  test.info().setTimeout(test.info().timeout + 30000);
  await expect.poll(async () => (await saved(page)).day, { timeout: 45000 }).toBe(day);
}

const MISSION_IDS = ['water1', 'cmd5', 'brush3', 'ward1', 'carrot3', 'visit1', 'toy1', 'event3', 'vax', 'catch5',
  'trust60', 'needs3', 'yard1', 'friends', 'kits3', 'litter'];

// The test save from games/rabbit/CLAUDE.md as a grown doe on day 31, with no
// litter and no household, every field newState() has, and every to-do done
// so no reward changes the coins. Pass fields to override.
function adultSave(over = {}) {
  const done = {};
  MISSION_IDS.forEach(id => { done[id] = 1; });
  return {
    phase: 'home', intro: 2, name: 'Tester', day: 31, ap: 5, apMax: 5, fur: 'agouti', money: 500,
    stats: { food: 60, water: 60, fun: 60, clean: 60, bond: 50 }, health: 80,
    inv: { milk: 6, food: 12, toys: 1, treats: 10 },
    vaccinated: true, sick: false, pregnant: null, litter: null, household: [],
    spayed: false, litters: 0, cooldown: 0, dayBond: 0, dayPlay: 0, teeth: 10, picked: 0, log: [],
    toys: {}, friends: {}, stringExp: 0, bed: 0, litterLvl: 0, post: false, kittenBed: false,
    layout: {}, yardLvl: 0, mis: { c: {}, done }, event: null, seenKitHint: true,
    sound: false, music: false,
    ...over,
  };
}

// The nightly maths in endDay for a grown main rabbit with no hutch upgrade,
// no willow tunnel, the plain privy and no toys, as written in
// games/rabbit/CLAUDE.md.
function adultNight(s) {
  const food = clampN(s.stats.food - 25 - (s.pregnant ? 10 : 0) - (s.litter ? 8 : 0));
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

module.exports = {
  KEY, URL, MISSION_IDS, watchErrors, seed, fixRandom, saved, open, openActivities, doActivity,
  tapHutch, sleep, sleepNow, waitNight, adultSave, adultNight,
};
