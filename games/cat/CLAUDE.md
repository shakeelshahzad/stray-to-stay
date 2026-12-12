# Cat game (Stray to Stay)

Notes for working on `games/cat/`. The shared rules (git, testing in your own browser pane, saves) live in the root `CLAUDE.md`. This file covers only the cat game.

## What it is

A cosy care game for a young child (the user designed it to be easy for a 6-year-old: tap things, no reading-heavy menus). You find a soaked, month-old kitten under a parked car on Elm Street in the rain, name her, and raise her day by day in a 3D room. She grows up, may have a litter, the mother raises the kittens with you, and at 3 months you sell, gift or keep each one. Kept kittens live on in the room as household cats.

- The main cat starts as a girl ("she"). After she dies of old age, a kept boy can take over as the main cat (`state.sex='m'`). Kittens are random boys or girls; text about a boy kitten, or a boy main cat when no kitten is selected, is turned to he/his by `himify`.
- Tone: gentle and warm. Bad things are soft (a night vet visit, a sneeze). Events help rather than punish.
- Journal and story text are British English ("neighbours", "colour").

## Files

- `index.html`: the page shell. Head, HTML shell, then the `<script src>` includes in load order. No inline CSS or script.
- `css/game.css`: all the styles.
- `js/`: the game script, split by section (see the code map):
  - `state.js`: constants and the saved state.
  - `drawing.js`: old 2D SVG art and the floor maths.
  - `actions.js`: care actions and the day cycle.
  - `modals.js`: pop-ups, the laser mini-game and the intro.
  - `render.js`: the HTML HUD.
  - `sound.js`: sound effects and music.
  - `animation.js`: cat animation, the game loop and the room layout.
  - `room3d.js`: the 3D room (three.js).
  - `selection.js`: choosing an animal, the action ring and speech bubbles.
  - `goals-events.js`: goals, surprises and arranging the room.
  - `play.js`: playing in the room, kittens and household cats.
  - `outings.js`: the baby's 2D walk, wardrobe, ball on a string, neighbours and the bath.
  - `walk3d.js`: the 3D walk round the neighbourhood, with its mini map.
  - `save-file.js`: save to a file, load from a file.
  - `boot.js`: `boot`, `start` and the test hook. Loads last.
- `../../shared/helpers.js`: the six small helpers `$`, `clamp`, `rnd`, `chance`, `esc` and `shade`, shared word for word with the other games. Loaded after `three.min.js` and before `js/state.js`.
- `three.min.js`: three.js r128, bundled so the game works offline. `start()` falls back to cdnjs if `window.THREE` is missing.
- `GLTFLoader.js`: the r128 GLTFLoader (non-module). `loadModels` adds it on first 3D start.
- `assets/`: `models/` (the cat GLB and its texture `cat.jpg`, Kenney furniture, food and parcel GLBs), `sounds/`, `music/`. `assets/CREDITS.md` lists the source, author and licence of every file. Add new assets there.

## Code map

Find anything by grepping the section comments `/* ---------- ` and the names below. Rows are in load order.

The `js/` files are classic scripts (not modules) that share one global scope, so every top-level name is visible to every file. The load order in `index.html` matters: code that runs when a file loads (for example an `addEventListener` call or a `for` loop at the top level) may only use names from its own file or an earlier file. Code inside a function can use any name, because it runs later.

| File | Section | Key names |
|---|---|---|
| `../../shared/helpers.js` | helpers | `$`, `clamp`, `rnd`, `chance`, `esc` (HTML-escapes `&`, `<`, `>`, `"`), `shade` |
| `js/state.js` | Constants | `DAYS_PER_MONTH` (5), `SAVE_KEY`, `GESTATION` (10), `KITTEN_DECIDE` (15), `FURS` (11 coats), `STAGES`, `KITTEN_NAMES`, `IDLE`, `STAGE_TEXT`, `EVENTS` (nightly journal flavour) |
| `js/state.js` | State | `newState`, `migrate`, `fixKitten`, `fixHH`, `newKitStats`, `rollLife`, `graceLife`, `mainAge` (the main cat's age in days), `ageDay`, `stageOf`, `ageMonths`, `hhStage`, `SIZE_KEYS`, `SIZE_LABEL`, `sizeOf(stage)` (clothes size of a stage), `catSize(st, cat)` (clothes size of the main cat, a kitten or a household cat, read from `st` so it works inside `migrate`), `allCats(st)`, `chapterOf`, `himify`, `log(text, kind, own)` (`own` skips `himify`), `save`, `load` |
| `js/drawing.js` | drawing | Old 2D SVG art. Still used for portraits in pop-ups (`catSVG`, `meSVG`), walk and playdate scenes. `sceneSVG` and `drawToy` are dead leftovers from the 2.5D version. Clothes data: `WEAR_COLORS`, `TAG_SHAPES`, `OUTFITS`, `OUTFIT_PRICE` (shop price of each design), `lite` (a lighter shade), `wear` (2D clothes). Also holds the floor maths (`fp`, `toUV`, `onFloor`, `clampFloor`), `SPOTS`, `CATSPOT`, `TOYS`, `nestSlot`, `thoughtOf` |
| `js/actions.js` | actions | `ACTIONS` (care, outings, work, vet, shop), `doAction`, `act(id)` |
| `js/actions.js` | day cycle | `endDay` (all nightly maths), `birth`, `openNaming`, `pickNames`, `gameOver` |
| `js/actions.js` | old age | `oldAgeNight` (kept cats past their lifespan), `openDeath` (the next unanswered death), `deathDone`, `openHeir` (the new main cat or start over), `promote` |
| `js/modals.js` | modals | `openModal(html, handlers, {lock})`, `closeModal`, `openShop`, `openVet`, `kitPrice`, `hhPrice` (a household cat's price), `openSellHH` (the New family pop-up), `openAdoption` |
| `js/modals.js` | laser mini-game | `openLaser`, `finishLaser` |
| `js/modals.js` | intro | `renderIntro`, `introSVG` |
| `js/render.js` | render | `render` (HUD sign, tools, goals, events, journal), `hudChips`, `petChips`, `toggleFull` |
| `js/sound.js` | sound | `audio`, `tone`, `noise`, `SFX.*` (code-made fallback), `SAMP` (effect → files), `loadSounds`, `playBuf`, `MUS`, `musicTick` |
| `js/animation.js` | cat animation | `mom` (the main cat actor), `anim`, `enqueue`, `pickActivity`, `randomSteps`, `beginStep`, `runStep`, `runActor`, `tick` (the game loop) |
| `js/animation.js` | room layout | `ROOM_SIZES`, `DEF_LAYOUT`, `MOVABLE`, `USE_AT`, `layOf`, `applyLayout` |
| `js/room3d.js` | 3D room | `R3` (all three.js state), `makeCat`, `dressCat`, `poseCat` (the coded round cat), `GLB`, `loadModels`, `prepCat`, `coatMat`, `makeCatGLB`, `GPOSE`, `poseGLB` (the model cat), `FURN`, `loadFurniture`, `furn`, furniture `*Model` builders, `r3Init`, `fitCam`, `applyView`, `zoomAt`, `resetView`, `buildRoom`, `roomKey`, `r3Sync`, `catModel`, `placeCat`, `r3Frame`, `spawnFx`, `spawnOverlay`, `updateTags`, `needsOf`, `updateNeeds` |
| `js/selection.js` | choosing an animal | `subView`, `subjKit`, `selectActor`, `coach`, `TRICKS`, `ringItems`, `openRing`, `ringDo`, `trick`, `floorTap`, `pick`, scene pointer/wheel/pinch listeners, `startOut` |
| `js/selection.js` | speech bubbles | `openBubble`, `sceneMenu` (door, phone, lamp, basket) |
| `js/goals-events.js` | goals | `bump`, `cnt`, `MISSIONS`, `checkMissions`, `renderGoals` |
| `js/goals-events.js` | surprises | `EVENTS3`, `maybeEvent`, `resolveEvent`, `eventNight`, `renderEvent`, `eventFrame` |
| `js/goals-events.js` | arranging the room | `setRoomEdit`, `renderEditBar`, `editPointer`, `editMark` |
| `js/play.js` | playing in the room | `playBonus`, `petCat`, `sceneCommand`, `itemTap`, `bedTap`, `goToSleep`, `morning`, `openKitchen`, `pottySteps`, `toySteps`, `syncKits`, `updateKits`, `momRound`, `momCare`, `kitAct`, `kitFeedsOnMilk`, `syncHH`, `hhPlan`, `updateHH`, `hhAct`, `cueKit`, `cueFor` |
| `js/outings.js` | walk (babies, 2D) | `WEATHER`, `WALK_PLACES`, `openWalk`, `walkTick`, `finishWalk` |
| `js/outings.js` | wardrobe | `openWardrobeList`, `openWardrobe`, `wardTarget` |
| `js/outings.js` | ball on a string | `strChance`, `openString`, `strTick`, `finishString` |
| `js/outings.js` | neighbours | `NEIGHBOURS`, `openNeighbours`, `startPlaydate`, `pdTick`, `finishPlaydate` |
| `js/outings.js` | bath | `bath` (in-memory bath state), `BATH_TOOLS`, `BATH_PLANS`, `bathDone`, `bathNext`, `bathHint`, `openBath`, `bathTap`, `drawBath`, `bathFx`, `finishBath` |
| `js/walk3d.js` | 3D walk | `WALK_MAP` (nodes, edges, home, park), `WALK_SPEED`, `WALK_HOME_R`, `WALK_SNAP`, `WALK_CAT`, `WALK_TOD`, `walk3` (the live walk, never saved), `walkGraph`, `walkDij`, `walkSnap`, `walkRoute`, `walkHomeDist`, `walkHomeWay`, `walkScene`, `walkCat`, `walkMapSVG`, `openWalk3`, `walkTap`, `walkFrame`, `walkResize`, `finishWalk3` |
| `js/save-file.js` | save to a file | `saveBlob`, `saveToFile`, `showSaveCode`, `parseSave`, `loadFromText`, `openSaveMenu` |
| `js/boot.js` | boot | `boot`, `start`, the `window.__stray` test hook |

How the layers fit:

- Game logic works in old iso floor coordinates `(x, y)`. `toUV` turns them into floor units `(U, V)`, and `WX(x, y, h)` turns them into a 3D point at `U/100, h/100, V/100` (`S3 = 100`). Keep new logic in `(x, y)` and let `WX` place it.
- Saved state is only `state`. Actors (`mom`, `mom.kits`, `mom.hh`) and everything in `R3` are visual and never saved.
- `tick` runs every frame: the mother's step queue, `updateKits`, `updateHH`, then `r3Frame` (draws, then moves name tags, needs bubble and ring). While a 3D walk is on (`walk3`), it runs only `musicTick` and `walkFrame`, which draws the walk scene with the same renderer `R3.rd`.
- `render` rebuilds the HTML HUD and calls `r3Sync`, which rebuilds the 3D room only when `roomKey` changes. Set `R3.key=''` to force a rebuild.
- Actors: `mom` (kid -1, id `mom`), kittens `mom.kits[i]` (kid i, id `k<i>`), household cats `mom.hh[i]` (hid i, kid 100+i, id `h<i>`). `actorList`, `actorId`, `actorById`, `actorScale`, `petRec(a)` (the saved record behind an actor) handle all three.
- Steps: an actor's `queue` holds `walk`, `wait`, `jump`, `chase`, `catch` and `fn` steps. `withActor(a, fn)` points `anim` at another actor so `enqueue`, `trick` and `sceneCommand` act on it.
- Outings, the vet, the mini-games and the wardrobe act on the selected animal through `subView()`: a Proxy that makes a kitten or household cat look like `state`. `startOut(a, id)` sets `subj`, and `closeModal` clears it.

## State and saves

- Save key: `stray-to-stay-v1` in localStorage. `save()` runs after almost every action.
- `newState()` is the full shape. Main parts:
  - Main cat: `name`, `fur`, `look`, `stats {food, water, fun, clean, bond}`, `health`, `vaccinated`, `sick`, `spayed`, `pregnant {since}`, `litters`, `cooldown`, `lifespan` (300-400 days, rolled once), `bornDay` (default `null`; the birth day of a kept cat that took over), `sex` (default `'f'`).
  - Pending deaths: `deaths []` (default empty), one `{name, age, main}` record per death not answered yet; `heir: true` once the main cat's grave choice is done and the new main cat is still to be picked.
  - Day: `day`, `ap`/`apMax` (energy, 5), `dayBond`, `dayPlay`.
  - Money and stock: `money`, `pantry` (meals in the kitchen), `inv {milk, food (legacy, moved to pantry), toys (feather wand 0/1), treats}`, `toys` (bought toy ids), `bed` (0-2), `litterLvl` (0-2), `post`, `kittenBed`.
  - Kittens: `litter {kittens[{name, fur, sex, look, st, decision, vaccinated}], born, clean, social, health, momCare, named, raised}`. Kitten health is shared: `litter.health`.
  - Household cats: `household[{name, fur, sex, look, born, lifespan, vaccinated, spayed, st {food, water, fun, clean, bond, health}}]`.
  - Room: `layout` (id → [U, V, quarter turns]), `roomSize` (index into `ROOM_SIZES`).
  - Goals and events: `missions` (id → day done), `counts` (bump counters, `streak`, `bestStreak`), `event {kind, who, day}`, `hints {kit}`.
  - Clothes: `clothes {small:[], medium:[], large:[]}`, the outfit kinds bought in each size. Every cat of that size can wear them.
  - Other: `friends`, `catches`, `giftThanks`, `sound` (false = muted), `music` (true = on, default false), `log` (journal, max 120), `phase` (`intro`, `home`, `over`), `intro` (intro page 0-2).
- `migrate(st)` fills every missing top-level field from `newState()`, then repairs kittens (`fixKitten`) and household cats (`fixHH`). It makes sure all three `clothes` arrays exist, then adds every outfit a cat already wears to `clothes[<that cat's size>]`, so an old save keeps every outfit and nothing comes off on load. It runs on boot and on every loaded file.
- Rule for new fields: add them to `newState()` (or the `fix*` helper for nested records) with a default, and read them with a fallback. Never rename or remove a field. The user's real save is past day 17 and must keep loading.
- File format (💾 button, `saveBlob`): `{"game":"stray-to-stay","version":1,"savedAt":"<ISO>","state":{...}}`, named `stray-to-stay-<name>-day<N>.json`. `parseSave` also accepts a bare state object. Load by file picker, paste code, or drag and drop a `.json` file.

## Features: rules, numbers and how to verify

"Verify" steps assume a local server and your own browser pane. Read numbers in the needs bubble (shown above the selected animal) or with `__stray.state` in the console.

### Day, energy, needs and health
- 5 energy a day (`apMax`). Most actions cost 1. Pet, treat, kitten water and kitchen/shop visits are free. Work costs 2.
- Ages: 5 days = 1 month (`ageMonths`). Stages: baby under 2 months, kitten 2-5, young 6-11, adult 12+ (`STAGES` scale .52/.7/.88/1).
- Nightly decay in `endDay`: food -35/-30/-27/-25 by stage (+10 pregnant, +8 nursing), water -28, fun -16 (baby -10, +4 with post, +3/+6 with bed upgrades), clean -12/-8/-4 by litter box level, trust -1 if you bonded today, else -5.
- Health per night: food or water under 20 is -12 each (under 40 is -4), clean under 25 is -4, fun under 20 is -2, food and water both 50+ is +6, clean and fun both 40+ is +2, sick is -7, bed upgrade +3/+6.
- Sickness: unvaccinated non-baby has 8% a night. Health 0 is `gameOver` (rescue group rehomes her; "Start over").
- Verify: note the needs, tap the bed, Sleep now. Next morning the numbers match the formulas and the calendar shows the next day.

### Daily care (main cat)
- In-room taps (`itemTap`): food bowl (bottle for babies, 1 meal for others, food +45/+40), water bowl (+50), litter house (clean +30), bed (sleep or nap), kitchen.
- Ring Care tab: pet, feed, water, cuddle (trust +8, or +4 when trust is under 20), brush (clean +25), treat (food +8, trust +5), feather (needs the wand; fun +22).
- `playBonus`: tricks, pets and floor taps give +2 fun, up to +10 a day.
- Each care action plays a cue in `cueFor` (pour, kibble, arms hug, brush, scoop).
- Verify: tap each piece and each Care button. Energy drops by the cost, the number rises, and the cue animation plays.

### Shop and kitchen
- Shop (`openShop`, the shop sign in the room or the kitchen): milk 5 (1 bottle, babies only), tin 10 (3 meals), bag 30 (10), sack 75 (30), treats 6 (3), feather wand 15, toys 8-20 each (`TOYS`), bed 40 then 90, litter box 35 then 120, scratching post 30, kitten nest basket 45.
- Clothes section: one row per design with Small, Medium and Large buttons (`data-do="cl_<kind>_<size>"`). Prices (`OUTFIT_PRICE`), the same in every size: bow 10, bandana 12, party hat 12, sweater 18, striped shirt 18, dress 20, star pyjamas 22, flower dress 25. An owned size shows "✓" and is disabled. Buying adds the kind to `clothes[size]` and writes a journal line.
- The kitchen model shows up to 4 sacks and 4 milk bottles, or "empty".
- Verify: buy each item. Coins drop, the HUD counts change, and bought furniture appears in the room.

### Litter house door
- `pottySteps`: the cat walks in, `anim.hidden` and `doorClosed` hide her, the leaves slide shut (`r3Frame`), scrape sound, then she comes out. It also runs after you scoop.
- Verify: wait for an idle potty trip, or scoop. The door closes while she is inside.

### Bed and the day cycle
- No sleep button. Tapping the bed with energy left asks "Sleep now" or "Just a nap". With 0 energy it sleeps at once (`goToSleep` → `endDay` → `morning`).
- The window sky and light follow the energy left: blue, then sunset, then night.
- Verify: tap the bed at 5 energy (the prompt shows) and at 0 energy (sleeps at once). The night overlay fades and "Good morning! Day N." shows.

### Toys
- Six toys in `TOYS`, each with its own `toySteps` scene (teddy shake, fish flop, giraffe topple, crinkle ball chase, mouse carried to bed, spring boing). Tap a toy to play: +2 fun a tap while `dayPlay` is under 16 (shared with `playBonus`). The cat also picks toys on her own.
- Verify: buy a toy, tap it. The cat runs over and the toy animates.

### Tricks (commands)
- Ring Tricks tab (`TRICKS`): come, run, jump, sit and purr, pounce, roll over, stretch, chase tail, meow, throw ball. Run, jump and ball wait for a floor tap (`pend`, hint text). A plain floor tap means "come".
- Every trick counts toward the "Ask for 5 tricks" goal.
- Verify: select each animal and try each trick. Run, jump and ball show the hint, then act at the tapped spot.

### Activities and their room objects
- Front door bubble: walk, neighbours. Phone and calendar bubble: vet, work. Lamp: chase the light. Toy basket: ball on a string. Wardrobe: dress-up list. Shop sign: shop. The ring's Out tab has the same outings for the selected animal, plus Bath (Out tab only, no room object).
- Work: 2 energy, +25 coins.
- Verify: tap each object. The bubble names the selected animal and opens the activity.

### Mini-games
- Chase the light (`openLaser`): 10 s, tap the red dot. The dot moves every 1.3 s (baby), .95 s (kitten) or .8 s. Fun +12 +4 per catch, max 45 (stop early: 2 per catch, max 10).
- Ball on a string (`openString`): 30 s, move the pointer to swing the ball. Catch chance `min(.85, .25 + trust/400 + .02*catches)`. Fun +10 +5 per catch, max 45. `catches` feeds the "10 catches" goal.
- Verify: play both to the end and once with stop early. The result pop-up shows catches and fun, and energy drops by 1.

### Walk
- The `walk` action picks the walk from `stageOf(subView())`. Babies (under 2 months) keep the 2D pop-up `openWalk`: a random place from 8 `WALK_PLACES` and random weather from 7 `WEATHER` types, with random traffic and passers-by, 6.5-10 s, riding in the jacket. Result: fun +25 and trust +5. Rain is fun +15 and clean -8. Snow is fun +22 and clean -5. It counts toward "Go for 3 walks" at the start, as before.
- Everyone else (the mother, kittens 2 months or older, household cats) gets the 3D walk (`openWalk3`, `js/walk3d.js`), from the front door bubble or the ring's Out tab. It has its own scene and camera, drawn with `R3.rd`. `#game.walking` hides the room HUD; room taps, wheel and pinch do nothing to the room; a resize updates the walk camera. The room camera is untouched, so the zoom and pan come back as they were.
- The neighbourhood is the coded `WALK_MAP` (metres; x east, z south): roads with footpaths, dirt paths through the park, houses, trees, street lamps and the home house behind the `home` node, a dead end. 8 junctions of 3 or more edges. The farthest corner is 245 m from home; `WALK_SPEED` is 1.6 m/s, so about 2.5 minutes each way.
- Steering: a tap picks the nearest point on any road or path within `WALK_SNAP` (5.5 m), or home when it hits the home house; anything else does nothing. She walks there along the shortest route over the edges (`walkRoute`), trotting while she moves, and `SFX.patter()` plays. A new tap replaces the target. The camera follows from behind and above (a wider view on tall screens).
- HUD `#walkHud`: the mini map `#walkMap` (SVG, dirt paths dashed brown, a house mark for home, an orange dot for the cat; 180 px wide, 120 px at 640 px or less) in the top-right corner, `#walkDist` ("Home: N m", along the roads, rounded to 10), and `#walkHomeBtn` at the bottom. "Head home" turns on, until the walk ends, the route home on the map and a yellow arrow by the cat pointing at the next corner on that route. It never moves her.
- Time of day, fixed at the start from `t = ap/apMax`: morning over .9, noon over .66, evening over .33, else night (5 energy morning, 4 noon, 3 or 2 evening, 1 night). Each has its own sky, light and lamps (`WALK_TOD`), stored as `walk3.tod`.
- Nothing changes in `state` until she is home: no energy, no goal count, no journal (`doAction` skips `bump` when the run returns `'walk3'`). The walk ends only when she reaches home after being more than `WALK_HOME_R` (10 m) away. Then `finishWalk3`: fun +25, trust +5, `dayBond++`, energy -1, one gentle journal line naming the cat and the time of day, `SFX.chirp()`, `bump('walk')`, and the "Home again" pop-up. There is no cancel button; a reload lands in the room with the save as it was before the walk.
- Verify: with an adult save, start a walk from the Out tab and from the front door. The HUD swaps, the save is unchanged. Tap the road ahead: she walks there and the distance rises. Tap the grass far from a road: nothing. Press Head home: the map route and arrow show. Walk back and tap the home house: "Home again", energy -1, fun +25, trust +5, one journal line. Back inside, the room has the same zoom. Start at 5, 4, 3 and 1 energy for the four skies. Check at 375x812. With a baby save, the 2D jacket walk opens.

### Bath
- Ring Out tab → 🛁 Bath (`openBath`), for the mother, kittens from 1 month (younger: greyed out, "from 1 month") and household cats. Costs 1 energy, taken at the end like the walk; greyed out with 0 energy. A locked pop-up (`#bathStage`): Escape does not close it, "Carry back" is the only way out.
- Six tools, tap in any order, any number of times: Water (wet, counts once), Soap and Shampoo (count once each, only on wet fur), Dryer (dry, unwraps), Towel (wraps), Carry back. Each has a gentle animation and a code-made sound (`pourWater`, `pop`, `whoosh`, `swish`), and every third tap a heart and a purr. Nothing is saved but the result.
- Bands from the clean value when the bath opens: 70+ "quite clean" (water, dry, towel), 40-69 "a bit grubby" (water, soap, dry, towel), under 40 "dirty" (water, soap, shampoo, dry, towel). The first unfinished step glows (`suggest`) and `#bathHint` explains it; when all are done, Carry back glows. Dry counts as done when the cat is dry after water; towel when wrapped.
- Result: clean +10 water, +15 soap, +15 shampoo (each only if it counted; up to +40), trust +3 every time, coins 10 (dirty), 6 (grubby) or 2 (quite clean) for a good bath (every step done at carry-back), else 0. Journal line, then the "Bath time" pop-up with "Clean +N, trust +3, coins +N."
- Verify: from clean 40, tap water, soap, dry, towel, carry: clean 65, trust +3, coins +6, energy -1. Water, soap, carry: clean 65, coins +0. Bathe a kitten and a household cat: only its own numbers change.

### Neighbours
- Three `NEIGHBOURS` (Duchess, Rocket, Noodle). A playdate runs 7.6 s: race, jump the flowerpot, then a harmless tumble (55%) or a pounce game, then purring side by side.
- Result: fun +20, trust +3, friendship +3.
- Verify: visit each neighbour. The neighbour's coat differs from your cat's (`nbFur`).

### Vet
- `openVet` acts on the selected animal and costs 1 energy. Check-up 40 (health +30, cures sickness). Vaccine 30 (from 2 months). Spay/Neuter 80 (from 6 months; not while pregnant or nursing; health +10, no more litters).
- Verify: open the vet for the mother, a kitten and a household cat. Prices and greyed-out rows follow the rules, and a boy shows "Neuter".

### Wardrobe
- Collar colour (`WEAR_COLORS`) and neck tag (`TAG_SHAPES` with a colour) are free. Outfits (`OUTFITS` with a free colour) are bought at the corner shop per design and size. Saved as `look` on each animal and drawn in 3D by `dressCat` and in 2D by `wear`.
- 8 designs, all code-made: sweater, dress, bandana, bow, party hat, striped shirt, star pyjamas, flower dress. The last three are body outfits drawn with `band`/`ctex` in 3D.
- Sizes by age (`catSize`): Small up to 5 months (baby and kitten), Medium 6-11 months (young), Large 12 months and up (adult). Kittens are always Small before the 3-month choice.
- The Outfit row shows every design. One not owned in the cat's size is disabled with 🔒, and its handler does nothing. A line under it names the size and points to the corner shop.
- Outgrowing: in `endDay`, right after `s.day++`, a cat whose outfit is not owned in its new size has `look.outfit` set to `null` and a journal line ("Mittens has outgrown her sweater."). Collar, tag, smaller sizes, needs and coins stay as they are.
- Verify: buy a design in Large and dress the mother in it; a Small-only design is locked for her. Dress a 3-month household cat in a Small design. Put a Medium-only outfit on a day-55 mother and sleep: it comes off. The 3D model updates at the right size, and the choice survives a reload.

### Pregnancy, birth, naming, gender and coats
- Pregnancy check each night: adult, not spayed, no litter or pregnancy, `cooldown` 0, trust 50+, then 25%. `GESTATION` is 10 days. The journal warns at 5 days and 1 day left.
- `birth`: 2-5 kittens, random sex (50/50), coats from a shuffled `FURS` list so no two match, names from `KITTEN_NAMES` avoiding names in use. The naming pop-up is locked until every kitten has a name (14 letters max).
- Verify: set `pregnant={since: day-10}` on an adult (see Test saves), then sleep. The naming pop-up shows each kitten's sex and coat.

### Mother's care and kitten growth
- `momRound` (about every 40 s): nurse (kitten food +8), groom, play, teach (kittens follow her in a line). Each round adds litter health or social +2, up to 4 a day (`momCare`).
- Kittens sleep in the nest for the first month, then wander. They feed on milk until 2 months (`kitFeedsOnMilk`), then on kitchen meals. Treats from 1 month. "Hold all" (handle the kittens) from day 2.
- Kitten care (`kitAct`): pet is free (+2 trust, 5 times a day). Water is free. Milk is food +45 and water +20. Food is +40. Play is fun +25. Cuddle is trust +8. Brush is clean +30. Treat is food +8 and trust +5.
- Nightly: kitten food -22 (+15 back while nursing a fed mother), water -10 (-22 after 2 months), fun -15, clean -10, trust -2. The nest gets dirty (-22, or -12 with the basket). Litter health drops if the mother is hungry or the nest is dirty. At litter health 15 or below, a night vet visit costs 40 and resets it to 60.
- Kitten size grows from .16 to .46 over 15 days (`updateKits`).
- Verify: with a litter, watch a mother round, then care for one kitten through the ring and check only its numbers change.

### The 3-month choice and household cats
- At 15 days (`KITTEN_DECIDE`) `openAdoption` asks per kitten: sell (price `kitPrice`: 20-60 from litter health and social, plus trust/10), gift (friendship +15, and a thank-you parcel later at 50% a night: 3 treats and +2 friendship), or keep (up to 3 household cats in total). Then `cooldown` is 12 days.
- Kept kittens become household cats with their own needs and health. They walk the room, nap, eat, drink, play with toys and visit the windowsill (`hhPlan`). They get the full ring (`hhAct`: pet, feed, water, play, cuddle, brush, treat) plus tricks and outings.
- Nightly for each: food -14, water -18, fun -12, clean -8, trust -1. Health +4 when food and water are both 40+, -5 when either is under 20, never below 25. Upkeep is 3 coins a night each.
- Verify: load a day-15 litter save and sleep. Keep two kittens. They appear in the room, get chips on the sign, and their numbers change only through their own ring.
- New family: a household cat's Care ring has an eighth button, 💌 New family, always enabled, showing its price. It costs no energy and opens a pop-up (`openSellHH`) with the cat's portrait, name and price, "Keep <name>" (just closes) and "Sell for <price>". Selling adds the coins, removes the cat from `household` (so upkeep stops and a place opens for a later litter), writes "<name> goes to a new family. <price> coins, and a promise of photos." to the journal, rebuilds the household actors (`mom.hh=[]`) and selects the main cat. The other cats keep everything, but their ids shift (`h1` becomes `h0`).
- Price (`hhPrice`): `15 + 20*health/100 + 15*trust/100`, +5 under 12 months (kitten or young), +5 for a calico, tortie, silver or white coat, +5 vaccinated, +5 spayed or neutered, rounded and kept between 20 and 60. No new saved fields.
- The main cat and kittens before the 3-month choice cannot be sold: their rings have no New family button.
- Verify: seed two household cats (health 80, trust 40, tabby, vaccinated, spayed, adult): the button shows 47 coins. Keep closes with nothing changed; Sell adds 47 coins, leaves one chip and "🏠 1 at home", and that night costs 3 coins of upkeep.

### Old age
- Every main cat and kept cat has a `lifespan` of 300 to 400 days (`rollLife`), saved and never re-rolled. New games get it in `newState`, kept cats in `fixHH`, old saves in `migrate`. A cat already at or past the rolled number gets age + 10 (`graceLife`). Kittens in a litter have none.
- Age in days: the main cat is `state.day`, or `state.day - bornDay` after a kept cat took over (`mainAge`); a kept cat is `state.day - born`. With `bornDay` set, the main cat's stage, size and age text read `day - bornDay - 4` (`ageDay`), like `hhStage`.
- Each night, right after `s.day++`, `oldAgeNight` removes every kept cat at or past its lifespan and queues a record in `deaths` (its last 3 coins of upkeep are already paid). The main cat dies at or past her lifespan after the health-0 `gameOver` check, but not while pregnant or with a litter: then she waits until the first night after the 3-month choice.
- `openDeath` shows the oldest record as a locked pop-up: the cat passed away peacefully in their sleep, of old age, and was very loved; "Dig a grave" (journal: name and `ageText` age) or "Throw it away" (journal: a short goodbye). Neither changes coins, needs or the room. It waits while the naming pop-up or the 3-month choice is open; those call it when they close. `boot` and file loading reopen it.
- The main cat's death, after the choice: with kept cats, `openHeir` lists each by name plus "Start over". `promote` moves the cat's name, fur, sex, look, vaccinated, spayed, sick, needs, health, lifespan and `born` (into `bornDay`) to the top level, sets `pregnant` null and `litters`/`cooldown` 0, and keeps everything else. With no kept cats, a "Thank you" pop-up sets `phase:'over'` and offers only "Start over".
- A boy main cat: `subjMale` is true for him when no kitten or kept cat is selected; the pregnancy check skips him; the vet shows "Neuter". Death pop-ups and journal lines about another cat avoid he/she or pass `own` to `log`.
- Verify: seed a kept cat with `born: 1, lifespan: 61` on day 61 and sleep: the pop-up names it. Seed `day: 399, lifespan: 400` with kept cats and sleep: grave, then pick a new main cat. Reload while a pop-up is open: it shows again.

### Name tags, chips and selection
- Every animal has a name tag above its head (`updateTags`), pushed apart when they overlap. The selected one is highlighted and stands on a glowing ring. Hover shows a pointer and lightens the tag.
- With 2 or more animals, the status sign shows a chip per animal (`petChips`). Clicking a chip selects that animal and opens its ring.
- `pick` prefers a kitten over a bigger cat when both are under the pointer. Each cat has an invisible hit sphere (kitten-sized cats .78 of their size, grown cats .5) so taps land easily.
- A one-time hint ("Tap a kitten, or its name on the sign…") shows while there are kittens, until the first kitten is selected (`state.hints.kit`).
- Verify: with kittens, tap a chip and tap a kitten. The hint goes away for good, and the ring opens on the right animal.

### Build mode and room sizes
- 🛠️ tool: tap a piece or toy, then tap the floor to move it; ↻ turns a quarter. "Default places" resets. Sizes in `ROOM_SIZES`: 460 Cosy, 540 Comfy (150 coins), 620 Big (300), 720 Grand (500).
- `DEF_LAYOUT` is spread for the 460 Cosy floor: every piece and toy sits inside `[30, 436]`, at least 80 units from the others, off the doormat (U 260-320, V under 50), clear of the windowsill (U 168-228) and away from the phone (V 162 on the left wall). New games and "Default places" both use it. Old saves keep their moved pieces exactly.
- The window (U 190), door and doormat (U 290), picture (V 278) and phone (V 162) stay at fixed spots on the walls at every size. Wander and activity spots (`randomFloor`, the `zoom` run, kitten wandering, household cat spawn, the mother's `teach` walk) scale with `FL/340`.
- Verify: move and turn the bed, grow the room, reload. The layout and size persist and the camera refits.

### Missions
- 16 `MISSIONS`, easy to hard, with rewards in coins, treats or a toy. The first 5 open goals show in a collapsible list (open by default above 640 px wide). Done goals log, toast and play a sparkle.
- Verify: feed once. "Fill a food bowl" completes and pays 10 coins.

### Surprises (random events)
- 45% each morning (`maybeEvent`): storm, cold, fleas, mouse, parcel (mouse and parcel twice as likely), plus "stuck" when a kitten is 1 month or older. The banner has one clear help button. Storm, cold and fleas cost 1 energy.
- Ignored events fade at night with a small cost (`eventNight`). A parcel left unopened still gives 1 treat.
- Verify: set `state.event={kind:'mouse',who:-1,day:state.day}`, call `__stray.render()`, then tap the banner button. The cat chases the mouse out of the door.

### Sounds
- Recorded CC0 files in `assets/sounds/`, loaded with fetch + `decodeAudioData` on the first sound. `SAMP` maps each `SFX` name to its files; one is picked at random, meows at a slightly random pitch. Until they load, or if a file fails or the browser cannot read OGG, the code-made Web Audio sound plays instead.
- Meows by age (`mew`, `meow`, `meowAdult` through `SFX.voice`), `trill` when you tap the mother, `purr(ms)` loops the purr file with a fade (the sleepy purr while she sleeps or for a kitten), kitten squeaks (`kits`), crunch, litter scrape, and UI clicks. Random voices every 20-60 s. No recorded lapping or hiss was found, so `slurp` and the other effects stay code-made.
- The 🔊 tool mutes everything (`state.sound=false`).
- Music: 🎵 tool, off by default (`state.music`). "Apple Cider" by day, "Happy Lullaby" when energy is at a third or less, or while she sleeps. Volume 0.16, slow fades (`musicTick`, run in `tick`). Browsers start it only after a tap.
- Verify: `Object.keys(__stray.BUF).length` is 18 after the first tap. Turn 🎵 on: `__stray.MUS.el.day` plays; set `__stray.state.ap=1` and the night track fades in.

### Models and fallback
- `loadModels` loads `assets/models/cat.glb` and the `FURN` pieces after the 3D room starts. The room shows the coded cat and furniture first, then swaps each piece in as it loads (`R3.key=''`). If a file fails, the coded version stays.
- The model cat is "Cartoon Cat" by PolyOne Studio, CC-BY 4.0. The credit line ("Cartoon Cat by PolyOne Studio (sketchfab.com/polyone), CC-BY 4.0") must stay visible: `CREDIT` shows it on the intro page and in the save menu. `cat.glb` (skin and skeleton, 29 `Cat_*` bones, no clips) loads first, then its texture `cat.jpg` (1024 px); the model is used only when both load.
- The whole head is skinned to the `Cat_Neck` bone; `Cat_Head` only carries the ears. So head turns, the head anchor for hats and collars, and the kitten's bigger head (x1.22) all use Neck.
- Every move is coded in `poseGLB`: idle (breathing, a slow look, ear flicks), a trot for walk, a gallop for run, munching, and the poses in `GPOSE` (sit, groom, sleep, lie, scratch, pounce, stretch, roll over, leap). `shut` closes the eyes (sleep, groom, stretch, and a random blink): the shader paints fur and a curved line over the two eye areas of the texture.
- Coats: `coatMat` repaints the grey-brown fur of the texture in a shader and keeps the face, nose, inner ears and pads. Cream areas take the coat's belly colour. Tabby stripes and calico or tortie patches come from the model position. Black cats get dark paws; tuxedo cats get a white bib.
- Hats, bows, collars, tags and outfits are the coded ones, hung on the head (Neck) and body (Spine1) bones. The model's collar is a flat ring, because its neck is straight below the head.
- Verify: rename `assets/` and reload. The coded cat and furniture show with no console errors. Rename it back.
- Verify: by ear in a real browser (tap the cat, then mute with 🔊 and tap again). In the pane you can only check that no errors appear.

### Journal and chapters
- 📖 tool opens the journal drawer (hidden by default, last 60 entries, colour by kind). The cat's name (`#hTitle`) and chapter (`#hChapter`, from `chapterOf`) sit at the top of the status sign `#hudStatus`; `render` fills them. There is no page header.
- Verify: open and close the journal after an action. The newest entry is on top.

### Camera and zoom
- `fitCam` frames the whole room inside the HUD gaps. On screens narrower than 600 px it measures the status sign and goals list. It is unchanged by the bigger rooms; at zoom 1 the cats look about a quarter smaller than in the old 340 room.
- Zoom and pan move only the camera (`R3.zoom` clamped .4-1.15, `R3.pan` limited). Wheel zooms toward the cursor; two-finger pinch zooms on touch. 🔍 resets and shows only when the view has moved. Ctrl+wheel and Safari gesture events are blocked so the page and pop-ups never scale.
- Verify: wheel in and out to both limits, open a pop-up while zoomed (normal size), then press 🔍.

### Phone layout
- The room fills the browser window on every screen: `#game` is `position:fixed; inset:0` and `.stage` is `position:absolute; inset:0`, with no page padding, border or height clamp. The page does not scroll while the room shows.
- Media queries at 640 px: tools on a top row, status sign below it (name only, the chapter is hidden), goals and event banner at the bottom, edit bar full width, goals hidden while editing.
- Verify at 375x812: nothing overlaps the sign, the room fits between the HUD pieces, and the ring and needs bubble stay on screen.

### No-WebGL fallback
- `r3Init` shows `#no3d` with a friendly message if three.js fails to load or WebGL is missing. The save is untouched.
- Verify: block `three.min.js` and `cdnjs.cloudflare.com` (or use a browser with WebGL off) and reload. The message shows and no errors loop.

### Missing shared file
- If `shared/helpers.js` fails to load, `start()` shows `#no3d` with "The game could not load" and a gentle line, then stops before `boot()`: no load, save or game loop, so the save is untouched. `modals.js`, `render.js`, `selection.js` and `goals-events.js` each throw one `ReferenceError` while loading (4 in all); nothing repeats after that.
- Verify: block `shared/helpers.js` in DevTools and reload with a save. The message shows and no new errors appear. Unblock and reload: the same cat and day are back.

## Test saves and the `__stray` hook

On localhost only, `start()` exposes `window.__stray` (state getter, `R3`, `mom`, `withActor`, `trick`, `openRing`, `actorList`, `selectActor`, `fitCam`, `render`, `kick`, `GLB`, `BUF`, `MUS`, `SFX`, `walk3` (a getter for the live 3D walk or null), `WALK_MAP`, `WALK_SPEED`). It is gated by hostname, so it stays in the committed file. Keep any other test code out of commits.

Make a test save from the console:

```js
const s = __stray.state;        // edit fields, e.g.
s.day = 61; s.stats.bond = 60;  // adult, ready for kittens
s.pregnant = {since: s.day - 10};
localStorage.setItem('stray-to-stay-v1', JSON.stringify(s)); location.reload();
```

For the 3-month choice, take a save with a litter, set `s.litter.born = s.day - 15` and sleep. For an old-save check, delete newer fields (`household[].st`, `layout`, `missions`, `counts`, `hints`) before saving and reloading; `migrate` must refill them.

If the browser pane is hidden, it never fires `requestAnimationFrame`, so nothing moves or redraws. Replace it before testing: `window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 16)`, then `__stray.kick()`.

## Browser tests

Playwright tests in `tests/`, each run at desktop and phone size (`npx playwright test games/cat/`):

- `smoke.spec.js`: a fresh game through the intro, an old day-17 save loading, the split `js/` files and `shared/helpers.js` loading with the test hook, a name with `<`, `>`, `&` and `"` showing as plain text, and the friendly message (save untouched, no repeating errors) when `shared/helpers.js` is blocked.
- `room.spec.js`: the room sizes, the full-window room, the default furniture places, an old save's room and growing the room.
- `care.spec.js`: food bowl, water bowl and litter house taps; pet, cuddle and brush from the Care ring.
- `night.spec.js`: the "Bedtime?" prompt and "Just a nap"; a bed tap at 0 energy and the next morning's needs and health against the `endDay` formulas.
- `shop.spec.js`: buying a tin, treats and the cosy bed at the shop sign; "Fill her bowl" in the kitchen.
- `wardrobe.spec.js`: buying a Large sweater and wearing it with a colour; a Small-only outfit locked for an adult and worn by a 3-month household cat; outgrowing a Medium outfit at night; an old save without `clothes` keeping every worn outfit.
- `kittens.spec.js`: birth with 2 and with 5 kittens, unique coats and the locked naming pop-up; the 3-month choice (sell, gift, keep); a household cats' night (decay, the health floor of 25, 3 coins upkeep each); a new family for a household cat (the 47-coin button, Keep, Sell, the journal line and the chips); one cat's upkeep after a sale; no New family button for the main cat, the 20 and 60 price limits, and an old record without `st` selling.
- `old-age.spec.js`: a kept cat's death with each choice, a kept cat short of its lifespan, the main cat's death with no kept cats (ending, start over), a kept boy taking over (fields, vet "Neuter", no pregnancy), start over from the choice, no death while raising kittens, two deaths in one night, a death with the 3-month choice, a reload with an open pop-up, and old saves getting lifespans with the 10-day grace.
- `bath.spec.js`: the Out-tab bath for each band (the glowing tool after each tap, clean, trust, coins and energy), a poor bath, soap on dry fur, Escape, the tools fitting at phone size, no energy, a kitten under and over 1 month, and a household cat.
- `walk.spec.js`: the 3D walk from the Out tab (HUD, mini map size, save unchanged); walking away, tapping the home house and the reward given once; a reload mid-walk leaving the save as it was; a baby's 2D jacket walk; the `WALK_MAP` rules (a dirt path, 3+ junctions, 120-180 s to the far end); the night sky at 1 energy.
- `surprises.spec.js`: the mouse surprise banner; the first goal paying 10 coins. One test is marked `test.fail()`: the sign shows the old coins right after a goal pays out (see Known gaps).

`helpers.js` holds the shared parts: `watchErrors`, `seed` (writes a save once), `fixRandom`, `saved`, `open` (loads the page and waits for the 3D room; it passes requests on 4 at a time and retries reset connections, because `python3 -m http.server` resets some when the room loads all its files at once), `tapItem` (projects a piece of furniture from `__stray.R3.items` to the screen and clicks it on the canvas), `openCareRing` (waits until the cat is between activities, because the ring follows her while she walks, then opens her ring on the Care tab), `adultSave` (a day-61 adult with every goal done, so rewards do not change coins) and `adultNight` (the nightly formulas).

- Randomness: `fixRandom(page, value)` replaces `Math.random` before the game loads. The default is 0.99, so no `chance()` roll fires (no sickness, pregnancy, flavour event or surprise). The birth test uses 0 for 2 kittens and 0.99 for 5.
- The hook: tests use `window.__stray` only to find 3D objects (`R3`, `T3`), to open a lone cat's ring (`selectActor`, `openRing` on `mom`; with 2 or more animals, click the chip), to read `state`, and to read whether `mom` is between activities. They never change state through it; every test starts from a seeded save and acts through the real page.

## End-to-end check

Serve the repo root with the `stray-to-stay` entry in `.claude/launch.json` (port 8770) and open http://localhost:8770/games/cat/. Run each block at desktop size, then again at 375x812. Done means every line passes with no console errors. Lines 1, 2, 3 (food, water, litter, pet, cuddle, brush), 5, 6 (birth, naming, the choice) and 7 (the night of decay) and parts of 4 (shop, kitchen) and 8 (the mouse, the first goal) also have browser tests (see Browser tests).

1. Fresh game: clear the save key, reload, go through the 3 intro pages, name the cat. The room shows with her name tag and 5 energy.
2. Old save: load a day-17 save without the newer fields. It migrates and plays.
3. Care: every room object and every Care button for the mother (see the features above).
4. Shop, kitchen, toys, tricks, all outings, both mini-games, walk, neighbours, bath, vet, wardrobe.
5. Sleep with and without energy. The next morning's numbers follow the formulas.
6. Pregnancy → birth → naming → kitten care, mother rounds → 3-month choice with one sell, one gift, one keep.
7. Household cat: ring care, vet, a mini-game, windowsill visit, a night of decay with 3 coins of upkeep, and selling one to a new family.
8. Each surprise kind, build mode and room growth, missions paying out.
9. Zoom limits, pinch, reset view, a pop-up while zoomed.
10. Save to a file and load it back. Then mute, journal, full screen.

## Decisions the user made

- Game time: 5 days = 1 month. The kitten choice comes at 3 months of game time (15 days).
- Gifting a kitten gives friendship points and a later thank-you, not a price. Selling shows a price.
- Play-fighting with neighbours' cats is harmless; nobody gets hurt.
- Real models and recorded sounds (asked for in December 2026), with the code-made cat, furniture and sounds kept as the fallback. Music is off until the player turns it on. Everything is CC0 except the cat.
- The cat is the cute PolyOne Studio "Cartoon Cat" (CC-BY 4.0, with its credit line in the game). The user's children found the earlier Quaternius cat ugly, so it was removed.
- The bed replaces the sleep button. The "sleep now?" prompt appears only when energy is left.
- Food is bought in bulk at the shop and stored in the kitchen; feeding uses kitchen stock.
- Collars, tags and colours are free. Outfits are bought at the corner shop per design and size (Small/Medium/Large by age), once for every cat of that size (issue #19).
- The game is full 3D (three.js r128, bundled) with needs, status, goals, journal and activities inside the room. The needs show numbers, not bars.
- Furniture moves by tap-then-tap, not by dragging.
- Kept cats live in the room with the full ring. Their needs drop gently each night, health never goes below 25, and each costs 3 coins a night.
- Zoom changes only the camera; the page and pop-ups never scale.
- Within one litter, no two kittens share a coat. Old saves with repeats stay as they are.
- Old saves must always load: same key, additive fields only.
- Every cat dies of old age at 300 to 400 days, in a gentle pop-up. The player picks "Dig a grave" or "Throw it away" (the author's wording, kept); the grave is a journal entry only, nothing in the room (issue #18).
- When the main cat dies, the player picks a kept cat as the new main cat or starts over. With no kept cats, the game ends with "Start over".
- The user approved the old-age wording (made a little gentler), the age shown at death (about 5 to 6.7 years, from 300 to 400 days at 5 days a month), and old saves past the lifespan getting only 10 more days (December 2026).
- Walks are a 3D stroll round a small coded neighbourhood with a mini map and a "Head home" marker, for cats 2 months or older; babies keep the 2D jacket walk. The sky follows the energy left. The reward comes only once she is home, and nothing is saved mid-walk (issue #21, December 2026).
- The room was made bigger (Cosy 460 up to Grand 720) and fills the whole window, with the name and chapter on the status sign (issue #7, December 2026).

## Known gaps and ideas

- Not tested yet: a real phone pinch, trackpad pinch, audible sound, the no-WebGL message, game over, loading through the file picker.
- Bug: when a goal pays coins, the status sign keeps the old number until the next redraw, because `render` (`js/render.js`) draws the sign before `checkMissions` (`js/goals-events.js`) pays. `surprises.spec.js` marks it with `test.fail()`.
- Household cats never have litters and share the mother's pantry and treats.
- Kittens have no own health; they share `litter.health`.
- The 2D drawing section holds dead code from the 2.5D version (`sceneSVG`, `drawToy`, the `hh:` branch in `itemTap`). Remove it only with a full test pass.
- The needs bubble can still overlap another animal's name tag in a crowded room.
- 3D walk, left for follow-up issues: traffic and people on the streets, recorded street sounds, neighbours on the map and visits to them, per-neighbour friendship, taking more than one cat, and weather or other places on the 3D walk.
