# Dog game: full verification run

Run this after a big change, before the user pushes, or when asked for a full test pass. The per-feature checks it calls are in [FEATURES.md](FEATURES.md). The run is done when every step below has passed at both window sizes and the console shows zero errors.

## Setup
1. Start the server from the repo root (see the root `CLAUDE.md`) and open `http://127.0.0.1:8770/games/dog/` in your own browser pane.
2. If the pane is hidden, `requestAnimationFrame` stalls and the dogs freeze. Show the pane, or test in a copy outside the repo with a timer-based rAF shim.
3. For a screenshot of the 3D view, force a frame first. That needs a temporary hook in a test copy (for example expose `G3`, then `G3.r.render(G3.scene,G3.cam)`). Black canvases in screenshots are a timing artifact, not a bug.

## Test saves (no code hooks needed)
The save lives in `localStorage['stray-to-stay-dog-v1']`. Edit it from the console, then reload:

```js
const K='stray-to-stay-dog-v1',s=JSON.parse(localStorage[K]);
s.day=70; s.money=900; s.ap=5;            // grown dog, rich
s.kitchen={food:30,milk:6}; s.inv.treats=10;
localStorage[K]=JSON.stringify(s); location.reload();
```

Useful edits:
- Litter: `s.litter={born:s.day-2,clean:80,social:10,health:85,kittens:[{name:'Pip',fur:'cream',sex:'girl',bond:20},{name:'Bo',fur:'merle',sex:'boy',bond:20}]}` (age it by lowering `born`; 15 days old opens the 3-month choice).
- Birth tomorrow: `s.pregnant={since:s.day-10}`, then end the day.
- Household dog: `s.household=[{name:'Rex',fur:'brown',sex:'boy',born:s.day-60}]`.
- Event: `s.event={id:'storm',day:s.day}` (or mud, squirrel, tummy, stuck with a litter, parcel).
- Old save: delete `room`, `missions`, `kitchen` and `toys`, put `inv={treats:0,food:3,milk:1,toys:1}`, set `v:2`. It must load, keep its dogs and move food and milk into the kitchen (`migrate`).

The browser tests' three.js wrapper lives only in `tests/helpers.js` (`WRAP_3D`); it is added to `three.min.js` when the tests load the page. `index.html` and `js/` get no test hook, and copies with a shim stay out of `games/dog/`. Before committing, `grep -n "__dbg\|requestAnimationFrame=\|__dogTest" index.html js/` returns nothing.

## The run (desktop, then 375x812)
1. Fresh game: clear the key, play the intro, name the dog.
2. Day 1 care: bottle, water, cuddle, brush, clean the pad (door closes and opens), kitchen window, bed and next day.
3. Day 6+: shop buys, the frisbee, vaccine, a full walk, a neighbour visit, both mini-games, wardrobe with a tag and an outfit.
4. All 13 tricks on the main dog.
5. Litter save: puppies in the nest, mother care, chip glow and hint, tap a puppy in 3D, puppy care, locked tricks with reasons, a boy puppy's text uses he/him.
6. Birth: naming window with sexes and coats.
7. Three-month choice: sell, gift and keep; kept dogs carry stats.
8. Household dog: walks, eats, plays, sleeps; full ring; neighbour visit with him.
9. Every event in `EVENTS3`, both answers each.
10. Build mode: move, rotate, reset, grow through all four sizes.
11. Missions tick and pay out.
12. Zoom: wheel and pinch, limits, Reset, a modal while zoomed stays normal size.
13. Menu: sound off and on, music off and on, full screen, save code, load code, New game.
14. Models and sounds: every trick animates on the model (sit, beg, bow, paw, roll over, play dead, spin, jump, eat, walk, run, sleep with closed eyes), every coat paints its colours and keeps the face, collar, tag, bandana, bow and hat sit on the dog, puppies have big heads, sounds come at random times. The Menu shows the PolyOne Studio CC-BY credit line. Rename `assets/` for a moment → the coded dog, room and sounds work with zero console errors; rename it back.
15. Old save loads.
16. At 375x812: no overlaps with the ring open, an event banner, the shop and build mode.
