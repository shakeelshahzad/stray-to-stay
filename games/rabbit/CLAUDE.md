# Stray to Stay: Rabbit

The shared rules for git, testing and saves are in the root `CLAUDE.md`. This file covers only this game.

## Files

- `index.html`: the page shell. Head with the import map, the HTML shell, then the `<script src>` includes in load order. No inline CSS or game script.
- `css/game.css`: all the styles.
- `../../shared/helpers.js`: the six small helpers `$`, `clamp`, `rnd`, `chance`, `esc` and `shade`, shared word for word with the other games. Loaded before `js/state.js`.
- `js/`: the game script, split by section (see the code map):
  - `state.js`: constants and the saved state.
  - `drawing.js`: flat SVG art for rabbits, kits, outfits and moods.
  - `flat-yard.js`: the farm seen from above (the flat yard for the no-WebGL view).
  - `actions.js`: care actions and the day cycle.
  - `modals.js`: pop-ups, the shop, the vet and the kit decisions.
  - `visits-games.js`: visiting the neighbours, ball on a string (with `fixState`), the clover mini-game and bath time.
  - `render.js`: the intro and the HTML HUD.
  - `sound.js`: sound effects and music.
  - `animation.js`: rabbit animation and the game loop.
  - `play.js`: playing in the yard.
  - `walk.js`: exploring the farm (the 2D walk).
  - `farm3d.js`: the farm in 3D, the rabbits and the real 3D models.
  - `yard3d.js`: the 3D yard: layout, building, starting the view, each frame, taps, tags and needs.
  - `walk3d.js`: the 3D walk round the farm lanes, with its mini map.
  - `hud.js`: who is selected, the in-scene HUD, tapping animals, the stations and all activities.
  - `missions-events.js`: missions, random farm events and building the yard.
  - `save-file.js`: save to a file, load from a file, paste code, drag and drop.
  - `boot.js`: `boot`. Loads last.
- `assets/`: `models/`, `sounds/` and `music/`. `assets/CREDITS.md` lists the source, author and licence of every file.

## The game

- **Story.** After a storm, the player finds a stray doe kit, about one month old, in a field on a small farm. The player names her and raises her in a fenced farmyard. She grows up, has litters with the neighbour's buck (unless she is spayed), and the household grows.
- **Cast.** A new game's main rabbit is always a doe ("she"). After she dies of old age, a household rabbit of either sex can take over (`sex` is then `'buck'` or `'doe'`); a buck reads "he". Kits come 3 to 6 per litter, each with a random sex and its own coat. Up to 4 grown rabbits can stay ("household"). The neighbours are Mr. Abara (Jasper), Lina at the old mill (Biscuit) and the Okoro twins (Pepper). The vet is Dr. Adeyemi. The shop is the Hollow Lane feed store.
- **Tone.** Gentle, warm, a little funny, with real rabbit facts (binkies, thumping, the nest visited twice a day). Events never hurt anyone. The player is a child, so keep it kind and readable.
- **Chapters.** `chapterOf` names the stage shown under the title, from "After the storm" up to "The warren she built".

## Code map

Find code by grepping the section banners `/* ---------- <name> ---------- */` and the names below. Rows are in load order.

The `js/` files are classic scripts (not modules) that share one global scope, so every top-level name is visible to every file. The load order in `index.html` matters: code that runs when a file loads (for example an `addEventListener` call or a `for` loop at the top level) may only use names from its own file or an earlier file. Code inside a function can use any name, because it runs later. Three.js loads at run time through `import(THREE_URL)` and `import('three/addons/...')`, which the import map in `index.html` resolves.

| File | Banner | What lives there |
|---|---|---|
| `../../shared/helpers.js` | helpers | `$`, `clamp`, `rnd`, `chance`, `esc` (HTML-escapes `&`, `<`, `>`, `"`), `shade` |
| `js/state.js` | (top of `js/state.js`, no banner) | Constants `SAVE_KEY`, `DAYS_PER_MONTH`, `GESTATION`, `WEANING`, `MAX_WARREN`, `KIT_DECIDE`. Tables `FURS`, `STAGES`, `KIT_NAMES`, `IDLE`, `STAGE_TEXT`, `EVENTS` (overnight news). `newState`, `stageOf`, `ageMonths`, `log`, `save`, `load`, `toast` |
| `js/drawing.js` | drawing | Flat SVG art: `rabbitSVG` (poses), `rabbitHead`, `wearBody` / `wearHead` (outfits), `kitSVG`, `moodOf` |
| `js/flat-yard.js` | the farm seen from above | Flat isometric yard for the no-WebGL view: `P` / `UV` (tile to SVG coords), `TOYS`, `SPOTS`, `RSPOT`, `sceneSVG`, `thoughtOf` |
| `js/actions.js` | actions | `ACTIONS` (every care action for the main rabbit), `doAction`, `pickCarrot` |
| `js/actions.js` | day cycle | `endDay` (overnight changes, births, illness, conception, the 3-month choice), `gameOver` |
| `js/actions.js` | old age | `oldAgeNight`, `openDeath`, `deathDone`, `startOver`, `openHeir`, `promote`. `rollLife`, `graceLife`, `mainAge`, `monthsText` and `stageLabel` are in `js/state.js`; `forMain` is in `js/hud.js` |
| `js/modals.js` | modals | `openModal` / `closeModal`, `openShop`, `openShed`, `openVet`, `NEIGHBOURS`, `birth`, `suggestNames`, `ensureKitNames`, `openKitDecision`, `kitPrice`, `housePrice`, `openHouseSell`, `giftTarget` |
| `js/visits-games.js` | visiting the neighbours | `openVisit`, `playVisit`, `finishVisit` |
| `js/visits-games.js` | ball on a string | `catchChance`, `openString`, `stringTick`, `finishString`. Then `fixState` (save migration) |
| `js/visits-games.js` | clover mini-game | `openClover`, `finishClover` |
| `js/visits-games.js` | bath | The live bath `bath` (never saved), `BATH_TOOLS`, `BATH_PLANS`, `bathDone`, `bathNext`, `bathHint`, `bathHappy`, `openBath`, `bathTap`, `drawBath`, `bathFx`, `finishBath` |
| `js/render.js` | intro / render | `renderIntro`, `render`, `toggleFull`, the Escape key handler |
| `js/sound.js` | sound | `audio`, `tone`, `noise`, `SFX` (code-made). Then `ASSET`, `SND_FILES`, `loadSounds`, `playBuf`, `SFX_FILE` (each recorded sound wraps its `SFX` method and falls back to it), `MUSIC`, `musicTick` |
| `js/animation.js` | rabbit animation | Agents: `mkAgent`, `anim` (main), `kitAg`, `houseAg`, `syncAgents`, step queue (`enqueueA`, `runStep`), `pickActivity`, `randomSteps`, `toySteps`, `privySteps`, `motherSteps`, `LESSONS`, `kitSteps`, `houseSteps`, `tick` (the game loop; during a 3D walk it runs only `musicTick` and `walkFrame`) |
| `js/play.js` | playing in the yard | `playBonus`, `sceneCommand`, `goToBed`, `itemTap`, `HOUSE_DEF`, `houseRec`, `houseCare`, `openHouseVet`, `openWardrobe`, `kitCare`, `kitCue`, `cueFor` |
| `js/walk.js` | exploring the farm | The walk: `WEATHER`, `FARM_PLACES`, `MOVER`, `openExplore` (opens the 3D walk when it can, else the 2D pop-up), `exploreTick`, `finishExplore` |
| `js/farm3d.js` | the farm in 3D | `THREE_URL`, `T`, `V3`, `sel`, mesh helpers (`ell`, `bx`, `cyl`, ...) |
| `js/farm3d.js` | rabbits | `makeRabbit` (uses the model when loaded), `makeBean`, `POSES`, `poseRabbit`, `dressRabbit` |
| `js/farm3d.js` | real 3D models | `MODEL_FILES`, `MODELS`, `loadModels`, `loadModel`, `modelReady`, `modelOr` (a model or the code-made fallback), `playClip`, the rabbit rig: `prepRabbit`, `furMat`, `boneMount`, `paintTorso`, `kitHead`, `makeRabbitGLB`, `boneTurn`, `poseGLB`. Also `openCredits` (in modals) |
| `js/yard3d.js` | the yard layout | `FURN`, `place`, `foot`, `applyLayout`, `YARD_SIZES`, `YARD_COST`, `setYard` |
| `js/yard3d.js` | building the 3D yard | `buildGround`, the `*Mesh` makers, `buildItems`, `syncWorld` |
| `js/yard3d.js` | starting the 3D view | `webglOK`, `start3D`, `no3D`, `note3d`, `init3D`, `fitCamera`, `setZoom` |
| `js/yard3d.js` | rabbits in 3D / each frame | `ag3Scale`, `updateAgent3`, `agObj`, `frame3D`, `lights3D` |
| `js/yard3d.js` | tapping the 3D yard | `tap3D` (hands taps to `walkTap` during a 3D walk), `agentAt`, `hover3D` |
| `js/walk3d.js` | 3D walk round the farm | `WALK_MAP` (nodes and edges in metres, kinds `lane`, `dirt`, `foot`), `WALK_SPEED`, `WALK_HOME_R`, `WALK_SNAP`, `WALK_RAB`, `WALK_WAYS`, `WALK_TOD`, `WALK_WORDS`, the live walk `walk3` (never saved), `walkGraph`, `walkDij`, `walkSnap`, `walkRoute`, `walkHomeDist`, `walkHomeWay`, `walkHomeEdge`, `walkScene` (with `walkHome`, `walkBarn`, `walkCottage`, `walkLamp`, `walkHay`), `walkRabbit`, `walkArrow`, `walkMapSVG`, `openWalk3`, `walkCamera`, `walkTap`, `walkFrame`, `walkFov`, `walkResize`, `finishWalk3` |
| `js/yard3d.js` | labels, name tags, needs | `overlay3D`, `fitTag`, `buildLabelEls`, `tagEl`, `fx3`, `overlaySvg`, `prop3D` |
| `js/hud.js` | who is selected | `PLAY`, `actor`, `asKit`, `endPlay`, `forA`, `gainA` |
| `js/hud.js` | the in-scene HUD | `renderHUD`, `renderNeeds`, `renderRoster`, `renderCoach` |
| `js/hud.js` | tapping animals | `CMDS`, `tapAgent`, `cmdSteps`, `runCmd`, `groundTap`, `careItems`, `openCare` |
| `js/hud.js` | the stations | `tapItem`, `laneHtml`, `stationAction`, `openKitVet` |
| `js/hud.js` | all activities | `openActivities` |
| `js/missions-events.js` | missions | `MISSIONS`, `track`, `TRACK_ALIAS`, `checkMissions`, `nightMissions`, `renderTodo` |
| `js/missions-events.js` | random farm events | `FEVENTS`, `maybeEvent`, `resolveEvent`, `nightEvent`, `renderEvent`, `event3D` |
| `js/missions-events.js` | building the yard | `buildMode`, `renderBuild`, `buildTap`, `fits`, `tryPlace` |
| `js/save-file.js` | save to a file | `saveBlob`, `parseSave`, `loadFromText`, `openSaveMenu` |
| `js/boot.js` | boot | `boot`: load or new state, `fixState`, button wiring, `start3D`, the 90-second event timer |

**Two views, one set of rules.** Rabbits move in the old flat-yard SVG coordinates (x, y). `UV()` turns them into tiles; in 3D, x = u, z = v, y is up. The 3D layer only draws what the rules decide. When `V3` is null (no WebGL), `render()` draws the flat SVG yard in `#scene` and `tick()` animates it. Keep both views working when you change a rule.

**Animation is visual only.** Agent positions and poses are never saved. `syncAgents` rebuilds them from state.

**HUD overlay.** HTML sits on top of the canvas inside `#stage`: status sign `#statusSign`, tool buttons `#tools`, to-do `#todo`, event card `#eventBar`, needs pill `#needs`, command ring `#ring`, care bubble `#petMenu`, picture row `#roster`, coach hint `#coach`, labels and name tags in `#labels3d`.

## State and saves

- **Key.** `localStorage['stray-to-stay-rabbit-v1']` (`SAVE_KEY`). `save()` runs after every action.
- **Shape.** See `newState()`. The main fields:
  - Main rabbit: `name`, `fur`, `stats {food, water, fun, clean, bond}` (bond shows as "Trust"), `health`, `teeth`, `vaccinated`, `sick`, `spayed`, `outfit`, `sex` ('doe', or 'buck' after a buck took over), `lifespan` (days), `bornDay` (null, or the promoted rabbit's `born`).
  - Old age: `deaths: [{name, age, main, heir?}]`, the death pop-ups still waiting to be answered.
  - Day: `day`, `ap` / `apMax` (energy, 5 a day), `dayBond`, `dayPlay`, `picked` (day the carrot was picked).
  - Shed and money: `money`, `inv {milk, food, toys, treats}`, `toys {teddy: true, ...}`.
  - Yard upgrades: `bed` (0 to 2), `litterLvl` (0 to 2), `post`, `kittenBed`, `layout {key: {cu, cv, rot}}`, `yardLvl` (0 to 3).
  - Breeding: `pregnant {since, count, nest, scanned}` or null; `litter {kittens: [...], born, clean, social, health, runt, runtStr, runtFed, checked}` or null; `litters`, `cooldown`.
  - Each kit: `fur`, `name`, `sex` ('doe' or 'buck'), `decision`, `food`, `water`, `fun`, `clean`, `bond`, `health`, optional `sniffle`, `outfit`, `petDay`, `cmdDay`, `cmdN`.
  - `household: [{name, fur, sex, born, lifespan, ...HOUSE_DEF stats, outfit}]`.
  - Other: `friends {abara, lina, okoro}`, `stringExp`, `mis {c: {counter: n}, done: {id: day}}`, `event`, `seenKitHint`, `todoOpen`, `sound` (false means muted), `music` (false means no music), `log`.
- **Migration.** On boot, missing top-level keys are filled from `newState()` (except `lifespan`), then `fixState(state)` fills the nested defaults. `fixState` gives a missing `sex` 'doe', `bornDay` null, `deaths` [], and a missing main or household `lifespan` `graceLife(age)`, so an old save gets a fresh roll or 10 more days. `parseSave` does the same for a loaded file or code. `houseRec(i)` fills household stats from `HOUSE_DEF`. To add a field: give it a default in `newState()` and, if it is nested (per kit, per household rabbit), in `fixState`. Then load an old save and check that the field appears.
- **Save file.** `saveBlob()` writes `{game: 'stray-to-stay-rabbit', version: 1, savedAt, state}` to `stray-to-stay-rabbit-<name>-day<N>.json`. `parseSave` accepts that wrapper or a bare state with numeric `day`, `stats` and `inv`, and runs `fixState`. Load it from the Save tool, by drag and drop, by pasting the code, or from the intro screen.

## Features: rules and how to verify

Each entry gives where the code lives, the rules, and a check. In the checks, "the test save" means the one in the checklist below. Numbers that sit in one table in the code (shop prices, vet prices, mission rewards) are left to that table.

### Daily care, needs and energy
- `ACTIONS`, `doAction`. Most actions cost 1 energy; treat, shed and shop cost 0; farm chores cost 2 and pay 25 coins. A kit-stage main rabbit drinks kit milk; from 2 months she eats hay from `inv.food`.
- The needs pill shows health, food, water, fun, clean and trust for the selected rabbit. A number under 30 turns red, and the picture chip gets a red dot.
- Verify: tap the main rabbit, then Feed. Food goes up, one energy pip empties, and the shed count drops by one.

### Feed shed and shop
- `openShed` shows stock and quick feed buttons. `openShop` (from the "Feed store" sign by the gate) sells milk, hay, treats (single and bulk), toys, and yard upgrades: hutch levels, privy upgrades, willow tunnel, nest box.
- Verify: buy a 12-serving hay sack. Coins drop by its price, the toast says "Stacked in the feed shed", and the shed shows 12 more.

### Privy door
- `privySteps`, `setPrivy`; in 3D, `V3.privyDoor`. The rabbit walks in, the door shuts, the caption says "Some things are private.", and it opens when she comes out.
- Verify: tap the privy (or Clean the privy). Watch the door close and reopen.

### Hutch, bedtime and the day cycle
- `goToBed`: tap the hutch. With energy left, it asks first. Night falls, then `endDay` runs.
- Overnight, the main rabbit loses food (more for younger rabbits, pregnant does and nursing mothers), water 28, fun, clean (less with a better privy) and trust (less if you cared for her that day). Health moves with how well her needs were met. Hutch upgrades add fun and health each night.
- Teeth grow each night (slower with the willow tunnel), and hay wears them down. At 80 or more they cost health. The vet trims them.
- Unvaccinated rabbits past the kit stage have an 8% chance each night of falling sick.
- Verify: note the needs, tap the hutch and confirm. The screen goes dark, the day number goes up, energy refills, the needs drop, and the rooster crows.

### Toys
- `TOYS`: teddy, fish, giraffe, giant carrot, jingle ball, cardboard castle, plus the willow ball (`inv.toys`). Each owned toy adds up to 5 fun a night in total. The rabbits play with them on their own (`toySteps`); in the castle she dives in and pops out of the tower.
- Verify: buy the teddy. It appears in the yard. Tap it to watch her play with it.

### Commands
- `CMDS`: come, hop, binky, jump, sit up, dig, flop, wash, zoom, spin. Every rabbit out of the nest gets the same ring. The first commands of the day give a small fun and trust bonus: `playBonus` for the main rabbit, the first 5 for each kit or household rabbit.
- Tapping the grass sends the selected rabbit there.
- Verify: tap a rabbit and press Binky. She jumps with a twist, and the to-do "Give 5 commands" goes up.

### Stations
- `tapItem`. The lane gate offers "Take a walk" and "Visit a neighbour". The farm phone offers "Call the vet" and "Work shift: farm chores". There are also the wardrobe, the ball on a string, the clover patch and the feed store sign.
- The station acts for whichever rabbit is selected (`stationAction`).
- Verify: select a kit at least 10 days old, tap the gate, then Take a walk. The walk shows that kit.

### Mini-games
- **Clover hunt** (replaces "chase the light"): 10 seconds of tapping a jumping clover; the jumps get faster as the rabbit ages. Fun gain is 12 + 4 per hit, up to 45. `openClover`.
- **Ball on a string**: drag the ball; she crouches, wiggles and pounces 8 times within 45 seconds. `catchChance` = 20% + up to 40% from trust + up to 20% from practice (`stringExp`), capped at 85%.
- **Walk** (`openExplore`). Which walk opens:
  - In 3D, a main rabbit 2 months or older, a weaned kit and a household rabbit get the **3D walk** (`js/walk3d.js`, issue #38). All three ways in lead there: "All activities" → "Explore the farm", the lane gate's "Take a walk", and Walk in a kit's or household rabbit's care list.
  - A kit-stage main rabbit (under 2 months) rides in the basket on the **2D walk**, and so does everyone in the flat no-WebGL view: a random farm corner and random weather, with animals passing. Rain and snow make her muddy. 30% chance of bringing home a dandelion treat. Unweaned kits cannot walk at all.
- **3D walk rules.**
  - The farm is `WALK_MAP`: gravel farm lanes with hedges, a dirt path through the orchard and past the duck pond, and footpaths along the field edges, with barns, a cottage, a coop and hay bales beside them. Home is a dead end at the yard gate, with the fenced yard, hutch and barn just behind it. The farthest corner is about 2 minutes 15 from home at `WALK_SPEED` (1.6 m/s).
  - A tap or click picks the nearest point on a lane or path within `WALK_SNAP` (5 m), or home when it lands on the home yard. She hops there along the shortest way and never leaves the ways. Any other tap does nothing. A hint, "Tap a lane or path to hop there.", shows until the first good tap.
  - `#walkHud`: the mini map `#walkMap` (ways, a house for home, a dot for her) and `#walkDist` ("Home: N m" along the ways, rounded to 10). "Head home" (`#walkHomeBtn`) draws the way home on the map and a yellow marker beside her pointing to the next corner, until the walk ends. It never moves her.
  - Time of day is fixed at the start from energy: morning at 5, noon at 4, evening at 3 or 2, night at 1 (lamps lit, cottage windows glow).
  - The yard is left alone during the walk: `tick` draws only the walk, taps go to `walkTap`, hover, wheel, pinch and drag pan do nothing, a resize changes only the walk camera (the yard camera refits when she is home), `maybeEvent` (the 90-second timer too) does not fire, and `#game.walking` hides the sign, tools, to-do, event card, needs, ring, care bubble, labels and the picture row.
  - It ends only when she is back at the gate after being more than 10 m away. There is no cancel. Then she gets the sunny-walk reward once: fun +25, trust +5, `dayBond` +1, energy -1, `track('explore')`, the 30% dandelion treat, one journal line (`forA`, so a buck reads "he") and the "Back in the yard" card. Nothing is saved before that, so a reload mid-walk lands in the yard with the save as it was.
- Verify: play each one to the end. The result card shows, fun goes up and one energy is used. For the 3D walk: start it at 5 energy, hop up the lane past "Home: 10 m", press Head home (the way shows on the map, she stays put), turn round and tap the yard. She hops home, the card says "Fun +25, trust +5.", and one energy is gone. Repeat at 375x812: the map is small in the top corner and Head home sits at the bottom, clear of her.

### Bath
- `openBath` and the rest of the `bath` banner in `js/visits-games.js` (issue #40, ported from the dog's bath). One rabbit at a time, read from `actor()`: the main rabbit ("All activities" → "Bath time", or Bath in her care list), a kit from 1 month old (`k:kbath`, through `asKit`; younger kits see "from 1 month", greyed out) or a household rabbit (`h:bath`, through `PLAY={h:i}`). Every Bath button is greyed out at 0 energy, and "Bath time" then only shows the usual energy toast.
- The rabbit's clean when the bath opens picks the band and plan: 70 or more "quite clean" (water, dry, towel), 40 to 69 "a bit grubby" (water, soap, dry, towel), under 40 "dirty" (water, soap, shampoo, dry, towel).
- Six tools: Water, Soap, Shampoo, Dryer, Towel and Carry back, tapped in any order and any number of times. Water wets the fur, clears suds and unwraps. Soap and Shampoo count only on wet fur (dry fur still shows bubbles). Dryer dries and fluffs and unwraps. Towel wraps. "Dry" is done when the fur is dry after water, "Towel" when wrapped. Exactly one tool glows (`suggest`): the first unfinished step, or Carry back. `#bathHint` explains it, through `forA` (a buck reads "he/his").
- The pop-up has no close button and Escape does not close it (`!bath` in the Escape handler). Carry back is the only way out. Nothing is saved mid-bath.
- `finishBath`: clean +10 for water, +15 for soap, +15 for shampoo (at most +40), trust +3, `dayBond` +1 for the main rabbit only, energy -1. Coins only for a good bath (every plan step done): 10 dirty, 6 a bit grubby, 2 quite clean. Only the bathed rabbit's `clean` and `bond` change (not through `gainA`, so `litter.social` stays). One gentle journal line, then the "Bath time" card with "Clean +N, trust +3, coins +N." and "Back to the yard".
- Art and sound: a calm wash-tub SVG with the rabbit in its own coat and outfit (`rabbitSVG`, always happy, smaller for a kit), wet and flat, white soap and pink shampoo bubbles, fluffy when dried, wrapped in a towel. Code-made sounds only: `pourWater`, `pop`, `whoosh`, `swish`, a heart with `purr` (or `kitSqueak` for a kit) every third tap, `sparkle` at the end.
- Verify: with the test save, set her clean to 40 and open "All activities" → "Bath time". Tap Water, Soap, Dryer, Towel (the glow moves along), then Carry back. The card says "Clean +25, trust +3, coins +6." and one energy is gone. Press Escape mid-bath: it stays open. Repeat at 375x812: all six tools and the rabbit fit, no sideways scroll.

### Neighbours
- `NEIGHBOURS`, `playVisit`. A scripted play date with hopping, a race, and sometimes harmless boxing. Each visit gives fun and 10 friendship. Passing 40 and 80 friendship brings a gift (hay or treats). "Real friends" means 40 or more.
- Allowed from 2 months, and not while the kits are under 6 days old.
- Verify: visit Mr. Abara. The play date runs, and his hearts go up next time.

### Vet
- `openVet` (main rabbit), `openKitVet`, `openHouseVet`. Every service also costs 1 energy. Check-up (cures sickness), vaccine, teeth trim, pregnancy scan (shows the litter size), litter check (from day 3), and spay (from 4 months; no more litters).
- Verify: an unvaccinated rabbit gets the vaccine. The chip changes to vaccinated and the "vax" to-do is done.

### Wardrobe
- `openWardrobe`, `dressRabbit` (3D), `wearBody` / `wearHead` (flat). Free. Collar colour, a neck tag (heart, star, bone or carrot) with a colour, and one outfit (dress, bandana, sweater, bow or party hat). Saved per rabbit in `.outfit`. Newborn kits show it only once they leave the nest.
- Verify: dress a kit. Its 3D model wears the outfit at kit size, and it is still there after a reload.

### Pregnancy, births, naming, sex and coats
- Conception needs a grown doe, not spayed, no litter or pregnancy, `cooldown` at 0, and trust 40 or more; then 30% a night. Pregnancy lasts `GESTATION` days. "Bring nesting hay" fills the nest (0 to 3), and a better nest means healthier kits.
- `birth()`: 3 to 6 kits, each with a 50/50 sex and coats drawn from a shuffled `FUR_KEYS`, so no two kits in a litter share a coat while coats last. A naming card shows each kit, its sex and a suggested name.
- Verify: use the pregnancy test save and sleep. The naming card lists the kits with "girl (doe)" or "boy (buck)" and different coats. Leave a name empty and the suggestion is used.

### Parent care and kit growth
- `motherSteps`, `LESSONS`, `kitSteps`. Kits are pink beans that cannot be tapped for commands until day 3. The mother visits the nest only to nurse (true to rabbits). From day 3 she grooms the kits; from day 6 she chases with them and teaches dig, stand, binky and wash.
- Kit care (`kitCare`, `careItems`): everything needs day 2 or later. Play from day 4. String and clover from day 6. After weaning (`WEANING`, day 10): hay instead of milk, treats, walks and visits.
- The smallest kit (`litter.runt`) needs bottle top-ups (`runtStr`). Each kit has its own needs that drop overnight; nursing offsets part of the drop before weaning.
- Verify: with the test save, the mother nurses and grooms kits. Tap a kit, press Feed (bottle), and its food goes up and milk drops by one.

### The 3-month choice and household rabbits
- At `KIT_DECIDE` (15 days, 3 months of game time), `openKitDecision` asks for each kit: sell (shows `kitPrice`), gift to a friend, or keep.
  - A gift goes to the neighbour with the lowest friendship. It gives 25 friendship plus that neighbour's gift, never coins.
  - Keep is allowed while the household has fewer than 4 rabbits.
  - Afterwards the litter ends and `cooldown` is set to 6 nights.
- Household rabbits live in the yard (`houseSteps`), get the full ring and care list (`houseCare`), cost 2 coins a night each, and lose needs overnight.
- Verify: use the 3-month test save and sleep. The choice card appears and Done stays disabled until every kit has a choice. Keep one, and it then hops around the yard with its own chip in the picture row.
- New family (`housePrice`, `openHouseSell` in `js/modals.js`): the last item of a household rabbit's care list, "New family", shows its price, is always enabled and costs no energy. The main rabbit and kits have no such item.
  - Price, with `m` its age in months (6 when `born` is missing): `clamp(round(12 + clamp(17-m,4,14) + (4 for a spotted, harlequin, silver or chocolate coat) + health*0.10 + trust*0.12 + (food+water+fun+clean)/4*0.10), 15, 60)`.
  - The pop-up "A new family for <name>?" shows the rabbit in its coat and outfit, the price set when it opened, "Keep <name>" (changes nothing) and "Sell for <price> coins". Selling adds the coins, removes the record (the other rabbits keep theirs and move down an index), logs a 'story' journal line, and moves the selection to the main rabbit. Upkeep and the `MAX_WARREN` room follow from the shorter household.
  - Verify: the test save without `litter`, with `household:[{name:'Bramble',fur:'lop',sex:'buck',born:1,food:70,water:70,fun:60,clean:70,bond:40,health:85}]`. Tap Bramble's chip: "New family" shows 43 coins. "Keep Bramble" leaves the save as it was. "Sell for 43 coins" adds 43 coins, Bramble's chip and tag go, and the journal's top line reads "Bramble goes to a good family from the feed store noticeboard. 43 coins, ...". Repeat at 375x812.

### Old age
- Every main and household rabbit has a `lifespan` of 300 to 400 days (`rollLife`), saved and never re-rolled. New games get it in `newState`, kept kits in `openKitDecision`'s `finish`, old saves in `fixState`. A rabbit already at or past the rolled number gets age + 10 (`graceLife`). Kits in a litter have none.
- Age in days: the main rabbit is `day`, or `day - bornDay` after a household rabbit took over (`mainAge`); a household rabbit is `day - born`. With `bornDay` set, `ageMonths` is `floor((day - bornDay)/5)`, like the household chip, so stage, size and age text match.
- Each night, right after `s.day++`, `oldAgeNight` removes every household rabbit at or past its lifespan and queues `{name, age, main:false}` in `deaths` (its upkeep for that night is already paid). The main rabbit dies at or past her lifespan right after the health-0 `gameOver` check, but not while pregnant or with a litter; the conception check skips her once she is at her lifespan. On the 3-month night `endDay` returns early, so she dies the next night. Her death skips the morning animation.
- `openDeath` shows the oldest record as a locked pop-up (no close button, Escape kept out by the `deaths` guard): "Goodbye, <name>", a long and happy life, passed away peacefully in their sleep, of old age, very loved. "Dig a grave" logs a 'story' line with the name and age; "Throw it away" logs a short goodbye. Neither changes coins, needs, stock or the yard; nothing is drawn in the yard. It waits while the naming card or the 3-month choice is open; those call it when they close. `boot` and `loadFromText` reopen it.
- After the main rabbit's choice (`deathDone`): with household rabbits, the record gets `heir:true` and `openHeir` lists each by name plus "Start over" (also locked, and back after a reload). `promote` copies name, fur, sex, outfit, needs, health, lifespan and `born` (into `bornDay`), sets `sick` from `sniffle`, `vaccinated` true, `teeth` 10, no pregnancy or litter, `litters`/`cooldown` 0, and keeps coins, stock, toys, yard, friends, missions, journal and day. With no household, a "Thank you" pop-up sets `phase:'over'` and offers only "Start over" (`startOver`: a fresh `newState()`).
- A promoted rabbit (`bornDay` set) never has babies: no conception, no Spay row at the vet, no `STAGE_TEXT` growth stories. "Spayed" shows only if `spayed` was already true.
- A buck main rabbit: `actor()` returns "he", `log` passes main-rabbit lines through `forMain` (lines about another rabbit pass `own`), and `forMain` turns the ring hint, care ring, "All activities", bedtime prompt, vet, idle thoughts and stage label ("Grown buck") round. `forA` turns an object "her" into "him" only for the main rabbit, so kit and household texts read as before.
- Verify: seed `adultSave({ap:0, day:70, household:[{name:'Pip',fur:'white',sex:'doe',born:1,lifespan:69}]})` and sleep: "Goodbye, Pip". Seed `day:399, lifespan:400` with household rabbits and sleep: grave, then pick a buck; the HUD says "Grown buck" and "All activities" says "Sit with him". Reload while a pop-up is open: it shows again.

### Name tags and label layout
- `overlay3D` places every name tag (`.tag3`), station label (`.lbl3`) and the needs pill with `fitTag`, so none of them overlap.
  - Order: the selected tag together with the needs pill first, then the station labels, then the other tags sorted by height.
  - A tag pushed more than about 3 tag-heights from its rabbit tries below instead, then hides. Selected and hovered tags always show, and the picture row still lists every name.
- Verify: run the overlap check in the checklist on desktop, zoomed in, zoomed out, and at 375x812. It must return an empty list.

### Picture row and selection
- `renderRoster` shows one chip per rabbit once there are at least 2. Tapping a chip selects that rabbit and opens its ring. `sel` holds the selected agent; an orange ring sits under it in 3D. Kits are tapped by screen distance (at least 40 px reach) before the raycast, so tiny kits are easy to hit.
- `renderCoach` shows a one-time hint, "tap a kit, or its picture below", once kits are 2 days old (`seenKitHint`).
- Verify: tap each chip. The ring opens on that rabbit and the needs pill shows its numbers.

### Build mode and yard sizes
- `buildMode`, `fits`. Tap a piece, then tap the grass to move it (snaps to half tiles), press Turn to rotate it, or press Put back. Pieces cannot overlap or block the gate. The gate and the shop sign stay fixed.
- Yard sizes are 12, 14, 16 and 18 tiles, each costing more (`YARD_COST`). Build mode needs the 3D view.
- Verify: move the hen, turn the hutch, and buy the 14x14 yard. The fence grows, and the layout is still there after a reload.

### Missions
- `MISSIONS`: 16 to-dos from easy to hard, with rewards in coins or treats. Three take several days: needs above 50 for 3 days, kits fed above 50 for 3 days, and raising a litter to 3 months. Streaks are checked at night by `nightMissions`, before the needs drop. Progress is counted by `track(counter)`.
- Verify: fill the water bowl. The to-do "Fill the water bowl" completes with a jingle and 10 coins.

### Random events
- `FEVENTS`: storm, fox, kit stuck in the tunnel, sniffles, crow stealing carrots, hen got out. At most one a day: 40% chance in the morning, 25% after an action or on the 90-second timer.
  - Each has a button on `#eventBar` and a tap target in the yard. Handling it gives a small reward.
  - An event left open until night applies a small penalty (`nightEvent`).
- Verify: set `event` in a save (see checklist). The card shows and the visitor appears. Press the button, the card clears, and the to-do "Handle 3 farm surprises" goes up.

### Sounds and music
- Recorded sounds live in `assets/sounds/` (mono OGG), listed in `SND_FILES`. `loadSounds` decodes them when the audio context first starts. `SFX_FILE` plays the file for each effect; if the file is missing or not decoded yet, the code-made `SFX` sound plays instead. Rabbit honks are pitched by age (`ageRate`), and kit squeaks are the adult honks played higher. The teeth-purr stays code-made.
- `tick` plays a random ambient sound every 9 to 23 seconds. Events play their visitor's sound 0.7 s after the alert (storm, fox, crow, hen).
- Music: `MUSIC` and `musicTick`. "Apple Cider" by day, "Happy Lullaby" at night or when energy is low (a third or less). Quiet by default (volume 0.14), fades between tracks, starts only after the first tap or key press, and pauses when the tab is hidden.
- Tools: Sound mutes everything (`state.sound`). Music turns only the music off (`state.music`); turning music on also unmutes sound.
- Verify: the browser pane cannot play sound. Check that the right `SFX` method runs, for example by wrapping it with a temporary hook, and that `SBUF` holds decoded buffers after the first tap.

### 3D models
- Files in `assets/models/` (GLB), listed in `MODEL_FILES`. They load in the background after `init3D`; the code-made shapes show first and stay if a file fails. When a model arrives, `modelReady` rebuilds the ground or items, and rabbits rebuild because `agKey3` includes the model flag. The fox loads only when a fox visits.
- The rabbit is one rigged model, recoloured per coat (`furMat`) and posed by turning bones (`poseGLB`) from the same smoothed pose numbers as the code-made rabbit. The idle and walk clips of the model play underneath (walk for hops). Kits use the same model with a bigger head (`kitHead`). Coat patches and the Dutch band are small shapes on the back bone. Sweaters and the top of the dress are painted onto the model's own chest and back triangles (`paintTorso`); hats, bows, collars and tags are the old code-made shapes on the head bone.
- Gotcha: some paw points of the model hang on helper bones (`control_forearm*`, `pole_target_forearm*`) that stay still when an arm turns, which drew long spikes. `prepRabbit` re-ties them to the hand and forearm bones.
- Props: barn, fence, hay (recoloured straw), feed bags, ready carrots (leaned away from the camera so the orange shows), the animated hen (`V3.mixers`), the coop as the hutch from level 1, and the animated fox (walks, gallops away when shooed).
- Verify: reload with the test save. The console shows no warnings, the rabbits and props are models, and each command pose looks right (sit, hop, sleep, flop, sit up, wash, dig). For the fallback, rename `assets` for a moment: the game runs with code-made shapes and sounds and only warns in the console.

### Credits
- `openCredits` shows the CC-BY credit for the rabbit model and thanks for the CC0 work. Open it from the journal drawer (Credits) or the start screen. The full list is `assets/CREDITS.md`.
- Verify: open the journal, press Credits, and the window shows the "Rabbit" by Sherkiz link and CC BY 3.0.

### Journal
- `#journalBtn` opens the drawer `#journalDrawer`, which shows the latest 60 `log` entries.
- Verify: after an action, the journal's top line describes it.

### Camera and zoom
- `fitCamera`, `setZoom`. The yard fills the view from a fixed corner angle. Wheel and pinch zoom only the 3D camera, between `ZOOM_MIN` 0.5 and `ZOOM_MAX` 1.35. The page itself never zooms, and ctrl+wheel and Safari gestures are blocked. Dragging pans when zoomed in, or always on portrait screens. "Reset view" (`#viewBtn`) restores zoom 1.
- Verify: zoom in with the wheel, then open the shop. The pop-up is normal size and centred. Reset view brings the yard back.

### Phone layout
- CSS `@media (max-width:720px)`: smaller sign, tools in an icon column, to-do moved to the bottom right, picture row on one scrolling line, and the care bubble as a bottom panel that hides the to-do while it is open.
- Verify: at 375x812, open a kit's care list. Every button is reachable, and the ring and the kit stay visible above the panel.

### No-WebGL fallback
- `start3D` falls back to `no3D(msg)` when WebGL is missing, `init3D` fails, or the three.js import fails. The flat SVG yard is drawn and `#note3d` explains why. Everything except build mode still works, and "All activities" (`openActivities`) lists every action.
- Verify: temporarily make `webglOK` return false. The flat yard shows with the note, and feeding works.

### Missing shared file
- If `shared/helpers.js` fails to load, the last lines of `boot.js` open the `#modal` pop-up with "The game could not load" and a gentle line, and never call `boot()`: no load, save or game loop, so the save is untouched. `modals.js` and `play.js` each throw one `ReferenceError` while loading (2 in all); nothing repeats after that. Pressing a key may throw once more from the `render.js` keydown listener.
- Verify: block `shared/helpers.js` in DevTools and reload with a save. The message shows and no new errors appear. Unblock and reload: the same rabbit and day are back.

## Verification checklist

1. Start the server from the repo root with the `stray-to-stay` entry in `.claude/launch.json` (port 8770), or with the same command in a background shell. Open `http://127.0.0.1:8770/games/rabbit/` in your own browser pane, and check the address: a preview started from another folder can serve a different copy.
2. **Fresh game.** Play through the intro, name her and start. She is a kit, with 2 kit milk and 60 coins.
3. **Test save.** Run this in the page, then it reloads. It gives an adult with 3 kits aged 8 days and one household rabbit. Missing keys are filled on boot.
   ```js
   localStorage.setItem('stray-to-stay-rabbit-v1',JSON.stringify({phase:'home',name:'Tester',day:31,ap:5,apMax:5,fur:'agouti',money:500,
    stats:{food:60,water:60,fun:60,clean:60,bond:50},health:80,inv:{milk:6,food:12,toys:1,treats:10},
    litter:{kittens:[{fur:'white',name:'Pip',sex:'doe',decision:''},{fur:'dutch',name:'Acorn',sex:'buck',decision:''},{fur:'sandy',name:'Fern',sex:'doe',decision:''}],
     born:23,clean:60,social:20,health:70,runt:2,runtStr:45,runtFed:false,checked:false},
    household:[{name:'Bramble',fur:'lop',sex:'buck',born:1}],log:[]}));location.reload();
   ```
   Variants:
   - **3-month choice:** `born:17`, then sleep.
   - **Births:** remove `litter` and add `pregnant:{since:25,count:4,nest:3,scanned:false}`, then sleep.
   - **An event:** add `event:{id:'fox',day:31,done:false}` (or storm, tunnel, sniffle, thief, hen).
4. **Hooks.** For anything the page does not expose (`V3`, `state`, `endDay`), add a temporary line `window.__rabbit={...}; /*TESTHOOK*/` in `js/boot.js`, just before `/* ---------- boot ---------- */`. Before committing, `grep -rn TESTHOOK games/rabbit/` must print nothing.
5. Run the "Verify" step of every feature you touched, and of every feature that shares its code.
6. **Overlap check.** Run this a few times with kits on screen; it must return `[]`:
   ```js
   (()=>{const r=[...document.querySelectorAll('.tag3,.lbl3,#needs')].filter(e=>e.offsetParent&&getComputedStyle(e).visibility!=='hidden'&&e.style.display!=='none').map(e=>[e.textContent.trim().slice(0,14),e.getBoundingClientRect()]);const o=[];for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i][1],b=r[j][1];if(a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)o.push(r[i][0]+' / '+r[j][0]);}return o;})()
   ```
7. **Phone.** Repeat the main checks at 375x812. Then set the viewport back to desktop.
8. **Syntax and console.** Run `node --check` on each file in `games/rabbit/js/` (`for f in games/rabbit/js/*.js; do node --check "$f"; done`), and confirm the console shows zero errors.

## Browser tests

Playwright tests in `tests/`, each run at desktop and phone size (`npx playwright test games/rabbit/`):

- `smoke.spec.js`: a fresh game through the intro, the old test save loading, the split `js/` files and `shared/helpers.js` loading (no inline code left, the six helpers live, an old save gets the newer keys, a pasted save code loads), a name with `<`, `>`, `&` and `"` showing as plain text, and the friendly message (save untouched, no repeating errors) when `shared/helpers.js` is blocked.
- `care.spec.js`: feed, water, brush and sit with her from "All activities"; the saved needs, energy, hay stock, the energy pips and the shed chip.
- `night.spec.js`: the "Bedtime?" prompt and "Not yet"; "Put her to bed" and the next morning's needs and health against the `endDay` formulas.
- `shop.spec.js`: buying the big hay sack, treats and the wooden hutch at the feed store, the "Stacked in the feed shed." toast, and the new count in the feed shed.
- `kits.spec.js`: birth of 4 kits from the pregnancy save (sex text, unique coats, an empty name taking its suggestion); a bottle for a kit from the picture row; the 3-month choice (sell, gift to the lowest friend, keep); a household night (needs, 2 coins upkeep each, coins stop at 0); a new family for a household rabbit (no button for the main rabbit, the price, Keep changes nothing, the sale, the other rabbit unchanged and still cared for, 2 coins upkeep after).
- `surprises.spec.js`: the fox surprise and its to-do going to 1/3; the water to-do paying 10 coins.
- `bath.spec.js`: bath time: a good grubby bath (glow order, Escape kept out, tools fit), a poor bath, a good dirty bath, a quite clean bath, soap on dry fur, a reload mid-bath, no energy (care list greyed, "All activities" does not open it), a kit under 1 month greyed out, a kit's bath (only that kit changes), and a household buck's bath (only him, "his" in the hint and journal).
- `old-age.spec.js`: old age (issue #44): a household death with Dig a grave and Throw it away (coins and needs unchanged), one night short, two deaths in one night, the main rabbit's death with no household (Thank you, Start over), a buck and a doe household rabbit taking over (saved fields, "Grown buck", "Sit with him", "his" in the journal, "Put him to bed", no Spay row), a promoted buck and doe never getting pregnant at random 0, Start over from the heir pop-up, no death while expecting or with a litter, the 3-month choice first and her death the next night, Escape and reload, old saves and "Load code" getting lifespans (and 10 more days), a kept kit's lifespan, and health 0 still ending with the vet's van. `sleepNow` (in `helpers.js`) puts her to bed at 0 energy, where no "Bedtime?" card shows.
- `walk.spec.js`: the 3D walk: starting it changes nothing in the save, morning and night skies, the hidden yard HUD, map size and nothing covering the rabbit, a grass tap doing nothing and a lane tap moving her, Head home showing the way without moving her, coming home and the reward once, a reload mid-walk, a household buck's walk (only his needs rise, "he" in the journal), the kit-stage basket walk, and the map's shape and far-end time. To find lanes and the yard on the canvas it reads `walk3`, `WALK_MAP`, `V3` and `T` by name; it never calls game code or writes state.

`helpers.js` holds the shared parts, copied from the cat's and adapted: `watchErrors`, `seed` (writes a save once), `fixRandom`, `saved`, `open` (loads the page and waits for the "Hutch (bedtime)" label; it passes requests on 4 at a time and retries reset connections, because `python3 -m http.server` resets some when the yard loads all its files at once), `openActivities` and `doActivity` (the "All activities" list), `tapHutch`, `sleep` (taps the hutch, presses "Put her to bed" and waits for the saved day to go up), `waitNight` (waits up to 45 s for that save, because her hop to the hutch slows with the frame rate on a busy machine), `adultSave` (the test save as a day-31 adult with no litter, no household and every to-do done, so rewards do not change coins) and `adultNight` (the nightly formulas).

- Randomness: `fixRandom(page, value)` replaces `Math.random` before the game loads. The default is 0.99, so no `chance()` roll fires (no sickness, conception, overnight news or surprise). The birth test uses the cycle `[0.99, 0.99, 0.45]`, so the litter has both does and bucks.
- No test hook: the tests never call game code or write state from the page. Every test starts from a seeded save and acts through real controls: "All activities", the picture row, the care bubble, the event button and the pop-up cards. They only read `localStorage` and measure the page.
- The hutch: it can only be reached on the canvas. `tapHutch` clicks just under the "Hutch (bedtime)" label (the label layer lets clicks through), trying a few nearby points in case a rabbit is in front, until "Bedtime?" shows.
- The picture row chips hold a breathing rabbit picture, so the kit care test clicks its chip with `force: true`.

## Decisions the user made

- **Real 3D.** The 3D view uses three.js 0.170.0 as an ES module from jsdelivr. It replaced the earlier 2.5D isometric view, which now serves only as the no-WebGL fallback.
- **Clover hunt.** The clover hunt replaces "chase the light", and the user is happy with it.
- **Gifts.** A kit given to a friend earns friendship and the neighbour's gift, never a price.
- **Game time.** "3 months" means game time: 1 month = 5 days.
- **Sounds and models.** Real models and recorded sounds, bundled in `assets/`, only CC0 or CC-BY with a credit. The code-made shapes and sounds stay as the fallback. Approved: the Sherkiz rabbit (CC-BY), Quaternius farm props, a Kenney carrot, Freesound CC0 recordings, Kenney UI sounds, and the two CC0 music tracks. The fox stays gentle. Hats, bows, collars and tags stay code-made. Music is quiet by default and has its own toggle.
- **Gentle play.** Neighbour play-fighting is harmless boxing. Events are gentle and always have a clear way to help.
- **Babies.** Kits have their own needs, which drop overnight. Every kit and household rabbit can do every action that suits its age.
- **Zoom.** Zoom moves only the camera. Pop-ups always show at normal size.
- **No debt.** Money penalties stop at 0.
- **3D walk (issue #38, December 2026).** "Take a walk" for a rabbit 2 months or older is a 3D hop round the farm lanes with a mini map and Head home, ported from the cat's walk. Reward as a sunny 2D walk, no weather, no cancel, nothing saved mid-walk. Left out as follow-ups: people and vehicles on the lanes, recorded outdoor sounds, neighbours on the map (and visiting them from the walk), more than one rabbit on a walk, weather and passing animals.
- **Bath time (issue #40, December 2026).** Bath as the user asked, ported from the cat's and the dog's: six tools in any order, suggested steps by how clean the rabbit is, coins only for a good bath. Real rabbits are usually not given full baths, but the user asked for it.
- **Old age (issue #44, December 2026).** Rabbits die of old age at 300 to 400 days, ported from the dog's and the cat's. Gentle wording ("passed away peacefully in their sleep, of old age"), with "Dig a grave" or "Throw it away"; the grave is only a journal line, nothing in the yard. Any household rabbit, boy or girl, can take over as the main rabbit, or the player starts over. A promoted rabbit never has babies.
- **Nose gotcha.** The 3D nose is a unit sphere scaled to 0.026. Its twitch must multiply that base: `rig.nose.scale.x=.026*(1+...)`. Setting `scale.x` to `1+...` stretched every nose into a long pink rod. Apply the same care to any scaled `ell` part you animate.

## Known gaps and ideas

- **Not tested:** real phones and touch, and multi-day missions over many real days.
- **No browser tests yet:** the 2D walk's end, neighbours and visits, vet, wardrobe, clover hunt, ball on a string, toys, commands, privy door, build mode and yard sizes, name tag layout and the overlap check, zoom, sounds and music, 3D models, save to a file, the flat no-WebGL view, and pregnancy itself (conception, nesting hay, the scan).
- **Clover end:** `finishClover` takes energy with `s.ap-=1` without flooring it at 0, unlike the other mini-games. It also never calls `track`. It saves when its result card closes.
- **Decision night:** on the night the 3-month choice opens, `endDay` returns early, so that night has no overnight news, conception check or morning animation.
- **Dead code:** `openPetMenu`, `openKitMenu` and `openHouseMenu` hand off to `tapAgent` at once. The old bodies after the `return` are dead code.
- **Ideas not done:** more events and seasons. A recorded teeth-purr (no fitting CC0 file found). The Kenney Furniture, Food and Holiday kits were approved but this game has no room to use them.
