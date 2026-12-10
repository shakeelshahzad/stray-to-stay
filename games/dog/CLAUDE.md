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

One file, `index.html`: CSS, HTML shell, then one script (an IIFE). Sections start with `/* ---------- name ---------- */` banners; grep the banner or these names.

- Data: `FURS`, `STAGES`, `TOYS`, `NEIGHBOURS`, `FRIENDS`, `ACTIONS`, `EVENTS` (journal), `EVENTS3` (room events), `MISSIONS`, `ROOM_SIZES`, `TRICK_AGE`.
- State: `newState`, `migrate`, `save`, `load`, `R()` (the real state).
- Day cycle: `doAction`, `endDay`, `birth`, `openDecision`, `goToBed`.
- Windows: `openModal`, `openShop`, `openKitchen`, `openVet`, `openWalk`, `openVisit`, `openLaser`, `openString`, `openWardrobe`, `openJournal`, `openSettings`, `openSaveMenu`.
- Dog movement (game logic, old isometric floor coordinates): `anim`, `enqueue`, `pickActivity`, `runStep`, `crowd`, `pupBrain`, `houseBrain`, `tick`.
- 3D layer (three.js r128 from cdnjs, jsdelivr fallback): `G3`, `init3D`, `fitCam`, `build3D`, `makeDog`, `poseDog`, `render3D`, `pick3D`, `itemTap3D`. `w3` and `fromW` convert floor coordinates to 3D and back.
- Models (`GLTFLoader.js`, `SkeletonUtils.js` r128 beside `index.html`): `DOGM`, `loadDogModel`, `prepDogModel`, `coatTex`, `makeDogGLB`, `poseGLB` (all poses are coded bone turns; the model has no animation clips; the head mesh follows the `Neck` bone, so head turns and the puppy big head use `Neck`), `PROPS`, `loadProps`, `prop`. Sounds and music: `SND_FILES`, `loadSounds`, `SND`, `SFX_CODE`, `musicTick`.
- HUD inside the 3D box: `renderHUD` (plaque, chips, selection card), `hudTick` (tags and needs follow the dogs), `openRing`, `ringItems`, `ringDo`, `mainTrick`, `compTrick`, `compCare`.
- Build mode, missions, events: `setBuild`, `buildCmd`, `missionEvent`, `maybeEvent`, `eventDo`.
- No-WebGL fallback: `body.flat` and `renderLegacy` draw the old flat SVG room.
- Boot: `boot` loads or creates the state and starts `tick`.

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
