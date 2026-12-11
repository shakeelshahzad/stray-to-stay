# Stray to Stay: Dog

A browser game for children. On a rainy night the player finds a month-old stray puppy under a parked car on Elm Street, names her, and raises her in a small flat. She grows up, may have puppies, and the player cares for the puppies and decides where each one goes at three months: sell, gift to a friend, or keep as a household dog. Tone: warm, gentle, a little funny. Nothing scary; illness and the game-over are soft.

## Before you change anything

- Feature rules, numbers and a check for each feature: [docs/FEATURES.md](docs/FEATURES.md). Read the section for every feature you touch.
- Full test run, test-save recipes and the old-save test: [docs/VERIFY.md](docs/VERIFY.md).

## The user's decisions (keep these)

- The main dog is always a girl. Puppies and household dogs are girls or boys.
- 5 game days = 1 month (`DAYS_PER_MONTH`). Puppies choose their home at 3 months (`PUP_DAYS` 15).
- Trick ages in `TRICK_AGE`: come any age; sit, speak, jump, zoomies from 1 month; spin, stay, paw, beg, bow, fetch from 2 months; roll over and play dead from 10 weeks. Locked tricks show the reason.
- Every grown dog at home gets the full action ring and lives in the room (walks, eats, plays, sleeps).
- Household dogs' needs drop overnight, like the main dog's.
- A puppy's bond raises its sale price. A gift gives friendship and a thank-you present.
- Sounds and music are CC0 files in `assets/` (credits in `assets/CREDITS.md`); the Web Audio code sounds stay as the fallback. Music is quiet and can be turned off in the menu.
- The dog is "Cartoon Dog" by PolyOne Studio (CC-BY 4.0); its credit line stays in `assets/CREDITS.md` and in the Menu. The room props are CC0 GLB models. The coded shapes stay as the fallback. Only CC0 or CC-BY (with credit) assets, stored in `assets/`, never hotlinked.
- The kids found the first dog model (Quaternius) ugly; the PolyOne dog replaced it. Keep it soft and cute.
- Zoom moves only the 3D camera. The page, HUD and pop-ups always stay normal size.

## Code map

`index.html` holds the page shell, the three.js loader lines and the includes. The CSS is `css/game.css`; the code is in 16 files in `js/`, loaded in this order: `state.js`, `drawing.js`, `actions.js`, `modals.js`, `render.js`, `sound.js`, `animation.js`, `play.js`, `outings.js`, `room3d.js`, `dog-model.js`, `frame.js`, `hud.js`, `build-missions.js`, `save-file.js`, `boot.js`. Sections start with `/* ---------- name ---------- */` banners; grep the banner or these names in `js/`.

The `js/` files are classic scripts (not modules) that share one global scope, so every top-level name is visible to every file. The load order in `index.html` matters: code that runs when a file loads (for example an `addEventListener` call at the top level) may only use names from its own file or an earlier file. Code inside a function can use any name, because it runs later. The includes must stay after the three.js loader lines, because those `document.write` `GLTFLoader.js` and `SkeletonUtils.js` into the page.

What each file holds:

- `js/state.js`: constants, data, state. `js/drawing.js`: old SVG art, floor maths, `SPOTS`. `js/actions.js`: actions, day cycle. `js/modals.js`: pop-ups, treat mini-game, intro. `js/render.js`: `render`, `renderLegacy`. `js/sound.js`: sounds and music. `js/animation.js`: dog animation, the other dogs. `js/play.js`: playing in the room. `js/outings.js`: walk, bedtime, toys, kitchen, ball on a string, neighbours, random sounds, full screen. `js/room3d.js`: 3D room set-up, model kit, the room, the coded dog. `js/dog-model.js`: the dog model, props, toys and ball in 3D. `js/frame.js`: every frame, tapping things in the room. `js/hud.js`: selected dog and subject views, HUD, ring, tricks, floor taps, journal and settings. `js/build-missions.js`: build mode, missions, random events. `js/save-file.js`: save to a file. `js/boot.js`: boot.

Names, with the file each lives in:

- Data: `FURS`, `STAGES`, `TOYS`, `NEIGHBOURS`, `FRIENDS`, `EVENTS` (journal) in `js/state.js`; `ACTIONS` in `js/actions.js`; `EVENTS3` (room events), `MISSIONS` in `js/build-missions.js`; `ROOM_SIZES` in `js/room3d.js`; `TRICK_AGE` in `js/hud.js`.
- State: `newState`, `migrate`, `save`, `load` in `js/state.js`; `R()` (the real state) in `js/frame.js`.
- Day cycle: `doAction`, `endDay`, `birth` in `js/actions.js`; `openDecision` in `js/modals.js`; `goToBed` in `js/outings.js`.
- Windows: `openModal`, `openShop`, `openVet`, `openLaser` in `js/modals.js`; `openKitchen`, `openWalk`, `openVisit`, `openString` in `js/outings.js`; `openWardrobe` in `js/play.js`; `openJournal`, `openSettings` in `js/hud.js`; `openSaveMenu` in `js/save-file.js`.
- Dog movement (game logic, old isometric floor coordinates), in `js/animation.js`: `anim`, `enqueue`, `pickActivity`, `runStep`, `pupBrain`, `houseBrain`, `tick`; `crowd` is declared in `js/state.js`.
- 3D layer (three.js r128 from cdnjs, jsdelivr fallback): `G3`, `init3D`, `fitCam`, `build3D`, `makeDog`, `poseDog` in `js/room3d.js`; `render3D`, `pick3D` in `js/frame.js`; `itemTap3D` in `js/hud.js`. `w3` and `fromW` (in `js/room3d.js`) convert floor coordinates to 3D and back.
- Models (`GLTFLoader.js`, `SkeletonUtils.js` r128 beside `index.html`), in `js/dog-model.js`: `DOGM`, `loadDogModel`, `prepDogModel`, `coatTex`, `makeDogGLB`, `poseGLB` (all poses are coded bone turns; the model has no animation clips; the head mesh follows the `Neck` bone, so head turns and the puppy big head use `Neck`), `PROPS`, `loadProps`, `prop`. Sounds and music, in `js/sound.js`: `SND_FILES`, `loadSounds`, `SND`, `SFX_CODE`, `musicTick`.
- HUD inside the 3D box, in `js/hud.js`: `renderHUD` (plaque, chips, selection card), `hudTick` (tags and needs follow the dogs), `openRing`, `ringItems`, `ringDo`, `mainTrick`, `compTrick`; `compCare` is in `js/play.js`.
- Build mode, missions, events, in `js/build-missions.js`: `setBuild`, `buildCmd`, `missionEvent`, `maybeEvent`, `eventDo`.
- No-WebGL fallback: `body.flat` and `renderLegacy` (in `js/render.js`) draw the old flat SVG room.
- Boot, in `js/boot.js`: `boot` loads or creates the state and starts `tick`.

Names left over from the cat game, kept so saves load: stage `kitten` means a puppy of 2–5 months, `litter.kittens` holds the puppies, action `litterbox` cleans the toilet pad, `s.litterLvl` is the dog flap or garden run, `s.kittenBed` is the puppy nest basket, `s.post` is the chew bone.

## Selection and "other dog" views

- Selected dog ids: `main`, `p:<i>` (puppy), `h:<i>` (household dog); `selInfo(id)` describes any of them.
- During a walk, visit, mini-game or vet visit for another dog, `state` is a Proxy view of that dog (`compView`, `beginSubject`, `endSubject`). Use `R()` when you write shared data.
- Write all dog text for a girl. `forSex` flips it for boys inside `log`, `toast` and `openModal`; wrap labels that must not flip in `<span class="sex">`.

## State and saves

- Key: `localStorage['stray-to-stay-dog-v1']` (`SAVE_KEY`). `save()` writes the whole state as JSON.
- Shape (see `newState`): main dog fields at the top (`name`, `fur`, `look`, `stats{food,water,fun,clean,bond}`, `health`, `vaccinated`, `sick`, `spayed`, `pregnant`), the day (`day`, `ap`, `apMax`), stores (`money`, `inv.treats`, `kitchen{food,milk}`, `toys{key:true}`, `bed`, `litterLvl`, `post`, `kittenBed`), dogs (`litter{born,clean,social,health,kittens[]}`, `household[]` each with `name,fur,sex,born,look,stats,bond,vaccinated`), the world (`room{size,layout,rot}`, `missions{p,done,tricks,open}`, `event`, `neighbours`, `friendship`, `stringXP`, `log[]`), flags (`sound`, `pupHint`, `pupTapped`).
- New fields: give a default in `newState` and fill it in `migrate` (or the matching `ensure…`/`…Of` helper, such as `ensurePupStats`, `roomOf`, `msOf`). Keep every existing field name.
- Save file and save code (`saveBlob`, `parseSave`): `{"game":"stray-to-stay-dog","version":1,"savedAt":ISO,"state":{…}}`. `parseSave` also accepts a bare state, fills missing keys from `newState`, then runs `migrate`. Files are named `stray-to-stay-dog-<name>-day<N>.json`. Inside the Claude viewer, saving uses the `downloads` capability and falls back to a copyable code.

## Known gaps and ideas

- Not tested on a real phone, a real trackpad pinch, or Safari gesture events; "Save to a file" with a real download is untested in the pane.
- On a phone the room is limited by the screen width, so it looks small until the player pinches in. The open missions list covers part of the room on a phone.
- Browser keyboard zoom (Cmd/Ctrl +) still zooms the page, on purpose, for accessibility.
- The main dog has no sex choice (a user decision).
