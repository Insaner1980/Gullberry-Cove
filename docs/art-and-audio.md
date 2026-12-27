# Art and audio

## Where the pictures come from

The three concept pictures in the project folder set the style: `01-Island-Overview.png`, `02-First-Sorting-Puzzle.png` and `03-Harbor-Before-and-After.png`. They were made with ChatGPT before development.

The title sign in `01-Island-Overview.png` was updated to Gullberry Cove with the built-in image generator.

All game pictures were generated for this project with OpenAI image generation through Codex, using those concept pictures as style references. They were then cut and aligned by `art-src/build_art.py`, and the game colours the seasons itself. No stock art and no third-party game assets were used.

**This matters for publishing.** Some sites ask whether a game contains generated art, and some restrict it. See [portal.md](portal.md). Read the terms of the OpenAI account that made the pictures before a commercial release. That has not been done as part of this work.

## Manifest

| In `public/art` | Content | Raw source in `art-src/raw` |
| --- | --- | --- |
| `before-hd`, `now-hd` | The abandoned island and the mended one in summer | `island-before`, `island-restored` |
| `dye.webp` | A map for the colours of the eight seasons: sea, trees, lamps, fog and soft patterns | made from `now-hd` by `build_seasons.py` |
| `life.webp` | A map of what moves in all of these paintings: water, leaves, the brook and foam | made from `now-hd` by `build_life.py` |
| `finds/<id>.webp` | 84 finds | `objects-a1` to `objects-a7` |
| `finds/<id>-after.webp` | The same finds, good as new | `objects-c1` to `objects-c7` |
| `island-sprites.webp` | 20 animals and 48 decorations | `wildlife`, `wildlife-2`, `decor-1`, `decor-2`, `machines` |
| `people/<id>.webp` | Portraits of the ten islanders. Their figures on the island are in `island-sprites.webp` | `people-portraits`, `people-figures` |
| `neighbours.webp` | Character poses shared with the guide | `neighbours` |
| `voyage.webp` | Voyage rewards, miniatures, map and trading boat | Voyage sprite sheet |
| `rose.webp`, `falls.webp`, `star.webp` | Island searches and their story postcards | Island illustrations |
| `sails.webp` | Turning windmill sails | `mill-sails`, `mill-tower` |
| `ui` | Signs, planks, the box, buttons, coin, present, ice, lock and key | `ui-kit`, `machines`, `obstacles` |

Icons are vector drawings written in `src/ui/icons.ts`. Leaves, snow, petals, fireflies and sparks are drawn in code in `src/island/scene.ts`, lit windows, smoke and the beam of the lighthouse in `src/island/effects.ts`. `raw` also holds pictures of the first game that this one does not use.

## The colours of the seasons

Autumn, winter, northern lights, spring, midsummer night, heather time, golden evening and misty morning are no pictures of their own. `src/island/dye.ts` paints them from the summer painting with WebGL 2 when they are needed, and the map `dye.webp` tells it what one dot cannot: where the sea and the trees are, how lamps glow, where fog lies. Both painters and the pictures of the two places after a win take their paintings from there. A browser without WebGL 2 gets the summer painting under a few veils of colour, `VEILS`. That is simpler: there is no snow on the roofs and no northern lights.

## The moving painting

`src/island/living.ts` draws the painting with WebGL 2 and moves it with the map: waves, glitter, foam along the shore, wind in the trees, the brook, shadows of clouds, banks of fog and northern lights. `MOODS` there says how much of each a look has. In the map red is water (brighter further from the shore), green is how far leaves sway, and blue is running water on land and foam in the sea. Beyond the edge of the painting its open sea goes on.

Without a graphics processor `still.ts` draws the same painting without movement. With reduced motion everything stands still. `pace.ts` watches the frames and lowers sharpness first and movement last when a device is slow. It judges the island and a level apart, so a hard level does not make the island less sharp, and it looks away for a moment after loading, when every device stutters. The painting itself moves 30 times a second, which saves battery.

Everyday smoke, flickering lamps and the turning beam at night are drawn in `effects.ts` at the points in `src/content/landmarks.ts`.

## Changing a picture

The full-size originals are in `art-src/raw` as lossless WebP, so nothing was lost from the PNG files they came from. Edit one there with the same size and transparency, save it as lossless WebP, then run:

```powershell
python art-src/build_art.py
```

The HD plates use the separately enlarged originals. After editing `mill-tower.webp` or `island-now.webp`, run `python art-src/build_art.py mill`, enlarge the resulting `raw/island-restored.webp` to twice its dimensions as `raw/island-restored-2x.webp`, then run the full build. Likewise, refresh `raw/island-before-2x.webp` after editing the abandoned island.

After a change of `now-hd` also run:

```powershell
python art-src/build_seasons.py
python art-src/build_life.py
```

With names, for example `aurora mist`, `build_seasons.py` paints those seasons whole into `art-src/seasons` and leaves the game alone. Use that to try colours and to compare. The game itself takes its colours from `dye.ts`, so a change belongs in both.

`build_life.py` also reads the areas of the buildings from `src/content/landmarks.ts`, because houses must not sway with the trees.

The scripts need Python with numpy, Pillow and opencv-python. One step can be run alone: `sprites`, `mill` or `plates`. All paintings of the island must keep every building at the same place, because one spreads over the other.

To make a new picture, write a prompt in `art-src/prompts` and run `art-src/gen.sh <name> <prompt file> [reference pictures]` in Git Bash. It uses the Codex command line and the image quota of the signed-in account.

`art-src` takes about 78 MB and is not part of any release.

## Sound

The game uses 18 MP3 files alongside synthesized Web Audio effects. These include the opening theme, seven tracks, a win cue, a shore loop and eight short effects. The in-game MP3s are in `public/sound`. Their levels, attack and tail were adjusted individually. A gesture unlocks audio. A muted start delays loading recordings until sound is enabled. Tracks crossfade with changes of scene. The radio by Rosa switches tracks. Hilda adds an accordion tune after her third story.

The voyage sprite sheet, island scenes and tray garlands are original OpenAI image generations for this game, exported as WebP. The new illustrations live in `public/art` and `public/art/ui`.

The animals and the lighthouse answer a tap with a voice from `src/audio/voices.ts`, a few gliding notes each. Buildings use the sound of a find. No one has judged the voices by ear yet.

Every find has its own sound in `src/audio/foley.ts`: a newspaper crumples, a bottle clinks, a bicycle rings its bell, a hinge creaks, a camera clicks. The same sound is quiet when the find is picked up and full when a set is finished. The sounds are calculated from how each thing behaves, sample by sample: ringing modes for hard things, many tiny snaps for paper, soft noise for cloth. When sound is on, they are rendered while the level opens, and the speed varies a little each time.

Automatic tests confirm that sound starts after the first tap, never clips, and stops for mute. A unit test checks that all 84 finds have different sounds of even loudness. The author checked pitch, length and shape from measurements, **but could not listen**. Whether each sound is convincing needs a human ear, preferably with headphones and on a phone.

## Fonts

| Font | Used for | Licence |
| --- | --- | --- |
| Bitter | Headings and signs | SIL Open Font License 1.1 |
| Atkinson Hyperlegible Next | Text | SIL Open Font License 1.1 |

Both come from the Fontsource packages and are served from the game itself. Their licence texts are in `THIRD-PARTY-NOTICES.txt` in each release. No other third-party code or art is in the releases.
