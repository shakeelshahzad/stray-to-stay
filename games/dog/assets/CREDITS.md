# Asset credits

Every file here is CC0 (public domain) except the dog model, which is CC-BY 4.0 and needs the credit below. The game also shows that credit in its Menu.
Sounds were trimmed, mixed to mono and re-encoded as OGG. Kenney furniture came as OBJ and was converted to GLB with plain colours.

## Models (`models/`)

| File | Source | Author | License |
|---|---|---|---|
| `dog.glb` | https://sketchfab.com/3d-models/a79da8187fc145a4b6766a402f6505fc ("Free Pack - Cartoon Dog, Cat") | PolyOne Studio (https://sketchfab.com/polyone) | CC-BY 4.0 |
| `bone.glb` | https://poly.pizza/m/uMs0lDp1u3 ("Bone") | Quaternius | CC0 |
| `room/lampRoundFloor.glb`, `room/bookcaseClosedDoors.glb`, `room/cardboardBoxOpen.glb`, `room/pottedPlant.glb` | https://opengameart.org/content/furniture-kit (Furniture Kit) | Kenney (kenney.nl) | CC0 |
| `food/bowl.glb`, `food/can.glb`, `food/carton.glb`, `food/bag.glb`, `food/honey.glb`, `food/Textures/colormap.png` | https://opengameart.org/content/food-kit (Food Kit) | Kenney (kenney.nl) | CC0 |
| `holiday/present-a-cube.glb`, `holiday/Textures/colormap.png` | https://opengameart.org/content/holiday-kit (Holiday Kit) | Kenney (kenney.nl) | CC0 |

Changes to `dog.glb`: only the dog was taken from the pack (no cat, no ground plane), its bones were renamed without the `Dog_` prefix, and its texture was shrunk from 4096 to 1024 pixels. The game repaints the texture in code for each coat.

Credit text (CC-BY 4.0): "Cartoon Dog by PolyOne Studio (sketchfab.com/polyone), CC-BY 4.0", from "Free Pack - Cartoon Dog, Cat", https://sketchfab.com/3d-models/a79da8187fc145a4b6766a402f6505fc, license https://creativecommons.org/licenses/by/4.0/. Changed as described above.

## Sounds (`sounds/`)

| File | Source | Author | License |
|---|---|---|---|
| `bark-1.ogg`, `bark-2.ogg`, `barks-excited.ogg` | https://opengameart.org/content/dog-barking-mono | HaelDB | CC0 |
| `yip.ogg` | https://opengameart.org/content/baby-animals-sounds-pack (Bark.ogg) | Technopeasant | CC0 |
| `whine.ogg`, `whimper.ogg` | https://opengameart.org/content/dog-sounds (Sad Dog.wav) | pauliuw | CC0 |
| `growl-play.ogg` | https://opengameart.org/content/dog-growl | bonebrah | CC0 |
| `grunt.ogg` | https://opengameart.org/content/dog-grunt | qubodup | CC0 |
| `pant.ogg`, `snore.ogg` | https://opengameart.org/content/80-cc0-creature-sfx (breath.ogg, snore.ogg) | rubberduck | CC0 |
| `crunch-1.ogg`, `crunch-2.ogg` | https://opengameart.org/content/7-eating-crunches | StarNinjas | CC0 |
| `pop.ogg`, `sparkle.ogg` | https://opengameart.org/content/interface-sounds (pluck_001, confirmation_001) | Kenney (kenney.nl) | CC0 |
| `whoosh.ogg` | https://opengameart.org/content/50-rpg-sound-effects (cloth1) | Kenney (kenney.nl) | CC0 |
| `jingle.ogg` | https://opengameart.org/content/85-short-music-jingles (jingles_PIZZA03) | Kenney (kenney.nl) | CC0 |

## Music (`music/`)

| File | Source | Author | License |
|---|---|---|---|
| `day-apple-cider.ogg` | https://opengameart.org/content/apple-cider ("Apple Cider") | Zane Little Music | CC0 |
| `night-happy-lullaby.ogg` | https://opengameart.org/content/happy-lullaby-song17 ("Happy Lullaby (song17)") | cynicmusic (The Cynic Project, cynicmusic.com, pixelsphere.org) | CC0 |

## Code

`GLTFLoader.js` and `SkeletonUtils.js` (one folder up) are from three.js r128 (`examples/js`), MIT license, https://github.com/mrdoob/three.js.
