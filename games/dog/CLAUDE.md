# Stray to Stay: Dog

A browser game for children. On a rainy night the player finds a month-old stray puppy under a parked car on Elm Street, names her, and raises her in a small flat. She grows up, may have puppies, and the player cares for the puppies and decides where each one goes at three months: sell, gift to a friend, or keep as a household dog. Tone: warm, gentle, a little funny. Nothing scary; illness and the game-over are soft.

## Before you change anything

- Feature rules, numbers and a check for each feature: [docs/FEATURES.md](docs/FEATURES.md). Read the section for every feature you touch.
- Full test run, test-save recipes and the old-save test: [docs/VERIFY.md](docs/VERIFY.md).

## The user's decisions (keep these)

- A new game always starts with a girl. A household boy can become the main dog after she dies of old age. Puppies and household dogs are girls or boys.
- Every grown dog dies of old age at 300 to 400 days (`lifespan`). A gentle pop-up in the morning offers "Dig a grave" (a journal line only, nothing in the room) or "Throw it away". When the main dog dies, a household dog takes over, or the player starts over (issue #43, copied from the cat).
- 5 game days = 1 month (`DAYS_PER_MONTH`). Puppies choose their home at 3 months (`PUP_DAYS` 15).
- Trick ages in `TRICK_AGE`: come any age; sit, speak, jump, zoomies from 1 month; spin, stay, paw, beg, bow, fetch from 2 months; roll over and play dead from 10 weeks. Locked tricks show the reason.
- Every grown dog at home gets the full action ring and lives in the room (walks, eats, plays, sleeps).
- Household dogs' needs drop overnight, like the main dog's.
- A puppy's bond raises its sale price. A gift gives friendship and a thank-you present.
- Any household dog can be sold at any time from its Care ring ('New family'); the main dog is never for sale (issue #41).
- Sounds and music are CC0 files in `assets/` (credits in `assets/CREDITS.md`); the Web Audio code sounds stay as the fallback. Music is quiet and can be turned off in the menu.
- The dog is "Cartoon Dog" by PolyOne Studio (CC-BY 4.0); its credit line stays in `assets/CREDITS.md` and in the Menu. The room props are CC0 GLB models. The coded shapes stay as the fallback. Only CC0 or CC-BY (with credit) assets, stored in `assets/`, never hotlinked.
- The kids found the first dog model (Quaternius) ugly; the PolyOne dog replaced it. Keep it soft and cute.
- Walks are a 3D stroll round a small coded neighbourhood with a mini map and a "Head home" marker, for dogs 2 months or older; the main dog under 2 months keeps the 2D jacket walk. The sky follows the energy left. The reward comes only once she is home, and nothing is saved mid-walk (issue #37, December 2026).
- Zoom moves only the 3D camera. The page, HUD and pop-ups always stay normal size.

## Code map

`index.html` holds the page shell, the three.js loader lines and the includes. The CSS is `css/game.css`. After the three.js loader lines comes `../../shared/helpers.js`, the six small helpers shared word for word with the other games: `$`, `clamp`, `rnd`, `chance`, `esc` (HTML-escapes `&`, `<`, `>`, `"`) and `shade`. Then the code, in 17 files in `js/`, loaded in this order: `state.js`, `drawing.js`, `actions.js`, `modals.js`, `render.js`, `sound.js`, `animation.js`, `play.js`, `outings.js`, `room3d.js`, `dog-model.js`, `frame.js`, `hud.js`, `build-missions.js`, `save-file.js`, `walk3d.js`, `boot.js`. Sections start with `/* ---------- name ---------- */` banners; grep the banner or these names in `js/`.

The `js/` files are classic scripts (not modules) that share one global scope, so every top-level name is visible to every file. The load order in `index.html` matters: code that runs when a file loads (for example an `addEventListener` call at the top level) may only use names from its own file or an earlier file. Code inside a function can use any name, because it runs later. The includes must stay after the three.js loader lines, because those `document.write` `GLTFLoader.js` and `SkeletonUtils.js` into the page.

What each file holds:

- `js/state.js`: constants, data, state. `js/drawing.js`: old SVG art, floor maths, `SPOTS`. `js/actions.js`: actions, day cycle. `js/modals.js`: pop-ups, treat mini-game, intro, a household dog's new family (`housePrice`, `openSellHouse`). `js/render.js`: `render`, `renderLegacy`. `js/sound.js`: sounds and music. `js/animation.js`: dog animation, the other dogs. `js/play.js`: playing in the room. `js/outings.js`: walk, bedtime, toys, kitchen, ball on a string, neighbours, bath (`bath`, `BATH_TOOLS`, `BATH_PLANS`, `bathDone`, `bathNext`, `bathHint`, `openBath`, `bathTap`, `drawBath`, `bathFx`, `finishBath`), random sounds, full screen. `js/room3d.js`: 3D room set-up, model kit, the room, the coded dog. `js/dog-model.js`: the dog model, props, toys and ball in 3D. `js/frame.js`: every frame, tapping things in the room. `js/hud.js`: selected dog and subject views, HUD, ring, tricks, floor taps, journal and settings. `js/build-missions.js`: build mode, missions, random events. `js/save-file.js`: save to a file. `js/walk3d.js`: the 3D walk round the neighbourhood. `js/boot.js`: boot.

Names, with the file each lives in:

- Data: `FURS`, `STAGES`, `TOYS`, `WWEAR` and `WEAR_PRICE` (outfits and their prices), `SIZE_KEYS`, `SIZE_LABEL`, `sizeOf`, `dogSize` (a dog's outfit size), `allDogs`, `NEIGHBOURS`, `FRIENDS`, `EVENTS` (journal) in `js/state.js`; `ACTIONS` in `js/actions.js`; `EVENTS3` (room events), `MISSIONS` in `js/build-missions.js`; `ROOM_SIZES` in `js/room3d.js`; `TRICK_AGE` in `js/hud.js`.
- State: `newState`, `migrate`, `save`, `load` in `js/state.js`; `R()` (the real state) in `js/frame.js`.
- Day cycle: `doAction`, `endDay`, `birth` in `js/actions.js`; `openDecision`, `housePrice` in `js/modals.js`; `goToBed` in `js/outings.js`.
- Old age: `rollLife`, `graceLife`, `mainAge`, `ageDay` in `js/state.js`; `oldAgeNight`, `openDeath`, `deathDone`, `openHeir`, `promote` in `js/actions.js` (`/* ---------- old age ---------- */`).
- Windows: `openModal`, `openShop`, `openVet`, `openLaser`, `openSellHouse` in `js/modals.js`; `openKitchen`, `openWalk`, `openVisit`, `openString`, `openBath` in `js/outings.js`; `openWardrobe` in `js/play.js`; `openJournal`, `openSettings` in `js/hud.js`; `openSaveMenu` in `js/save-file.js`.
- Dog movement (game logic, old isometric floor coordinates), in `js/animation.js`: `anim`, `enqueue`, `pickActivity`, `runStep`, `pupBrain`, `houseBrain`, `tick`; `crowd` is declared in `js/state.js`.
- 3D layer (three.js r128 from cdnjs, jsdelivr fallback): `G3`, `init3D`, `fitCam`, `build3D`, `makeDog`, `poseDog` in `js/room3d.js`; `render3D`, `pick3D` in `js/frame.js`; `itemTap3D` in `js/hud.js`. `w3` and `fromW` (in `js/room3d.js`) convert floor coordinates to 3D and back.
- Models (`GLTFLoader.js`, `SkeletonUtils.js` r128 beside `index.html`), in `js/dog-model.js`: `DOGM`, `loadDogModel`, `prepDogModel`, `coatTex`, `makeDogGLB`, `poseGLB` (all poses are coded bone turns; the model has no animation clips; the head mesh follows the `Neck` bone, so head turns and the puppy big head use `Neck`), `PROPS`, `loadProps`, `prop`. Sounds and music, in `js/sound.js`: `SND_FILES`, `loadSounds`, `SND`, `SFX_CODE`, `musicTick`.
- HUD inside the 3D box, in `js/hud.js`: `renderHUD` (plaque, chips, selection card), `hudTick` (tags and needs follow the dogs), `openRing`, `ringItems`, `ringDo`, `mainTrick`, `compTrick`; `compCare` is in `js/play.js`.
- Build mode, missions, events, in `js/build-missions.js`: `setBuild`, `buildCmd`, `missionEvent`, `maybeEvent`, `eventDo`.
- 3D walk, in `js/walk3d.js`: `WALK_MAP` (nodes, edges, home, park), `WALK_SPEED`, `WALK_HOME_R`, `WALK_SNAP`, `WALK_DOG`, `WALK_TOD`, `walk3` (the live walk, never saved), `walkGraph`, `walkDij`, `walkSnap`, `walkRoute`, `walkHomeDist`, `walkHomeWay`, `walkScene`, `walkDog`, `walkArrow`, `walkMapSVG`, `openWalk3`, `walkTap`, `walkFrame`, `walkResize`, `finishWalk3`. While `walk3` is set, `tick` runs `walkFrame` instead of `tickInner`, `pick3D` passes taps to `walkTap`, and zoom, hover and `ambientTick` do nothing.
- No-WebGL fallback: `body.flat` and `renderLegacy` (in `js/render.js`) draw the old flat SVG room.
- Boot, in `js/boot.js`: `boot` loads or creates the state and starts `tick`. It first checks that `shared/helpers.js` loaded (see "Missing shared file").

Names left over from the cat game, kept so saves load: stage `kitten` means a puppy of 2–5 months, `litter.kittens` holds the puppies, action `litterbox` cleans the toilet pad, `s.litterLvl` is the dog flap or garden run, `s.kittenBed` is the puppy nest basket, `s.post` is the chew bone.

## Missing shared file

- If `shared/helpers.js` fails to load, `boot()` shows `#noload` ("The game could not load" and "A game file did not load. Check your connection and reload the page. Your dog and your save are safe.") and returns before anything else: no load, migrate, save, 3D room or game loop, so the save is untouched. `modals.js`, `render.js`, `play.js` and `build-missions.js` each throw one `ReferenceError` while loading (4 in all); nothing repeats after that.
- Verify: block `shared/helpers.js` in DevTools (Network, Block request URL) and reload with a save. The message shows, no new errors appear and the `stray-to-stay-dog-v1` value is unchanged. Unblock and reload: the same dog and day are back.

## Selection and "other dog" views

- Selected dog ids: `main`, `p:<i>` (puppy), `h:<i>` (household dog); `selInfo(id)` describes any of them.
- During a walk, visit, mini-game or vet visit for another dog, `state` is a Proxy view of that dog (`compView`, `beginSubject`, `endSubject`). Use `R()` when you write shared data. The 3D walk ends that view as soon as it starts (it opens no pop-up) and keeps the dog's id in `walk3.who`; `finishWalk3` rebuilds the view with `compView(selInfo(id))` and ends it after the reward.
- Write all dog text for a girl. `forSex` flips it for boys inside `log`, `toast` and `openModal`; wrap labels that must not flip in `<span class="sex">`.

## State and saves

- Key: `localStorage['stray-to-stay-dog-v1']` (`SAVE_KEY`). `save()` writes the whole state as JSON.
- Shape (see `newState`): main dog fields at the top (`name`, `fur`, `look`, `stats{food,water,fun,clean,bond}`, `health`, `vaccinated`, `sick`, `spayed`, `pregnant`), the day (`day`, `ap`, `apMax`), stores (`money`, `inv.treats`, `kitchen{food,milk}`, `toys{key:true}`, `bed`, `litterLvl`, `post`, `kittenBed`), dogs (`litter{born,clean,social,health,kittens[]}`, `household[]` each with `name,fur,sex,born,look,stats,bond,vaccinated,lifespan`), outfits owned per size (`clothes{small,medium,large}`, arrays of `WWEAR` keys), the world (`room{size,layout,rot}`, `missions{p,done,tricks,open}`, `event`, `neighbours`, `friendship`, `stringXP`, `log[]`), flags (`sound`, `pupHint`, `pupTapped`).
- Old age: `sex` (`'girl'`, or `'boy'` after a boy is promoted), `lifespan` (the main dog's, 300 to 400 days), `bornDay` (`null`, or the promoted dog's `born`), `deaths[]` (`{name,age,main,heir?}` waiting for their pop-up). `migrate` fills missing ones and gives an old dog already past a fresh roll 10 more days (`graceLife`); an existing `lifespan` is never re-rolled.
- `v` is the save version. `v:4` (bigger flats): `migrate` converts moved pieces in `room.layout` from the old sizes once, by their walls, then sets `v:4`.
- New fields: give a default in `newState` and fill it in `migrate` (or the matching `ensure…`/`…Of` helper, such as `ensurePupStats`, `roomOf`, `msOf`). Keep every existing field name.
- Save file and save code (`saveBlob`, `parseSave`): `{"game":"stray-to-stay-dog","version":1,"savedAt":ISO,"state":{…}}`. `parseSave` also accepts a bare state, fills missing keys from `newState`, then runs `migrate`. Files are named `stray-to-stay-dog-<name>-day<N>.json`. Inside the Claude viewer, saving uses the `downloads` capability and falls back to a copyable code.

## Browser tests

Playwright tests in `tests/`, each run at desktop and phone size (`npx playwright test games/dog/`):

- `smoke.spec.js`: a fresh game through the intro, an old save from before the newer fields loading, and the split files (`css/game.css`, the 17 `js/` files, only the two inline loader lines) loading with a pasted save code, plus `shared/helpers.js` loaded once; a name with `<`, `>`, `&` and `"` showing as plain text; and the friendly message (save untouched, no repeating errors) when `shared/helpers.js` is blocked.
- `care.spec.js`: a baby's bottle and a grown dog's meal from the Care ring; water, cuddle and brush from the Care ring; a pad booth tap in the room.
- `night.spec.js`: the bed menu ("Bedtime", "Not yet") and "Not yet" keeping the day; a bed tap at 0 energy and the next morning's needs and health against the `endDay` formulas.
- `shop.spec.js`: buying the 5-meal bag, the treats jar and the cosy round bed at the shop; the 5-meal bag off ("Kitchen full") with 36 meals stored; the kitchen window's stock.
- `puppies.spec.js`: birth with 2 and with 5 puppies, their sexes and different coats, and naming; the 3-month choice (sell, gift, keep); a household dog's night with food in the kitchen and with an empty kitchen (4 coins).
- `sell.spec.js`: "New family" for a household dog: selling the first of two (coins, journal line, he/his text, the second dog's record, chip, room spot, the card back on the main dog); the price at 20, 60 and 100 days and Keep changing nothing; no sell button for the main dog or a puppy.
- `surprises.spec.js`: the thunderstorm banner and its free answer; the first mission ("First meal") paying 10 coins.
- `wardrobe.spec.js`: buying a sweater in Large at the shop (coins, ✓, other sizes still on) and wearing it in a colour; the friendship discount and too few coins; a Small-only bow locked for the grown dog and worn by a Small household dog; outfits outgrown at night with nothing else changed; an old save without `clothes` keeping its outfits (localStorage and a pasted code); a collar change completing "Dress-up day" for free.
- `walk.spec.js`: the 3D walk from the Out tab (HUD, mini map size, room HUD hidden, a grass tap doing nothing, save byte-for-byte unchanged) and from the front door; walking away, Head home (route and arrow, no move), tapping the home house and the reward given once, with "Out and about" counted only then and the room camera as before; a reload mid-walk leaving the save as it was; a main dog under 2 months on the 2D jacket walk; a household dog's walk (only his needs rise) and a puppy under 2 months greyed out; the `WALK_MAP` rules (a dirt path, 3+ junctions, 120-180 s to the far end); the night sky at 1 energy. It reads `walk3`, `WALK_MAP` and `G3` by name.
- `bath.spec.js`: bath time from the Out tab: a good grubby bath with the glowing tool after each tap, Escape kept out and the tools on screen with no sideways scroll; a poor bath (no coins); a good dirty bath; soap on dry fur; a quite clean dog; greyed out at 0 energy; a puppy under 1 month greyed out ("From 1 month"); a puppy's and a household boy's bath changing only that dog (he/his text); a reload mid-bath keeping the save.
- `old-age.spec.js`: a household dog's death (Dig a grave, Throw it away, nothing else changing, the next night's kitchen), one short of its lifespan living on, two deaths in one night, the main dog's death with the thank-you ending, a boy household dog taking over (Neuter at the vet, never pregnant), Start over from the heir choice, no death while raising puppies or on the 3-month choice night, a death after the 3-month choice, Escape and a reload keeping the pop-up, old saves getting lifespans (and 10 more days), and health 0 still ending with the clinic.
- `room.spec.js`: a fresh game's 8-unit Studio flat; the default pieces 1.5 units apart and "Reset layout"; the room filling the window with no page scroll; the camera framing all corners (below the plaque on a phone) at sizes 0 and 3; a `v:3` save's moved bed converted once; "Make bigger" to 9.2.

`helpers.js` holds the shared parts: `watchErrors`, `seed` (writes a save once), `fixRandom`, `saved`, `modalOpen`, `steadyLoads` (see `open`), `open` (loads the page and waits for the 3D room and its bed; it passes requests on 4 at a time and retries reset connections, because `python3 -m http.server` resets some when the room loads all its files at once), `itemPoint` and `tapItem` (project a piece of furniture to the screen and click it on the canvas), `openCareRing` (the "Tricks and care" button, then the Care tab), `ringTap` (clicks a ring button with `force`, because the ring follows the walking dog and is never still), `adultSave` (a day-70 grown dog with every mission done and under 300 coins, so rewards do not change coins) and `dogNight` (the main dog's nightly formulas).

- Randomness: `fixRandom(page, value)` replaces `Math.random` before the game loads. The default is 0.99, so no `chance()` roll fires (no sickness, pregnancy, room event or journal event), and a gift goes to "your cousin Sam". The birth test uses 0 for 2 puppies and 0.99 for 5.
- The three.js wrapper: the game has no test hook. When a test loads the page, `steadyLoads` adds a short snippet to the end of `three.min.js` that wraps `THREE.WebGLRenderer`, so each `render(scene, camera)` call leaves the scene, camera and canvas on `window.__dogTest3d`. `tapItem` reads them to find furniture by `userData.item` and skips points where a dog or the floor is hit first. The wrapper only reads; it never changes state, and it is never written into `games/dog/`. Every test starts from a seeded save and acts through real clicks.

## Known gaps and ideas

- Not tested on a real phone, a real trackpad pinch, or Safari gesture events; "Save to a file" with a real download is untested in the pane.
- On a phone the room fills the window and sits below the plaque, but it is still limited by the screen width, so it looks small until the player pinches in. The open missions list covers part of the room on a phone.
- Browser keyboard zoom (Cmd/Ctrl +) still zooms the page, on purpose, for accessibility.
- A new game's main dog has no sex choice (a user decision); only a promoted household boy is a boy main dog.
