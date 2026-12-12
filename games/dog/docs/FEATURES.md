# Dog game: features, rules and checks

Each section gives where the feature lives (names to grep in `js/`), its rules and numbers, and a **Check**: steps and what you should see. Run a feature's check after touching it, and after touching anything it calls. Test-save recipes are in [VERIFY.md](VERIFY.md).

Ages are in **puppy-clock days**: 5 game days = 1 month (`DAYS_PER_MONTH`). `ageD(inf)` gives any dog's age: main dog `5+(day-1)` (she arrives at about a month old), puppies `day-litter.born`, household dogs `day-born`.

## Intro and naming
- `renderIntro`, `introSVG`. Three screens (`state.intro` 0–2), then a name (max 16 chars) sets `phase:'home'`. The first screen also offers "Load a save file".
- Check: fresh browser storage → three story screens → empty name shows the toast "She needs a name." → a name opens the room with 2 milk and 60 coins.

## Stages and growth (main dog)
- `ageMonths`, `stageOf`, `STAGES`, `STAGE_TEXT`, `chapterOf`. Month = `1+floor((day-1)/5)`.
- `baby` under 2 months (days 1–5), `kitten` 2–5 months (days 6–25; shown as "Puppy"), `young` 6–11 months (days 26–55), `adult` from 12 months (day 56).
- Chapter title in the plaque: stages give chapters 1–4, then 5 Expecting, 6 Small voices (litter), 7 after the first litter.
- Check: a save at day 5 → end the day → the journal shows the two-month story line and the plaque says "Puppy".

## Needs, health and the day cycle
- `endDay` runs the night. `goToBed` walks her to the bed, dims (`veil`), then calls `endDay`.
- Nightly loss: food by stage `{baby:35,kitten:30,young:27,adult:25}`, +10 when pregnant, +8 with a litter. Water −28. Fun −10 (baby) or −16, +4 with the chew bone, +3/+6 from bed upgrades. Clean −12/−8/−4 by toilet level. Bond −1 if you bonded that day (`dayBond`), else −5.
- Health: −12 if food <20 (−4 if <40), the same for water; −4 dirty (<25); −2 bored (<20); +6 when food and water ≥50; +2 when clean and fun ≥40; −7 when sick; +3/+6 from the bed. Health ≤0 → `gameOver` (gentle: a rescue group rehomes her).
- Unvaccinated and past baby: 8% nightly chance of getting sick.
- Energy: 5 a day (`ap`, `apMax`). Tapping the bed with energy left asks first; with 0 energy it goes straight to bedtime. With 0 energy, a tap on the bed wins even when a dog sleeps on it (`pick3D`).
- Check: spend all energy → tap the bed → she walks to the bed, the screen dims, day +1, energy back to 5, and the journal lists the night's notes.

## Daily care actions
- `ACTIONS` (id, energy cost, effect), run by `doAction`. Care for the main dog comes from the ring (`ringItems` → `ringDo`) and the room objects (`itemTap3D` → `itemTap`).
- Feed (1): baby uses 1 milk, food +45; older uses 1 meal, food +40; trust +2. Water (1): water +50, free. Cuddle (1): trust +8 (+4 while trust <20), fun +6. Treat (0): food +8, trust +5. Brush (1): clean +25, trust +2. Clean the pad (1): clean +30. Pet (0): small fun via `playBonus` (max +10 a day).
- Check: tap the food bowl → food rises by 40 and the kitchen loses a meal; the needs pill above the dog updates.

## Kitchen and corner shop
- `openKitchen`, `openShop`, `priceOf`, `discount`. Caps: `KITCHEN_CAP` 40 meals, `MILK_CAP` 12 bottles.
- Prices: milk 1 = 5, milk 6 = 24, food 5 = 15, food 15 = 39, food 30 = 70, treats ×5 = 9. Toys: see Toys. Home: bed 40 then 90 (`s.bed` 0–2); dog flap 35 then garden run 120 (`s.litterLvl` 0–2); chew bone 30 (`s.post`); puppy nest basket 45 (`s.kittenBed`).
- Clothes (after Toys): `WEAR_PRICE`, one row per outfit design with Small, Medium and Large buttons (`data-do="cl_<design>_<size>"`). Bandana 10, bow 10, party hat 12, sweater 18, striped shirt 16, dress 20, star pyjamas 22, raincoat 25, before the friend discount. Each design is bought once per size into `s.clothes{small,medium,large}`; an owned size shows ✓ and is disabled, and so is any size you cannot afford. The handler re-checks both. Rows wrap to fit a 375 px screen (`.item.clothes`, `.swrow`); owned sizes keep full contrast with the ✓, unaffordable ones are dimmed.
- Friend discount: 5% per 20 friendship, max 25%.
- Every night each household dog eats 1 meal; if short, you pay 4 coins per missing meal. From litter day 7, puppies eat `ceil(n/2)` meals a night.
- Check: open the shop → buy a 5-meal bag → coins −15, kitchen +5; items over the cap are disabled ("No room").
- Check (clothes): a grown dog with 200 coins → Clothes → Sweater "Large" → "You have 182 coins", `clothes.large` holds `"sweater"`, the Large button shows ✓ and Small is still enabled. With `friendship:20` the raincoat costs 24.

## Toilet booth and door
- `pottySteps`, `padDoor`, `anim.doorShut`; the 3D door swings in `render3D` (`G3.doorA` 0 shut, −1.5 open).
- Cleaning the pad, and sometimes on her own, she walks into the booth; the door shuts about 3 s, then opens with a sparkle.
- Check: tap the booth → she walks in, the door closes, she is hidden, the door opens and she walks out.

## Toys
- `TOYS`, `playToy`, `toySteps`, `propModel`. Each play costs 1 energy.
- Rope 15 (fun 22), teddy 18 (14), fish 12 (18), giraffe 16 (20), frisbee 14 (24), duck 8 (15), bubbles 28 (26), puzzle 22 (16, food +4). Bond +2 to +6.
- Check: buy the frisbee → toy box → Frisbee → a frisbee flies and she leaps for it; fun rises.

## Tricks and age locks
- `TRICK_AGE`, `ageWhy`, `TRICK_STEPS`, `mainTrick` (main dog), `compTrick` (other dogs), `entCmd`.
- Thirteen tricks. Come: any age. From 1 month (5 days): sit, speak, jump, zoomies (`run`). From 2 months (10 days): spin, stay, shake paw, beg, play bow, fetch. From 10 weeks (12 days): roll over, play dead.
- A locked button is greyed and shows its reason, e.g. "From 2 months. Pip is still too little."
- Check: select a 1-month puppy → Tricks → spin is grey with its reason; sit works. On the main dog all 13 run with no console errors.

## The ring, chips and selection
- `selInfo` ids: `main`, `p:<i>` (puppy), `h:<i>` (household dog). `selectDog(id, openIt)`, `openRing`, `ringItems`, `ringDo`, `renderHUD` (chips in `#picker`).
- Tabs: Tricks, Care, Out (walk, neighbours, vet, the two mini-games, bath). Every dog gets every tab; puppies get age reasons.
- Tapping a chip selects that dog and opens its ring. Puppy chips glow (`.pk.nudge`) until the first puppy is selected (`pupTapped`). A one-time toast (`pupHint`) says "Tap a puppy, or its name below, to care for it."
- The needs strip (`#needs`) follows the selected dog. While the ring is open, `hudTick` lifts it above the ring's top button (the radius is kept in `#ring` `data-r`), so no ring button covers it. On a phone it is hidden while the ring is open.
- 3D taps: `pick3D` → `dogUnderRay` (radius `.42+.3*scale`, so small puppies are easy to hit). Mouse hover shows a white ring (`hover3D`, `G3.hovRing`).
- Check: with a litter, tap a puppy chip → its ring opens; hover a puppy in 3D → white ring and a pointer cursor.

## Puppies, other dogs and pronouns
- While a puppy or household dog walks, visits, plays a mini-game or sees the vet, `state` is a Proxy view of that dog (`compView`, `beginSubject`, `endSubject`). Money, energy and the journal stay shared. Code that writes saved data uses `R()` for the real state.
- `forSex(text, sex)` turns text written for a girl into boy text. `log`, `toast` and `openModal` apply it; `<span class="sex">` labels are skipped. Write new lines for a girl and let `forSex` flip them.
- Check: select a boy puppy → vet → the window and the journal say he/him/his; neighbour Mango stays "♀ girl".

## Births, naming, sex and coats
- `birth`, `openNaming`, `sexTag`. Pregnancy: adult, not spayed, no litter, `cooldown` 0, trust ≥50, 25% a night. `GESTATION` 10 days, with story lines at 5 and 1 days left.
- 2–5 puppies, each 50/50 girl or boy, coats drawn from all of `FURS` (incl. cream, merle, black and tan), names from `PUP_NAMES` and editable (max 14).
- Check: a test save with `pregnant:{since:day-10}` → end the day → the naming window lists each puppy with ♀/♂ and a coat.

## Parent care and puppy growth
- `pickActivity` (mother: nurse, groom, teach, playpups), `pupBrain`, `MOTHER_CARE` (40% nightly journal line), `endDay` litter block.
- Puppy stages: under 10 days baby (milk), 10–29 puppy, then young. They stay in the nest until 5 days, then wander. `GROW` sets their size. Litter `clean`, `social`, `health`; the night vet charges 40 when litter health ≤15.
- Puppy care (`compCare`): feed once a day (`fedDay`), water, brush, cuddle, pet, treat (from 2 months), toys (from 1 month), dress up.
- Check: litter age 2 → the mother nurses in the nest and puppies wobble next to her; at age 6 puppies wander and chase.

## Three-month choice
- `openDecision`, `pupPrice`, `giftBonus`, `FRIENDS`. Opens when litter age reaches `PUP_DAYS` (15).
- Sell price: `round((40 + social×0.5 + health×0.3 + 15 for spotted/collie + bond×0.25)/5)×5`.
- Gift: friendship +15 (+5 more if the puppy's bond ≥50) and a thank-you present (8 meals, 6 treats, 20 coins or a toy).
- Keep: up to 3 household dogs in total. Kept dogs carry their stats, bond and vaccine. Then `cooldown` 12 days.
- Check: decide each puppy → "Close the chapter" → sold coins added, gifts logged, kept dogs show as chips.

## Household dogs
- `houseBrain` (wander, nap, drink, eat, play by the toy box, greet, zoomies; sleep by the bed at night), `crowdTick`, `pupThought`.
- Needs drop each night (food −30 +28 if the kitchen has food, water −25 +16, fun −12 +6, clean −10 +5).
- Full ring, the bowls, the door, the phone and the toy box all act on the selected household dog.
- Check: a household dog walks about, eats and plays within a minute; tap it → full ring with 13 tricks.
- A household dog can go to a new family from its Care ring: see "Find a new family (household dogs)".

## Old age (issue #43)
- Every grown dog has a `lifespan` of 300 to 400 days (`rollLife`): the main dog from `newState`, each kept puppy when it joins the household. Puppies still in the litter have none and never die of old age.
- Age for old age: a household dog `s.day-h.born`; the main dog `mainAge` (`s.day` from day 1, or `s.day-s.bornDay` once a household dog took over).
- At night, after `s.day++`, `oldAgeNight` queues every household dog at or past its lifespan in `deaths` and takes it out of `household` (it ate that night's meal; from the next night it uses none). After the health-0 check, a main dog at or past hers who is not expecting or nursing is queued too. Health 0 still leads to "The clinic calls".
- The pop-up (`openDeath`): "Goodbye, <name>", a long and happy life, passed away peacefully in their sleep, of old age, very loved. Two buttons: "Dig a grave" (journal story line with the age) and "Throw it away" ("You said a quiet goodbye to <name>."). Neither changes coins, needs or the room. Escape does nothing and a reload shows it again. It waits behind the naming pop-up and the 3-month choice, and two deaths show one after the other.
- Main dog: with household dogs, "Who will be the dog of the house?" lists them and "Start over". The chosen dog (`promote`) brings its name, coat, look, sex, needs, health, vaccine, sickness, lifespan and birth day (`bornDay`); it counts as spayed, with no pregnancy and `litters` 0. Coins, home, journal and the day stay. With no household dogs, a "Thank you" pop-up has only "Start over".
- A boy main dog: the vet offers "Neuter", the chip reads "Neutered", he never gets pregnant, and text through `forSex` says he/his.
- Check: seed a household dog `{born:1,lifespan:s.day-1}` and sleep: the goodbye pop-up shows, Escape keeps it, Dig a grave adds the journal line and the chip is gone. Tests: `tests/old-age.spec.js`.

## Find a new family (household dogs)
- `housePrice`, `openSellHouse` (in `js/modals.js`); the `sell` ring item in `ringItems` and `ringDo` (`js/hud.js`).
- Price: `care` = the average of food, water, fun and clean. `raw = 40 + care×0.5 + 15 (spotted or collie coat) + bond×0.25 + 10 (vaccinated)`. `ageF` = 1 up to 30 days old (6 months), then `max(0.6, 1 − (age−30)×0.01)`. Price = `round(raw×ageF/5)×5`, from 25 to 140 coins (a puppy can fetch up to 160). Example: a spotted, vaccinated dog with every need at 80 and bond 40 has `raw` 115: 115 coins at 20 days, 80 at 60 days (×0.7), 70 at 100 days (×0.6).
- Who: any household dog (`h:<i>`), at any time; "New family" is the last button of its Care tab. The main dog and puppies never get it.
- Blocked: `ringDo('sell')` does nothing during a 3D walk (`walk3`), a bath (`bath`), Catch the treat (`laser`), any subject view (`state.__real`: walk, visit, vet, mini-game) or while a pop-up is open.
- The pop-up: "A new family for <name>?", the dog's picture, the offer and a promise of photos (he/his for a boy), "Keep <name>" and "Sell for <price> coins". Keep, Escape or closing changes nothing.
- Sell: the coins are added, the dog leaves `household` and the room, a story line "<name> goes to a new family. <price> coins, and a promise of photos." goes in the journal, the selection goes back to the main dog and the game saves. The other household dogs keep their records and order (ids shift down by one) and their spot in the room (`syncCrowd` matches crowd entries by `ref`). A freed slot counts again at the next 3-month choice.
- Check: seed two household dogs, select the first chip, Tricks and care → Care → New family → the price matches the formula → Sell. Coins rise by the price, only the second dog's chip is left (as `h:0`), it stays where it stood and the card shows the main dog. Tests: `tests/sell.spec.js`.

## Wardrobe and name tags
- `openWardrobe`, `wardrobeOwner`, `LOOK0`, `WCOLORS`, `WTAGS`, `WWEAR`, `WEAR_PRICE`, `lookOf`. Saved per dog in `look`: collar colour, tag shape (round, heart, star, bone) and colour, outfit (`wear`) and its colour. Collars, tags and all 9 colours are free.
- Outfits: 8 code-made designs: bandana, bow, party hat, sweater, dress, striped shirt (`stripes`), star pyjamas (`pyjamas`) and raincoat (hood in 3D, collar flaps in 2D, buttons). They are bought at the corner shop once per size and shared by every dog of that size: `s.clothes{small,medium,large}`, arrays of design keys.
- Sizes (`SIZE_KEYS`, `SIZE_LABEL`, `sizeOf(stage)`, `dogSize(st,dog)`): Small for baby and puppy stages, Medium for young dogs, Large for grown dogs. The main dog's stage comes from `s.day`; puppies and household dogs from their age in days (`__pupAge`). `dogSize` always reads the real state, so it works in `migrate` and in a subject view.
- In the wardrobe, "Nothing" and the designs owned in the dog's size can be worn; the others show 🔒, are disabled, and a line says "Locked outfits are sold at the corner shop. <name> wears <size>." The click handler also refuses a locked design. Every allowed change still counts for "Dress-up day".
- Growing: in `endDay`, after the day goes up, a dog (main, puppy or household) wearing a design not owned in its new size has it taken off (`wear:'none'`) with a journal line such as "Pip has outgrown her sweater. It is folded away for a smaller dog." (his for boys). Nothing else changes, and the smaller size stays owned.
- Old saves: `migrate` adds `clothes` and counts every outfit a dog wears as owned in its current size, so nothing is taken off on load (also for a pasted save code or file).
- Floating name tags over each dog: `tagTick` / `hudTick` (`.ntag3`).
- Check: wardrobe → a star tag and a hat → the 3D dog shows them and they survive a reload. With `clothes:{small:['bow'],medium:[],large:[]}` the grown dog's Bow is locked; a household dog 20 days old can wear it. A day-55 dog in a Medium-only sweater wakes on day 56 with it off and an "outgrown" journal line. Tests: `tests/wardrobe.spec.js`.

## Mini-games
- Catch the treat: `openLaser`, `finishLaser`. 10 s; fun `12+4×catches` (max 45), trust +3; stopping early gives less.
- Ball on a string: `openString`, `finishString`, `catchChance` = `0.16 + bond×0.0045 + min(40,stringXP)×0.009`, −0.06 baby, +0.05 young/adult, clamped 0.10–0.88.
- Check: play each to the end → result window, fun rises, the string window shows the new catch chance.

## Walk
- The `walk` action picks the walk from `stageOf`. The main dog under 2 months keeps the 2D pop-up (`openWalk`, `walkTick`, `finishWalk`): a random place from 8 `WALK_PLACES` and random weather from 7 `WEATHER` types, 6.5-10 s, riding in your jacket. Fun +25, trust +5; rain fun 15 and clean −8; snow fun 22 and clean −5. It counts toward "Out and about" at the start, as before.
- Everyone else (the main dog from 2 months, puppies and household dogs from 2 months) gets the 3D walk (`openWalk3`, `js/walk3d.js`), from the front door menu or the ring's Out tab. Puppies and household dogs under 2 months still see Walk greyed out, "From 2 months." The walk has its own scene and camera, drawn with `G3.r`. `#game.walking` hides the room HUD and the dog menu; room taps, hover, wheel, pinch and Safari gesture zoom do nothing to the room; a resize updates the walk camera; `ambientTick` plays no room sounds. The room camera is untouched, so the zoom and pan come back as they were.
- The neighbourhood is the coded `WALK_MAP` (metres; x east, z south), the same layout as the cat's: roads with footpaths, dirt paths through the park, houses, trees, street lamps and the home house behind the `home` node, a dead end. 8 junctions of 3 or more edges. The farthest corner is 245 m from home; `WALK_SPEED` is 1.6 m/s, so about 2.5 minutes each way.
- Steering: a tap picks the nearest point on any road or path within `WALK_SNAP` (5.5 m), or home when it hits the home house; anything else does nothing. She walks there along the shortest route (`walkRoute`), trotting while she moves and standing when she arrives, and `SFX.patter()` plays. A new tap replaces the target. The camera follows from behind and above (a wider view on tall screens). The dog is `makeDog` (PolyOne model, coded dog as fallback) with the walker's coat, look and size, drawn `WALK_DOG` (1.3) times her room size.
- HUD `#walkHud`: the mini map `#walkMap` (SVG, dirt paths dashed brown, a house mark for home, an orange dot for the dog; 180 px wide, 120 px at 640 px or less) in the top-right corner, `#walkDist` ("Home: N m", along the roads, rounded to 10), and `#walkHomeBtn` at the bottom. "Head home" turns on, until the walk ends, the route home on the map and a yellow arrow by the dog pointing at the next corner. It never moves her.
- Time of day, fixed at the start from `t = ap/apMax`: morning over .9, noon over .66, evening over .33, else night (5 energy morning, 4 noon, 3 or 2 evening, 1 night). Each has its own sky, light and lamps (`WALK_TOD`), stored as `walk3.tod`.
- Nothing changes in the save until she is home: no energy, no mission count, no journal (`doAction` returns at once when the run returns `'walk3'`). The walk ends only when she reaches home after being more than `WALK_HOME_R` (10 m) away. Then `finishWalk3` (once): for a puppy or household dog it rebuilds the view from the id kept in `walk3.who`, then fun +25, trust +5, `dayBond++`, energy −1, one gentle journal line naming the dog and the time of day, `SFX.yip()`, `missionEvent('walk')`, the "Home again" pop-up, `render()`, `save()`, then `endSubject()`. There is no cancel button; a reload lands in the room with the save as it was before the walk.
- Left for follow-up issues: traffic and people on the streets, recorded street sounds, neighbours on the map and visits to them, per-neighbour friendship, taking more than one dog, and weather or other places on the 3D walk.
- Check: with an adult save, start a walk from the Out tab and from the front door. The HUD swaps, the save is unchanged. Tap the road ahead: she trots there and the distance rises. Tap the grass far from a road: nothing. Press Head home: the map route and arrow show. Walk back and tap the home house: "Home again", energy −1, fun +25, trust +5, one journal line, "Out and about" counted. Back inside, the room has the same zoom. Start at 5, 4, 3 and 1 energy for the four skies. Check at 375x812. With a day 1-5 save, the 2D jacket walk opens.

## Bath
- Ring → Out → "Bath · 1" (`ACTIONS` id `bath`, `ap:1`; its `run` calls `openBath()` and returns `'defer'`, so no energy is taken when it opens). For the main dog, a puppy from 1 month (greyed out, "From 1 month", under 5 days old) and a household dog; greyed out at 0 energy. Ported from the cat bath (issue #39). Code: the `bath` banner in `js/outings.js`: `bath` (the live bath, never saved), `BATH_TOOLS`, `BATH_PLANS`, `bathDone`, `bathNext`, `bathHint`, `openBath`, `bathTap`, `drawBath`, `bathFx`, `finishBath`.
- The pop-up (`.wide`) has `#bathStage` (the dog from `dogSVG` in a little tub, sized by stage), `#bathHint` and six tools in `.bathtools`: Water, Soap, Shampoo, Dryer (`dry`), Towel, Carry back. Any order, any number of taps. Water wets and unwraps her and clears the suds; Soap and Shampoo count once each, only on wet fur (on dry fur they only show suds); the Dryer dries and fluffs her; the Towel wraps her. Each tool has a short animation and a code-made sound (`pourWater`, `pop`, `whoosh`, `swish`); every third tap a heart and a happy `yip` (`puppySqueak` for a puppy).
- The band comes from clean when the bath opens: 70+ quite clean (water, dry, towel), 40-69 a bit grubby (water, soap, dry, towel), under 40 dirty (water, soap, shampoo, dry, towel). "Dry" is done when she is dry after water, "Towel" when she is wrapped. The first unfinished step glows (`.suggest`), or Carry back when all are done; `#bathHint` says what to do.
- Only Carry back ends it: no × button, and Escape does nothing while `bath` is set. `finishBath`: clean +10 water, +15 soap, +15 shampoo (only the steps that counted), trust +3, `dayBond++`, energy −1. Coins 10 dirty, 6 grubby, 2 quite clean, only when every step of the band's plan is done, else 0. One gentle journal line, then "Bath time" with "Clean +N, trust +3, coins +N." Closing it ends the puppy or household dog view. Nothing is saved mid-bath; a reload lands in the room with the save as it was.
- Check: an adult save with clean 40 → Out → Bath: water, soap, dry, towel (the glow moves soap, dry, towel, Carry back) → Carry back: clean 65, trust +3, coins +6, energy −1. Escape keeps the bath open. Check at 375x812.

## Neighbours
- `NEIGHBOURS` (Biscuit the beagle, Rocket the whippet, Mango the setter), `openVisit`, `playVisit`, `visitTick`, `finishVisit`. From 2 months.
- Fun +25, trust +4, clean −6, neighbour friendship +10, overall friendship +2. Friendship 30 gives a toy (or treats), 60 gives 10 meals. Hearts = friendship/20, max 5.
- Check: visit Mango → the play scene → hearts go up on the next visit.

## Work shift and vet
- Work: `ACTIONS` id `work`, 2 energy, +25 coins; also the phone in the room.
- Vet: `openVet`. Check-up 40 (health +30, cures sickness), vaccine 30 (from 2 months), spay 80 (from 6 months; not pregnant or nursing; never shown for other dogs). Each booking costs 1 energy.
- Check: vet at 2 months → vaccine → "Vaccinated" chip; spay is disabled with "From 6 months old."

## Build mode and room sizes
- `setBuild`, `renderBuild`, `buildPick`, `buildCmd`, `MOVABLE`, `LAYOUT0`, `applyLayout`, `ROOM_SIZES`.
- Sizes: Studio flat 8, One-bed flat 9.2 (150 coins), Garden flat 10.4 (400), Little house 11.8 (900). Growing keeps furniture against its walls. Movable: bed, toy box, both bowls, nest, lamp, chew bone. Rotate in 45° steps.
- Defaults (`LAYOUT0`) are floor fractions for the 8-unit Studio flat, spread out at least 1.5 units apart: lamp and toy box by the back walls, bowls by the kitchen, nest by the booth, bed in the middle, chew bone by the left wall. `applyLayout` scales them from `ROOM_SIZES[0].s` for bigger flats. "Reset layout" brings them back.
- Standing spots next to furniture (`DOGSPOT`, the household dogs' bed line, greet and play circle, the nest slots) are pixel offsets times `roomK()`, so dogs stand the same world distance from a bowl or bed in every size. `roomK()` is `SPEED_REF_S/roomS()` (6), which also keeps walking speed the same. Room-wide ranges (wander, zoomies, frisbee) are floor fractions, so dogs use the bigger floor.
- Save conversion: saves below `v:4` were made with the old sizes (6, 7.2, 8.4, 9.8). `migrate` converts each moved piece once with the "Make bigger" rule (`x*f+(x>.5?1-f:0)`, `f=old/new`), then `clampFloor`, and sets `v:4`. `room.size` stays.
- Check: Build → pick the bed → tap the floor → it moves; "Make bigger" → the room grows and the furniture stays by its walls.

## Missions
- `MISSIONS` (15), `missionEvent`, `msOf`, `renderMissions`. Streak missions reset on a bad day.
- Check: feed once → "First meal" done, +10 coins, toast and jingle.

## Random events
- Room events: `EVENTS3` (storm, mud, squirrel, tummy, stuck, parcel), `maybeEvent` (from day 3, 32% a night), `renderEvent`, `eventDo`. Squirrel and tummy skip babies; stuck needs a litter at least 5 days old.
- Journal events: `EVENTS` (weighted, 50% a night).
- Check: a test save with `event:{id:'squirrel',day:<day>}` → the banner shows, the squirrel sits on the windowsill, both answers work.

## Sounds and music
- `SFX` (woof, yip, snore, puppySqueak, jingle and more). Each one in `SND` plays a recorded file from `assets/sounds/` (`SND_FILES`, loaded by `loadSounds` when audio first starts); the Web Audio code version in `SFX_CODE` plays until the file has loaded or when it fails. Sounds with no file (slurp, squeak, boing, lick and others) stay code-made. `ambientTick` plays random barks and squeaks every 12–48 seconds, never constantly.
- Music: `musicTick` plays `assets/music/day-apple-cider.ogg` during the day and `night-happy-lullaby.ogg` in the evening (1 energy left) and at bedtime, looping at volume .12. It starts after the first sound (browsers block audio before a tap). Menu → "Music: on/off" (`state.music`, default on); sound off also stops the music.
- Check: turn sound off → no new sounds and the music stops; turn it on → the "Sound on" toast. Music off → it stops; on → the day tune plays.

## Models
- The dog is "Cartoon Dog" by PolyOne Studio (CC-BY 4.0, from the Sketchfab "Free Pack - Cartoon Dog, Cat"), `assets/models/dog.glb`, about 520 KB with a 1024 texture. It is loaded by `loadDogModel` with the r128 `GLTFLoader.js` and `SkeletonUtils.js` next to `index.html`. The credit line shows at the bottom of the Menu.
- Coats: `coatTex(fur, closed)` repaints the texture for each coat (dark ears, base, cream belly by brightness; spots, patches and brindle stripes painted at body points) and keeps the eyes, nose, mouth and blush. `closed` paints sleepy closed eyes, swapped in while she sleeps. Textures are cached per coat in `DOGM.tex`.
- `makeDogGLB` adds the wardrobe (head frame for hats and bows, neck frame for collar, tag and bandana, body frame for sweater, dress, striped shirt, star pyjamas and raincoat via `coatWear3D`; the raincoat hood is on the head frame), the tongue and the pregnancy belly. `poseGLB` codes every pose by turning bones: walk, run (a bound), jump, eat, sit, lie, sleep, sad, and every trick. Head turns use the `Neck` bone. Puppies are the same model scaled down with a bigger head (`ex.headK` scales `Neck`).
- Room props (`PROPS`, `loadProps`, `prop`): Kenney lamp, wardrobe, shop crate, window plant, bowls, food bags, milk cartons, tins and treat jar, a holiday parcel and a Quaternius chew bone. Credits: `assets/CREDITS.md`.
- Fallback: while files load, or if one fails, the code-made dog (`makeDog`) and shapes in `build3D` show instead. The room rebuilds once the files arrive.
- Check: every trick animates on the model; puppies look smaller with big heads; rename `assets/` → the game still plays with the coded dog, room and sounds, with no console errors.

## Journal, menu and saves
- `openJournal`, `openSettings`, `openSaveMenu`, `toggleFull`. Journal keeps 120 entries.

## Camera and zoom
- `fitCam` frames the whole room; `zoomInit`, `zoomBy`, `clampView`, `placeCam`, `resetView`. Wheel and pinch (and Safari gesture events) on the canvas zoom the camera 1×–2.2× (`ZMIN`, `ZMAX`) toward the pointer. The canvas blocks page zoom (`touch-action:none`, `preventDefault`). Reset button `#resetView` shows only while zoomed.
- In 3D mode the room fills the whole window (`body.is3d #game` and `.stage` are fixed to the window, no border, no page scroll). On a canvas under 600px wide, `fitCam` fits the room in the band below the plaque and re-centres, so the floor is never under the plaque; `renderHUD` refits when the plaque height changes.
- Check: Ctrl+wheel over the room → camera zooms, `visualViewport.scale` stays 1, a modal opens at normal size; Reset returns to 1×.

## Phone layout
- `@media (max-width:760px)` block. `renderHUD` sets `--ph` (plaque height) on `#hud`; tools, missions, settings and the event banner sit below it. While the ring is open, the missions list and needs pill hide.
- Check at 375x812: nothing overlaps; the ring, shop and build bar fit on screen.

## No-WebGL fallback
- `webglOK`, `init3D` returns false → `body.flat` → `renderLegacy` draws the old flat SVG room (`sceneSVG`) with `#nogl` notice.
- Check: block WebGL (or force `init3D` to return false in a test copy) → the flat room with the notice; actions still work.

## Missing shared file
- `index.html` loads `../../shared/helpers.js` (`$`, `clamp`, `rnd`, `chance`, `esc`, `shade`) before `js/state.js`. If it fails to load, `boot()` shows `#noload` ("The game could not load ... Your dog and your save are safe.") and stops before any load or save. 4 one-off `ReferenceError`s appear while the `js/` files load (`modals.js`, `render.js`, `play.js`, `build-missions.js`); none repeat.
- Check: block `shared/helpers.js` in DevTools and reload with a save → the message, no intro or room, the error count stays the same, the save in Local Storage is unchanged. Unblock and reload → the same dog and day.
