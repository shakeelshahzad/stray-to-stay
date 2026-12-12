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
- Household dog at its lifespan: `s.household=[{name:'Pip',fur:'golden',sex:'girl',born:1,lifespan:s.day}]`, then end the day: "Goodbye, Pip" shows in the morning with "Dig a grave" and "Throw it away".
- Main dog at her lifespan: `s.lifespan=s.day+1; s.pregnant=null; s.litter=null`, then end the day. Add a household boy (`{name:'Rex',fur:'brown',sex:'boy',born:s.day-100,lifespan:400}`) to see "Who will be the dog of the house?"; with none, the "Thank you" pop-up ends the game. Pending deaths live in `s.deaths`.
- Event: `s.event={id:'storm',day:s.day}` (or mud, squirrel, tummy, stuck with a litter, parcel).
- Old save: delete `room`, `missions`, `kitchen` and `toys`, put `inv={treats:0,food:3,milk:1,toys:1}`, set `v:2`. It must load, keep its dogs and move food and milk into the kitchen (`migrate`).
- Old save with an outfit: delete `clothes`, set `look={wear:'dress'}` on a grown main dog and `look={wear:'hat'}` on a household dog 40 days old. It must load with both outfits on, and after the next save `clothes.large` holds `"dress"` and `clothes.medium` holds `"hat"`.
- Old save with a moved piece: set `v:3` and `room={size:1,layout:{bed:[0.3,0.6]},rot:{}}`. It must load in the One-bed flat (floor 9.2) with the bed by the same walls; after the next save `room.layout.bed` is `[0.235,0.687]` and `v` is 4, and a reload does not change it again.

The browser tests' three.js wrapper lives only in `tests/helpers.js` (`WRAP_3D`); it is added to `three.min.js` when the tests load the page. `index.html` and `js/` get no test hook, and copies with a shim stay out of `games/dog/`. Before committing, `grep -n "__dbg\|requestAnimationFrame=\|__dogTest" index.html js/` returns nothing.

## The run (desktop, then 375x812)
1. Fresh game: clear the key, play the intro, name the dog.
2. Day 1 care: bottle, water, cuddle, brush, clean the pad (door closes and opens), kitchen window, bed and next day.
3. Day 6+: shop buys, the frisbee, vaccine, a full 3D walk (out more than 10 m, Head home, back to the home house; also with a household dog), a neighbour visit, both mini-games, a bath (Out tab, every tool, Carry back), wardrobe with a tag, then buy an outfit in the dog's size at the shop (Clothes) and wear it; the other designs show 🔒.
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
14. Models and sounds: every trick animates on the model (sit, beg, bow, paw, roll over, play dead, spin, jump, eat, walk, run, sleep with closed eyes), every coat paints its colours and keeps the face, collar, tag, bandana, bow and hat sit on the dog, the sweater, dress, striped shirt, star pyjamas and raincoat (with its hood) show on the model and on the coded dog, puppies have big heads, sounds come at random times. The Menu shows the PolyOne Studio CC-BY credit line. Rename `assets/` for a moment → the coded dog, room and sounds work with zero console errors; rename it back.
15. Old save loads, the moved-piece old save keeps its bed by its walls, and the outfit old save keeps its outfits on.
16. At 375x812: no overlaps with the ring open, an event banner, the shop and build mode.
17. Full-window room, at desktop and at 375x812: the room touches every edge of the window with no frame or margin, the page does not scroll, and on the phone the floor sits below the plaque. Menu → "Full screen" and "Exit full screen" keep it filling the window.
